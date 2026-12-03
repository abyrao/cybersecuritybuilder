# Created by Aby Rao · Cybersecurity Builder · https://github.com/abyrao/cybersecuritybuilder
"""BC-08 reference model: SOC 2 and ISO 27001 control coverage heatmap, by business unit.
10 control areas × 6 fictional business units: last test cycle results, audit scope under each framework, controls
run centrally by Corporate IT and inherited by the units, and the business context (ARR, customers asking for reports).
The SOC 2 criteria and ISO/IEC 27001:2022 Annex A references are real identifiers; every unit, number, and person is fictional.
Writes data/coverage.json and data/expected.json.

Usage: python3 tools/reference_model.py data
"""
import json, math, sys

R1 = lambda x: math.floor(x * 10 + 0.5) / 10
pct = lambda p, t: R1(100 * p / t) if t else 0.0

AREAS = [  # id, name, SOC 2 criteria, ISO 27001 Annex A, run centrally by Corporate IT
    ("ACC", "Access control", "CC6.1–CC6.3", "A.5.15–A.5.18, A.8.2–A.8.5", True),
    ("HRS", "People security and training", "CC1.4, CC2.2", "A.6.1–A.6.3", True),
    ("VEN", "Vendor management", "CC9.2", "A.5.19–A.5.22", True),
    ("CHG", "Change management", "CC8.1", "A.8.32", False),
    ("LOG", "Logging and monitoring", "CC7.2", "A.8.15–A.8.16", False),
    ("VUL", "Vulnerability management", "CC7.1", "A.8.8", False),
    ("INC", "Incident response", "CC7.3–CC7.5", "A.5.24–A.5.27", False),
    ("BCK", "Backup and recovery", "A1.2–A1.3", "A.8.13, A.5.30", False),
    ("ENC", "Encryption", "CC6.7", "A.8.24", False),
    ("AST", "Asset management", "CC6.1", "A.5.9", False),
]
# id, name, ARR ($M), customers, customers who asked for a SOC 2 or ISO report last quarter, in SOC 2 scope, in ISO scope, inherits central controls, note
UNITS = [
    ("CORE", "Core Platform", 42.0, 1240, 210, True, True, True, ""),
    ("PAY", "Payments", 28.5, 610, 160, True, True, True, ""),
    ("PORT", "Customer Portal", 18.0, 1900, 95, True, False, True, ""),
    ("DATA", "Data and Analytics", 9.5, 340, 40, True, False, True, ""),
    ("LEDG", "Ledgerly (acquired Jun 2026)", 17.0, 520, 118, False, False, False, "Runs its own identity provider, HR system, and vendor list"),
    ("CORP", "Corporate IT (shared)", 0.0, 0, 0, True, True, False, "Runs the central controls the other units inherit"),
]
# passed/tests from the last test cycle, per unit and area (central areas for inheriting units come from CORP)
TESTS = {
    "CORP": dict(ACC=(5, 8), HRS=(9, 10), VEN=(7, 10), CHG=(10, 10), LOG=(9, 10), VUL=(8, 10), INC=(9, 10), BCK=(10, 10), ENC=(10, 10), AST=(8, 10)),
    "CORE": dict(CHG=(10, 10), LOG=(9, 10), VUL=(9, 10), INC=(9, 10), BCK=(9, 10), ENC=(10, 10), AST=(9, 10)),
    "PAY": dict(CHG=(10, 10), LOG=(10, 10), VUL=(10, 10), INC=(9, 10), BCK=(10, 10), ENC=(10, 10), AST=(10, 10)),
    "PORT": dict(CHG=(8, 10), LOG=(7, 10), VUL=(6, 10), INC=(9, 10), BCK=(9, 10), ENC=(9, 10), AST=(7, 10)),
    "DATA": dict(CHG=(9, 10), LOG=(8, 10), VUL=(8, 10), INC=(8, 10), BCK=(7, 10), ENC=(10, 10), AST=(6, 10)),
    "LEDG": dict(ACC=(4, 10), HRS=(6, 10), VEN=(3, 10), CHG=(5, 10), LOG=(4, 10), VUL=(6, 10), INC=(5, 10), BCK=(8, 10), ENC=(9, 10), AST=(3, 10)),
}
BANDS = [(90, "strong"), (75, "ok"), (60, "weak"), (0, "failing")]
EXCEPTIONS_NOTE = {("CORP", "ACC"): "Quarterly access review missed in Q2 and Q3"}


