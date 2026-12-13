# Changelog

All notable changes to **Pressure on the Baltic** (`eutrophication`) are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- **Data sources & glossary** popup (header button, icon-only on mobile) with a switcher between:
  - **Data sources:** data used per layer, how to read the numbers (app vs HELCOM trend), and linked references, including the HELCOM Eutrophication Assessment Manual and both HOLAS 3 records (N and P).
  - **Glossary:** the former glossary popup; its duplicate sources section is gone.
- Light/dark switcher on the intro landing page, synced with the Settings popup (`eutrophication.theme`).
- **Scale** dropdown in the dock: the colour scale for the active view (full width of the dropdown) and, in the inputs view, the data component (normalized, actual, rivers, direct, atmosphere).
- Timeline rail coloured per year with the map's colour for the Baltic-wide change vs 1997–2003 (current N/P and component).
- Floating **re-centre** button that appears only after the map is zoomed or panned.
- On mobile, tapping a basin or unit shows its tooltip with a **Show details** button that opens the detail popup.

### Changed
- Dock layout:
  - top row: Nitrogen / Phosphorus switcher (full names on every screen size), with Scale in the status views;
  - the timeline (inputs view) spans the full dock width;
  - Catchments / Rivers as toggle buttons (active when visible) in their own row, with a line above; Scale sits at the right of that row in the inputs view;
  - status views: Catchments and Rivers take half the width each, then a line and a full-width scope switcher (all / open sea / coastal).
- Dock width capped at 740 px and centred, as in the el-nino app.
- Baltic-wide chart panel shows only on desktop (hidden at tablet width and below, so it never stacks under the dock).
- Basin and unit details open in the design-system popup; data and comparison rows are separated by thin lines and the basin chart sits on a design-system card.
- Map hover tooltips (basin, unit, catchment) restyled as header, divider and icon-label/value rows with mono values.
- The map fits the Baltic itself: turning on catchments no longer zooms out. On mobile the map zooms in up to 1.5× past the width fit, capped by the height.
- The landing-page map reframes when the window is resized.
- Landing page: the half you're not hovering fades towards the page background (lighter in light mode, darker in dark mode), text included; intro colours come from design-system tokens.
- After choosing N or P on the intro, the year readout rises in while the halves fade out (no more empty-map moment).
- Smaller element names on the landing page on phones, so "Phosphorus" no longer clips.
- Map colours are built from design-system colour tokens and follow the active theme; hovering outlines a basin or unit in the accent colour.
- `@kmd/design-system`:
  - `DropdownComponent` options take a `description`, shown as grey secondary text below the label (used by the view switcher);
  - `ButtonComponent` toggle variant exposes `aria-pressed`;
  - `TooltipComponent` keeps itself inside the viewport, with the dock's edge gap from every side;
  - `TimelineSliderComponent`: first and last marker labels stay inside the slider, and the track takes the full width when no action button is projected.

### Removed
- Prev / play / next buttons, year playback and the current-year readout; the year is chosen on the timeline.
- "Data: HELCOM" lines, the HELCOM / HOLAS badges and the separate glossary button in the dock (all covered by the sources & glossary popup).
- "Click a basin to see its series" / "Click a unit to see details" hints, and the "2016–2021" label in the status views (the view's note explains the period).
- Floating detail card next to the map (replaced by the popup).

### Fixed
- Dark-mode overrides on the intro screen never applied (a `:root` selector inside component styles is scoped by Angular and can't match).
- Faint border around the intro halves.
- Sources popup text sizes (its inline SCSS wasn't compiled).
- The intro no longer puts keyboard focus on the light-mode button when the page opens.
- Timeline year labels drifting off their dots (in `@kmd/design-system`).
- Tooltips clipped by the screen edge.
