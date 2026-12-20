/**
 * Případové studie k projektům z databáze. Projekt (název, obrázky, technologie) se dál
 * spravuje v adminu; tady je jen příběh: zadání, co vzniklo, jak to funguje a výsledek.
 *
 * Pravidlo: jen fakta, která jdou doložit (kód, živý web, vlastní data). Žádná vymyšlená
 * čísla ani citace. Citace klienta patří sem až ve chvíli, kdy ji klient opravdu napsal.
 */

export type CaseKind = "Klientský projekt" | "Interní nástroj" | "Prototyp" | "Vlastní projekt";

export interface CaseStudy {
  /** Id projektu v databázi; záložně se páruje podle začátku názvu. */
  ids: string[];
  titleStartsWith: string;
  kind: CaseKind;
  client: string;
  field: string;
  year?: string;
  role: string;
  /** Jedna věta pod nadpisem. */
  summary: string;
  /** Výchozí situace: co bylo potřeba vyřešit. */
  problem: string[];
  /** Co vzniklo, po částech. */
  built: { title: string; text: string }[];
  /** Jak to funguje uvnitř, pro toho, koho to zajímá. */
  how: string;
  /** Výsledek. value je krátký údaj, label jeho vysvětlení. */
  results: { value: string; label: string }[];
  /** Upřímná poznámka, např. že jde o prototyp. */
  note?: string;
  quote?: { text: string; name: string; role: string };
  /**
   * Přebije websiteUrl z databáze. null = odkaz nezobrazovat (např. když je v DB omylem
   * cizí adresa nebo jde o aplikaci za přihlášením).
   */
  website?: string | null;
  /** Co ukáže 3D scéna vedle screenshotu. */
  extra?: "phone" | "sheets";
}

