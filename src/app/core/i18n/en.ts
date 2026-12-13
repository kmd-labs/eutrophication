import { Dict } from './i18n.types';

export const EN: Dict = {
  htmlLang: 'en',
  docTitle: 'KMD | Pressure on the Baltic',
  langName: 'English',
  settingsTitle: 'Settings',
  themeLabel: 'Appearance',
  themeLight: 'Light',
  themeDark: 'Dark',
  changeLanguage: 'Language',
  chooseView: 'View',
  stageAriaLabel: 'Baltic Sea map: nutrient inputs to basins and eutrophication status',
  glossary: 'Glossary',
  glossaryDesc: '',
  close: 'Close',
  loadingGeometry: 'Loading geometry…',
  loadFail: 'Could not load the geometry.',
  appName: 'Pressure on the Baltic',
  ind: {
    N: 'Nitrogen',
    P: 'Phosphorus'
  },
  indLong: {
    N: 'Total nitrogen',
    P: 'Total phosphorus'
  },
  indLabel: 'Indicator',
  reset: 'Re-centre map',
  slider: 'Year',
  views: {
    inputs: [
      'Nutrient inputs 1995–2023',
      'Load to basins, change vs 1997–2003'
    ],
    eqrs: [
      'Status: EQRS class (HOLAS 3)',
      'Aggregate assessment 2016–2021'
    ],
    er: [
      'Status: ER ratio (HOLAS 3)',
      'Concentration / threshold, 2016–2021'
    ]
  },
  comp: {
    norm: 'Normalized',
    total: 'Actual',
    water: 'Rivers & direct',
    air: 'Atmosphere'
  },
  compLong: {
    norm: 'Normalized total input (water + air)',
    total: 'Actual total input (water + air)',
    water: 'Waterborne input (rivers + direct), actual',
    air: 'Atmospheric deposition, actual'
  },
  scope: {
    all: 'All',
    os: 'Open sea',
    coast: 'Coastal'
  },
  basins: {
    BOB: 'Bothnian Bay',
    BOS: 'Bothnian Sea',
    BAP: 'Baltic Proper',
    GUF: 'Gulf of Finland',
    GUR: 'Gulf of Riga',
    DS: 'Danish Straits',
    KAT: 'Kattegat',
    BAS: 'Baltic Sea'
  },
  badgeInputs: 'HELCOM annual data',
  badgeReal: 'HOLAS 3 data',
  refPeriod: 'ref. period 1997–2003',
  vsRef: 'vs 1997–2003',
  tpy: 't/yr',
  less: 'less',
  more: 'more',
  classes: {
    High: 'High',
    Good: 'Good',
    Moderate: 'Moderate',
    Poor: 'Poor',
    Bad: 'Bad'
  },
  notAssessed: 'Not assessed',
  noER: 'No ER',
  legendEqrs: 'EQRS class',
  legendEr: 'ER = ES / ET',
  belowT: 'below threshold',
  aboveT: 'above threshold',
  holasNote: 'The HOLAS 3 assessment is one value per unit for 2016–2021, so this view has no time axis. Change over time is shown in the “Nutrient inputs 1995–2023” view.',
  distInputs: 'Baltic Sea',
  distHolas: 'EQRS classes',
  kpiGood: 'units in good status',
  fields: {
    eqrs: 'EQRS',
    er: 'ER',
    es: 'ES (concentration)',
    et: 'ET (threshold)',
    tc: 'Confidence (TC)',
    nobs: 'Observations',
    period: 'Data period',
    months: 'Months',
    depth: 'Depth [m]'
  },
  bfields: {
    value: 'Input',
    ref: '1997–2003 mean',
    chg: 'Change',
    water: 'of which waterborne',
    air: 'of which atmospheric',
    flow: 'River flow'
  },
  achieve: 'Achieves',
  fail: 'Fails',
  openSea: 'Open sea',
  coastal: 'Coastal',
  compareH: 'Both indicators (2016–2021 assessment)',
  compareI: 'Both nutrients this year',
  seriesTitle: 'Series 1995–2023',
  actualNote: 'The waterborne / atmospheric split and its percentages use actual values (the sheet gives no split for normalized data).',
  search: 'Search glossary…',
  popTitle: 'Data sources & glossary',
  gInputsH: 'Nutrient inputs (1995–2023)',
  gInputs: 'Annual load of nitrogen and phosphorus reaching the 7 Baltic basins, in tonnes per year: waterborne (rivers and direct point sources) plus atmospheric deposition. <b>Normalized</b> input is corrected for flow and weather variability, so it shows the trend better than actual values. The map colour is the change versus the mean of the <b>1997–2003</b> reference period (the HELCOM Baltic Sea Action Plan reference).',
  gFixH: 'Data note (1995–2023 edition)',
  gFix: 'In the phosphorus sheet the “Atmospheric deposition of phosphorus” block repeats the waterborne values, and the real waterborne block ends one year earlier than the others. Waterborne input is therefore taken from the repeated block (which includes 2023), and atmospheric deposition is computed as total − waterborne. This reproduces the values of the previous edition (1995‑2022).',
  gBasinsH: 'Units to basins',
  gBasins: 'HOLAS 3 assessment units were grouped into basins by the level_2 field: Bothnian Bay = Bothnian Bay + The Quark; Bothnian Sea = Bothnian Sea + Åland Sea; Baltic Proper = Arkona, Bornholm, Gdansk, Eastern and Western Gotland basins, Northern Baltic Proper; Danish Straits = Great Belt, Kiel Bay, Bay of Mecklenburg, The Sound. Assigning The Quark to Bothnian Bay is a prototype assumption.',
  gHolasH: 'Eutrophication status (HOLAS 3)',
  gHolas: 'Assessment results for total nitrogen and total phosphorus in HELCOM level 4b units for 2016–2021, one value per unit. Season depends on area: open sea and Germany whole year; Finnish, Estonian and most Polish coastal waters summer; part of Sweden winter or summer variant.',
  classHead: 'EQRS classes',
  classText: 'High ≥ 0.8 · Good 0.6–0.8 · Moderate 0.4–0.6 · Poor 0.2–0.4 · Bad < 0.2. Target achieved at EQRS ≥ 0.6.',
  attrHead: 'HOLAS 3 attributes',
  gloss: {
    ES: 'Eutrophication status (mean concentration)',
    ET: 'Eutrophication target / threshold',
    ER: 'Eutrophication ratio = ES / ET',
    ACDEV: 'Acceptable deviation [%]',
    EQR: 'Ecological quality ratio',
    EQRS: 'Scaled EQR (0–1)',
    EQR_GM: 'Good / moderate boundary',
    TC: 'Total confidence'
  },
  countries: {
    Finland: 'Finland',
    Sweden: 'Sweden',
    Denmark: 'Denmark',
    Germany: 'Germany',
    Poland: 'Poland',
    Lithuania: 'Lithuania',
    Latvia: 'Latvia',
    Estonia: 'Estonia',
    Russia: 'Russia',
    Opensea: 'Open sea'
  },
  tcCls: {
    High: 'high',
    Moderate: 'moderate',
    Low: 'low'
  },
  noData: 'n/a',
  assess: 'Assessment 2016–2021',
  gapTitle: 'Outside assessment units',
  gapNote: 'Water not covered by HOLAS 3 assessment units (e.g. the Szczecin Lagoon). No status data.',
  airConstP: 'Atmospheric phosphorus deposition is a constant HELCOM estimate, the same every year.',
  restart: 'Restart the intro',
  entryTitle: 'Choose a nutrient',
  entryKind: {
    N: 'Inputs to the Baltic',
    P: 'Inputs to the Baltic'
  },
  entryName: {
    N: 'Nitrogen',
    P: 'Phosphorus'
  },
  entryNote: '{y} input volume: <b>{v} t</b> · <b>{p}</b> vs the reference period',
  entryHead: 'Pressure on the Baltic',
  entrySub: 'Nitrogen and phosphorus inputs, data up to {y}, compared with the <span class="nw">1997–2003</span> reference period<br>Interactive geovisualization based on HELCOM data',
  entryCta: 'See the change',
  skip: 'Skip',
  showDetails: 'Show details',
  introCap: {
    N: 'Nitrogen input · normalized',
    P: 'Phosphorus input · normalized'
  },
  layerSecScale: 'Scale',
  layerSecComp: 'Data component',
  layerSecMap: 'Map layers',
  layerSecScope: 'Scope',
  layerCatch: 'Catchments',
  layerRivers: 'Rivers',
  loadingCatch: 'loading catchments and rivers…',
  errCatch: 'catchment data unavailable',
  catchUnnamed: 'Unnamed catchment',
  coastStrip: 'Coastal strip without a sizeable river',
  drainsTo: 'Drains to',
  cArea: 'Area',
  cDis: 'Mean discharge',
  cLen: 'River length',
  cCtry: 'Countries',
  bArea: 'Drainage area',
  bRivers: 'River catchments',
  bTop: 'Largest rivers',
  km2: 'km²',
  gGeomH: 'Unit geometry',
  gGeom: 'Full geometry of the HOLAS 3 assessment units (level 4b) from the HELCOM files, with shared borders between units. Only points lying closer than about 3 m to the border line were removed, which is invisible even at the highest zoom. Narrow slivers between units in the source data were merged into the neighbouring unit (longest shared border). Larger water areas not covered by units, such as the Szczecin Lagoon, are shown as “outside assessment units”, without status data.',
  gCatchH: 'Catchments & rivers',
  gCatch: 'Reference layer from the kmd-labs/watershed project: 1,579 catchments of rivers draining to the Baltic (HydroBASINS v1c) and the river network (HydroRIVERS v1.0; Lehner & Grill 2013, WWF HydroSHEDS), mean discharge WaterGAP 1971–2000. Geometry at the project\'s original resolution. Thick lines are the drainage divides between the 7 sea basins\' catchments. The watershed project merges the Danish Straits and the Kattegat; here each catchment is assigned to whichever of the two sea areas lies closer to the river mouth. Catchment borders may differ slightly from those HELCOM uses for the input data.',
  ctryName: {
    Szwecja: 'Sweden',
    Dania: 'Denmark',
    Finlandia: 'Finland',
    Estonia: 'Estonia',
    Niemcy: 'Germany',
    Rosja: 'Russia',
    Polska: 'Poland',
    'Łotwa': 'Latvia',
    Litwa: 'Lithuania',
    'Wyspy Alandzkie (Finlandia)': 'Åland (Finland)',
    Norwegia: 'Norway',
    'Białoruś': 'Belarus',
    Ukraina: 'Ukraine',
    'Słowacja': 'Slovakia',
    Czechy: 'Czechia'
  },
  sources: {
    title: 'Data sources',
    intro: 'The app shows HELCOM data on nutrient inputs (1995–2023) and the HOLAS 3 eutrophication status (2016–2021), with HydroSHEDS catchments and rivers as reference layers.',
    dataH: 'Data used',
    rows: [
      { layer: 'Nutrient inputs N and P, river flow', dataset: 'HELCOM core indicator: Inputs of nutrients (N and P) to the sub-basins 1995–2023, data sheet', provider: 'HELCOM; PLC data (DCE Aarhus University, BNI Stockholm University); EMEP MSC-W deposition', period: '1995–2023' },
      { layer: 'Eutrophication status N and P', dataset: 'HELCOM HOLAS 3 Dataset (2023), Total Nitrogen and Total Phosphorus indicators', provider: 'HELCOM, CC-BY licence', period: 'assessment 2016–2021' },
      { layer: 'Assessment units', dataset: 'HELCOM HOLAS 3 assessment units, level 4b (simplified overview and full geometry)', provider: 'HELCOM', period: '—' },
      { layer: 'River catchments', dataset: 'HydroBASINS v1c via the kmd-labs/watershed project', provider: 'WWF HydroSHEDS (Lehner and Grill 2013)', period: '—' },
      { layer: 'River network', dataset: 'HydroRIVERS v1.0; WaterGAP mean flows', provider: 'WWF HydroSHEDS', period: '1971–2000' }
    ],
    readH: 'How to read the numbers',
    read: 'The app shows each year\'s change against the 1997–2003 mean (2023, Baltic-wide: N −12.6%, P −36.9%). HELCOM\'s official figures are trend-based (N −11%, P −33%) and are the ones to cite.',
    refsH: 'References',
    refs: [
      'HELCOM (2026). Inputs of nutrients (nitrogen and phosphorus) to the sub-basins 1995–2023. HELCOM core indicator report. Authors: L. M. Svendsen, B. Gustafsson, S. E. Larsen, with the support of HELCOM EG RedCore.',
      'Larsen, S. E. and Svendsen, L. M. (2013). Statistical aspects in relation to Baltic Sea Pollution Load Compilation. Task 1 under HELCOM PLC-6. DCE Technical Report No. 33.',
      'Larsen, S. E. and Svendsen, L. M. (2021). Statistical aspects in relation to Baltic Sea Pollution Load Compilation. Task under HELCOM PLC-8 project. DCE Technical Report No. 224.',
      'HELCOM (2026). HELCOM Eutrophication Assessment Manual. B. Heyden, W. Leujak.',
      'HELCOM (2023). HOLAS 3 Dataset, Total Nitrogen and Total Phosphorus indicators, CC-BY.',
      'Lehner, B. and Grill, G. (2013). Global river hydrography and network routing: baseline data and new approaches to study the world’s large river systems. Hydrological Processes 27(15). HydroSHEDS: HydroBASINS v1c, HydroRIVERS v1.0.'
    ]
  }
};
