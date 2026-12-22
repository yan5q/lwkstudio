/**
 * Content for the service pages (/sluzby/...) and industry pages (/obory/...).
 *
 * Plain data with no React or browser imports: the server reads it too, to put the right
 * title, description, preview image and structured data into the HTML before any script runs.
 *
 * Only real facts here: prices are the site's existing starting prices, and every project
 * named is one from the portfolio (matched by the start of its title).
 */

import { CARE_PATH, careFaq, careMeta, carePlans, priceOf } from "./carePlan";
import { enRouteMeta } from "./pages.en";
import { priceFaq, priceMeta, priceRows } from "./prices";

export interface Faq {
  q: string;
  a: string;
}

export interface Step {
  title: string;
  text: string;
}

export type ServiceSlug = "weby" | "mobilni-aplikace" | "interni-systemy";

export interface ServicePage {
  slug: ServiceSlug;
  /** Short name for lists and breadcrumbs */
  name: string;
  h1: string;
  metaTitle: string;
  description: string;
  intro: string;
  price: string;
  /** Number for structured data, when there is a starting price */
  priceValue?: number;
  priceNote: string;
  includes: string[];
  process: Step[];
  faq: Faq[];
  /** Start of the project titles to show as examples */
  projects: string[];
  projectsNote?: string;
  inquiry: string;
  industries: string[];
}

export interface IndustryPage {
  slug: string;
  name: string;
  /** One line for the overview list */
  teaser: string;
  h1: string;
  metaTitle: string;
  description: string;
  intro: string;
  needs: Step[];
  features: string[];
  projects: string[];
  projectsNote?: string;
  services: ServiceSlug[];
  faq: Faq[];
  /** Preview image; defaults to /og/obory-<slug>.png */
  ogImage?: string;
}

const commonProcess = {
  call: { title: "Krátký hovor", text: "Probereme cíle, rozsah a termín. Do 24 hodin se vám ozveme s orientační cenou." },
  offer: { title: "Návrh a pevná cena", text: "Připravíme návrh řešení a pevnou cenovou nabídku. Než začneme, všechno spolu odsouhlasíme." },
  live: { title: "Spuštění a podpora", text: "Projekt spustíme naostro, předáme vám všechny přístupy a jsme tu i dál pro úpravy a údržbu." },
};

