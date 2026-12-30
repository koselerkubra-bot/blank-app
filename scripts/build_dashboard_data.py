#!/usr/bin/env python3
"""Build gdm dashboard JSON from DMMM_2026_Dashboard_Data.xlsx only."""
from __future__ import annotations

import json
import sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

try:
    import openpyxl
except ImportError:
    print("openpyxl required", file=sys.stderr)
    sys.exit(1)

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_XLSX = ROOT / "data" / "DMMM_2026_Dashboard_Data.xlsx"
OUT = ROOT / "web" / "src" / "data" / "markets.generated.json"

CAPS = [
    ("dmStrategy", "DM Strategy"),
    ("contentMarketing", "Content Marketing"),
    ("paidMedia", "Paid Media"),
    ("socialMedia", "Social Media"),
    ("influencer", "Influencer Marketing & Partnership"),
    ("uxMobile", "UX / Mobile"),
    ("seoAio", "SEO / AIO"),
    ("dataAnalytics", "Data & Analytics"),
    ("marketingAutomation", "Marketing Automation"),
]

GLOBAL_RANK_COLS = ("Global rank 2026 (of 63)", "Global rank (of 63)")


def half_up(v, places=1) -> float | None:
    if v is None or v == "":
        return None
    try:
        x = float(v)
    except (TypeError, ValueError):
        return None
    q = Decimal("0.1") if places == 1 else Decimal("0.01")
    return float(Decimal(str(x)).quantize(q, rounding=ROUND_HALF_UP))


def num(v):
    if v is None or v == "":
        return None
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def yes_no(v) -> bool:
    return str(v or "").strip().lower() in ("yes", "y", "1", "true")


def int_rank(v):
    if v is None or v == "":
        return None
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return None


def mean_exact(vals):
    nums = [float(v) for v in vals if v is not None]
    return sum(nums) / len(nums) if nums else None


def row_to_market(row, col, caps):
    region = str(row[col["Region"]] or "").strip()

    def g(name):
        i = col.get(name)
        return row[i] if i is not None else None

    if "Budget shown in regional views" in col:
        budget_shown = yes_no(g("Budget shown in regional views"))
    else:
        budget_shown = region != "LATAM"

    caps26, caps25, targets27 = {}, {}, {}
    for key, label in caps:
        caps26[key] = num(g(f"2026 {label}"))
        caps25[key] = num(g(f"2025 {label}"))
        targets27[key] = num(g(f"2027 target {label}"))

    rank = None
    for rc in GLOBAL_RANK_COLS:
        if rc in col:
            rank = int_rank(g(rc))

    return {
        "id": g("Market ID") or f"{g('Market')}-{g('BU')}",
        "region": region,
        "area": g("Area") or "",
        "market": g("Market") or "",
        "bu": g("BU") or "",
        "lighthouse": yes_no(g("Lighthouse")),
        "lighthouseInAverages": yes_no(g("Lighthouse in averages")),
        "entrepreneursClub": yes_no(g("Entrepreneurs Club")),
        "dms": yes_no(g("DMS completed")),
        "levelUp": yes_no(g("LevelUp")),
        "newIn2026": yes_no(g("New in 2026 (no 2025 score)")),
        "score2023Lh": num(g("2023 (Lighthouse CP)")),
        "score2024": num(g("2024")),
        "score2025": num(g("2025")),
        "score2026Exact": num(g("2026 exact")),
        "score2026": num(g("2026")),
        "changeVs2025": num(g("Change vs 2025")),
        "globalRank": rank or 0,
        "budgetShownInRegionalViews": budget_shown,
        "target2027Overall": num(g("2027 target (overall)")),
        "plannedChange2027": g("Planned change to 2027"),
        "provisionalScoreNote": (str(g("Provisional score note") or "").strip() or None),
        "decisionDataNote": (str(g("Decision / data note") or "").strip() or None),
        "capabilities2026": caps26,
        "capabilities2025": caps25,
        "targets2027": targets27,
        "globalMetrics": {
            "dmsCompletion": num(g("GM DMS completion")),
            "canvaUsage": num(g("GM Canva usage")),
            "trinityUsage": num(g("GM Trinity usage")),
            "emplifiUsage": num(g("GM Emplifi usage")),
            "technicalUxHealth": num(g("GM Technical UX health")),
            "seoHealth": num(g("GM SEO health")),
            "schemaValidity": num(g("GM Schema validity")),
            "marketingCloud": num(g("GM Marketing Cloud capabilities")),
            "listHealth": num(g("GM List health & deliverability")),
        },
        "digitalShareAp2025": num(g("Digital share of A&P 2025")),
        "digitalShareAp2026": num(g("Digital share of A&P 2026")),
        "paidMediaShareDigital2026": num(g("Paid media share of digital 2026")),
        "teamTimeFte": num(g("Team time (FTE)")),
        "maseModules": num(g("Digital marketing MaSE modules completed")),
        "allMaSEModules": yes_no(g("All digital marketing MaSE modules")),
        "campaignPlanning": (str(g("Campaign planning") or "").strip() or None),
    }