export const caseStudies: CaseStudy[] = [
  {
    ids: ["289e1ea6-6b5b-4f31-84cb-1dbbee1cfd0b"],
    titleStartsWith: "Hodinový manžel",
    kind: "Klientský projekt",
    client: "Hodinový manžel, Ústecký kraj",
    field: "Řemeslné služby",
    year: "2026",
    role: "Návrh, vývoj a nasazení",
    summary:
      "Web, ze kterého zákazník na mobilu za minutu pozná, co hodinový manžel udělá, kolik to bude stát a jak se mu ozvat.",
    problem: [
      "Hodinový manžel bere devět druhů práce, od zednických a malířských prací přes podlahy a úklid až po elektro a instalatérské opravy, a jezdí po celém Ústeckém kraji.",
      "Zákazník, který hledá řemeslníka, chce rychle vědět tři věci: jestli to udělá, kolik to stojí a jestli přijede až k němu. Web na to musel odpovědět hned na první obrazovce a dovést ho k poptávce.",
    ],
    built: [
      {
        title: "Přehled služeb",
        text: "Devět služeb s krátkým popisem a fotkou, aby zákazník poznal svou zakázku bez čtení dlouhých textů.",
      },
      {
        title: "Ceník bez hvězdiček",
        text: "Hodinová sazba, jasné účtování po půlhodinách, minimální cena výjezdu 450 Kč a příplatek za víkendy a svátky. Žádné „cena dohodou“.",
      },
      {
        title: "Spádová oblast",
        text: "Ústí nad Labem, Teplice, Most, Děčín, Chomutov a Litoměřice přímo na webu, takže se neozývají lidé z druhého konce republiky.",
      },
      {
        title: "Poptávka rovnou do e-mailu",
        text: "Kontaktní formulář posílá poptávku řemeslníkovi do schránky přes Resend, bez dalšího systému, který by musel spravovat.",
      },
    ],
    how: "Jednostránkový web v Reactu a TypeScriptu postavený na Vite a Tailwind CSS s komponentami shadcn/ui. Odesílání formuláře obsluhuje malá serverová funkce, která poptávku předá přes Resend.",
    results: [
      { value: "9", label: "služeb na jedné stránce, každá s vlastním popisem" },
      { value: "6", label: "měst ve spádové oblasti uvedených přímo na webu" },
      { value: "450 Kč", label: "minimální výjezd napsaný dopředu, ne až do telefonu" },
    ],
    website: null,
  },
  {
    ids: ["0b4b8852-9af1-4d1f-8650-1a57e5ee2bc4"],
    titleStartsWith: "Vojta Tuturil",
    kind: "Klientský projekt",
    client: "Vojtěch Tuturil, realitní makléř",
    field: "Reality, Praha a Středočeský kraj",
    year: "2026",
    role: "Návrh, vývoj, nasazení a správa",
    summary:
      "Osobní web makléře, na kterém si nabídku nemovitostí spravuje sám a kde ho doporučují jeho skuteční klienti z Google.",
    problem: [
      "Makléř prodává hlavně sám sebe. Prodávající si vybírá člověka, kterému svěří nejdražší věc, kterou má, a rozhoduje se podle toho, jak působí a co o něm říkají ostatní.",
      "Zároveň se jeho nabídka mění každý týden. Web proto nesměl být hotová vizitka, kterou pak musí upravovat programátor. Nabídky, fotky i stav prodeje si musí měnit sám.",
    ],
    built: [
      {
        title: "Nabídka nemovitostí",
        text: "Databáze nemovitostí s výpisem, detailem každé nabídky a fotogalerií. Prodané a rezervované nabídky se dají označit, aniž by zmizely.",
      },
      {
        title: "Administrace pro makléře",
        text: "Přidání a úprava nabídky, nahrání fotek, volba hlavní fotky a změna stavu. Všechno bez zásahu programátora.",
      },
      {
        title: "Recenze z Google",
        text: "Hodnocení se synchronizují z Google přes Places API, takže na webu jsou skutečné recenze a nedají se podvrhnout.",
      },
      {
        title: "Blog a sdílení",
        text: "Články s vlastním náhledovým obrázkem pro Facebook a další sítě, aby sdílený odkaz vypadal jako reklama, ne jako holý odkaz.",
      },
      {
        title: "Odhad zdarma",
        text: "Hlavní výzva webu vede na formulář pro nezávazný odhad ceny, který je pro makléře nejčastějším začátkem spolupráce.",
      },
      {
        title: "Právní náležitosti",
        text: "Obchodní podmínky s mimosoudním řešením sporů (ČOI), zásady ochrany osobních údajů včetně AML a souhlas s cookies.",
      },
    ],
    how: "Frontend v Reactu a TypeScriptu na Vite, API v Honu, data v PostgreSQL přes Prisma. Fotky jsou na Cloudinary, e-maily odchází přes Nodemailer. Veřejná data API drží pět minut v mezipaměti, takže web zůstává rychlý i při víc návštěvách.",
    results: [
      { value: "0", label: "programátorů potřeba, když přibude nová nemovitost" },
      { value: "Google", label: "recenze tahané přímo z jeho profilu, ne opsané" },
    ],
    quote: {
      text: "Spolupráce s Denisem byla skvělá, vše se mnou řešil obratem, i když jsem ho zahltil úkoly a požadavky. Konečná práce odpovídala přesně mým představám a byl jsem maximálně spokojený, mohu jen doporučit.",
      name: "Vojta Tuturil",
      role: "Realitní makléř, Praha",
    },
    website: "https://vojtech-tuturil.cz",
  },
  {
    ids: ["7d8d87a9-e12f-4d84-b516-96b42b8489d2"],
    titleStartsWith: "Autíčkadíly",
    kind: "Klientský projekt",
    client: "AutoDílyZaHubičku",
    field: "Prodej autodílů",
    year: "2025",
    role: "Návrh, vývoj a nasazení",
    summary:
      "Poptávkový web pro prodejce autodílů, který od zákazníka napoprvé dostane všechno, co potřebuje, aby našel správný díl.",
    problem: [
      "Prodejce nemá kamennou prodejnu ani e-shop se skladem. Díly shání na zakázku a jeho výhodou je cena a osobní přístup.",
      "Aby díl sehnal napoprvé, potřebuje přesně vědět, o jaké auto jde. Když zákazník napíše jen „brzdy na Octavii“, začíná dlouhé dopisování a zákazník mezitím koupí jinde.",
    ],
    built: [
      {
        title: "Poptávka podle VIN",
        text: "Formulář chce VIN kód. Kdo ho nezná, klikne na „Neznám VIN“ a vyplní značku, model, rok, palivo, výkon a objem motoru.",
      },
      {
        title: "Fotka dílu z mobilu",
        text: "Zákazník může díl rovnou vyfotit nebo nahrát několik fotek. Prodejce pak vidí, co přesně hledá.",
      },
      {
        title: "Poptávka s přílohami do e-mailu",
        text: "Celá poptávka i s fotkami přijde prodejci jako přehledný e-mail přes Resend.",
      },
      {
        title: "Ochrana proti spamu",
        text: "Z jedné adresy jdou odeslat nejvýš tři poptávky za pět minut, hlídané přes Upstash Redis.",
      },
    ],
    how: "Next.js s TypeScriptem, Tailwind CSS a shadcn/ui. Formulář zpracovává serverová route v Next.js, přílohy posílá přes Resend. Web má vlastní sitemap a robots pro vyhledávače.",
    results: [
      { value: "1 formulář", label: "místo dopisování: VIN, nebo šest údajů o autě, a fotky" },
      { value: "3 za 5 min", label: "limit poptávek z jedné adresy proti spamu" },
    ],
    website: "https://www.dilyzahubicku.cz/",
  },
  {
    ids: ["77a15b94-d860-429c-8f5e-2b61220c9ced"],
    titleStartsWith: "Šichtovnice",
    kind: "Klientský projekt",
    client: "Jídlo pod nos",
    field: "Rozvoz jídla",
    year: "2026",
    role: "Návrh, vývoj webu i iOS aplikace, provoz",
    summary:
      "Rozpis směn pro kurýry rozvozu jídla: webová aplikace pro vedení a iOS aplikace, ve které si kurýr bere směny sám.",
    problem: [
      "Rozvoz jídla stojí na kurýrech, kteří se střídají v ranních, odpoledních a celodenních směnách. Vedení potřebuje vidět, jestli je každý den obsazený, a na konci měsíce mít podklady k vyúčtování.",
      "Kurýr naopak potřebuje jednoduše vidět své směny, volná místa a dostat připomínku, aby nezapomněl.",
    ],
    built: [
      {
        title: "Přehled obsazenosti",
        text: "Admin vidí celý měsíc: kdo kdy jede, kde chybí lidi a co se změnilo, včetně logu změn.",
      },
      {
        title: "Správa kurýrů a vyúčtování",
        text: "Správa řidičů a fakturační modul s exportem do Excelu pro výplaty.",
      },
      {
        title: "Kurýrská verze",
        text: "Každý kurýr vidí jen své směny a dostupnost. Na volné místo se zapíše jedním klepnutím.",
      },
      {
        title: "iOS aplikace Směnovník",
        text: "Nativní aplikace ve SwiftUI s kalendářem směn, volnými místy a formulářem na účtenky s fotkou z fotoaparátu.",
      },
      {
        title: "Připomínky",
        text: "Večer před směnou v 18:00 přijde kurýrovi notifikace, jakou směnu má a kdy začíná.",
      },
      {
        title: "Živé změny",
        text: "Když kolega směnu vezme nebo pustí, kalendář se ostatním obnoví sám přes Server-Sent Events.",
      },
    ],
    how: "Webová aplikace v Reactu a TypeScriptu, backend v Expressu nad PostgreSQL, přihlášení přes JWT a exporty přes ExcelJS. iOS aplikace je napsaná ve Swiftu a mluví se stejným API, takže web i telefon ukazují tatáž data.",
    results: [
      { value: "2", label: "aplikace, web a iOS, nad jedním API a jednou databází" },
      { value: "18:00", label: "připomínka den předem, aby směna nezůstala prázdná" },
    ],
    website: null,
    extra: "phone",
  },
  {
    ids: ["6498635e-b6d8-4d8f-84e3-52bdd94593ef"],
    titleStartsWith: "Sládek",
    kind: "Klientský projekt",
    client: "Prokopský pivovar",
    field: "Pivovar a gastro",
    role: "Návrh, vývoj a nasazení",
    summary: "Jednoduchá evidence docházky, ze které má pivovar na konci měsíce hotové odpracované hodiny.",
    problem: [
      "Pivovar potřeboval evidovat směny zaměstnanců a mít na konci měsíce přehled odpracovaných hodin, bez sčítání z papírů.",
      "Aplikaci používá víc lidí na jednom místě, takže musela být jednoduchá na přihlášení i na ovládání.",
    ],
    built: [
      { title: "Evidence směn", text: "Zápis příchodů a odchodů zaměstnanců po směnách." },
      { title: "Ruční úpravy", text: "Zapomenutý odchod nebo chybu jde opravit ručně, aby data odpovídala skutečnosti." },
      { title: "Přehled hodin a export", text: "Odpracované hodiny za období a export dat jako podklad pro mzdy." },
      { title: "Sdílené přihlášení", text: "Jeden přístup pro pivovar, zabezpečený přes JWT." },
    ],
    how: "React a TypeScript, backend v Expressu nad PostgreSQL, přihlášení přes JWT. Aplikace běží na Railway.",
    results: [{ value: "1 místo", label: "pro docházku i podklady k mzdám" }],
  },
  {
    ids: ["f5d4d610-145e-45cb-97e9-655baebce895"],
    titleStartsWith: "Auto-Bazar",
    kind: "Prototyp",
    client: "Návrh portálu",
    field: "Prodej a dražby aut",
    year: "2026",
    role: "Návrh a převedení do kódu",
    summary: "Klikací prototyp portálu, kde se auta prodávají i draží, aby se dal vyzkoušet dřív, než se staví celý systém.",
    problem: [
      "Portál s inzeráty a dražbami je velký projekt: účty, platby, databáze, přihazování. Než se do něj investuje, je dobré vidět a proklikat, jak bude fungovat.",
    ],
    built: [
      { title: "Domovská stránka", text: "Vstup do portálu s výběrem mezi prodejem a dražbami." },
      { title: "Výpis inzerátů", text: "Přehled aut na prodej s filtrem a kartami vozů." },
      { title: "Detail dražby", text: "Ukázková dražba Škody Octavia s aktuální nejvyšší nabídkou a tlačítkem pro příhoz." },
      { title: "Přidání inzerátu a kontakt", text: "Formuláře, na kterých jde vyzkoušet, co bude prodávající vyplňovat." },
    ],
    how: "Návrh vznikl v Google Stitch a převedl jsem ho do pěti propojených stránek v HTML a Tailwind CSS. Prototyp běží na Railway.",
    results: [{ value: "5", label: "propojených stránek k proklikání" }],
    note: "Je to vizuální prototyp: formuláře zatím nikam neukládají a chybí backend, přihlášení i platby.",
    extra: "sheets",
  },
  {
    ids: ["08a84bc9-bc0c-4830-8f09-660e16488e2a"],
    titleStartsWith: "Fotbalový prediktor",
    kind: "Vlastní projekt",
    client: "Vlastní projekt",
    field: "Data a statistika",
    year: "2026",
    role: "Model, backend i dashboard",
    summary:
      "Statistický model, který pro každý zápas spočítá pravděpodobnosti výsledků, nejpravděpodobnější skóre a porovná je s kurzy.",
    problem: [
      "Chtěl jsem zjistit, kolik se dá z výsledků a kontextu zápasu vyčíst poctivou statistikou, a mít nástroj, který své odhady umí zpětně ověřit na historii.",
    ],
    built: [
      { title: "Elo rating", text: "Síla týmů, která se po každém zápase přepočítá." },
      { title: "Model gólů", text: "Dixon-Coles Poisson s útlumem starších zápasů odhaduje očekávané góly obou týmů." },
      { title: "Kontext zápasu", text: "Forma, absence, taktický matchup a psychologie posouvají odhad a vypisují se jako důvody i rizika." },
      { title: "Value bety", text: "Pravděpodobnosti se porovnají s kurzy a model ukáže, kde trh podle něj chybuje." },
      { title: "Zpětné ověření", text: "Walk-forward backtest a Monte Carlo simulace jako kontrola, že model nepřehání." },
      { title: "Dashboard a API", text: "Výsledky přes FastAPI s jednoduchým webovým dashboardem a dokumentací API." },
    ],
    how: "Python, FastAPI a SQLAlchemy nad PostgreSQL, výpočty v NumPy, Pandas a SciPy. Pro každý zápas vrací pravděpodobnosti 1X2, očekávané góly, nejpravděpodobnější skóre a 80% interval gólů.",
    results: [
      { value: "1X2", label: "pravděpodobnosti, skóre, důvody i rizika pro každý zápas" },
      { value: "Backtest", label: "každá verze modelu se ověřuje na zápasech, které neviděl" },
    ],
    note: "Model zatím běží na syntetických datech. Napojení na skutečné výsledky z Football-Data.co.uk je připravené.",
  },
  {
    ids: ["4fde384f-1045-4c74-aeb6-606a8631d88c"],
    titleStartsWith: "JPN Faktury",
    kind: "Interní nástroj",
    client: "Jídlo pod nos",
    field: "Rozvoz jídla, fakturace partnerům",
    year: "2026",
    role: "Automatizace a provoz",
    summary:
      "Skripty, které z měsíčního vyúčtování udělají faktury pro desítky restaurací a samy je rozešlou.",
    problem: [
      "Rozvozová služba každý měsíc vyplácí restauracím tržby a fakturuje jim provizi. Každá restaurace má ve smlouvě jinou sazbu, jinou provizi z plateb kartou a jiný fakturační cyklus.",
      "Při desítkách podniků ve třech městech je ruční fakturace pomalá a každá přepsaná částka je chyba, kterou pak někdo musí vysvětlovat.",
    ],
    built: [
      { title: "Výpočet z Excelu", text: "Skript načte vyúčtování a pro každou restauraci spočítá výplatu a provizi podle jejích smluvních podmínek." },
      { title: "Faktura a vyúčtování", text: "Pro každý podnik vznikne PDF faktura a přehled v Excelu, s průběžným číslováním." },
      { title: "Rozeslání e-mailem", text: "Faktury odejdou restauracím automaticky, se skrytou kopií do účetní schránky." },
      { title: "Historie a upomínky", text: "Každá faktura se zapíše do historie. K neuhrazeným se dají poslat upomínky, nejdřív v režimu nanečisto." },
    ],
    how: "Python nad daty z Excelu: výpočty, generování PDF, odesílání e-mailů a záznam do CSV. Zkušební režim vypíše, co by se poslalo, než se cokoli doopravdy odešle.",
    results: [
      { value: "760+", label: "faktur vystavených a odeslaných od července do prosince 2026" },
      { value: "84", label: "restaurací a podniků v evidenci" },
      { value: "3", label: "města: Benešov, Mělník a Vlašim" },
    ],
    website: null,
    extra: "sheets",
  },
];

export function findCaseStudy(id: string | undefined, title: string | undefined): CaseStudy | undefined {
  if (id) {
    const byId = caseStudies.find((c) => c.ids.includes(id));
    if (byId) return byId;
  }
  if (!title) return undefined;
  const t = title.toLocaleLowerCase("cs");
  return caseStudies.find((c) => t.startsWith(c.titleStartsWith.toLocaleLowerCase("cs")));
}