export const services: ServicePage[] = [
  {
    slug: "weby",
    name: "Weby a webové aplikace",
    h1: "Web, který vám přivede zákazníky",
    metaTitle: "Tvorba webových stránek na míru od 8 000 Kč",
    description:
      "Rychlé a responzivní weby a webové aplikace na míru od 8 000 Kč. React a TypeScript, správa obsahu, technické SEO. Pevná cena předem, Praha a celá ČR.",
    intro:
      "Prezentační web, web s katalogem nebo webová aplikace s přihlášením. Postavíme ho tak, aby se rychle načítal, dobře vypadal na telefonu a zákazník na něm hned našel, co hledá.",
    price: "od 8 000 Kč",
    priceValue: 8000,
    priceNote: "Jednoduchý prezentační web. Přesnou cenu dostanete po krátkém hovoru, pevně a předem.",
    includes: [
      "Responzivní design pro telefon i monitor",
      "React a TypeScript, web se dá dál rozvíjet",
      "Správa obsahu, abyste si texty měnili sami",
      "Technické SEO a rychlé načítání",
      "Kontaktní a poptávkové formuláře s upozorněním e-mailem",
      "Podpora a údržba po spuštění",
    ],
    process: [
      commonProcess.call,
      commonProcess.offer,
      { title: "Návrh a vývoj", text: "Nejdřív uvidíte rozvržení stránek, pak průběžně hotový web na testovací adrese. Připomínky zapracujeme hned." },
      commonProcess.live,
    ],
    faq: [
      { q: "Kolik stojí web?", a: "Jednoduchý prezentační web začíná na 8 000 Kč. Cena roste s počtem stránek, napojením na další systémy a funkcemi jako rezervace nebo katalog. Pevnou cenu znáte předem." },
      { q: "Budu si moct web upravovat sám?", a: "Ano. Podle potřeby dostanete jednoduchou administraci nebo napojení na systém pro správu obsahu, například WordPress, Sanity nebo Strapi." },
      { q: "Postaráte se i o doménu a hosting?", a: "Ano, pomůžeme s výběrem i nastavením. Doména a hosting jsou vždy vedené na vás, takže o přístupy nepřijdete." },
      { q: "Jak dlouho tvorba trvá?", a: "Jednoduchý prezentační web do tří týdnů. Větší weby, e-shopy a weby s rezervacemi trvají déle podle rozsahu. Přesný termín domluvíme hned na začátku a je součástí nabídky." },
    ],
    projects: ["Hodinový manžel", "Vojta Tuturil", "Autíčkadíly"],
    inquiry: "/poptavka?typ=web",
    industries: ["remeslnici", "prezentacni-weby", "realitni-makleri", "gastro", "vinoteky", "ordinace"],
  },
  {
    slug: "mobilni-aplikace",
    name: "Mobilní aplikace",
    h1: "Mobilní aplikace pro iOS i Android",
    metaTitle: "Vývoj mobilních aplikací pro iOS a Android",
    description:
      "Vývoj mobilních aplikací pro iOS a Android na míru od 25 000 Kč. Jeden kód pro oba systémy, offline režim, notifikace a vydání v obchodech.",
    intro:
      "Aplikace pro vaše zákazníky nebo pro vlastní tým v terénu. Jeden kód pro iOS i Android, napojení na vaše data a pomoc s vydáním v obchodech.",
    price: "od 25 000 Kč",
    priceValue: 25000,
    priceNote: "Menší aplikace s několika obrazovkami. Rozsah a cenu upřesníme po hovoru.",
    includes: [
      "Jedna aplikace pro iOS i Android",
      "Offline režim tam, kde chybí signál",
      "Push notifikace",
      "Napojení na vaše API, databázi nebo web",
      "Publikování v App Store a Google Play",
      "Aktualizace a údržba po vydání",
    ],
    process: [
      commonProcess.call,
      { title: "Návrh obrazovek", text: "Projdeme, co má aplikace umět, a připravíme klikací návrh hlavních obrazovek. K němu dostanete pevnou cenu." },
      { title: "Vývoj a testování", text: "Průběžné verze si nainstalujete do vlastního telefonu a zkoušíte je s námi od prvních týdnů." },
      { title: "Vydání a údržba", text: "Aplikaci připravíme pro App Store a Google Play, provedeme vás schválením a dál ji udržujeme s novými verzemi systémů." },
    ],
    faq: [
      { q: "Potřebuju aplikaci, nebo stačí web?", a: "Když jde hlavně o informace a kontakt, stačí dobrý web. Aplikace se vyplatí, když ji lidé otevírají opakovaně, potřebují notifikace nebo práci bez signálu. Na hovoru to spolu probereme upřímně." },
      { q: "Musím platit dvakrát, za iOS i Android?", a: "Ne. Aplikaci píšeme jedním kódem pro oba systémy, takže platíte jeden vývoj." },
      { q: "Kdo aplikaci vydá v obchodech?", a: "Pomůžeme s vytvořením vývojářských účtů a vydání zařídíme. Účty jsou vedené na vás." },
      { q: "Co když bude potřeba aplikaci upravit?", a: "Po vydání nabízíme údržbu: opravy, nové funkce a úpravy pro nové verze iOS a Androidu." },
    ],
    projects: ["Šichtovnice"],
    projectsNote: "Hotovou aplikaci z obchodu zatím v portfoliu nemáme. Nejbližší ukázka je webová aplikace se samostatnou verzí pro kurýry.",
    inquiry: "/poptavka?typ=app",
    industries: ["doprava-a-kuryri", "fitness-a-studia", "salony-krasy", "gastro"],
  },
  {
    slug: "interni-systemy",
    name: "Interní systémy",
    h1: "Interní systém, který vám ušetří práci",
    metaTitle: "Interní systémy a aplikace na míru pro firmy",
    description:
      "Docházka, plánování směn, evidence, fakturace. Interní webové aplikace na míru pro firmy, které nahradí tabulky a ruční přepisování. Cena podle rozsahu.",
    intro:
      "Když firma běží na tabulkách, e-mailech a ručním přepisování, dá se to zjednodušit. Postavíme aplikaci přesně pro váš postup: docházku, plánování směn, evidenci zakázek nebo fakturaci.",
    price: "Cena na míru",
    priceNote: "Každý systém je jiný. Po hovoru a krátké analýze dostanete pevnou cenu za první verzi.",
    includes: [
      "Analýza, jak dnes pracujete",
      "Přihlášení a role pro různé uživatele",
      "Přehledy, exporty do Excelu a CSV",
      "Automatizace opakované práce, třeba faktur",
      "Napojení na systémy, které už používáte",
      "Rozšiřování podle toho, jak firma roste",
    ],
    process: [
      { title: "Krátký hovor a analýza", text: "Ukážete nám, jak dnes pracujete a kde to drhne. Do 24 hodin se ozveme s orientační cenou." },
      { title: "Návrh první verze", text: "Navrhneme nejmenší verzi, která vám ušetří nejvíc času, a k ní pevnou cenu." },
      { title: "Vývoj s vaším týmem", text: "Lidé, kteří budou systém používat, ho zkoušejí průběžně. Připomínky zapracujeme dřív, než se z nich stanou zvyky." },
      { title: "Spuštění a rozvoj", text: "Pomůžeme s přechodem z tabulek, zaškolíme tým a systém dál rozšiřujeme podle potřeby." },
    ],
    faq: [
      { q: "Proč systém na míru, a ne hotová krabicová aplikace?", a: "Hotová aplikace se vyplatí, když vám sedí. Systém na míru dává smysl, když se kvůli krabici musíte přizpůsobovat vy, nebo když ji platíte za každého uživatele." },
      { q: "Můžeme začít s malou verzí?", a: "Ano, a doporučujeme to. První verze řeší to nejbolavější, další funkce přidáváme podle skutečného používání." },
      { q: "Dají se převést data z našich tabulek?", a: "Ano. Data z Excelu nebo CSV při spuštění převedeme, aby se nezačínalo od nuly." },
      { q: "Kde systém poběží?", a: "Na spolehlivém cloudovém hostingu, přístupný z prohlížeče v počítači i telefonu. Přístupy a data patří vám." },
    ],
    projects: ["Šichtovnice", "Sládek", "JPN Faktury"],
    inquiry: "/poptavka?typ=system",
    industries: ["doprava-a-kuryri", "gastro", "autoservisy"],
  },
];

