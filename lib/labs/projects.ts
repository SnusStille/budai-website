export type ProjectLang = "sv" | "en";

export type LabProject = {
  slug: string;
  index: string;
  title: string;
  category: Record<ProjectLang, string>;
  tagline: Record<ProjectLang, string>;
  summary: Record<ProjectLang, string>;
  concept: Record<ProjectLang, string>;
  year: string;
  image: string;
  accent: string;
  surface: string;
  span: "wide" | "tall" | "standard";
  group: "web" | "product" | "immersive";
  features: Array<{ title: Record<ProjectLang, string>; body: Record<ProjectLang, string> }>;
  stack: string[];
  palette: string[];
  prompt: Record<ProjectLang, string>;
};

/**
 * Original concept work created for Stilledev Labs. These are visual and
 * technical explorations, not client case studies or shipped products.
 */
export const LAB_PROJECTS: LabProject[] = [
  {
    slug: "aether",
    index: "01",
    title: "Aether",
    category: { en: "Immersive 3D experience", sv: "Immersiv 3D-upplevelse" },
    tagline: { en: "A world you move through, not a page you scroll.", sv: "En värld du förflyttar dig genom, inte en sida du scrollar." },
    summary: {
      en: "A cinematic WebGL concept where one continuous object unfolds as the visitor travels deeper into the story.",
      sv: "Ett filmiskt WebGL-koncept där ett sammanhängande objekt öppnas alltmedan besökaren förflyttas djupare in i berättelsen.",
    },
    concept: {
      en: "Aether explores how a digital launch can feel like entering a physical space. The camera follows a single path through a liquid-chrome sculpture, with light, atmosphere and typography changing at each threshold. The interface stays quiet so the world carries the narrative.",
      sv: "Aether undersöker hur en digital lansering kan kännas som att kliva in i ett fysiskt rum. Kameran följer en enda bana genom en skulptur av flytande krom, där ljus, atmosfär och typografi förändras vid varje tröskel. Gränssnittet håller sig tyst så att världen bär berättelsen.",
    },
    year: "2026",
    image: "/work/aether.webp",
    accent: "#8ff5e1",
    surface: "#071012",
    span: "wide",
    group: "immersive",
    features: [
      { title: { en: "Scroll as camera", sv: "Scroll som kamera" }, body: { en: "A reversible camera path turns native scroll into a guided journey through the object.", sv: "En reversibel kamerabana gör native scroll till en guidad resa genom objektet." } },
      { title: { en: "Responsive atmosphere", sv: "Responsiv atmosfär" }, body: { en: "Light density, particle count and render resolution adapt to the device instead of flattening the experience.", sv: "Ljusdensitet, partikelantal och renderupplösning anpassas till enheten i stället för att experiencen plattas till." } },
      { title: { en: "Graceful fallback", sv: "Graceful fallback" }, body: { en: "A composed static scene and complete HTML narrative remain available without WebGL or with reduced motion.", sv: "En komponerad statisk scen och fullständig HTML-berättelse finns kvar utan WebGL eller med reducerad rörelse." } },
    ],
    stack: ["Next.js", "Three.js", "GLSL", "WebGL"],
    palette: ["#071012", "#8ff5e1", "#d9fff6"],
    prompt: {
      en: "I want an immersive 3D website where scrolling moves the camera through a visual world. Can you help me scope a concept like Aether?",
      sv: "Jag vill ha en immersiv 3D-hemsida där scrollningen förflyttar kameran genom en visuell värld. Kan du hjälpa mig att scopa ett koncept som Aether?",
    },
  },
  {
    slug: "maison",
    index: "02",
    title: "Maison",
    category: { en: "Luxury digital experience", sv: "Lyxig digital upplevelse" },
    tagline: { en: "Quiet luxury, expressed through space and light.", sv: "Tyst lyx, uttryckt genom rum och ljus." },
    summary: {
      en: "An editorial hospitality concept built around warm materials, cinematic imagery and unhurried transitions.",
      sv: "Ett redaktionellt hotellkoncept byggt kring varma material, filmiska bilder och ostörda övergångar.",
    },
    concept: {
      en: "Maison is a visual exploration of a premium retreat. Large imagery, generous typography and a warm material palette create a sense of arrival before a single form is filled. Motion is slow and deliberate, closer to turning a page than using a website.",
      sv: "Maison är en visuell utforskning av en exklusiv retreat. Stora bilder, generös typografi och en varm materialpalett skapar en känsla av ankomst innan något formulär fylls i. Rörelsen är långsam och avsiktlig, närmare att vrida en sida än att använda en webbplats.",
    },
    year: "2026",
    image: "/work/maison.webp",
    accent: "#d8b98b",
    surface: "#e9e1d4",
    span: "tall",
    group: "web",
    features: [
      { title: { en: "Editorial pacing", sv: "Redaktionell takt" }, body: { en: "Full-bleed imagery alternates with narrow reading columns to create rhythm and restraint.", sv: "Fullbleeda bilder växlar med smala läskolumner för att skapa rytm och återhållsamhet." } },
      { title: { en: "Material-led interface", sv: "Materialstyrt gränssnitt" }, body: { en: "Warm neutrals, fine rules and serif details make the digital surface feel tactile.", sv: "Varma neutraler, tunna linjer och serifdetaljer gör den digitala ytan taktil." } },
      { title: { en: "Cinematic arrival", sv: "Filmisk ankomst" }, body: { en: "A paced opening sequence establishes place and mood without delaying access to the content.", sv: "En avpaced öppningssekvens etablerar plats och stämning utan att fördröja tillgången till innehållet." } },
    ],
    stack: ["Next.js", "Sanity", "Motion", "Image pipeline"],
    palette: ["#e9e1d4", "#d8b98b", "#2b241d"],
    prompt: {
      en: "I need a premium website for a hospitality or lifestyle brand, with large imagery, elegant typography and cinematic transitions. Can we explore a direction like Maison?",
      sv: "Jag behöver en premiumhemsida för ett hotell- eller livsstilsvarumärke, med stora bilder, elegant typografi och filmiska övergångar. Kan vi utforska en riktning som Maison?",
    },
  },
  {
    slug: "nodal",
    index: "03",
    title: "Nodal",
    category: { en: "AI SaaS platform", sv: "AI SaaS-plattform" },
    tagline: { en: "Complex intelligence, made calmly usable.", sv: "Komplex intelligens, gjord lugnt användbar." },
    summary: {
      en: "A product concept for an AI operations platform, translating dense workflows into a clear and trustworthy dashboard.",
      sv: "En produktkoncept för en AI-operationsplattform som översätter täta arbetsflöden till en tydlig och pålitlig dashboard.",
    },
    concept: {
      en: "Nodal asks what an AI workspace should feel like when the underlying system is genuinely complex. The concept uses layered glass panels, progressive disclosure and a strong information hierarchy to keep the user oriented. Every graph has a job: explain, compare or support a decision.",
      sv: "Nodal ställer frågan hur en AI-arbetsyta ska kännas när underliggande system verkligen är komplexa. Konceptet använder lager av glas, progressiv disclosure och en stark informationshierarki för att hålla användaren orienterad. Varje graf har en uppgift: förklara, jämföra eller stödja ett beslut.",
    },
    year: "2026",
    image: "/work/nodal.webp",
    accent: "#67d9ff",
    surface: "#07111d",
    span: "standard",
    group: "product",
    features: [
      { title: { en: "Progressive disclosure", sv: "Progressiv disclosure" }, body: { en: "The interface reveals depth only when the user asks for it, keeping the first layer calm.", sv: "Gränssnittet visar djup först när användaren ber om det, vilket håller det första lagret lugnt." } },
      { title: { en: "Decision-first data", sv: "Beslutsstyrd data" }, body: { en: "Charts are composed around questions and outcomes rather than raw metric volume.", sv: "Grafer komponeras kring frågor och utfall snarare än rå mängd mått." } },
      { title: { en: "Trust by design", sv: "Tillit genom design" }, body: { en: "Sources, confidence and model state remain visible wherever AI-generated output appears.", sv: "Källor, säkerhet och modellstatus förblir synliga där AI-genererat innehåll visas." } },
    ],
    stack: ["React", "TypeScript", "D3", "AI streaming"],
    palette: ["#07111d", "#67d9ff", "#b8f3ff"],
    prompt: {
      en: "I have an idea for an AI SaaS dashboard that needs to make complex workflows feel simple. Can you help me define the MVP and interface direction?",
      sv: "Jag har en idé om en AI SaaS-dashboard som behöver göra komplexa arbetsflöden enkla. Kan du hjälpa mig att definiera MVP och riktning för gränssnittet?",
    },
  },
  {
    slug: "forma",
    index: "04",
    title: "Forma",
    category: { en: "Creative agency website", sv: "Kreativ byråhemsida" },
    tagline: { en: "An identity that refuses to sit still.", sv: "En identitet som vägrar sitta stilla." },
    summary: {
      en: "A playful studio concept where bold form, kinetic type and unexpected color do the talking.",
      sv: "Ett lekfullt studiokoncept där vågform, kinetisk typografi och oväntad färg bär berättelsen.",
    },
    concept: {
      en: "Forma is an exploration of personality as an interface system. Sculptural objects react to pointer movement, project titles stretch and recombine, and color is used as a navigational signal. The result feels more like a studio wall than a corporate website.",
      sv: "Forma är en utforskning av personlighet som gränssnittssystem. Skulpturala objekt reagerar på pekaren, projekttitlar sträcker sig och omformas, och färg används som navigeringssignal. Resultatet känns mer som en studiovägg än en företagshemsida.",
    },
    year: "2026",
    image: "/work/forma.webp",
    accent: "#ff6846",
    surface: "#f1eee7",
    span: "tall",
    group: "web",
    features: [
      { title: { en: "Kinetic identity", sv: "Kinetisk identitet" }, body: { en: "The wordmark and project titles share a motion language based on weight, stretch and snap.", sv: "Wordmark och projekttitlar delar ett rörelsespråk byggt på vikt, sträck och snärt." } },
      { title: { en: "Playful geometry", sv: "Lekfull geometri" }, body: { en: "Simple 3D forms become navigation, transitions and a recognizable studio signature.", sv: "Enkla 3D-former blir navigation, övergångar och en igenkännlig studiosignatur." } },
      { title: { en: "Color as wayfinding", sv: "Färg som vägvisning" }, body: { en: "A focused palette helps visitors understand where they are without conventional menu chrome.", sv: "En fokuserad palett hjälper besökare att förstå var de är utan konventionell menykrom." } },
    ],
    stack: ["Next.js", "Framer Motion", "CSS 3D", "Variable type"],
    palette: ["#f1eee7", "#ff6846", "#2448d8"],
    prompt: {
      en: "I want a creative agency website with a bold identity, experimental layout and motion that feels ownable rather than templated. Can we develop a direction like Forma?",
      sv: "Jag vill ha en kreativ byråhemsida med en vågad identitet, experimentell layout och rörelse som känns unik snarare än mallbaserad. Kan vi utveckla en riktning som Forma?",
    },
  },
  {
    slug: "objet",
    index: "05",
    title: "Objet",
    category: { en: "Interactive e-commerce", sv: "Interaktiv e-handel" },
    tagline: { en: "Product storytelling with the weight of the real thing.", sv: "Produktberättelser med samma tyngd som den verkliga produkten." },
    summary: {
      en: "A premium commerce concept where products are presented as objects of desire, not rows in a catalog.",
      sv: "Ett premium e-handelskoncept där produkter presenteras som eftertraktade objekt, inte rader i en katalog.",
    },
    concept: {
      en: "Objet explores a slower, more sensory form of e-commerce. Each product gets room, light and a story. Interactive material studies and a focused purchase path sit behind the editorial surface, proving that immersion and conversion do not have to compete.",
      sv: "Objet utforskar en långsammare och mer sensorisk form av e-handel. Varje produkt får rum, ljus och en berättelse. Interaktiva materialstudier och en fokuserad köpväg ligger bakom den redaktionella ytan, vilket visar att immersion och konvertering inte behöver konkurrera.",
    },
    year: "2026",
    image: "/work/objet.webp",
    accent: "#a8f0cf",
    surface: "#101211",
    span: "standard",
    group: "web",
    features: [
      { title: { en: "Object-first product pages", sv: "Objektförst produktpages" }, body: { en: "Large material studies and restrained copy make each product feel considered and distinct.", sv: "Stora materialstudier och återhållsam text gör varje produkt genomtänkt och unik." } },
      { title: { en: "Interactive detail", sv: "Interaktiv detalj" }, body: { en: "Subtle rotation, light changes and detail reveals replace repetitive thumbnail galleries.", sv: "Subtil rotation, ljusförändringar och detaljavslöjanden ersätter repetitiva miniatyrgallerier." } },
      { title: { en: "Focused purchase path", sv: "Fokuserad köpväg" }, body: { en: "The commercial flow stays direct and accessible beneath the cinematic presentation.", sv: "Kommersiella flödet förblir direkt och tillgängligt under den filmiska presentationen." } },
    ],
    stack: ["Next.js", "Three.js", "Shopify", "Image optimization"],
    palette: ["#101211", "#a8f0cf", "#e6d8bf"],
    prompt: {
      en: "I want to build a premium online store where product presentation feels immersive and tactile. Can you help me plan the experience and commerce setup?",
      sv: "Jag vill bygga en premium webbbutik där produktpresentationen känns immersiv och taktil. Kan du hjälpa mig att planera upplevelsen och handelsupplägget?",
    },
  },
  {
    slug: "monolith",
    index: "06",
    title: "Monolith",
    category: { en: "Futuristic architecture", sv: "Futuristisk arkitektur" },
    tagline: { en: "Architecture experienced before it is built.", sv: "Arkitektur upplevd innan den byggs." },
    summary: {
      en: "A cinematic property concept that turns architectural space into an explorable digital destination.",
      sv: "Ett filmiskt fastighetskoncept som förvandlar arkitektoniskt rum till en utforskbar digital destination.",
    },
    concept: {
      en: "Monolith explores how architecture can be presented before construction. A sequence of wide cinematic views, precise plans and spatial details creates a digital twin that feels atmospheric rather than technical. The user moves through the building at their own pace.",
      sv: "Monolith utforskar hur arkitektur kan presenteras innan byggandet. En sekvens av vida filmiska vyer, precisa planer och rumsdetaljer skapar en digital tvilling som känns atmosfärisk snarare än teknisk. Användaren förflyttar sig genom byggnaden i egen takt.",
    },
    year: "2026",
    image: "/work/monolith.webp",
    accent: "#8ed8d0",
    surface: "#0b1113",
    span: "tall",
    group: "immersive",
    features: [
      { title: { en: "Spatial storytelling", sv: "Rumslig berättelse" }, body: { en: "A guided sequence connects exterior, interior and detail without feeling like a gallery.", sv: "En guidad sekvens kopplar ihop exteriör, interiör och detalj utan att kännas som ett galleri." } },
      { title: { en: "Precision meets atmosphere", sv: "Precision möter atmosfär" }, body: { en: "Technical information is layered into a cinematic visual world instead of replacing it.", sv: "Teknisk information lageras in i en filmisk visuell värld i stället för att ersätta den." } },
      { title: { en: "Explorable plans", sv: "Utforskningsbara planer" }, body: { en: "Interactive floor plans and points of interest make the property understandable on every screen.", sv: "Interaktiva planlösningar och intressepunkter gör fastigheten begriplig på varje skärm." } },
    ],
    stack: ["Next.js", "Three.js", "Mapbox", "CMS"],
    palette: ["#0b1113", "#8ed8d0", "#d7c7a5"],
    prompt: {
      en: "I want to present an architectural or property project as an immersive digital experience before it is built. Can you help me scope a concept like Monolith?",
      sv: "Jag vill presentera ett arkitektur- eller fastighetsprojekt som en immersiv digital upplevelse innan det byggs. Kan du hjälpa mig att scopa ett koncept som Monolith?",
    },
  },
  {
    slug: "pulse",
    index: "07",
    title: "Pulse",
    category: { en: "Advanced dashboard", sv: "Avancerad dashboard" },
    tagline: { en: "Signal over noise, at every scale.", sv: "Signal före brus, i varje skala." },
    summary: {
      en: "A dense data concept that keeps the most important decisions in focus while preserving expert-level depth.",
      sv: "Ett tätt datakoncept som håller de viktigaste besluten i fokus samtidigt som expertdjupet bevaras.",
    },
    concept: {
      en: "Pulse is a study in high-density interface design without visual fatigue. A stable spatial system, careful use of color and layered zoom levels let experts move from overview to detail without losing context. The interface feels fast because the hierarchy is doing the work.",
      sv: "Pulse är en studie i gränssnittsdesign med hög densitet utan visuell trötthet. Ett stabilt rumsligt system, omtänkt färganvändning och lager av zoomnivåer låter experter röra sig från översikt till detalj utan att förlora sammanhanget. Gränssnittet känns snabbt eftersom hierarkin gör arbetet.",
    },
    year: "2026",
    image: "/work/pulse.webp",
    accent: "#5ce1e6",
    surface: "#090d12",
    span: "standard",
    group: "product",
    features: [
      { title: { en: "Stable spatial model", sv: "Stabil rumslig modell" }, body: { en: "Panels keep consistent positions and relationships as the dataset changes.", sv: "Paneler behåller konsekventa positioner och relationer när datamängden förändras." } },
      { title: { en: "Layered zoom", sv: "Lagrad zoom" }, body: { en: "Overview, segment and record views share context instead of resetting the user.", sv: "Översikt, segment och postvyer delar sammanhang i stället för att återställa användaren." } },
      { title: { en: "Accessible data color", sv: "Tillgänglig datafärg" }, body: { en: "Color is paired with shape, label and pattern so meaning never depends on hue alone.", sv: "Färg kombineras med form, etikett och mönster så att betydelse aldrig beroende av färg ensam." } },
    ],
    stack: ["React", "TypeScript", "D3", "Web Workers"],
    palette: ["#090d12", "#5ce1e6", "#9c8cff"],
    prompt: {
      en: "I need a data-heavy dashboard that remains clear and fast for expert users. Can you help me define the information architecture and visualization system?",
      sv: "Jag behöver en datatung dashboard som förblir tydlig och snabb för expertanvändare. Kan du hjälpa mig att definiera informationsarkitekturen och visualiseringssystemet?",
    },
  },
  {
    slug: "signal",
    index: "08",
    title: "Signal / Noise",
    category: { en: "Experimental web experience", sv: "Experimentell webbupplevelse" },
    tagline: { en: "What if the browser could feel alive?", sv: "Tänk om webbläsaren kunde kännas levande?" },
    summary: {
      en: "A free experiment in generative particles, reactive typography and the beautiful edge of control.",
      sv: "Ett fritt experiment i generativa partiklar, reaktiv typografi och den vackra gränsen till kontroll.",
    },
    concept: {
      en: "Signal / Noise is our playground for techniques that do not yet have a brief. A particle field responds to movement, sound and time while typography drifts between order and chaos. It is a technical exploration first, and a reminder that not every digital experience needs to behave like a product.",
      sv: "Signal / Noise är vår lekplats för tekniker som ännu inte har en brief. Ett partikelfält reagerar på rörelse, ljud och tid medan typografiskt drifts mellan ordning och kaos. Det är en teknisk utforskning först, och en påminnelse om att inte varje digital upplevelse behöver bete sig som en produkt.",
    },
    year: "2026",
    image: "/work/signal.webp",
    accent: "#9b8cff",
    surface: "#050509",
    span: "wide",
    group: "immersive",
    features: [
      { title: { en: "Generative particle field", sv: "Generativt partikelfält" }, body: { en: "Thousands of points form a living surface driven by pointer, time and optional audio input.", sv: "Tusentals punkter bildar en levande yta driven av pekare, tid och valfri ljudinput." } },
      { title: { en: "Elastic typography", sv: "Elastisk typografi" }, body: { en: "Type stretches, fragments and reforms as a direct expression of the system state.", sv: "Typografi sträcker sig, fragmenteras och omformas som ett direkt uttryck för systemets tillstånd." } },
      { title: { en: "Performance as craft", sv: "Prestanda som hantverk" }, body: { en: "Instancing, capped pixel ratio and visibility-aware rendering keep the experiment fluid.", sv: "Instancing, begränsad pixelratio och renderning bara vid synlighet håller experimentet flytande." } },
    ],
    stack: ["Three.js", "GLSL", "Web Audio", "TypeScript"],
    palette: ["#050509", "#9b8cff", "#62e6ff"],
    prompt: {
      en: "I want to create an experimental interactive web experience with generative visuals and reactive typography. Can you help me turn the idea into a feasible technical concept?",
      sv: "Jag vill skapa en experimentell interaktiv webbupplevelse med generativa visualiseringar och reaktiv typografi. Kan du hjälpa mig att göra idén till ett genomförbart tekniskt koncept?",
    },
  },
  {
    slug: "north",
    index: "09",
    title: "North",
    category: { en: "Architecture studio website", sv: "Arkitektstudiohemsida" },
    tagline: { en: "Space, material and light — given room to speak.", sv: "Rum, material och ljus — med plats att tala." },
    summary: {
      en: "A refined business website concept for an architecture practice, built around spatial imagery and a clear route from portfolio to enquiry.",
      sv: "En raffinerad företagshemsida för ett arkitektpraktik, byggd kring rumsliga bilder och en tydlig väg från portfolio till förfrågan.",
    },
    concept: {
      en: "North translates the experience of moving through a building into a website. Full-width architectural views alternate with concise project stories, while a restrained navigation keeps the work in focus. The commercial path is direct: understand the practice, explore a project, start a conversation.",
      sv: "North översätter upplevelsen av att röra sig genom en byggnad till en webbplats. Fullbredda arkitektoniska vyer växlar med kortfattade projektberättelser, medan en återhållsam navigation håller arbetet i fokus. Vägen till kund är direkt: förstå verksamheten, utforska ett projekt, starta ett samtal.",
    },
    year: "2026",
    image: "/work/north.webp",
    accent: "#d9c3a1",
    surface: "#171813",
    span: "wide",
    group: "web",
    features: [
      { title: { en: "Editorial project stories", sv: "Redaktionella projektberättelser" }, body: { en: "Large image sequences, short captions and project facts create a clear portfolio without visual clutter.", sv: "Stora bildsekvenser, korta bildtexter och projektfakta skapar en tydlig portfolio utan visuellt brus." } },
      { title: { en: "A clear practice", sv: "En tydlig verksamhet" }, body: { en: "Services, approach and people are introduced progressively, so visitors understand the studio before making contact.", sv: "Tjänster, arbetssätt och människor introduceras gradvis, så att besökaren förstår studion innan kontakt tas." } },
      { title: { en: "Built to convert", sv: "Byggt för att leda till kontakt" }, body: { en: "Persistent but quiet contact access and project-specific enquiry links remove friction from the final step.", sv: "Ihållande men diskret kontaktåtkomst och projektspecifika förfrågelslänkar tar bort friktion i sista steget." } },
    ],
    stack: ["Next.js", "Sanity", "Motion", "Image pipeline"],
    palette: ["#171813", "#d9c3a1", "#e8e4da"],
    prompt: {
      en: "I need a premium business website for an architecture or design practice, with a strong portfolio, concise project stories and a clear contact path. Can we explore a direction like North?",
      sv: "Jag behöver en premiumhemsida för ett arkitektur- eller designföretag, med en stark portfolio, kortfattade projektberättelser och en tydlig kontaktväg. Kan vi utforska en riktning som North?",
    },
  },
  {
    slug: "vela",
    index: "10",
    title: "Vela",
    category: { en: "Digital product & mobile app", sv: "Digital produkt & mobilapp" },
    tagline: { en: "A calmer way to plan the day and protect your focus.", sv: "Ett lugnare sätt att planera dagen och skydda din fokus." },
    summary: {
      en: "A mobile product concept that turns tasks, routines and focus sessions into one gentle daily rhythm.",
      sv: "En mobilproduktkoncept som samlar uppgifter, rutiner och fokussessioner i en lugnt daglig rytm.",
    },
    concept: {
      en: "Vela explores a softer alternative to the crowded productivity dashboard. The interface prioritises a small number of meaningful actions, uses progressive disclosure for detail and makes progress feel visible without becoming demanding. The concept covers product strategy, interface design and a scalable design-system direction.",
      sv: "Vela utforskar ett mjukare alternativ till det trånga produktivitetsgränssnittet. Gränssnittet prioriterar få meningsfulla handlingar, visar detaljer gradvis och gör framsteg synliga utan att bli krävande. Konceptet omfattar produktstrategi, gränssnittsdesign och en skalbar riktning för designsystem.",
    },
    year: "2026",
    image: "/work/vela.webp",
    accent: "#b9a4ff",
    surface: "#eeebf7",
    span: "standard",
    group: "product",
    features: [
      { title: { en: "One daily focus", sv: "Ett dagligt fokus" }, body: { en: "A focused home surface answers what matters now, with secondary tasks kept quietly out of the way.", sv: "En fokuserad startsida visar det viktigaste just nu, med sekundära uppgifter stillsamt i bakgrunden." } },
      { title: { en: "Routines that adapt", sv: "Rutiner som anpassar sig" }, body: { en: "Flexible planning responds to changing capacity instead of punishing a missed day.", sv: "Flexibel planering anpassar sig till förändrad kapacitet i stället för att straffa en missad dag." } },
      { title: { en: "A scalable product system", sv: "Ett skalbart produktsystem" }, body: { en: "Reusable components, motion rules and accessible states create a foundation for future releases.", sv: "Återanvändbara komponenter, rörelseregler och tillgängliga tillstånd skapar en grund för framtida releaser." } },
    ],
    stack: ["React Native", "Expo", "TypeScript", "Figma"],
    palette: ["#eeebf7", "#b9a4ff", "#282333"],
    prompt: {
      en: "I have an idea for a calm productivity or wellbeing app. Can you help me define the product, design the first mobile experience and plan a scalable MVP?",
      sv: "Jag har en idé om en lugn produktivitets- eller välmåendeapp. Kan du hjälpa mig att definiera produkten, designa den första mobilupplevelsen och planera en skalbar MVP?",
    },
  },
];

export function getLabProject(slug: string): LabProject | undefined {
  return LAB_PROJECTS.find((project) => project.slug === slug);
}

export function projectHref(slug: string, lang: ProjectLang): string {
  return `${lang === "sv" ? "/sv" : ""}/labs/work/${slug}`;
}

export function projectBriefHref(project: LabProject, lang: ProjectLang): string {
  const base = lang === "sv" ? "/sv/labs" : "/labs";
  return `${base}?idea=${encodeURIComponent(project.prompt[lang])}#labs-composer`;
}
