# Pressure on the Baltic — Nutrient Inputs & Eutrophication Map

[![Deploy to GitHub Pages](https://github.com/kmd-labs/eutrophication/actions/workflows/deploy.yml/badge.svg)](https://github.com/kmd-labs/eutrophication/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-eutrophication.kmd--labs.org-ff6a2e?style=for-the-badge&logo=google-chrome&logoColor=white)](https://eutrophication.kmd-labs.org/)
[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![D3](https://img.shields.io/badge/D3-7-F9A03C?style=for-the-badge&logo=d3.js&logoColor=white)](https://d3js.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

An interactive geovisualization of **nitrogen and phosphorus inputs to the Baltic Sea** and the resulting **eutrophication status** of its basins, based on open **HELCOM** data. Built with **Angular 21**, **D3** and the shared KMD design system.

🔗 **Explore Live Demo:** [https://eutrophication.kmd-labs.org/](https://eutrophication.kmd-labs.org/)

---

## 🌊 Key Features

- **Guided intro**:
  - Split-screen entry where you choose a nutrient (nitrogen or phosphorus), followed by an animated run through 1995–2023 that shows how each basin's load changed against the 1997–2003 reference period.
  - *Skip* at any time, or replay it from the Settings popup (*Restart the intro*). Restarting also resets the map to a clean state with the catchment and river layers hidden.

- **Three views** (top-right view switcher):
  - **Nutrient inputs 1995–2023** — annual load to the 7 Baltic basins in tonnes per year, with change versus the 1997–2003 mean. Switch between normalized, actual, waterborne (rivers and direct) and atmospheric components, and between all / open sea / coastal scope.
  - **Status: EQRS class (HOLAS 3)** — High / Good / Moderate / Poor / Bad classification per assessment unit, 2016–2021.
  - **Status: ER ratio (HOLAS 3)** — eutrophication ratio (concentration / threshold) per assessment unit, 2016–2021.

- **Interactive map**:
  - Conic equal-area projection with d3-zoom pan and zoom, and a level-of-detail swap between simplified and full HOLAS 3 unit geometry.
  - Detail cards per basin or assessment unit with the underlying numbers, a 1995–2023 series chart and a nitrogen / phosphorus comparison.

- **Catchments & rivers layers**:
  - Optional reference layers: 1,579 catchments draining to the Baltic and the river network with mean discharge, with drainage divides between the 7 basins' catchments.
  - Hovering a catchment shows area, mean discharge, river length and countries; basin cards list the largest rivers.

- **Timeline & dock controls**:
  - Year slider with play / pause, indicator switcher (N / P), data component and scope selectors, and an EQRS / ER legend.

- **Data sources & glossary**:
  - Built-in popup with data provenance, how to read the numbers, references, and a searchable glossary of eutrophication terms (ES, ET, ER, EQR, EQRS, TC).

- **Bilingual & responsive**:
  - English and Polish with zero hardcoded strings and automatic `localStorage` persistence, light theme by default, and mobile / tablet / desktop layouts.

---

## 🏗️ Architecture & Component Design

The codebase follows modern Angular standalone component architecture with reactive state management powered by **Angular Signals**:

```
src/
├── styles.scss                   # Global tokens, resets and typography
├── index.html                    # HTML entry point
├── main.ts                       # Application bootstrap
├── design-system/                # Git submodule for KMD Design System (@kmd/design-system)
├── app/
│   ├── app.component.ts|html|scss# Root shell: header, view switcher, dock, splash
│   ├── core/
│   │   └── i18n/                 # en.ts, pl.ts, i18n.service.ts, i18n.types.ts
│   └── baltic/
│       ├── baltic-state.service.ts   # Centralized reactive state (view, year, indicator, layers, intro phase)
│       ├── baltic-data.service.ts    # Loads and indexes inputs, HOLAS 3 attributes and geometry
│       ├── unpack.ts                 # Decoder for the packed unit geometry
│       ├── baltic-map.component.*    # SVG units and labels, canvas land / catchments / rivers, zoom, intro choreography
│       ├── baltic-dock.component.*   # Bottom dock: timeline, legend, layers dropdown
│       ├── intro.component.*         # Split-screen nutrient chooser and intro readout
│       ├── detail-card.component.*   # Basin / unit / catchment detail card
│       ├── series-chart.component.ts # 1995–2023 series chart
│       ├── sources.component.*       # Data sources popup
│       └── glossary.component.ts     # Searchable glossary
└── assets/
    └── data/
        ├── inputs.json               # HELCOM nutrient inputs by basin and year
        ├── attr.json                 # HOLAS 3 assessment attributes
        ├── unit-basin.json           # Assessment unit → basin mapping
        ├── units.pack.json           # Packed full unit geometry
        ├── units.ov.pack.json        # Packed simplified overview geometry
        ├── land.json                 # Land outlines
        ├── catchments.json           # HydroBASINS catchments
        └── rivers.json               # HydroRIVERS river network
```

---

## 🎨 Design System

UI styling, primitives and services come from the shared [`kmd-labs/design-system`](https://github.com/kmd-labs/design-system), projected into `src/design-system` as a Git submodule. The app follows the KMD conventions described in [`AGENTS.md`](AGENTS.md): full-viewport visualization, a three-zone floating HUD (brand and language top-left, view switcher top-right, controls in the bottom dock), `Inter` typography and a single source of truth for breakpoints.

---

## 🔬 Data & Methodology

| Layer | Dataset | Provider | Period |
| :--- | :--- | :--- | :--- |
| Nutrient inputs N and P, river flow | HELCOM core indicator: Inputs of nutrients (N and P) to the sub-basins | HELCOM; PLC data; EMEP MSC-W deposition | 1995–2023 |
| Eutrophication status N and P | HELCOM HOLAS 3 Dataset (2023), Total Nitrogen and Total Phosphorus indicators (CC-BY) | HELCOM | assessment 2016–2021 |
| Assessment units | HELCOM HOLAS 3 assessment units, level 4b | HELCOM | — |
| River catchments | HydroBASINS v1c, via [`kmd-labs/watershed`](https://github.com/kmd-labs/watershed) | WWF HydroSHEDS (Lehner & Grill 2013) | — |
| River network | HydroRIVERS v1.0; WaterGAP mean flows | WWF HydroSHEDS | 1971–2000 |

- **Change vs reference:** each year's input is compared with the 1997–2003 mean. HELCOM's official figures are trend-based and are the ones to cite; the app's year-over-reference percentages can differ slightly.
- **Status classes:** EQRS ≥ 0.8 High · 0.6–0.8 Good · 0.4–0.6 Moderate · 0.2–0.4 Poor · < 0.2 Bad. The target is achieved at EQRS ≥ 0.6. ER = ES / ET (concentration over threshold).
- **Units to basins:** HOLAS 3 assessment units are grouped into the 7 basins by their `level_2` field.
- **Known data caveats** (atmospheric phosphorus deposition being a constant estimate, and the 1995–2023 phosphorus sheet layout) are documented in the in-app *Data sources & glossary* popup.

---

## 💻 Local Development

### Prerequisites
- Node.js version 20+ (Node 22 LTS recommended)
- npm 10+

### Setup & Run
```bash
# Clone the repository with submodules
git clone --recurse-submodules https://github.com/kmd-labs/eutrophication.git
cd eutrophication

# Install dependencies
npm install

# Start local development server (runs on http://localhost:4200/)
npm start

# Production build
npm run build

# Production build with GitHub Pages base-href
npm run build:gh-pages

# Regenerate the OpenGraph preview image
npm run build:og
```

If you cloned without `--recurse-submodules`, run `git submodule update --init`.

### Docker
```bash
docker build -t eutrophication .
docker run --rm -p 8080:80 eutrophication
```

---

## 🚀 Continuous Deployment (GitHub Actions)

Deployments to GitHub Pages are automated via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. **Trigger:** Pushes to `main`, every 6 hours, repository dispatch (`design-system-updated`), or manual `workflow_dispatch`.
2. **Build Stage:** Runs on `ubuntu-latest`, updates the design-system submodule, builds the OpenGraph image and compiles the application with `npm run build:gh-pages` (`--base-href /eutrophication/`), then uploads static assets via `actions/upload-pages-artifact@v3`. Skipped for private repositories.
3. **Deploy Stage:** Publishes to GitHub Pages with `actions/deploy-pages@v4`.

[`.github/workflows/sync-design-system.yml`](.github/workflows/sync-design-system.yml) keeps the design-system submodule up to date, and [`.github/workflows/generate-og.yml`](.github/workflows/generate-og.yml) can regenerate the social preview image on demand.

---

## 📄 Acknowledgements

Data © HELCOM (HOLAS 3 under CC-BY) and WWF HydroSHEDS. Built by [KMD Labs](https://kmd-labs.org).