def band(p):
    return next(b for cut, b in BANDS if p >= cut)


def main(out):
    cells = {}
    for (uid, name, arr, cust, req, soc, iso, inh, note) in UNITS:
        for (aid, aname, s, i, central) in AREAS:
            src = "CORP" if (central and inh) else uid
            p, t = TESTS[src][aid]
            cells[uid + "|" + aid] = dict(unit=uid, area=aid, passed=p, tests=t, pct=pct(p, t), band=band(pct(p, t)), source=src, soc2=soc, iso=iso)
    per_unit = {}
    for (uid, name, arr, cust, req, soc, iso, inh, note) in UNITS:
        cs = [c for c in cells.values() if c["unit"] == uid]
        P, T = sum(c["passed"] for c in cs), sum(c["tests"] for c in cs)
        per_unit[uid] = dict(readiness=pct(P, T), passed=P, tests=T, below70=sum(1 for c in cs if c["pct"] < 70), failing=sum(1 for c in cs if c["band"] == "failing"),
                             inherited=sum(1 for c in cs if c["source"] != uid))
    per_area = {}
    for (aid, aname, s, i, central) in AREAS:
        cs = [c for c in cells.values() if c["area"] == aid]
        per_area[aid] = dict(low_units=sum(1 for c in cs if c["pct"] < 70), worst=min(c["pct"] for c in cs))
    total_arr = sum(u[2] for u in UNITS)
    exp = dict(created_by="Aby Rao", cells={k: [v["pct"], v["band"], v["source"]] for k, v in cells.items()}, per_unit=per_unit, per_area=per_area,
               soc2_cells=sum(1 for c in cells.values() if c["soc2"]), iso_cells=sum(1 for c in cells.values() if c["iso"]),
               arr_total=total_arr, arr_outside_soc2=sum(u[2] for u in UNITS if not u[5]), arr_outside_soc2_pct=pct(sum(u[2] for u in UNITS if not u[5]), total_arr),
               arr_outside_iso=sum(u[2] for u in UNITS if not u[6]), requests_total=sum(u[4] for u in UNITS),
               requests_outside_soc2=sum(u[4] for u in UNITS if not u[5]),
               acc_low_rows=sum(1 for c in cells.values() if c["area"] == "ACC" and c["source"] == "CORP" and c["pct"] < 70))
    data = dict(created_by="Aby Rao", as_of="2026-12-02", cycle="Q3 2026 control test cycle", areas=[dict(id=a[0], name=a[1], soc2=a[2], iso=a[3], central=a[4]) for a in AREAS],
                units=[dict(id=u[0], name=u[1], arr=u[2], customers=u[3], report_requests=u[4], soc2=u[5], iso=u[6], inherits=u[7], note=u[8]) for u in UNITS],
                tests={u: {a: list(v) for a, v in t.items()} for u, t in TESTS.items()}, bands=[dict(min=c, band=b) for c, b in BANDS],
                notes={k[0] + "|" + k[1]: v for k, v in EXCEPTIONS_NOTE.items()})
    for nm, obj in (("coverage", data), ("expected", exp)):
        with open(f"{out}/{nm}.json", "w") as fh:
            json.dump(obj, fh, indent=1); fh.write("\n")
    for k, v in per_unit.items(): print(k, v)
    print({k: exp[k] for k in ("soc2_cells", "iso_cells", "arr_total", "arr_outside_soc2", "arr_outside_soc2_pct", "arr_outside_iso", "requests_total", "requests_outside_soc2", "acc_low_rows")})
    print(per_area)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data")
