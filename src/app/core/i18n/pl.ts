import { Dict } from './i18n.types';

export const PL: Dict = {
  htmlLang: 'pl',
  docTitle: 'KMD | Presja na Bałtyk',
  langName: 'Polski',
  settingsTitle: 'Ustawienia',
  themeLabel: 'Wygląd',
  themeLight: 'Jasny',
  themeDark: 'Ciemny',
  changeLanguage: 'Język',
  chooseView: 'Widok',
  stageAriaLabel: 'Mapa Bałtyku: dopływ biogenów do basenów i stan eutrofizacji',
  glossary: 'Słowniczek',
  glossaryDesc: '',
  close: 'Zamknij',
  loadingGeometry: 'Wczytywanie geometrii…',
  loadFail: 'Nie udało się wczytać geometrii.',
  appName: 'Presja na Bałtyk',
  ind: {
    N: 'Azot',
    P: 'Fosfor'
  },
  indLong: {
    N: 'Azot całkowity',
    P: 'Fosfor całkowity'
  },
  indLabel: 'Wskaźnik',
  reset: 'Wyśrodkuj mapę',
  slider: 'Rok',
  views: {
    inputs: [
      'Dopływ biogenów 1995–2023',
      'Ładunek do basenów, zmiana vs 1997–2003'
    ],
    eqrs: [
      'Stan: klasa EQRS (HOLAS 3)',
      'Ocena zbiorcza 2016–2021'
    ],
    er: [
      'Stan: współczynnik ER (HOLAS 3)',
      'Stężenie / próg, ocena 2016–2021'
    ]
  },
  comp: {
    norm: 'Znormalizowany',
    total: 'Rzeczywisty',
    water: 'Rzeki i zrzuty',
    air: 'Atmosfera'
  },
  compLong: {
    norm: 'Całkowity dopływ znormalizowany (woda + powietrze)',
    total: 'Całkowity dopływ rzeczywisty (woda + powietrze)',
    water: 'Dopływ wodny (rzeki + zrzuty bezpośrednie), rzeczywisty',
    air: 'Depozycja atmosferyczna, rzeczywista'
  },
  scope: {
    all: 'Wszystkie',
    os: 'Otwarte morze',
    coast: 'Wybrzeże'
  },
  basins: {
    BOB: 'Zatoka Botnicka',
    BOS: 'Morze Botnickie',
    BAP: 'Bałtyk Właściwy',
    GUF: 'Zatoka Fińska',
    GUR: 'Zatoka Ryska',
    DS: 'Cieśniny Duńskie',
    KAT: 'Kattegat',
    BAS: 'Cały Bałtyk'
  },
  badgeInputs: 'Dane roczne HELCOM',
  badgeReal: 'Dane HOLAS 3',
  refPeriod: 'okres ref. 1997–2003',
  vsRef: 'vs 1997–2003',
  tpy: 't/rok',
  less: 'mniej',
  more: 'więcej',
  classes: {
    High: 'Bardzo dobry',
    Good: 'Dobry',
    Moderate: 'Umiarkowany',
    Poor: 'Słaby',
    Bad: 'Zły'
  },
  notAssessed: 'Nieoceniane',
  noER: 'Brak ER',
  legendEqrs: 'Klasa EQRS',
  legendEr: 'ER = ES / ET',
  belowT: 'poniżej progu',
  aboveT: 'powyżej progu',
  holasNote: 'Ocena HOLAS 3 to jedna wartość na jednostkę za cały okres 2016–2021, więc ten widok nie ma osi czasu. Zmianę w czasie pokazuje widok „Dopływ biogenów 1995–2023”.',
  distInputs: 'Cały Bałtyk',
  distHolas: 'Klasy EQRS',
  kpiGood: 'jednostek osiąga dobry stan',
  fields: {
    eqrs: 'EQRS',
    er: 'ER',
    es: 'ES (stężenie)',
    et: 'ET (próg)',
    tc: 'Pewność (TC)',
    nobs: 'Liczba obserwacji',
    period: 'Okres danych',
    months: 'Miesiące',
    depth: 'Głębokość [m]'
  },
  bfields: {
    value: 'Dopływ',
    ref: 'Średnia 1997–2003',
    chg: 'Zmiana',
    water: 'w tym wodny',
    air: 'w tym atmosferyczny',
    flow: 'Przepływ rzeczny'
  },
  achieve: 'Osiąga cel',
  fail: 'Nie osiąga',
  openSea: 'Otwarte morze',
  coastal: 'Wybrzeże',
  compareH: 'Oba wskaźniki (ocena 2016–2021)',
  compareI: 'Oba biogeny w tym roku',
  seriesTitle: 'Seria 1995–2023',
  actualNote: 'Podział na dopływ wodny i atmosferyczny oraz procenty dotyczą wartości rzeczywistych (dla danych znormalizowanych arkusz nie podaje składowych).',
  search: 'Szukaj w glosariuszu…',
  popTitle: 'Źródła danych i słowniczek',
  gInputsH: 'Dopływ biogenów (1995–2023)',
  gInputs: 'Roczny ładunek azotu i fosforu docierający do 7 basenów Bałtyku, w tonach na rok: dopływ wodny (rzeki i zrzuty bezpośrednie) oraz depozycja atmosferyczna. <b>Znormalizowany</b> dopływ jest skorygowany o zmienność przepływów i pogody, dlatego lepiej pokazuje trend niż wartości rzeczywiste. Kolor na mapie to zmiana względem średniej z okresu referencyjnego <b>1997–2003</b> (okres odniesienia Bałtyckiego Planu Działań HELCOM).',
  gFixH: 'Uwaga do danych (wydanie 1995–2023)',
  gFix: 'W arkuszu fosforu blok „Atmospheric deposition of phosphorus” powiela wartości dopływu wodnego, a właściwy blok dopływu wodnego kończy się rok wcześniej niż pozostałe. Dopływ wodny wzięto więc z powielonego bloku (zawiera rok 2023), a depozycję atmosferyczną wyliczono jako różnicę: całkowity − wodny. Daje to te same wartości co w poprzednim wydaniu (1995‑2022).',
  gBasinsH: 'Przypisanie jednostek do basenów',
  gBasins: 'Jednostki oceny HOLAS 3 połączono w baseny według pola level_2: Zatoka Botnicka = Bothnian Bay + The Quark; Morze Botnickie = Bothnian Sea + Åland Sea; Bałtyk Właściwy = baseny Arkona, Bornholm, Gdańsk, Gotland Wsch. i Zach., Northern Baltic Proper; Cieśniny Duńskie = Great Belt, Kiel Bay, Bay of Mecklenburg, The Sound. Przypisanie The Quark do Zatoki Botnickiej jest założeniem prototypu.',
  gHolasH: 'Stan eutrofizacji (HOLAS 3)',
  gHolas: 'Wyniki oceny wskaźników azot całkowity i fosfor całkowity w jednostkach HELCOM poziomu 4b, za okres 2016–2021, jedna wartość na jednostkę. Sezon zależy od obszaru: otwarte morze i Niemcy cały rok; wybrzeża Finlandii, Estonii i większości Polski lato; część Szwecji wariant zimowy lub letni.',
  classHead: 'Klasy EQRS',
  classText: 'Bardzo dobry ≥ 0,8 · Dobry 0,6–0,8 · Umiarkowany 0,4–0,6 · Słaby 0,2–0,4 · Zły < 0,2. Cel osiągnięty przy EQRS ≥ 0,6.',
  attrHead: 'Atrybuty HOLAS 3',
  gloss: {
    ES: 'Stan eutrofizacji (średnie stężenie)',
    ET: 'Próg eutrofizacji (target)',
    ER: 'Współczynnik eutrofizacji = ES / ET',
    ACDEV: 'Dopuszczalne odchylenie [%]',
    EQR: 'Wskaźnik jakości ekologicznej',
    EQRS: 'Skalowany EQR (0–1)',
    EQR_GM: 'Granica dobry / umiarkowany',
    TC: 'Pewność całkowita'
  },
  countries: {
    Finland: 'Finlandia',
    Sweden: 'Szwecja',
    Denmark: 'Dania',
    Germany: 'Niemcy',
    Poland: 'Polska',
    Lithuania: 'Litwa',
    Latvia: 'Łotwa',
    Estonia: 'Estonia',
    Russia: 'Rosja',
    Opensea: 'Otwarte morze'
  },
  tcCls: {
    High: 'wysoka',
    Moderate: 'umiarkowana',
    Low: 'niska'
  },
  noData: 'brak',
  assess: 'Ocena 2016–2021',
  gapTitle: 'Poza jednostkami oceny',
  gapNote: 'Woda nieobjęta jednostkami oceny HOLAS 3 (np. Zalew Szczeciński). Brak danych o stanie.',
  airConstP: 'Depozycja fosforu z atmosfery to stała wartość szacunkowa HELCOM, ta sama w każdym roku.',
  restart: 'Uruchom intro od początku',
  entryTitle: 'Wybierz biogen',
  entryKind: {
    N: 'Dopływ do Bałtyku',
    P: 'Dopływ do Bałtyku'
  },
  entryName: {
    N: 'Azot',
    P: 'Fosfor'
  },
  entryNote: 'Dopływ {y}: <b>{v} t</b> · <b>{p}</b> względem okresu referencyjnego',
  entryHead: 'Presja na Bałtyk',
  entrySub: 'Dopływ azotu i fosforu, dane do {y} r., w porównaniu z okresem referencyjnym <span class="nw">1997–2003</span><br>Interaktywna geowizualizacja na podstawie danych HELCOM',
  entryCta: 'Zobacz zmiany',
  skip: 'Pomiń',
  showDetails: 'Pokaż szczegóły',
  introCap: {
    N: 'Dopływ azotu · znormalizowany',
    P: 'Dopływ fosforu · znormalizowany'
  },
  layerSecScale: 'Skala',
  layerSecComp: 'Składnik danych',
  layerSecMap: 'Warstwy mapy',
  layerSecScope: 'Zakres',
  layerCatch: 'Zlewnie',
  layerRivers: 'Rzeki',
  loadingCatch: 'wczytuję zlewnie i rzeki…',
  errCatch: 'brak danych zlewni',
  catchUnnamed: 'Zlewnia bez nazwy',
  coastStrip: 'Pas przybrzeżny bez większej rzeki',
  drainsTo: 'Spływa do',
  cArea: 'Powierzchnia',
  cDis: 'Średni przepływ',
  cLen: 'Długość rzeki',
  cCtry: 'Kraje',
  bArea: 'Powierzchnia zlewni',
  bRivers: 'Zlewnie rzek',
  bTop: 'Największe rzeki',
  km2: 'km²',
  gGeomH: 'Geometria jednostek',
  gGeom: 'Pełna geometria jednostek HOLAS 3 (poziom 4b) z plików HELCOM, ze wspólnymi granicami między jednostkami. Usunięto tylko punkty leżące bliżej niż ok. 3 m od linii granicy, co jest niewidoczne nawet przy największym przybliżeniu. Wąskie szczeliny między jednostkami w danych źródłowych dołączono do sąsiedniej jednostki (najdłuższa wspólna granica). Większe obszary wody nieobjęte jednostkami, np. Zalew Szczeciński, pokazano jako „poza jednostkami oceny”, bez danych o stanie.',
  gCatchH: 'Zlewnie i rzeki',
  gCatch: 'Warstwa odniesienia z projektu kmd-labs/watershed: 1579 zlewni rzek uchodzących do Bałtyku (HydroBASINS v1c) i sieć rzek (HydroRIVERS v1.0; Lehner i Grill 2013, WWF HydroSHEDS), przepływy średnie WaterGAP 1971–2000. Geometria w oryginalnej rozdzielczości projektu. Grube linie to działy wodne między zlewniami 7 basenów morskich. Projekt watershed łączy Cieśniny Duńskie i Kattegat w jeden basen; tutaj każdą zlewnię przypisano do tego z nich, którego obszar morski leży bliżej ujścia rzeki. Granice zlewni mogą się nieznacznie różnić od tych używanych przez HELCOM w danych o dopływach.',
  ctryName: {},
  sources: {
    title: 'Źródła danych',
    intro: 'Aplikacja pokazuje dane HELCOM o dopływie biogenów (1995–2023) i ocenę stanu eutrofizacji HOLAS 3 (2016–2021), a jako warstwy odniesienia zlewnie i rzeki z HydroSHEDS.',
    dataH: 'Wykorzystane dane',
    rows: [
      { layer: 'Dopływ N i P, przepływ rzeczny', dataset: 'HELCOM core indicator: Inputs of nutrients (N and P) to the sub-basins 1995–2023, arkusz danych', provider: 'HELCOM; dane PLC (DCE Aarhus University, BNI Stockholm University); depozycja EMEP MSC-W', period: '1995–2023' },
      { layer: 'Stan eutrofizacji N i P', dataset: 'HELCOM HOLAS 3 Dataset (2023), wskaźniki Total Nitrogen i Total Phosphorus', provider: 'HELCOM, licencja CC-BY', period: 'ocena 2016–2021' },
      { layer: 'Jednostki oceny', dataset: 'HELCOM HOLAS 3 assessment units, poziom 4b (podgląd uproszczony i pełna geometria)', provider: 'HELCOM', period: '—' },
      { layer: 'Zlewnie rzek', dataset: 'HydroBASINS v1c przez projekt kmd-labs/watershed', provider: 'WWF HydroSHEDS (Lehner i Grill 2013)', period: '—' },
      { layer: 'Sieć rzeczna', dataset: 'HydroRIVERS v1.0; przepływy średnie WaterGAP', provider: 'WWF HydroSHEDS', period: '1971–2000' }
    ],
    readH: 'Jak czytać liczby',
    read: 'Aplikacja pokazuje zmianę każdego roku względem średniej z lat 1997–2003 (2023, cały Bałtyk: N −12,6%, P −36,9%). Oficjalne liczby HELCOM wynikają z trendu (N −11%, P −33%) i to je należy cytować.',
    refsH: 'Źródła i literatura',
    refs: [
      'HELCOM (2026). Inputs of nutrients (nitrogen and phosphorus) to the sub-basins 1995–2023. HELCOM core indicator report. Autorzy: L. M. Svendsen, B. Gustafsson, S. E. Larsen, przy wsparciu HELCOM EG RedCore.',
      'Larsen, S. E. i Svendsen, L. M. (2013). Statistical aspects in relation to Baltic Sea Pollution Load Compilation. Task 1 under HELCOM PLC-6. DCE Technical Report No. 33.',
      'Larsen, S. E. i Svendsen, L. M. (2021). Statistical aspects in relation to Baltic Sea Pollution Load Compilation. Task under HELCOM PLC-8 project. DCE Technical Report No. 224.',
      'HELCOM (2026). HELCOM Eutrophication Assessment Manual. B. Heyden, W. Leujak.',
      'HELCOM (2023). HOLAS 3 Dataset, wskaźniki Total Nitrogen i Total Phosphorus, CC-BY.',
      'Lehner, B. i Grill, G. (2013). Global river hydrography and network routing: baseline data and new approaches to study the world’s large river systems. Hydrological Processes 27(15). HydroSHEDS: HydroBASINS v1c, HydroRIVERS v1.0.'
    ]
  }
};