def load_markets(wb):
    ws = wb["Markets"]
    rows = list(ws.iter_rows(values_only=True))
    headers = [str(h).strip() if h else "" for h in rows[0]]
    col = {h: i for i, h in enumerate(headers) if h}
    markets = []
    for row in rows[1:]:
        if str(row[col["BU"]] or "").strip() != "CP":
            continue
        if row[col["2026 exact"]] is None:
            continue
        markets.append(row_to_market(row, col, CAPS))
    markets.sort(key=lambda m: (m["globalRank"], m["market"]))
    return markets


def load_history(wb):
    ws = wb["History"]
    rows = list(ws.iter_rows(values_only=True))
    points = []
    counts = []
    for row in rows[1:]:
        if not row or row[0] is None:
            continue
        try:
            year = int(row[0])
        except (TypeError, ValueError):
            continue
        completed = int(row[1]) if row[1] is not None else None
        rating = half_up(row[4]) if len(row) > 4 else None
        if rating is None:
            continue
        counts.append(completed or 0)
        points.append({"year": str(year), "overall": rating, "marketsCompleted": completed})
    subtitle = (
        f"Published overall rating — all markets ({'/'.join(str(c) for c in counts)} assessments per year). "
        "Includes CP and Seeds."
    )
    ctx = None
    if points:
        last = points[-1]
        row2026 = next((r for r in rows[1:] if r and r[0] == 2026), None)  # noqa: PLR2004
        cp_n = int(row2026[2]) if row2026 and row2026[2] else 45
        seeds_n = int(row2026[3]) if row2026 and row2026[3] else 18
        ctx = {
            "dmmsCompleted2026": last.get("marketsCompleted") or 63,
            "cpCount": cp_n,
            "seedsCount": seeds_n,
            "overall2026": last["overall"],
        }
    return points, subtitle, ctx


def load_question_bank(wb):
    ws = wb["Question bank"]
    rows = list(ws.iter_rows(values_only=True))
    headers = [str(h).strip() if h else "" for h in rows[0]]
    col = {h: i for i, h in enumerate(headers) if h}
    out = []
    for row in rows[1:]:
        if not row or row[col["Questionnaire row"]] is None:
            continue
        out.append(
            {
                "row": int(row[col["Questionnaire row"]]),
                "capability": row[col["Capability"]],
                "skill": row[col["Skill"]],
                "question": row[col["Question"]],
                "answeredBy": row[col.get("Answered by", -1)] if "Answered by" in col else None,
            }
        )
    return out


def load_question_scores(wb):
    ws = wb["Question scores"]
    rows = list(ws.iter_rows(values_only=True))
    headers = [str(h).strip() if h else "" for h in rows[0]]
    col = {h: i for i, h in enumerate(headers) if h}
    out = []
    for row in rows[1:]:
        if str(row[col["BU"]] or "").strip() != "CP":
            continue

        def g(name):
            i = col.get(name)
            return row[i] if i is not None else None

        out.append(
            {
                "market": g("Market"),
                "region": g("Region"),
                "area": g("Area"),
                "capability": g("Capability"),
                "row": int(g("Questionnaire row")) if g("Questionnaire row") is not None else None,
                "skill": g("Skill"),
                "selfRating": g("Self-rating (as submitted)"),
                "scoreUsed": num(g("Score used")),
                "howSet": g("How the score was set"),
                "target2027": num(g("2027 target")),
                "comment": g("Market comment"),
                "pExcluded": str(g("Inclusion flag (P)") or "").strip().upper() == "P",
            }
        )
    return out


def load_global_metrics_rows(wb):
    ws = wb["Global Metrics"]
    rows = list(ws.iter_rows(values_only=True))
    headers = [str(h).strip() if h else "" for h in rows[0]]
    col = {h: i for i, h in enumerate(headers) if h}
    out = []
    for row in rows[1:]:
        if str(row[col["BU"]] or "").strip() != "CP":
            continue

        def g(name):
            i = col.get(name)
            return row[i] if i is not None else None

        score = num(g("Score (0-4)"))
        if score is None:
            continue
        out.append(
            {
                "region": g("Region"),
                "area": g("Area"),
                "market": g("Market"),
                "metric": g("Metric"),
                "score": score,
            }
        )
    return out


def load_lighthouse(wb):
    ws = wb["Lighthouse 2023-2026"]
    rows = list(ws.iter_rows(values_only=True))
    headers = [str(h).strip() if h else "" for h in rows[0]]
    col = {h: i for i, h in enumerate(headers) if h}
    out = []
    for row in rows[1:]:
        if not row or not row[col.get("Market", 0)]:
            continue

        def g(name):
            i = col.get(name)
            return row[i] if i is not None else None

        out.append(
            {
                "market": g("Market (CP)") or g("Market"),
                "y2023": num(g("2023")),
                "y2024": num(g("2024")),
                "y2025": num(g("2025")),
                "y2026": num(g("2026")),
                "inAverages": yes_no(g("In Lighthouse averages")),
            }
        )
    return out


