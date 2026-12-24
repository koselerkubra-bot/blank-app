# DMMM 2026 Executive Dashboard

Private GDM web dashboard for **CP markets only** in the 2026 DMMM consolidated results (Seeds rows excluded).

## Stack

- **React + TypeScript + Vite** in the `web/` folder
- **Tailwind CSS** and **Recharts** for charts and layout
- Data shipped as minified `web/src/data/markets.generated.json` (no raw xlsx in git)

## Run locally

```bash
cd web
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Refresh data from Excel

The generator reads the consolidated workbook (Markets sheet, `In 2026 results` = Yes) and writes JSON for the app.

**Default path** (Project store on a Cloud Agent VM):

`/cursor/stores/self/dmmm_2026/DMMM_2026_all_markets_consolidated.xlsx`

From the repo root:

```bash
# optional: point at your copy of the file
export DMMM_XLSX_PATH="/path/to/DMMM_2026_all_markets_consolidated.xlsx"
python3 scripts/generate_markets_json.py
```

Or pass the path as the first argument:

```bash
python3 scripts/generate_markets_json.py ~/Downloads/DMMM_2026_all_markets_consolidated.xlsx
```

Then restart the dev server or run `npm run build` inside `web/`.

`npm run build` runs `prebuild`, which calls the script when the xlsx is present; in CI it keeps the committed JSON if the file is missing.

## Publish

The deployable app lives in **`web/`** (not the repo root). Publishing must use `project_dir: "web"` and slug **`dmmm-2026`**.

1. `cd web && npm run build` must succeed (committed `src/data/markets.generated.json` is used on the host; Python/xlsx is optional).
2. In Grok Build, confirm the **private** publish proposal when prompted (only you can open the live URL after sign-in).

The app is **private** (GDM / owner sign-in only).

## Confidentiality

**INTERNAL USE ONLY — GDM.** Do not commit the raw consolidated `.xlsx` to this repository.

## Reporting regions

Regional comparison charts treat **India** as its own reporting region (India CP). **AMEA** aggregates exclude India; other AMEA areas (ASIA, AME, Russia & Kazakhstan, etc.) stay in AMEA.

The **Top region** KPI uses **geographic** regions (`Europe`, `AMEA`, `LATAM`, …) so a single-market slice does not outrank multi-market regions (e.g. Brazil ~2.8 avg vs India alone ~3.3).

## Flagship programme icons

Official GDM flagship icons live under `web/public/flagship/` (sourced from the GDM flagship logos pack):

| Programme | File |
|-----------|------|
| Lighthouse | `lighthouse.svg` (`…DM Lighthouses ICON.svg`) |
| DM Entrepreneurs Club | `entrepreneurs-club.svg` |
| DMS completed | `dms.svg` (`…DMS ICON.svg`) |
| LevelUp | `levelup.svg` (`…LevelUP ICON.svg`) |