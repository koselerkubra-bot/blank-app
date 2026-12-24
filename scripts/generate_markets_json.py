#!/usr/bin/env python3
"""Generate src/data/markets.generated.json from consolidated xlsx."""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

try:
    import openpyxl
except ImportError:
    print("openpyxl required: pip install openpyxl", file=sys.stderr)
    sys.exit(1)

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_XLSX = Path(
    os.environ.get(
        "DMMM_XLSX_PATH",
        "/cursor/stores/self/dmmm_2026/DMMM_2026_all_markets_consolidated.xlsx",
    )
)
OUT = ROOT / "web" / "src" / "data" / "markets.generated.json"

CAPS = [
    ("dmStrategy", "DM Strategy"),
    ("contentMarketing", "Content Marketing"),
    ("paidMedia", "Paid Media"),
    ("socialMedia", "Social Media"),
    ("influencer", "Influencer Mkt & Partnership"),
    ("uxMobile", "UX / Mobile"),
    ("seoAio", "SEO / AIO"),
    ("dataAnalytics", "Data & Analytics"),
    ("marketingAutomation", "Marketing Automation"),
]


def num(v):
    if v is None or v == "":
        return None
    try:
        return round(float(v), 4) if isinstance(v, (int, float)) else float(v)
    except (TypeError, ValueError):
        return None


def yes_no(v) -> bool:
    return str(v or "").strip().lower() in ("yes", "y", "1", "true")


def main() -> int:
    xlsx = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_XLSX
    if not xlsx.is_file():
        fallback = ROOT / "web" / "src" / "data" / "markets.generated.json"
        if fallback.is_file():
            print(f"xlsx not found at {xlsx}; keeping existing {fallback}")
            return 0
        print(f"Missing xlsx: {xlsx}", file=sys.stderr)
        return 1

    wb = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    ws = wb["Markets"]
    rows = list(ws.iter_rows(values_only=True))
    headers = [str(h).strip() if h else "" for h in rows[0]]
    col = {h: i for i, h in enumerate(headers) if h}

    def g(row, name):
        i = col.get(name)
        return row[i] if i is not None else None

    markets = []
    for row in rows[1:]:
        if not g(row, "In 2026 results") or str(g(row, "In 2026 results")).strip() != "Yes":
            continue
        bu = str(g(row, "BU") or "").strip()
        if bu != "CP":
            continue
        caps26 = {}
        caps25 = {}
        targets27 = {}
        for key, label in CAPS:
            caps26[key] = num(g(row, f"2026 {label}"))
            caps25[key] = num(g(row, f"2025 {label}"))
            targets27[key] = num(g(row, f"2027 target {label}"))

        markets.append(
            {
                "id": f"{g(row, 'Market')}-{g(row, 'BU')}",
                "region": g(row, "Region") or "",
                "area": g(row, "Area") or "",
                "market": g(row, "Market") or "",
                "bu": g(row, "BU") or "",
                "lighthouse": yes_no(g(row, "Lighthouse")),
                "entrepreneursClub": yes_no(g(row, "Entrepreneurs Club")),
                "dms": yes_no(g(row, "DMS completed")),
                "levelUp": yes_no(g(row, "LevelUp")),
                "score2023Lh": num(g(row, "2023 (Lighthouse CP only)")),
                "score2024": num(g(row, "2024")),
                "score2025": num(g(row, "2025")),
                "score2026Exact": num(g(row, "2026 (exact)")),
                "score2026": num(g(row, "2026 (1 decimal)")),
                "changeVs2025": num(g(row, "Change vs 2025")),
                "globalRank": 0,
                "target2027Overall": num(g(row, "2027 target (overall)")),
                "capabilities2026": caps26,
                "capabilities2025": caps25,
                "targets2027": targets27,
                "globalMetrics": {
                    "dmsCompletion": num(g(row, "GM DMS completion")),
                    "canvaUsage": num(g(row, "GM Canva usage")),
                    "trinityUsage": num(g(row, "GM Trinity usage")),
                    "emplifiUsage": num(g(row, "GM Emplifi usage")),
                    "technicalUxHealth": num(g(row, "GM Technical UX health")),
                    "seoHealth": num(g(row, "GM SEO health")),
                    "schemaValidity": num(g(row, "GM Schema validity")),
                    "marketingCloud": num(g(row, "GM Marketing Cloud capabilities")),
                    "listHealth": num(g(row, "GM List health & deliverability")),
                },
                "paidMediaShareDigital2026": num(g(row, "Paid media share of digital 2026")),
                "teamTimeFte": num(g(row, "Team time (FTE)")),
                "maseModules": num(g(row, "Digital marketing MaSE modules completed")),
                "campaignPlanning": str(g(row, "Campaign planning") or "").strip() or None,
                "agencies": str(g(row, "Agencies") or "").strip() or None,
                "toolsUsed": str(g(row, "Tools used") or "").strip() or None,
                "topGrowerChannels": str(g(row, "Top grower channels") or "").strip() or None,
                "notes": str(g(row, "Notes") or "").strip() or None,
            }
        )

    markets.sort(
        key=lambda m: (
            -(m["score2026Exact"] if m["score2026Exact"] is not None else -1),
            m["market"] or "",
        )
    )
    for i, m in enumerate(markets, start=1):
        m["globalRank"] = i

    ref_ws = wb["Reference"]
    ref_rows = list(ref_ws.iter_rows(values_only=True))
    ref_headers = [str(h).strip() if h else "" for h in ref_rows[0]]
    reference = []
    for row in ref_rows[1:]:
        if not row or not row[0]:
            continue
        entry = {
            ref_headers[i]: row[i]
            for i in range(len(ref_headers))
            if ref_headers[i] and "A&P" not in ref_headers[i]
        }
        for drop in list(entry.keys()):
            if "A&P" in drop:
                del entry[drop]
        reference.append(entry)

    payload = {
        "generatedFrom": str(xlsx),
        "scope": "CP",
        "marketCount": len(markets),
        "markets": markets,
        "reference": reference,
        "capabilityLabels": {k: lbl for k, lbl in CAPS},
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    with OUT.open("w", encoding="utf-8") as f:
        json.dump(payload, f, separators=(",", ":"), ensure_ascii=False)
    print(f"Wrote {len(markets)} markets to {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())