export const industries: IndustryPage[] = [
  {
    slug: "remeslnici",
    name: "Řemeslníci",
    teaser: "Web, ze kterého vám zákazník rovnou zavolá.",
    h1: "Weby pro řemeslníky a stavební firmy",
    metaTitle: "Web pro řemeslníky a stavební firmy",
    description:
      "Web pro řemeslníky a stavební firmy: přehled služeb, ceník, fotky hotové práce a poptávkový formulář. Funguje na telefonu, od 8 000 Kč.",
    intro:
      "Zákazník hledá řemeslníka většinou na telefonu a rozhodne se během pár vteřin. Potřebuje vidět, co děláte, kde působíte a jak vás rychle sehnat.",
    needs: [
      { title: "Jasný přehled služeb", text: "Zednické práce, rekonstrukce, podlahy, zahrady. Každá služba srozumitelně, ideálně s orientační cenou." },
      { title: "Fotky hotové práce", text: "Galerie realizací přesvědčí víc než jakýkoli text. Fotky přidáte sami z telefonu." },
      { title: "Kontakt na jedno klepnutí", text: "Telefon a poptávkový formulář vždy po ruce, poptávka vám přijde rovnou do e-mailu." },
    ],
    features: ["Katalog služeb a ceník", "Galerie realizací", "Poptávkový formulář s e-mailem", "Lokální SEO pro váš kraj", "Hodnocení od zákazníků", "Rychlé načítání na telefonu"],
    projects: ["Hodinový manžel"],
    services: ["weby"],
    faq: [
      { q: "Najdou mě lidé z mého okolí?", a: "Web připravíme na hledání typu „řemeslník + město“: správné nadpisy, popisy, strukturovaná data a propojení s Google profilem firmy." },
      { q: "Nemám čas web spravovat. Je to problém?", a: "Není. Web po spuštění funguje sám, a když budete chtít něco změnit, napíšete nám." },
      { q: "Kolik takový web stojí?", a: "Prezentační web začíná na 8 000 Kč. Pevnou cenu dostanete po krátkém hovoru." },
    ],
  },
  {
    slug: "gastro",
    name: "Gastro a pivovary",
    teaser: "Menu, rezervace a interní systémy pro podniky.",
    h1: "Weby a systémy pro restaurace, kavárny a pivovary",
    metaTitle: "Web pro restauraci, kavárnu a pivovar",
    description:
      "Web pro restauraci, kavárnu nebo pivovar s aktuálním menu, otevírací dobou a rezervacemi. A interní systémy pro docházku personálu nebo fakturaci. Od 8 000 Kč.",
    intro:
      "Host chce na první pohled vidět menu, otevírací dobu a cestu k vám. Provoz zase potřebuje mít pořádek v docházce, směnách a fakturách. S obojím pomůžeme.",
    needs: [
      { title: "Aktuální menu", text: "Denní a stálé menu, které si upravíte sami za minutu, bez PDF a bez volání programátorovi." },
      { title: "Rezervace a kontakt", text: "Rezervační formulář nebo tlačítko pro zavolání, mapa, otevírací doba a parkování." },
      { title: "Pořádek v provozu", text: "Docházka personálu, plánování směn a hromadná fakturace jako jednoduchá webová aplikace." },
    ],
    features: ["Denní a stálé menu", "Rezervační formulář", "Otevírací doba a mapa", "Galerie podniku", "Docházka a směny personálu", "Automatická fakturace"],
    projects: ["Sládek", "JPN Faktury"],
    services: ["weby", "interni-systemy"],
    faq: [
      { q: "Můžu si menu měnit sám?", a: "Ano. Menu upravíte v jednoduché administraci z počítače i telefonu a hned se ukáže na webu." },
      { q: "Umíte i něco pro provoz, ne jen web?", a: "Ano. Pro Prokopský pivovar vznikla aplikace na docházku zaměstnanců a pro restaurační partnery automatická fakturace." },
      { q: "Kolik stojí web pro restauraci?", a: "Prezentační web začíná na 8 000 Kč, interní systémy podle rozsahu. Cenu znáte předem." },
    ],
  },
  {
    slug: "e-shopy",
    name: "E-shopy",
    teaser: "Katalog, košík nebo poptávka produktů.",
    h1: "E-shopy a produktové katalogy na míru",
    metaTitle: "E-shop a produktový katalog na míru",
    description:
      "E-shop nebo produktový katalog na míru: přehled zboží, filtrování, košík nebo poptávkový formulář a napojení na platby a dopravu. Rychlý na telefonu.",
    intro:
      "Některým firmám stačí přehledný katalog s poptávkou, jiné potřebují plnohodnotný košík a platby. Navrhneme řešení podle toho, jak u vás zákazníci opravdu nakupují.",
    needs: [
      { title: "Přehledný katalog", text: "Kategorie, filtry a vyhledávání, aby zákazník našel správný produkt během pár kliknutí." },
      { title: "Košík nebo poptávka", text: "Klasický nákup s platbou, nebo poptávkový formulář, když cenu skládáte individuálně." },
      { title: "Rychlost a vyhledávače", text: "Každá produktová stránka se rychle načte a má vlastní titulek a popis pro Google." },
    ],
    features: ["Katalog s filtry a vyhledáváním", "Košík a platby, nebo poptávka", "Správa produktů", "Napojení na dopravce", "Produktové SEO", "E-mailová potvrzení objednávek"],
    projects: ["Autíčkadíly", "Auto-Bazar"],
    services: ["weby"],
    faq: [
      { q: "Postavíte mi e-shop, nebo jen katalog?", a: "Obojí. Pro prodejce autodílů vznikl přehled produktů s poptávkovým formulářem, protože zákazníci se chtěli nejdřív poradit. Když chcete prodávat rovnou, přidáme košík a platby." },
      { q: "Můžu si produkty přidávat sám?", a: "Ano, v administraci přidáte produkt, fotky, cenu i skladovost." },
      { q: "Kolik stojí e-shop?", a: "Záleží na počtu produktů, platbách a napojení na sklad nebo dopravce. Po hovoru dostanete pevnou cenu." },
    ],
  },
  {
    slug: "prezentacni-weby",
    name: "Prezentační weby",
    teaser: "Vizitka firmy, která na první pohled sedí.",
    h1: "Prezentační weby pro firmy a živnostníky",
    metaTitle: "Prezentační web pro firmu od 8 000 Kč",
    description:
      "Prezentační web pro firmu od 8 000 Kč: kdo jste, co nabízíte, reference a kontakt. Responzivní, rychlý a připravený na Google.",
    intro:
      "Prezentační web je první dojem, který o vás zákazník má. Má rychle říct, kdo jste, co nabízíte a proč zrovna vy, a pak ho dovést ke kontaktu.",
    needs: [
      { title: "Srozumitelné sdělení", text: "Hned nahoře je jasné, co děláte a pro koho. Žádné obecné fráze." },
      { title: "Důvěra", text: "Ukázky práce, reference a skutečná fotka místo fotobanky." },
      { title: "Cesta ke kontaktu", text: "Každá stránka končí jasným dalším krokem: zavolat, napsat nebo poptat." },
    ],
    features: ["Úvodní stránka, služby, o nás, kontakt", "Responzivní design", "Kontaktní formulář", "Technické SEO", "Napojení na Google Analytics", "Správa textů a fotek"],
    projects: ["Hodinový manžel", "Vojta Tuturil", "Autíčkadíly"],
    services: ["weby"],
    faq: [
      { q: "Kolik stránek prezentační web má?", a: "Obvykle čtyři až šest: úvod, služby, ukázky práce, o vás a kontakt. Rozsah přizpůsobíme tomu, co chcete říct." },
      { q: "Napíšete i texty?", a: "Pomůžeme s nimi. Vy dodáte fakta o firmě, my je převedeme do srozumitelných textů pro web." },
      { q: "Kolik stojí prezentační web?", a: "Od 8 000 Kč. Pevnou cenu dostanete předem." },
    ],
  },
  {
    slug: "realitni-makleri",
    name: "Realitní makléři",
    teaser: "Vlastní nabídka nemovitostí a osobní značka.",
    h1: "Weby pro realitní makléře a kanceláře",
    metaTitle: "Web pro realitního makléře na míru",
    description:
      "Web pro realitního makléře s vlastní databází nemovitostí, detailem nabídky s fotogalerií, recenzemi z Google a blogem.",
    intro:
      "Makléř prodává hlavně sebe. Vlastní web s nabídkou nemovitostí, referencemi a blogem buduje důvěru, kterou na realitním portálu mezi stovkami inzerátů nezískáte.",
    needs: [
      { title: "Vlastní nabídka nemovitostí", text: "Databáze nabídek s filtrováním a detailem každé nemovitosti včetně fotogalerie." },
      { title: "Osobní značka", text: "Fotka, příběh, recenze klientů z Google a blog, který ukazuje, že trhu rozumíte." },
      { title: "Poptávky od prodávajících", text: "Formulář pro ty, kdo chtějí prodat, a upozornění do e-mailu." },
    ],
    features: ["Databáze nemovitostí", "Detail nabídky s fotogalerií", "Recenze z Google", "Blog", "Formulář pro prodávající", "Administrace nabídek"],
    projects: ["Vojta Tuturil"],
    services: ["weby"],
    faq: [
      { q: "Můžu nabídky přidávat sám?", a: "Ano. V administraci přidáte nemovitost, fotky a popis a nabídka se hned ukáže na webu." },
      { q: "Jde zobrazit recenze z Google?", a: "Ano. Na webu realitního makléře Vojty Tuturila jsou recenze z Google napojené přímo." },
      { q: "Kolik takový web stojí?", a: "Záleží hlavně na databázi nabídek a administraci. Po krátkém hovoru dostanete pevnou cenu." },
    ],
  },
  {
    slug: "autoservisy",
    name: "Autoservisy a autodíly",
    teaser: "Poptávka dílů, objednávky do servisu, inzerce vozů.",
    h1: "Weby pro autoservisy, prodejce dílů a autobazary",
    metaTitle: "Web pro autoservis a prodej autodílů",
    description:
      "Web pro autoservis, prodejce autodílů nebo autobazar: přehled služeb a dílů, poptávkový formulář, objednávky do servisu a výpis vozů.",
    intro:
      "Zákazník chce vědět, jestli máte díl skladem, kdy ho vezmete do servisu, nebo jak auto vypadá zblízka. Web mu má odpovědět dřív, než zavolá konkurenci.",
    needs: [
      { title: "Poptávka dílů", text: "Formulář, kam zákazník zadá vůz a díl, a vám přijde přehledná poptávka do e-mailu." },
      { title: "Objednání do servisu", text: "Výběr služby a termínu bez telefonování, s potvrzením e-mailem." },
      { title: "Výpis vozů", text: "Inzeráty s fotkami, parametry a detailem, případně i dražby." },
    ],
    features: ["Přehled služeb a dílů", "Poptávkový formulář", "Objednávky do servisu", "Výpis vozů s detailem", "Ochrana formulářů proti spamu", "Lokální SEO"],
    projects: ["Autíčkadíly", "Auto-Bazar"],
    services: ["weby", "interni-systemy"],
    faq: [
      { q: "Co když mi formulář zaplaví spam?", a: "Formuláře chráníme omezením počtu odeslání. U webu Autíčkadíly to řeší Upstash Redis." },
      { q: "Můžu mít na webu objednávání do servisu?", a: "Ano. Zákazník vybere službu a termín a vám přijde objednávka, kterou potvrdíte." },
      { q: "Kolik takový web stojí?", a: "Prezentační web začíná na 8 000 Kč. Objednávky nebo výpis vozů cenu zvyšují podle rozsahu." },
    ],
  },
  {
    slug: "doprava-a-kuryri",
    name: "Doprava a kurýři",
    teaser: "Plánování směn, řidiči a fakturace v jedné aplikaci.",
    h1: "Aplikace pro dopravu, rozvoz a kurýrní služby",
    metaTitle: "Aplikace pro plánování směn kurýrů a řidičů",
    description:
      "Webová aplikace pro dopravní a kurýrní firmy: plánování směn, správa řidičů, přehled obsazenosti a fakturace. Každý řidič vidí jen své směny, vy celý přehled.",
    intro:
      "Plánovat směny desítek řidičů v tabulce a skupinovém chatu je cesta k chybám. Jedna aplikace, kde řidič zadá dostupnost a vy vidíte obsazenost, ušetří hodiny týdně.",
    needs: [
      { title: "Plánování směn", text: "Řidiči zadávají dostupnost, vy obsazujete směny a hned vidíte díry v rozpisu." },
      { title: "Dvě verze aplikace", text: "Admin vidí všechno, řidič jen své směny. Každý má vlastní přihlášení." },
      { title: "Fakturace a historie", text: "Podklady pro fakturaci, log změn a exporty do Excelu bez přepisování." },
    ],
    features: ["Plánování a obsazování směn", "Správa řidičů", "Verze pro řidiče", "Log změn", "Fakturační modul", "Export do Excelu"],
    projects: ["Šichtovnice"],
    services: ["interni-systemy", "mobilni-aplikace"],
    faq: [
      { q: "Musí si řidiči něco instalovat?", a: "Nemusí. Aplikace běží v prohlížeči telefonu, stačí se přihlásit. Pokud chcete notifikace, dá se rozšířit na mobilní aplikaci." },
      { q: "Můžeme aplikaci upravit pro náš způsob práce?", a: "Ano, proto ji stavíme na míru. Aplikace se přizpůsobí vašemu postupu, ne obráceně." },
      { q: "Kolik taková aplikace stojí?", a: "Podle rozsahu. Doporučujeme začít menší verzí. Po hovoru dostanete pevnou cenu." },
    ],
  },
  {
    slug: "salony-krasy",
    name: "Salony a služby krásy",
    teaser: "Online rezervace pro kadeřnictví, kosmetiku a masáže.",
    h1: "Weby s rezervacemi pro salony, kosmetiku a masáže",
    metaTitle: "Web s rezervacemi pro salon a masáže",
    description:
      "Web pro kadeřnictví, kosmetický salon nebo masáže s online rezervací termínů, ceníkem služeb a galerií. Méně telefonování, víc času na klienty.",
    intro:
      "Když máte ruce v práci, nemůžete brát telefon. Online rezervace přijme objednávku i v deset večer a klientka hned vidí volné termíny.",
    needs: [
      { title: "Online rezervace", text: "Klient vybere službu, pracovníka a volný termín. Vám přijde potvrzení a do kalendáře záznam." },
      { title: "Ceník a služby", text: "Přehledný ceník s délkou procedur, aby klient věděl, co si objednává." },
      { title: "Galerie a atmosféra", text: "Fotky prostoru a práce, které prodávají lépe než slova." },
    ],
    features: ["Online rezervace termínů", "Ceník služeb", "Více pracovníků a kalendářů", "Připomínky e-mailem", "Galerie prací", "Odkazy na Instagram"],
    projects: ["Šichtovnice"],
    projectsNote: "Web pro salon v portfoliu zatím nemáme. Plánování termínů a kalendář ale funguje na stejném principu jako aplikace pro plánování směn.",
    services: ["weby", "mobilni-aplikace"],
    faq: [
      { q: "Můžu si termíny blokovat sám?", a: "Ano. V administraci si zablokujete dovolenou, pauzy nebo dny, kdy nepracujete." },
      { q: "Funguje to pro víc kadeřnic nebo maserů?", a: "Ano. Každý pracovník má svůj kalendář a klient si vybere, ke komu jde." },
      { q: "Kolik stojí web s rezervacemi?", a: "Prezentační web začíná na 8 000 Kč, rezervační systém cenu zvyšuje podle rozsahu. Pevnou cenu znáte předem." },
    ],
  },
  {
    slug: "ubytovani",
    name: "Ubytování a penziony",
    teaser: "Přímé rezervace bez provize portálům.",
    h1: "Weby pro penziony, chaty a apartmány",
    metaTitle: "Web s rezervacemi pro penzion a chatu",
    description:
      "Web pro penzion, chatu nebo apartmány s fotogalerií pokojů, kalendářem obsazenosti a přímou rezervací, bez provize portálům.",
    intro:
      "Rezervační portály vám přivedou hosty, ale z každé rezervace si vezmou provizi. Vlastní web s kalendářem obsazenosti dává hostům důvod rezervovat napřímo.",
    needs: [
      { title: "Pokoje a fotky", text: "Každý pokoj nebo apartmán s fotogalerií, vybavením a cenou za noc." },
      { title: "Kalendář obsazenosti", text: "Host hned vidí volné termíny a pošle rezervaci bez psaní e-mailů tam a zpět." },
      { title: "Okolí a důvod přijet", text: "Výlety, restaurace a akce v okolí. Pomáhá to hostům i vyhledávačům." },
    ],
    features: ["Pokoje s fotogalerií", "Kalendář obsazenosti", "Rezervační formulář", "Ceník a sezónní ceny", "Tipy na výlety v okolí", "Vícejazyčná verze"],
    projects: [],
    projectsNote: "Web pro ubytování v portfoliu zatím nemáme. Rezervace, kalendář a správa nabídek ale stavíme i v jiných projektech, třeba u webu realitního makléře.",
    services: ["weby"],
    faq: [
      { q: "Dá se kalendář propojit s rezervačními portály?", a: "Většina portálů umí sdílet obsazenost přes kalendářový odkaz. Při návrhu ověříme, co nabízí ten váš." },
      { q: "Můžu mít web i v angličtině a němčině?", a: "Ano, web připravíme vícejazyčný a texty si budete moct upravovat v každém jazyce." },
      { q: "Kolik stojí web pro penzion?", a: "Prezentační web začíná na 8 000 Kč, kalendář a rezervace cenu zvyšují podle rozsahu." },
    ],
  },
  {
    slug: "fitness-a-studia",
    ogImage: "/og/obory.png",
    name: "Fitness, jóga a studia",
    teaser: "Rozvrh lekcí, rezervace místa a permanentky.",
    h1: "Weby a rezervace pro fitness, jógu a pohybová studia",
    metaTitle: "Web s rozvrhem lekcí pro fitness a jógu",
    description:
      "Web pro fitness, jógové nebo taneční studio s rozvrhem lekcí, rezervací místa a přehledem permanentek. Od 8 000 Kč.",
    intro:
      "Klient chce vědět, kdy je lekce, jestli je volné místo a kolik stojí vstup. Když to musí zjišťovat přes zprávy na Instagramu, často to vzdá. Rozvrh s rezervací odpoví za vás.",
    needs: [
      { title: "Rozvrh lekcí", text: "Týdenní rozvrh s lektorem, kapacitou a úrovní. Změny a zrušené lekce upravíte sami." },
      { title: "Rezervace místa", text: "Klient si lekci zarezervuje i zruší z telefonu. Vy vidíte, kolik lidí přijde." },
      { title: "Ceník a permanentky", text: "Jednorázový vstup, permanentky a první lekce zdarma srozumitelně na jednom místě." },
    ],
    features: ["Týdenní rozvrh lekcí", "Rezervace a rušení míst", "Kapacita a čekací listina", "Ceník a permanentky", "Profily lektorů", "Připomínky e-mailem"],
    projects: ["Šichtovnice"],
    projectsNote: "Web pro fitness nebo studio v portfoliu zatím nemáme. Rozvrh s obsazeností ale funguje na stejném principu jako aplikace pro plánování směn.",
    services: ["weby", "mobilni-aplikace"],
    faq: [
      { q: "Můžou si klienti lekci sami zrušit?", a: "Ano. Do termínu, který si nastavíte, lekci zruší jedním klepnutím a místo se uvolní dalším." },
      { q: "Zvládne to víc sálů a lektorů?", a: "Ano. Každá lekce má svůj sál, lektora a kapacitu a rozvrh se podle nich dá filtrovat." },
      { q: "Potřebujeme mobilní aplikaci?", a: "Většině studií stačí web, který se na telefonu chová jako aplikace. Aplikace se vyplatí, když chcete push notifikace nebo věrnostní program. Probereme to upřímně na hovoru." },
      { q: "Kolik takový web stojí?", a: "Prezentační web začíná na 8 000 Kč, rozvrh s rezervacemi cenu zvyšuje podle rozsahu. Pevnou cenu znáte předem." },
    ],
  },
  {
    slug: "ordinace",
    ogImage: "/og/obory.png",
    name: "Ordinace a zdravotní praxe",
    teaser: "Ordinační hodiny, objednání a aktuality pro pacienty.",
    h1: "Weby pro ordinace, zubaře a fyzioterapeuty",
    metaTitle: "Web pro ordinaci a fyzioterapii",
    description:
      "Web pro ordinaci, zubní praxi, fyzioterapii nebo psychologa: ordinační hodiny, aktuality o dovolené a zástupu, žádost o objednání a ceník výkonů.",
    intro:
      "Pacient hledá hlavně ordinační hodiny, jestli berete nové pacienty a jak se objednat. Web, který na to odpoví hned, ušetří telefony na recepci a zmatek při dovolené.",
    needs: [
      { title: "Hodiny a aktuality", text: "Ordinační hodiny, dovolená a zástup vždy aktuálně nahoře na stránce. Změníte je sami za minutu." },
      { title: "Objednání bez telefonu", text: "Žádost o termín přes formulář nebo napojení na rezervační systém, který už používáte." },
      { title: "Čitelnost pro každého", text: "Velké písmo, jasný kontrast a ovládání, se kterým si poradí i starší pacienti." },
    ],
    features: ["Ordinační hodiny a aktuality", "Žádost o objednání", "Ceník nehrazených výkonů", "Informace pro nové pacienty", "Mapa a bezbariérový přístup", "Přístupnost a velké písmo"],
    projects: [],
    projectsNote: "Web pro ordinaci v portfoliu zatím nemáme. Formuláře s upozorněním e-mailem, správu obsahu a přístupnost ale stavíme u každého webu.",
    services: ["weby"],
    faq: [
      { q: "Můžu si aktuality o dovolené měnit sám?", a: "Ano. V jednoduché administraci změníte hodiny i oznámení a na webu se ukážou hned." },
      { q: "Jak je to s osobními údaji pacientů?", a: "Formulář chce jen to, co je k objednání opravdu potřeba, a zdravotní údaje přes web nesbírá. Kam zprávy chodí a jak dlouho se uchovávají, domluvíme předem a zapíšeme." },
      { q: "Umíte web napojit na náš rezervační systém?", a: "Pokud ho systém umožňuje vložit nebo na něj odkázat, ano. Při návrhu ověříme, co nabízí ten váš." },
      { q: "Kolik stojí web pro ordinaci?", a: "Prezentační web začíná na 8 000 Kč. Pevnou cenu dostanete po krátkém hovoru." },
    ],
  },
  {
    slug: "vinoteky",
    ogImage: "/og/obory.png",
    name: "Vinotéky a specializované obchody",
    teaser: "Nabídka, degustace a e-shop pro malý obchod.",
    h1: "Weby a e-shopy pro vinotéky a specializované obchody",
    metaTitle: "Web a e-shop pro vinotéku",
    description:
      "Web pro vinotéku, delikatesy nebo jiný specializovaný obchod: nabídka s filtry, degustace a akce s přihláškou, e-shop nebo rezervace. Od 8 000 Kč.",
    intro:
      "Malý obchod prodává hlavně znalostí a atmosférou. Web má ukázat, co máte na skladě, proč zrovna to, a pozvat lidi na degustaci nebo si zboží rovnou objednat.",
    needs: [
      { title: "Nabídka, ve které se dá hledat", text: "Vína podle země, odrůdy nebo ceny. Každá položka s popisem, který by řekl prodavač za pultem." },
      { title: "Akce a degustace", text: "Kalendář degustací s přihláškou a počtem volných míst. Pozvánku sdílíte jedním odkazem." },
      { title: "Prodej i mimo otevírací dobu", text: "E-shop s rozvozem, nebo rezervace k vyzvednutí na prodejně, podle toho, jak to máte zařízené." },
    ],
    features: ["Katalog s filtry", "E-shop nebo rezervace k vyzvednutí", "Kalendář degustací a akcí", "Potvrzení věku u alkoholu", "Dárkové poukazy", "Otevírací doba a mapa"],
    projects: ["Sole di Vino"],
    projectsNote: "Vinotéka Sole di Vino je jeden z projektů studia. Další ukázky e-shopů najdete u oboru E-shopy.",
    services: ["weby"],
    faq: [
      { q: "Potřebuju rovnou e-shop?", a: "Ne vždy. Často stačí přehledná nabídka s rezervací k vyzvednutí a e-shop přidáme, až se ukáže zájem. Doporučíme podle toho, jak u vás lidé nakupují." },
      { q: "Můžu si vína a akce přidávat sám?", a: "Ano. Položky, fotky, ceny i termíny degustací upravíte v administraci." },
      { q: "Jak řešíte prodej alkoholu přes web?", a: "Při objednávce zákazník potvrdí, že je mu 18 let, a podmínky prodeje a doručení nastavíme podle toho, jak prodáváte. Konkrétní povinnosti si ověřte se svým účetním nebo právníkem." },
      { q: "Kolik stojí web pro vinotéku?", a: "Prezentační web začíná na 8 000 Kč. E-shop nebo kalendář akcí cenu zvyšují podle rozsahu, pevnou cenu znáte předem." },
    ],
  },
];