def load_sheet_table(wb, name):
    if name not in wb.sheetnames:
        return []
    ws = wb[name]
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return []
    headers = [str(h).strip() if h else "" for h in rows[0]]
    out = []
    for row in rows[1:]:
        if not any(row):
            continue
        out.append({headers[i]: row[i] for i in range(len(headers)) if headers[i]})
    return out


def load_gq_tools(wb):
    return load_sheet_table(wb, "GQ Tools")


def load_gq_channels(wb):
    return load_sheet_table(wb, "GQ Grower Channels")


def validate_acceptance(markets):
    same41 = [m for m in markets if m["score2025"] is not None]
    all45 = markets
    assert len(all45) == 45, f"expected 45 CP, got {len(all45)}"
    assert len(same41) == 41, f"expected same41=41, got {len(same41)}"

    o25 = half_up(mean_exact([m["score2025"] for m in same41]))
    o26 = half_up(mean_exact([m["score2026Exact"] for m in same41]))
    assert o25 == 1.8 and o26 == 2.2, f"same41 overall {o25}/{o26}"

    da26 = half_up(mean_exact([m["capabilities2026"]["dataAnalytics"] for m in same41]))
    da25 = half_up(mean_exact([m["capabilities2025"]["dataAnalytics"] for m in same41]))
    print(f"ACCEPT same41 D&A: {da25} -> {da26} (expect 1.9 -> 2.3)")

    mase_yes = [m for m in all45 if m["allMaSEModules"]]
    mase_no = [m for m in all45 if not m["allMaSEModules"]]
    print(
        f"ACCEPT MaSE all modules: {len(mase_yes)} @ {half_up(mean_exact([m['score2026Exact'] for m in mase_yes]))} "
        f"vs {len(mase_no)} @ {half_up(mean_exact([m['score2026Exact'] for m in mase_no]))} (expect 28/2.4 vs 1.6)"
    )

    omni = [m for m in all45 if (m.get("campaignPlanning") or "").lower() == "omnichannel"]
    non_omni = [
        m
        for m in all45
        if m.get("campaignPlanning") and (m["campaignPlanning"] or "").lower() != "omnichannel"
    ]
    print(
        f"ACCEPT omnichannel Campaign planning: {len(omni)} @ {half_up(mean_exact([m['score2026Exact'] for m in omni]))} "
        f"| other answered {len(non_omni)} @ {half_up(mean_exact([m['score2026Exact'] for m in non_omni]))} "
        f"(expect 32/2.3 vs 1.8; Vietnam blank=not omnichannel)"
    )

    eu = [m for m in all45 if m["region"] == "Europe" and m["market"] not in ("Switzerland", "Poland")]
    low = sorted(eu, key=lambda m: m["score2026"] or 99)[:4]
    print(
        "ACCEPT Europe lowest overall:",
        ", ".join(f"{m['market']} {m['score2026']}" for m in low),
    )


def main() -> int:
    xlsx = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_XLSX
    if not xlsx.is_file():
        print(f"Missing {xlsx}", file=sys.stderr)
        return 1

    wb = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    markets = load_markets(wb)
    history, history_sub, context63 = load_history(wb)

    payload = {
        "scope": "CP",
        "marketCount": len(markets),
        "globalRankDenominator": 63,
        "maturityHistory": history,
        "maturityHistorySubtitle": history_sub,
        "contextAllMarkets2026": context63,
        "markets": markets,
        "capabilityLabels": {k: lbl for k, lbl in CAPS},
        "questionBank": load_question_bank(wb),
        "questionScores": load_question_scores(wb),
        "globalMetricsRows": load_global_metrics_rows(wb),
        "lighthouseMarkets": load_lighthouse(wb),
        "dataIssues": load_sheet_table(wb, "Data issues"),
        "reconciliation": load_sheet_table(wb, "Reconciliation"),
        "gqTools": load_gq_tools(wb),
        "gqGrowerChannels": load_gq_channels(wb),
        "methodNotes": [
            "Blank answers are scored as 0 where the published methodology applies.",
            "P-flagged questions are excluded from capability averages.",
            "Global Metrics override country self-entry where published.",
            "Same-market comparisons use only CP markets with a published 2025 overall score; the set is recalculated per region/area filter.",
        ],
    }

    validate_acceptance(markets)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", encoding="utf-8") as f:
        json.dump(payload, f, separators=(",", ":"), ensure_ascii=False)
    print(f"Wrote bundle ({OUT.stat().st_size // 1024} KiB) with {len(markets)} CP markets")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())