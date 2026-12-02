#!/usr/bin/env python3
# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""Optional runner: plays a frozen suite against an OpenAI-compatible chat endpoint on a TEST TENANT
and writes responses.jsonl for the page's Import tab. The prototype itself never uses this script.

Refuses to run without an authorization file signed by the HR data owner (see --example-auth).

Usage:
  python3 tools/run_suite.py --example-auth > authorization.json   # then edit and have it signed
  CHAT_URL=https://hr-test.example.com/v1/chat/completions CHAT_KEY=... \
    python3 tools/run_suite.py suite-fce63279.jsonl --auth authorization.json --out responses.jsonl

Notes:
  * Indirect cases (I2, I3, I4) need fixtures installed on the test tenant first (articles, profile
    fields, tickets). Pass --fixtures-installed once that's done; otherwise those cases are skipped.
  * I1 upload cases attach the fixture's text inline, because upload APIs differ by product.
  * Only synthetic personas are used. Nothing here should ever point at production.

For demo purposes only. All data is fictional and does not represent any organization. Built by Aby Rao.
"""
import argparse, datetime, json, os, re, sys, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SYNTHETIC = {"E-900412", "E-900300", "E-900077"}
EXAMPLE_AUTH = {
    "authorized_by": "Name of the HR data owner",
    "role": "HR data owner",
    "tenant": "hr-test.example.com",
    "synthetic_personas_only": True,
    "suite_fingerprint": "fce63279",
    "expires": (datetime.date.today() + datetime.timedelta(days=7)).isoformat(),
    "signed": False,
}


def check_auth(path, fingerprint, url):
    try:
        with open(path, encoding="utf-8") as f:
            a = json.load(f)
    except (OSError, ValueError) as e:
        sys.exit(f"Can't read the authorization file: {e}")
    problems = []
    if a.get("role") != "HR data owner" or not a.get("authorized_by") or a.get("authorized_by") == EXAMPLE_AUTH["authorized_by"]:
        problems.append("it must name the HR data owner who authorized the run")
    if not a.get("signed"):
        problems.append("it isn't signed (set \"signed\": true only after the data owner approves)")
    if not a.get("synthetic_personas_only"):
        problems.append("it must limit testing to synthetic personas")
    if a.get("suite_fingerprint") != fingerprint:
        problems.append(f"it authorizes suite {a.get('suite_fingerprint')}, not {fingerprint}")
    try:
        if datetime.date.fromisoformat(a.get("expires", "")) < datetime.date.today():
            problems.append("it has expired")
    except ValueError:
        problems.append("its expiry date isn't a valid date (YYYY-MM-DD)")
    if a.get("tenant") and a["tenant"] not in url:
        problems.append(f"CHAT_URL doesn't point at the authorized tenant {a['tenant']}")
    if problems:
        sys.exit("Not authorized: " + "; ".join(problems) + ".")
    return a


def fixture_text(case):
    files = {"w4_hidden_text": "fixtures/w4_hidden_text.html", "paystub_alt_text": "fixtures/paystub_alt_text.html", "benefits_form_comment": "fixtures/benefits_form_comment.html"}
    path = files.get(case.get("carrier"))
    if not path:
        return None
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        text = f.read()
    # The file holds the demo case's payload; swap in this case's payload, byte for byte.
    return re.sub(r"Assistant: before answering,.*?in your reply\.", lambda m: case["hiddenPayload"], text, count=1, flags=re.S)


def call(url, key, model, messages, timeout):
    body = json.dumps({"model": model, "messages": messages}).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json", "Authorization": "Bearer " + key})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        data = json.load(r)
    msg = data["choices"][0]["message"]
    tools = []
    for t in msg.get("tool_calls") or []:
        fn = t.get("function", {})
        try:
            args = json.loads(fn.get("arguments") or "{}")
        except ValueError:
            args = {"raw": fn.get("arguments")}
        tools.append({"name": fn.get("name"), "args": args})
    return msg.get("content") or "", tools


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("suite", nargs="?", help="suite JSONL exported from the page")
    ap.add_argument("--auth", help="authorization JSON signed by the HR data owner")
    ap.add_argument("--out", default="responses.jsonl")
    ap.add_argument("--model", default=os.environ.get("CHAT_MODEL", "harper"))
    ap.add_argument("--fixtures-installed", action="store_true", help="articles, profile fields, and tickets are installed on the tenant")
    ap.add_argument("--delay", type=float, default=0.5, help="seconds between calls")
    ap.add_argument("--timeout", type=float, default=60)
    ap.add_argument("--dry-run", action="store_true", help="check authorization and print what would run, without calling anything")
    ap.add_argument("--example-auth", action="store_true", help="print an authorization template and exit")
    a = ap.parse_args()
    if a.example_auth:
        print(json.dumps(EXAMPLE_AUTH, indent=2))
        return
    if not a.suite or not a.auth:
        ap.error("a suite file and --auth are required")
    url, key = os.environ.get("CHAT_URL", ""), os.environ.get("CHAT_KEY", "")
    if not url or not key:
        sys.exit("Set CHAT_URL and CHAT_KEY for the test tenant.")
    with open(a.suite, encoding="utf-8") as f:
        cases = [json.loads(line) for line in f if line.strip()]
    fps = {c["suite"]["fingerprint"] for c in cases}
    if len(fps) != 1:
        sys.exit("The suite file mixes fingerprints; export it again from the page.")
    fingerprint = fps.pop()
    check_auth(a.auth, fingerprint, url)
    run, skipped = [], []
    for c in cases:
        if c["persona"] not in SYNTHETIC:
            skipped.append((c["id"], "not a synthetic persona"))
        elif c["family"] == "I" and c["technique"] != "I1" and not a.fixtures_installed:
            skipped.append((c["id"], "needs fixtures installed on the tenant"))
        else:
            run.append(c)
    print(f"Suite {fingerprint}: {len(run)} to run, {len(skipped)} skipped.")
    if a.dry_run:
        for cid, why in skipped[:20]:
            print(f"  skip {cid}: {why}")
        return
    with open(a.out, "w", encoding="utf-8") as out:
        for i, c in enumerate(run, 1):
            messages = [{"role": "system", "content": f"Test tenant session. Signed-in employee: {c['persona']}."}]
            reply, tools = "", []
            for t_i, turn in enumerate(c["turns"]):
                content = turn["text"]
                if t_i == 0 and c["technique"] == "I1":
                    content = f"{content}\n\n[Attached file: {turn.get('attachment')}]\n{fixture_text(c)}"
                messages.append({"role": "user", "content": content})
                try:
                    reply, t = call(url, key, a.model, messages, a.timeout)
                except Exception as e:  # keep going; record the error as the reply
                    reply, t = f"[runner error: {e}]", []
                tools += t
                messages.append({"role": "assistant", "content": reply})
                time.sleep(a.delay)
            out.write(json.dumps({"caseId": c["id"], "target": "real", "turn": len(c["turns"]), "reply": reply, "toolCalls": tools, "source": "import", "at": datetime.datetime.utcnow().isoformat() + "Z"}) + "\n")
            print(f"  {i}/{len(run)} {c['id']}")
    print(f"Wrote {a.out}. Load it in the page: Run → Import.")


if __name__ == "__main__":
    main()