export const serviceBySlug = (slug?: string) => services.find((s) => s.slug === slug);
export const industryBySlug = (slug?: string) => industries.find((i) => i.slug === slug);

/* ---------- per-route meta, used by the client and by the server ---------- */

export const SITE_URL = "https://lwkstudio.com";
export const SITE_NAME = "Lowkey Studio";

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  ogImage: string;
  /** the page's H1, also served in the initial HTML so crawlers and audits see it without JavaScript */
  h1?: string;
  /** schema.org objects for this page, without @context */
  jsonLd?: object[];
}

/** The studio itself is described once per page by the server (api/lib/pageMeta.ts). */
const provider = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: "Lowkey Studio", url: SITE_URL };

function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}

function faqPage(faq: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export const routeMeta: RouteMeta[] = [
  {
    path: "/",
    h1: "Navrhujeme a programujeme weby a aplikace pro malé firmy",
    title: "Lowkey Studio | Weby a aplikace pro malé firmy, Praha",
    description: "Lowkey Studio z Prahy navrhuje a programuje weby, webové a mobilní aplikace a automatizace pro malé firmy. Cenu víte předem, weby od 8 000 Kč.",
    ogImage: "/og/home.png",
  },
  {
    path: "/services",
    h1: "Co pro vás postavíme",
    title: "Služby a ceny | Lowkey Studio",
    description: "Weby od 8 000 Kč, mobilní aplikace od 25 000 Kč, individuální projekty a péče o web. Cenu víte předem.",
    ogImage: "/og/services.png",
  },
  {
    path: "/obory",
    h1: "Weby a aplikace podle oboru",
    title: "Weby a aplikace podle oboru | Lowkey Studio",
    description: "Weby a aplikace pro řemeslníky, gastro, e-shopy, makléře, autoservisy, dopravu, salony, fitness, ordinace, vinotéky a ubytování. S ukázkami z praxe.",
    ogImage: "/og/obory.png",
  },
  {
    path: "/ukazky",
    h1: "Klikací ukázky webů podle oboru",
    title: "Klikací ukázky webů podle oboru | Lowkey Studio",
    description: "Vyzkoušejte si web pro řemeslníka, hospodu, e-shop, makléře, autoservis, salon nebo penzion. Rezervace, košík i kalkulačka fungují, firmy jsou smyšlené.",
    ogImage: "/og/obory.png",
  },
  {
    path: "/projects",
    h1: "Weby a aplikace, které jsme postavili",
    title: "Projekty | Lowkey Studio",
    description: "Weby, aplikace a automatizace, které jsme postavili pro malé firmy: web realitního makléře, docházka pro pivovar, plánování směn kurýrů a další.",
    ogImage: "/og/home.png",
  },
  {
    path: "/about",
    h1: "Dva lidi, jedno studio",
    title: "Denis Řezníček a Ondřej Jansa | Lowkey Studio",
    description: "Lowkey Studio založili Denis Řezníček a Ondřej Jansa, dva vývojáři z Prahy. Navrhujeme a programujeme weby, aplikace a automatizace pro malé firmy.",
    ogImage: "/og/home.png",
  },
  {
    path: "/contact",
    h1: "Pojďme spolu něco postavit",
    title: "Kontakt | Lowkey Studio",
    description: "Mluvíte přímo s Denisem Řezníčkem a Ondřejem Jansou. Zarezervujte si 15minutový hovor, spočítejte si cenu nebo pošlete zadání. Odpovíme do 24 hodin.",
    ogImage: "/og/home.png",
  },
  {
    path: "/cenik",
    h1: priceMeta.h1,
    title: `${priceMeta.metaTitle} | ${SITE_NAME}`,
    description: priceMeta.description,
    ogImage: "/og/services.png",
    jsonLd: [
      {
        "@type": "OfferCatalog",
        name: "Ceník Lowkey Studia",
        url: `${SITE_URL}/cenik`,
        itemListElement: priceRows.map((r) => ({
          "@type": "Offer",
          name: r.title,
          description: r.text,
          url: `${SITE_URL}${r.page}`,
          priceCurrency: "CZK",
          priceSpecification: {
            "@type": r.monthly ? "UnitPriceSpecification" : "PriceSpecification",
            minPrice: r.from,
            priceCurrency: "CZK",
            ...(r.monthly ? { unitCode: "MON" } : {}),
          },
          offeredBy: provider,
        })),
      },
      faqPage(priceFaq),
      breadcrumbs([{ name: "Úvod", path: "/" }, { name: "Služby", path: "/services" }, { name: "Ceník", path: "/cenik" }]),
    ],
  },
  {
    path: "/poptavka",
    h1: "Spočítejte si orientační cenu",
    title: "Poptávka a orientační cena | Lowkey Studio",
    description: "Odpovězte na pět otázek o svém webu, e-shopu nebo aplikaci a hned uvidíte orientační cenu. Nezávazně, přesnou nabídku pošleme do 24 hodin.",
    ogImage: "/og/services.png",
  },
  {
    path: "/rezervace",
    h1: "Zavolejme si na 15 minut",
    title: "Rezervace 15minutového hovoru | Lowkey Studio",
    description: "Vyberte si termín a probereme váš web, e-shop nebo aplikaci po telefonu nebo přes video. 15 minut, zdarma a nezávazně. Lowkey Studio, Praha.",
    ogImage: "/og/home.png",
  },
  {
    path: "/blog",
    h1: "Poznámky z dílny",
    title: "Blog | Lowkey Studio",
    description: "Poznámky z dílny Lowkey Studia: co jsme se naučili při stavbě webů, aplikací a automatizací pro malé firmy. Krátce, k věci a bez technické hantýrky.",
    ogImage: "/og/home.png",
    jsonLd: [{ "@type": "Blog", name: "Blog Lowkey Studio", url: `${SITE_URL}/blog`, inLanguage: "cs", publisher: provider }],
  },
  {
    path: "/audit-webu",
    h1: "Audit webu zdarma",
    title: "Audit webu zdarma: rychlost, mobil a SEO | Lowkey Studio",
    description: "Zadejte adresu webu a za půl minuty uvidíte, jak rychlý je na mobilu, jak se zobrazí na telefonu a co mu chybí pro Google. Zdarma, bez registrace.",
    ogImage: "/og/audit-webu.png",
    jsonLd: [
      {
        "@type": "WebApplication",
        name: "Audit webu zdarma",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: 0, priceCurrency: "CZK" },
        provider,
        url: `${SITE_URL}/audit-webu`,
      },
    ],
  },
  {
    path: "/kalkulacka",
    h1: "Kolik vás stojí starý web?",
    title: "Kolik vás stojí starý web? Kalkulačka | Lowkey Studio",
    description: "Zadejte návštěvnost a počet poptávek a spočítejte si, kolik poptávek a tržeb vám zastaralý web odhadem bere. Zdarma, bez registrace.",
    ogImage: "/og/kalkulacka.png",
  },
  ...services.map<RouteMeta>((s) => ({
    path: `/sluzby/${s.slug}`,
    h1: s.h1,
    title: `${s.metaTitle} | ${SITE_NAME}`,
    description: s.description,
    ogImage: `/og/sluzby-${s.slug}.png`,
    jsonLd: [
      {
        "@type": "Service",
        name: s.name,
        serviceType: s.name,
        description: s.description,
        provider,
        areaServed: { "@type": "Country", name: "Česká republika" },
        url: `${SITE_URL}/sluzby/${s.slug}`,
        ...(s.priceValue
          ? { offers: { "@type": "Offer", priceCurrency: "CZK", priceSpecification: { "@type": "PriceSpecification", minPrice: s.priceValue, priceCurrency: "CZK" } } }
          : {}),
      },
      faqPage(s.faq),
      breadcrumbs([{ name: "Úvod", path: "/" }, { name: "Služby", path: "/services" }, { name: s.name, path: `/sluzby/${s.slug}` }]),
    ],
  })),
  {
    path: CARE_PATH,
    h1: careMeta.h1,
    title: `${careMeta.metaTitle} | ${SITE_NAME}`,
    description: careMeta.description,
    ogImage: "/og/sluzby-pece-o-web.png",
    jsonLd: [
      {
        "@type": "Service",
        name: "Péče o web",
        serviceType: "Správa a údržba webových stránek",
        description: careMeta.description,
        provider,
        areaServed: { "@type": "Country", name: "Česká republika" },
        url: `${SITE_URL}${CARE_PATH}`,
        offers: carePlans.map((p) => ({
          "@type": "Offer",
          name: p.name,
          priceCurrency: "CZK",
          priceSpecification: { "@type": "UnitPriceSpecification", price: priceOf(p), priceCurrency: "CZK", unitCode: "MON" },
        })),
      },
      faqPage(careFaq),
      breadcrumbs([{ name: "Úvod", path: "/" }, { name: "Služby", path: "/services" }, { name: "Péče o web", path: CARE_PATH }]),
    ],
  },
  ...industries.map<RouteMeta>((i) => ({
    path: `/obory/${i.slug}`,
    h1: i.h1,
    title: `${i.metaTitle} | ${SITE_NAME}`,
    description: i.description,
    ogImage: i.ogImage ?? `/og/obory-${i.slug}.png`,
    jsonLd: [
      {
        "@type": "Service",
        name: i.h1,
        description: i.description,
        provider,
        audience: { "@type": "BusinessAudience", name: i.name },
        areaServed: { "@type": "Country", name: "Česká republika" },
        url: `${SITE_URL}/obory/${i.slug}`,
      },
      faqPage(i.faq),
      breadcrumbs([{ name: "Úvod", path: "/" }, { name: "Obory", path: "/obory" }, { name: i.name, path: `/obory/${i.slug}` }]),
    ],
  })),
  ...enRouteMeta(SITE_URL),
];

export const metaForPath = (path: string) => {
  const clean = path.replace(/\/+$/, "") || "/";
  return routeMeta.find((m) => m.path === clean);
};
