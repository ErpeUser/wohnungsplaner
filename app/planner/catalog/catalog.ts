import { LIVETASTIC_CASHMERE_TABLE } from "../domain/livetastic-cashmere-table.ts";
import { ZIMMER1_MARGARETE } from "../domain/zimmer1-margarete.ts";
import { DEKO_CATALOG } from "./deko-catalog.ts";
import { ZIMMER1_FICUS } from "../domain/zimmer1-ficus.ts";
import { ZIMMER1_NIGHTSTAND } from "../domain/zimmer1-nightstand.ts";
import type { FurnitureCatalogItem, FurnitureCategory, FurnitureMaterial, FurnitureResizeRule, ProductRealismSpec } from "./catalog-types.ts";
export type { FurnitureCatalogItem, FurnitureCategory, FurnitureMaterial, FurnitureRenderMode, FurnitureResizeRule, ProductRealismSpec } from "./catalog-types.ts";

const WOOD = [
  { id: "oak-natural", label: "Eiche natur", color: "#b98a5e" },
  { id: "walnut", label: "Nussbaum", color: "#704c35" },
  { id: "white-matte", label: "Weiß matt", color: "#e8e5de" },
];
const FABRIC = [
  { id: "fabric-sand", label: "Stoff Sand", color: "#c4aa8e" },
  { id: "fabric-light-grey", label: "Stoff Hellgrau", color: "#767a79" },
  { id: "fabric-sage", label: "Stoff Salbei", color: "#82938a" },
  { id: "fabric-anthracite", label: "Stoff Anthrazit", color: "#4c5252" },
];
const BLISS_BEIGE = [
  { id: "fabric-bliss-beige", label: "Polsterstoff Beige", color: "#d8c9af" },
];
const KALEO_BEIGE_SWATCH = "#c9bcaa";
const ALI_SOFA_IVORY = [{ id: "fabric-ali-ivory", label: "Beige · passend zu Kaleo", color: KALEO_BEIGE_SWATCH }];
const CHICAGO_BEIGE = [
  { id: "fabric-chicago-beige", label: "Chenille Beige", color: "#d8d5cc" },
];
const TEJO_CASHMERE = [
  { id: "cashmere-matte", label: "Kaschmir matt", color: "#cfc3b2" },
];
const HALL_BROWN = [
  { id: "hallway-walnut-brown", label: "Holzbraun · Fotoreferenz", color: "#806750" },
];
const BOZAN_ARTISAN = [
  { id: "oak-artisan", label: "Artisan Eiche hell", color: "#d0a66b" },
];
const TABLE_KAUFLAND_WALNUT = [
  { id: "walnut", label: "Walnussbraun", color: "#76513b" },
  { id: "oak-natural", label: "Eicheton · Referenzfoto", color: "#b98a5e" },
];
const TABLE_TEMU_OAK = [
  { id: "oak-natural", label: "Eiche natur", color: "#b98a5e" },
];
const TABLE_ALI_OAK = [
  { id: "oak-artisan", label: "Artisan Eiche hell", color: "#d0a66b" },
];
const WOLTU_CHENILLE_CREAM = [
  { id: "fabric-woltu-chenille-cream", label: "Cremefarbener Chenille · Nutzerbild", color: "#eee4d3" },
];
const KALEO_BEIGE = [
  { id: "fabric-kaleo-beige", label: "Chenille Beige in Leinenoptik", color: KALEO_BEIGE_SWATCH },
];
const TEMU_SWIVEL_SAND = [
  { id: "fabric-temu-sand", label: "Polsterstoff Sand", color: "#d5c7b6" },
];
const XUEGW_UPHOLSTERY = [
  { id: "fabric-ecru", label: "Ecru/Creme · Planungsfarbe", color: "#eee6d9" },
  { id: "fabric-sand", label: "Sandbeige · Alternative", color: "#c4aa8e" },
  { id: "fabric-blush", label: "Altrosa · Alternative", color: "#e1a9b2" },
  { id: "fabric-anthracite", label: "Anthrazit · Alternative", color: "#4c5252" },
];
const TEMU_LEATHER_CREAM = [
  { id: "leather-temu-cream", label: "Kunstleder Creme", color: "#e9dfd2" },
];
const TEMU_VELVET_BEIGE = [
  { id: "velvet-temu-beige", label: "Samt Beige", color: "#cdbba9" },
];
const AMBER_BEIGE = [
  { id: "fabric-amber-beige", label: "Chenille Amber Beige", color: "#d6c4ad" },
];
const LED_NIGHTSTAND_WHITE = [
  { id: "white-matte", label: "Weiß matt", color: "#f4f2ec" },
];
const SHERRY_WHITE_GOLD = [
  { id: "white-matte", label: "Weiß matt / Gold", color: "#f4f2ec" },
];
const ZIMMER1_RUG = [
  { id: "rug-gala-beige-taupe", label: "Beige/Taupe gestreift", color: "#e8e0d3" },
];
const TEMU_SHAGGY_WHITE = [
  { id: "rug-temu-shaggy-white", label: "Weiß / warmes Ivory", color: "#f1ede4" },
];
const TEMU_EASY_LINE_COLORBLOCK = [
  { id: "rug-hall-overlap-taupe", label: "1 · Taupe Kreisbögen", color: "#b9aa98" },
  { id: "rug-temu-easy-line-colorblock", label: "2 · Salbei / Sand organisch", color: "#ded5bd" },
  { id: "rug-hall-soft-abstract", label: "3 · Salbei / Terrakotta soft", color: "#d8d0bd" },
  { id: "rug-hall-beige-patchwork", label: "4 · Beige Geometrie", color: "#cfc2aa" },
  { id: "rug-hall-olive-lineart", label: "5 · Creme / Oliv Line-Art", color: "#d8d2b8" },
];
const TEMU_RABBIT_IVORY = [
  { id: "rug-temu-rabbit-ivory", label: "Elfenbein", color: "#eee7da" },
];
const LIVING_RUG_IVORY_GREIGE = [
  { id: "rug-temu-vintage-cream", label: "Vintage-Beige/Taupe · florales Ornament", color: "#d8c7ae" },
];
const ZIMMER1_PLANT = [
  { id: "leaf-olive", label: "Olivgrün mit mattem Beigetopf", color: "#667358" },
];
const TEMU_EXECUTIVE_IVORY = [
  { id: "leather-ivory", label: "Cremefarbenes Kunstleder / Chrom", color: "#e5ded4" },
];

const PRODUCT_REALISM: Record<string, ProductRealismSpec> = {
  "bed-bliss-120": {
    sourceLabel: "XXXLutz / Homesy Art. 800001233737",
    dimensions: "Liegefläche 120 × 200 cm · Gesamt ca. 120 × 200 × 108 cm · Füße ca. 4,5 cm",
    confidence: "verified",
    construction: ["beiger Polsterstoff", "vierteiliger gepolsterter Kopfteil", "Bettkasten mit Lattenrost", "Holz-/Metallrahmen"],
  },
  "sofa-aliexpress-142": {
    sourceLabel: "AliExpress Art. 1005013379584796 · Maßgrafik vom Nutzer",
    dimensions: "geschlossen 142 × 90 × 86,5 cm, ausgezogen 142 × 172 cm, Sitzhöhe 42 cm, 150 kg pro Sitz",
    confidence: "verified",
    construction: ["cremefarbener Stoffbezug", "zwei gerundete Rückenpolster mit Lendenkissen", "breite gepolsterte Armlehnen", "zwei ausziehbare Beinauflagen mit dunklem Gestänge", "seitliche Aufbewahrungstasche und Bedienknopf"],
  },
  "sofa-aliexpress-142-open": {
    sourceLabel: "AliExpress Art. 1005013379584796 · Maßgrafik vom Nutzer",
    dimensions: "ausgezogen 142 × 172 × 86,5 cm · Gesamttiefe 172 cm, geschlossen 142 × 90 cm, Sitzhöhe 42 cm",
    confidence: "verified",
    construction: ["cremefarbener Stoffbezug", "zwei gerundete Rückenpolster mit Lendenkissen", "zwei ausgezogene Beinauflagen", "schwarze ausziehbare Scherenmechanik"],
  },
  "sofa-chicago-206": {
    sourceLabel: "Möbelix / Chicago Art. 2424010201",
    dimensions: "ca. 206 × 107 × 78 cm · Sitzhöhe 50 cm · Sitztiefe 56 cm",
    confidence: "verified",
    construction: ["beiger Polyester-Chenillebezug", "zwei Relaxsitze", "Taschenfederkern und Wellenunterfederung", "konische schwarze Metallfüße, ca. 13,5 cm"],
  },
  "sofa-sectional-photo": {
    sourceLabel: "Wohnküchen-Fotoreferenz / vorhandenes Ecksofa",
    dimensions: "ca. 235 × 142 × 84 cm",
    confidence: "estimated",
    construction: ["grauer Bezugsstoff nach Fotoreferenz", "L-förmige Eckanordnung", "gepolsterte Sitz- und Rückenelemente", "Detailmaße proportional aus den Bestandsfotos geschätzt"],
  },
  "rug-temu-shaggy-white-120x200": {
    sourceLabel: "Temu Produktbild / gewählte 120 × 200 cm Ausführung",
    dimensions: "120 × 200 cm · Florhöhe im Modell ca. 4 cm",
    confidence: "estimated",
    construction: ["weißer Zottel-Hochflor", "dichte weiche Florbüschel", "flache textile Kante", "Maße aus der gewählten Variante übernommen"],
  },
  "rug-temu-easy-line-140x200": {
    sourceLabel: "Temu Produktbild / Easy-Line Color-Block-Teppich",
    dimensions: "140 × 200 cm · flacher Samtflor",
    confidence: "estimated",
    construction: ["abstrakte Color-Block-Flächen", "Creme, Salbei und warmes Beige", "feine helle Konturlinien", "größere Vergleichsgröße desselben Dekors"],
  },
  "hallway-tejo-115": {
    sourceLabel: "Möbelix / Tejo Art. 2778003504",
    dimensions: "ca. 115 × 37,5 × 231,9 cm · Spiegel ca. 35 × 140 cm",
    confidence: "verified",
    construction: ["Kaschmir-/Eiche-Nachbildung", "raumhoher Korpus", "Spiegel, Sitzbank, Hakenleiste", "fünf Einlegeböden und seitenverkehrt montierbar"],
  },
  "hallway-brown-mirror-bench-115": {
    sourceLabel: "Vom Nutzer bereitgestellte Vorraum-Fotoreferenz",
    dimensions: "ca. 115 × 37,5 × 231,9 cm · an vorhandenen Stellplatz angepasst (Schätzung)",
    confidence: "estimated",
    construction: ["mittelbraune vertikal strukturierte Holzfronten oben und unten", "hoher Spiegel am seitlichen Hochschrank", "schwarze Griffleisten und Garderobenhaken", "offene Garderobennische mit heller Polstersitzbank"],
  },
  [LIVETASTIC_CASHMERE_TABLE.catalogId]: {
    sourceLabel: "XXXLutz · Art. 2858001804 · Nutzerfoto und Maßbild",
    dimensions: "geschlossen Ø 110 × 76 cm · ausgezogen 150 × 110 cm",
    confidence: "verified",
    construction: ["matte Kaschmir-Platte aus Holzwerkstoff", "40-cm-Mittelblatt", "kaschmirfarbenes Metall-Sterngestell mit vier abgewinkelten Armen", "Auszugrahmen unter der Platte"],
  },
  "dining-table-bozan-110": {
    sourceLabel: "Möbelix / Bozan AZ Art. 2858001801",
    dimensions: "geschlossen Ø 110 × 76 cm · ausgezogen 150 × 110 cm",
    confidence: "verified",
    construction: ["Artisan-Eiche-Melaminoberfläche", "25-mm-Platte", "schwarzes pulverbeschichtetes Metall-Sterngestell", "mittige Auszugfuge"],
  },
  "dining-table-aliexpress-100-140": {
    sourceLabel: "AliExpress Art. 1005013489223528 · OG-Titel und Maßbild-Spiegel",
    dimensions: "geschlossen rund 100 × 100 × 75 cm · ausgezogen oval 140 × 100 × 75 cm",
    confidence: "estimated",
    construction: ["ausziehbare runde/ovale Tischplatte", "glatte Holzdekoroberfläche", "schwarze Metallstütze", "Höhe aus dem gespeicherten Maßbild geschätzt"],
  },
  "dining-table-temu-606997-120-160": {
    sourceLabel: "Temu g-606997911062061 · Canonical-Slug und dimensionsgleicher Mirror",
    dimensions: "geschlossen rund 120 × 120 × 75,5 cm · ausgezogen oval 160 × 120 × 75,5 cm",
    confidence: "estimated",
    construction: ["Eiche-Dekor/MDF", "Stauraum unter der Platte", "Schiebetüren und verstellbare Regalböden", "ausziehbare Mittelplatte"],
  },
  "dining-table-kaufland-567080013-120-160": {
    sourceLabel: "Kaufland.at Produkt 567080013 · Maßgrafik und Galerie",
    dimensions: "geschlossen oval 120 × 80 × 75,5 cm · ausgezogen oval 160 × 80 × 75,5 cm",
    confidence: "verified",
    construction: ["MDF/Holzdekor in Braun", "vertikal strukturierter Sockel", "1,8 cm starke Tischplatte", "40-cm-Mittelblatt und 60-cm-Endstücke"],
  },
  "dining-table-temu-609726-110-150": {
    sourceLabel: "Temu g-609726356120319 · sichtbare Produkt- und Maßgrafik",
    dimensions: "geschlossen rund 110 × 110 × 75 cm · ausgezogen oval 150 × 110 × 75 cm",
    confidence: "verified",
    construction: ["geriffelter zylindrischer Mittelsockel", "versteckte Auszugsplatten", "warme Holzdekoroberfläche", "50 kg Belastbarkeit laut Produktgrafik"],
  },
  "chair-aliexpress-woltu-1005013095870024": {
    sourceLabel: "AliExpress WOLTU Art. 1005013095870024; Nutzer-Maßbild, Gesamtbreite/-tiefe unbestätigt",
    dimensions: "Nutzer-Maßbild: Höhe 77,5 cm; Sitz 41,5 × 40 cm, Sitzhöhe 47 cm, Polster 7 cm, Rückenlehne 34 cm, Fußabstand 52 cm. Planungsbreite/-tiefe 58 × 60 cm und Armlehnenhöhe ca. 58 cm bleiben geschätzt.",
    confidence: "estimated",
    construction: ["Chenille-Polsterbezug nach Nutzerbild","360°-Drehfunktion","niedrige geschwungene Armlehnen","gepolsterte Rückenlehne mit vertikalen und horizontalen Nähten","vier flache schwarze ausgestellte Metallbeine ohne sichtbare Streben"],
  },
  "chair-kaleo-chenille-beige": {
    sourceLabel: "Möbelix / Kaleo Art. 1634004202",
    dimensions: "ca. 63 × 64 × 87 cm · Sitzhöhe 50 cm · Armlehne 66 cm",
    confidence: "verified",
    construction: ["beiger Chenillebezug in Leinenoptik", "Sitzfläche 360° drehbar", "Sitzfläche ca. 46 × 46 cm", "schwarzer pulverbeschichteter Rundfuß, ca. 50 cm"],
  },
  "chair-temu-swivel-upholstered": {
    sourceLabel: "Temu goods_id 606097863765202",
    dimensions: "56 × 55 × 81,5 cm · Sitz 42 × 41 × 40 cm · Armlehnenhöhe unbekannt",
    confidence: "estimated",
    construction: ["gepolsterte Kunstleder-Sitzschale", "360°-Drehfunktion laut Artikeltitel", "kompakte verdeckte Drehplatte", "schwarze mehrarmige Metall-Spreizbasis mit Fußpads", "aktuelle WOLTU/Kaufland-Maße als indirekter Mirrorbeleg"],
  },
  "chair-temu-faux-leather-metal": {
    sourceLabel: "Temu goods_id 601105793166093",
    dimensions: "58 × 50,98 × 79,99 cm · Sitz 50,98 × 44 × 46,99 cm · Armlehnenhöhe unbekannt",
    confidence: "estimated",
    construction: ["Kunstlederbezug", "gepolsterte Rückenlehne", "schlanke schwarze Metallbeine", "armloses Seitenstuhl-Design", "Wayfair-Maße als indirekter Mirrorbeleg"],
  },
  "chair-temu-velvet-swivel-arm": {
    sourceLabel: "Temu goods_id 601105624026260",
    dimensions: "58 × 63,5 × 86 cm · Sitz 41 × 45 × 47 cm · Armlehnenhöhe unbekannt",
    confidence: "estimated",
    construction: ["Samtbezug", "gepolsterte Armlehnen", "360°-Drehfunktion laut Artikeltitel", "vier pyramidenförmige Metallbeine mit Drehplatte", "WOLTU W0ATT0178-Maße als indirekter Mirrorbeleg"],
  },
  "chair-amber-chenille-beige": {
    sourceLabel: "Möbelix / Livetastic Amber Art. 001125032251",
    dimensions: "56 × 61 × 90 cm · Sitzhöhe 49 cm · Sitzfläche 42 × 43 cm · Armlehne 66 cm · Sternfuß 65 × 65 cm",
    confidence: "verified",
    construction: ["Chenillebezug Lappi-03", "Schaumstoffpolsterung", "drehbare Sitzfläche", "schwarzer pulverbeschichteter Eisen-Sternfuß"],
  },
  "vanity-vicco-sherry-120": {
    sourceLabel: "Vicco Sherry / vorhandene Nutzerreferenz",
    dimensions: "Tisch ca. 120 × 55 × 75 cm · integrierter LED-Spiegel ca. 110 × 70 cm",
    confidence: "estimated",
    construction: ["mattweißer Korpus", "fünf Schubladen", "goldfarbene Griffe und Rahmen", "LED-Rahmen am Spiegel"],
  },
  "chair-temu-executive-ivory": {
    sourceLabel: "Temu Produktbild / goods_id 606296522765554",
    dimensions: "ca. 64 × 51 × 105–114 cm · Sitzhöhe 47–56 cm",
    confidence: "estimated",
    construction: ["cremefarbenes Kunstleder", "hohe Rückenlehne und Kopfstütze", "gepolsterte Armlehnen", "ausziehbare Fußstütze und verchromtes Fünfsternuntergestell"],
  },
  "chair-aliexpress-xuegw-1005012445521181": {
    sourceLabel: "AliExpress / XUEGW Art. 1005012445521181 · Originalgalerie mit drei Produktansichten geprüft",
    dimensions: "Planmodell ca. 62 × 53 × 92 cm · Außenmaße nicht veröffentlicht und weiterhin geschätzt; laut Produktgrafik etwa 10 cm Höhenverstellung",
    confidence: "estimated",
    construction: ["cremefarbener, hoch gepolsterter und dreifach geschwungener Rücken in Blütenblattform", "breite, durchgehende, sanft gerundete Polster-Armlehnen und dickes Sitzkissen mit Keder", "separates, mittig eingeschnürtes Schmetterlings-Lendenkissen", "weißer Fünfsternfuß mit schwarzen Rollen und weißen Radkappen", "schwarzer Höhenhebel, Gasdrucksäule und laut Produktgalerie 360°-Drehbarkeit; tatsächliche Außenmaße offen"],
  },
  "nightstand-led-2drawer-white": {
    sourceLabel: "Temu Produktbild / Art. 601100375290552",
    dimensions: "ca. 39,6 × 30 × 60,4 cm",
    confidence: "estimated",
    construction: ["weißer Korpus", "zwei Schubladen", "beleuchtetes offenes Ablagefach", "Steckdosen und USB-Ladeflächen"],
  },
  [ZIMMER1_NIGHTSTAND.catalogId]: {
    sourceLabel: "AliExpress Art. 1005013668032240 · neun Originalgaleriebilder inklusive Maßgrafik geprüft",
    dimensions: "40 × 40 × 60 cm (B/T/H) · Fach 30 cm tief · Schubladenfronten 16 und 20 cm",
    confidence: "verified",
    construction: ["mattweißer Holzwerkstoff-Korpus (genauer Plattenwerkstoff nicht bestätigt)", "durchgehende, oben vorne abgerundete Seitenwangen und erhöhte Rückkante", "offenes, 30 cm tiefes LED-Fach", "zwei glatte unterschiedlich hohe Schubladenfronten mit goldfarbenen Metallgriffen", "auf der oberen Ablage sichtbares Ladefeld; elektrische Angaben nicht verifiziert"],
  },
  "nightstand-aliexpress-woltu-1005012793801128": {
    sourceLabel: "AliExpress Art. 1005012793801128 · WOLTU Produktgalerie",
    dimensions: "ca. 39,6 × 30 × 60,4 cm · Planungsmaß aus bildgleicher Bauform",
    confidence: "estimated",
    construction: ["matt weißer Korpus", "zwei grifflos wirkende Schubladen", "offenes LED-Fach mit blauem Licht", "ausziehbare Ablage", "integrierte USB-/Ladefläche"],
  },
  "wardrobe-225": {
    sourceLabel: "Möbelix / MID.YOU FLY · Art. 001787045908 · umgefärbte Bestandsvariante",
    dimensions: "Breite 225 × Höhe 210 × Tiefe 58 cm (Möbelix); Korpustiefe inklusive Front und Beschlägen im Modell",
    confidence: "verified",
    construction: ["fünf gleichmäßige Drehtürfelder und durchgehender mittiger Ganzkörperspiegel", "zwei untere Schubladenfelder mit jeweils zwei Schubladen (vier Fronten)", "bestehende weiße Schrankfronten und Kaschmir-/Creme-Vinylfolie auf allen vier Schubladen statt des Graphits der Produktvorlage", "schmale silberfarbene Bügelgriffe an Türen und Schubladen; weißer Sockel und umlaufender Abschluss", "Schrank ist Bestandsmöbel, nicht für die Einkaufsliste"],
  },
  [ZIMMER1_MARGARETE.catalogId]: {
    sourceLabel: "Möbelix Art. 8104009902 / Nutzerfoto vom 30.11.2026",
    dimensions: "160 × 220 cm · Florhöhe 2,5 cm · Gesamtstärke 2,8 cm im Modell",
    confidence: "verified",
    construction: ["einfarbiger fast weißer Fellflor gemäß Nutzerfoto", "dichte feine maschinell getuftete Polyesterfasern", "rechteckige weich gerundete Kante ohne Fransen"],
  },
  "rug-temu-rabbit-ivory-100x180": {
    sourceLabel: "Temu Produktbild / Art. 601099532250952",
    dimensions: "100 × 180 cm · Florhöhe im Modell ca. 4 cm",
    confidence: "estimated",
    construction: ["einfarbiger elfenbeinfarbener Kunstkaninchen-Plüsch", "dichte weiche Florbüschel", "gerundete Kanten"],
  },
  "rug-temu-easy-line-120x180": {
    sourceLabel: "Temu Produktbild / Art. 607246280935328",
    dimensions: "120 × 180 cm · flacher Samtflor",
    confidence: "estimated",
    construction: ["abstrakte Color-Block-Flächen", "Creme, Salbei und warmes Beige", "feine helle Konturlinien"],
  },
  "rug-gala-shaggy-2505-100x200": {
    sourceLabel: "Zimmer-1-Referenz / Gala Shaggy 2505",
    dimensions: "100 × 200 cm · Florhöhe ca. 30 mm",
    confidence: "estimated",
    construction: ["beige-taupe Streifen", "Hochflorstruktur", "weicher textile Kantenabschluss"],
  },
  "rug-living-concept-240x240": {
    sourceLabel: "Temu Art. 607199740937372 · SKU 106769800014188 · Variante A8447 / 180 × 250 cm",
    dimensions: "180 × 250 cm · 850 g/m² laut Händler · tatsächliche Florhöhe unbekannt",
    confidence: "verified",
    construction: ["cremefarbener Samt-Kurzflor", "verblasste florale Ranken in warmem Taupe", "umlaufende mehrfach gerahmte Ornamentbordüre", "Nutzerreferenz vom 11.11.2026; das 2D/3D-Muster ist eine fotoähnliche Rekonstruktion"],
  },
  [ZIMMER1_FICUS.catalogId]: {
    sourceLabel: "IKEA AT 906.231.79 und Temu 607016466675388 / SKU 107283317021641",
    dimensions: "Pflanze 95 cm, Kulturtopf Ø 19 cm; Kelchtopf Ø 26,5 × H 35,5 cm, Öffnung Ø 23,5 cm, Fuß Ø 21 cm; Gesamt ca. 112 cm",
    confidence: "estimated",
    construction: ["aufrechter mehrtriebiger Ficus mit dunkelgrünen ovalen Blättern", "matter fein strukturierter beige-elfenbeinfarbener Harz-Kelchtopf", "gerundeter Gefäßbauch mit separatem konischem Fuß", "innenliegender Kulturtopf; Blattbreite und Einstecktiefe nach Foto geschätzt"],
  },
  "plant-zimmer1-olive": {
    sourceLabel: "Zimmer-1-Fotoreferenz / vorhandene Deko",
    dimensions: "Stellfläche ca. 42 × 42 cm · Höhe ca. 110 cm",
    confidence: "estimated",
    construction: ["schlanker Stamm", "olivgrüne Blätter", "matter beigefarbener Keramiktopf"],
  },
};

// Product-specific entries have hand-authored parametric geometry until a
// normalized product GLB with matching dimensions and materials is approved.
// Generic catalog items stay on the local GLB path automatically.
export const PHOTO_FIRST_IDS: ReadonlySet<string> = new Set([
  "bed-bliss-120", "wardrobe-225", "vanity-vicco-sherry-120",
  "chair-temu-executive-ivory", "chair-aliexpress-xuegw-1005012445521181", "chair-aliexpress-woltu-1005013095870024", "chair-kaleo-chenille-beige", "chair-temu-swivel-upholstered", "chair-temu-faux-leather-metal", "chair-temu-velvet-swivel-arm", "chair-amber-chenille-beige", "sofa-sectional-photo",
  "sofa-chicago-206", "sofa-aliexpress-142", "sofa-aliexpress-142-open", "dining-table-bozan-110", LIVETASTIC_CASHMERE_TABLE.catalogId, "nightstand-led-2drawer-white", "nightstand-aliexpress-woltu-1005012793801128", ZIMMER1_NIGHTSTAND.catalogId,
  "hallway-tejo-115", "hallway-brown-mirror-bench-115", "dining-table-aliexpress-100-140", "dining-table-temu-606997-120-160", "dining-table-temu-609726-110-150", "dining-table-kaufland-567080013-120-160", "rug-gala-shaggy-2505-100x200", "rug-temu-shaggy-white-120x200",
  "rug-temu-easy-line-120x180", "rug-temu-easy-line-140x200", "rug-temu-rabbit-ivory-100x180", ZIMMER1_MARGARETE.catalogId,
  "rug-living-concept-240x240", "plant-zimmer1-olive", ZIMMER1_FICUS.catalogId,
]);

export const FURNITURE_CATALOG: FurnitureCatalogItem[] = [
  item("bed-bliss-120", "Polsterbett Bliss 120", "Schlafen", "Beiges Polsterbett mit vierteilig gepolstertem Kopfteil, Bettkasten und Lattenrost", [1.47, 2.22, 1.08], "fixed", "bed", "bed", BLISS_BEIGE),
  item("bed-120", "Bett 120", "Schlafen", "Kompaktes Bett mit Kopfteil", [1.2, 2, 0.55], "free", "bed", "bed", FABRIC),
  item("bed-160", "Doppelbett 160", "Schlafen", "Doppelbett mit gepolstertem Kopfteil", [1.6, 2, 0.62], "free", "bed", "bed", FABRIC),
  item("nightstand", "Nachttisch", "Schlafen", "Kompakter Nachttisch", [0.45, 0.4, 0.52], "fixed", "storage", "cabinet", WOOD),
  item("nightstand-led-2drawer-white", "LED-Nachttisch mit Ladestation", "Schlafen", "Kompakter weißer Nachttisch mit zwei Schubladen, beleuchtetem Ablagefach, zwei Steckdosen und USB-Ladeanschlüssen", [0.396, 0.3, 0.604], "fixed", "storage", "cabinet", LED_NIGHTSTAND_WHITE),
  { ...item(ZIMMER1_NIGHTSTAND.catalogId, ZIMMER1_NIGHTSTAND.name, "Schlafen", "Weiß-goldener Nachttisch mit zwei Schubladen, offenem LED-Fach, gerundeten Wangen und erhöhtem Ablagerand · Hauptmodell Zimmer 1", [0.4, 0.4, 0.6], "fixed", "storage", "cabinet", SHERRY_WHITE_GOLD), sourceUrl: ZIMMER1_NIGHTSTAND.sourceUrl },
  item("nightstand-aliexpress-woltu-1005012793801128", "WOLTU LED-Nachttisch · Weiß (Reserve)", "Schlafen", "Weißer WOLTU-Nachttisch mit zwei Schubladen, offenem LED-Fach, ausziehbarer Ablage und USB-Ladefunktion", [0.396, 0.3, 0.604], "fixed", "storage", "cabinet", [{ id: "white-matte", label: "Weiß matt", color: "#f4f2ec" }, { id: "metal-dark", label: "Schwarz matt", color: "#171a20" }]),
  item("sofa-3seat", "Sofa", "Sitzen", "Dreisitzer mit realer Sitztiefe", [2.2, 0.92, 0.82], "uniform", "sofa", "sofa", FABRIC),
  item("sofa-aliexpress-142", "Creme-Relaxsofa AliExpress · 142 cm", "Sitzen", "Zweisitzer mit Lendenkissen, breiten Armlehnen und zwei ausziehbaren Fußstützen", [1.42, 0.9, 0.865], "fixed", "sofa", "sofa", ALI_SOFA_IVORY),
  item("sofa-aliexpress-142-open", "Creme-Relaxsofa · ausgezogen 172 cm", "Sitzen", "Dasselbe Sofa mit ausgefahrenen Fußstützen und 172 cm Tiefenbedarf", [1.42, 1.72, 0.865], "fixed", "sofa", "sofa", ALI_SOFA_IVORY),
  item("sofa-chicago-206", "Sofa Chicago 206", "Sitzen", "Beiger Chenille-Zweisitzer mit zwei elektrischen Relaxplätzen, Taschenfederkern und schwarzen Metallfüßen", [2.06, 1.07, 0.78], "fixed", "sofa", "sofa", CHICAGO_BEIGE),
  item("sofa-sectional-photo", "Ecksofa Grau", "Sitzen", "Fotobelegtes graues Ecksofa der Wohnküche", [2.35, 1.42, 0.84], "free", "sofa", "sofa", FABRIC),
  item("chair-dining", "Stuhl", "Sitzen", "Esszimmerstuhl", [0.5, 0.55, 0.84], "fixed", "chair", "chair", [...WOOD, ...FABRIC]),
  { ...item("chair-aliexpress-woltu-1005013095870024", "WOLTU Chenille Drehstuhl · AliExpress", "Sitzen", "Zwei Chenille-Polsterstühle je Packung, drehbar mit Metallbeinen; Sitz und Höhe nach Nutzerbild, Außenbreite und -tiefe geschätzt", [0.58, 0.60, 0.775], "fixed", "chair", "chair", WOLTU_CHENILLE_CREAM), sourceUrl: "https://de.aliexpress.com/item/1005013095870024.html" },
  item("chair-kaleo-chenille-beige", "Armlehnstuhl Kaleo", "Sitzen", "Drehbarer Chenille-Armlehnstuhl in Beige mit schwarzem 50-cm-Rundfuß", [0.63, 0.64, 0.87], "fixed", "chair", "chair", KALEO_BEIGE),
  item("chair-temu-swivel-upholstered", "Temu Drehstuhl gepolstert", "Sitzen", "Gepolsterter 360°-Drehstuhl mit kompakter Sitzschale", [0.56, 0.55, 0.815], "fixed", "chair", "chair", TEMU_SWIVEL_SAND),
  item("chair-temu-faux-leather-metal", "Temu Kunstlederstuhl", "Sitzen", "Kunstlederstuhl mit Rückenlehne und Metallbeinen", [0.58, 0.5098, 0.7999], "fixed", "chair", "chair", TEMU_LEATHER_CREAM),
  item("chair-temu-velvet-swivel-arm", "Temu Samt-Drehstuhl", "Sitzen", "Samtbezogener Drehstuhl mit Armlehnen und Metallbasis", [0.58, 0.635, 0.86], "fixed", "chair", "chair", TEMU_VELVET_BEIGE),
  item("chair-amber-chenille-beige", "Armlehnstuhl Amber", "Sitzen", "Drehbarer Chenille-Armlehnstuhl mit schwarzem Sternfuß", [0.56, 0.61, 0.9], "fixed", "chair", "chair", AMBER_BEIGE),
  item("desk-standard", "Schreibtisch", "Arbeiten", "Gerader Arbeitstisch", [1.3, 0.65, 0.75], "free", "desk", "desk", WOOD),
  { ...item("vanity-vicco-sherry-120", "Schminktisch Sherry mit LED-Spiegel", "Arbeiten", "Vorhandener Vicco Sherry in Weiß/Gold mit fünf Schubladen und 110 × 70 cm LED-Spiegel", [1.2, 0.55, 1.45], "fixed", "desk", "desk", SHERRY_WHITE_GOLD), sourceUrl: "https://www.xxxlutz.at/p/vicco-schminktisch-sherry-weiss-gold-120-cm-mit-led-spiegel-800000829847" },
  item("chair-temu-executive-ivory", "Chefsessel Creme mit Fußstütze", "Arbeiten", "Hoch gepolsterter cremefarbener Drehstuhl mit Kopfstütze, ausziehbarer Fußstütze, gepolsterten Armlehnen und verchromtem Fünfsternfuß", [0.64, 0.51, 1.14], "fixed", "chair", "office-chair", TEMU_EXECUTIVE_IVORY),
  { ...item("chair-aliexpress-xuegw-1005012445521181", "XUEGW gepolsterter Drehstuhl · AliExpress", "Arbeiten", "Cremefarbener 360°-Drehstuhl mit dreifach geschwungener Polsterrückenlehne, Schmetterlingskissen, gepolsterten Armlehnen und weißem Fünfstern-Rollenfuß; Außenmaße geschätzt", [0.62, 0.53, 0.92], "fixed", "chair", "office-chair", XUEGW_UPHOLSTERY), sourceUrl: "https://de.aliexpress.com/item/1005012445521181.html" },
  item("chair-office", "Bürostuhl", "Arbeiten", "Drehstuhl mit Armlehnen", [0.62, 0.62, 1.05], "fixed", "chair", "office-chair", FABRIC),
  item("wardrobe-200", "Kleiderschrank", "Aufbewahren", "Vier Türen, 60 cm tief", [2, 0.6, 2.2], "free", "storage", "wardrobe", WOOD),
  { ...item("wardrobe-225", "Kleiderschrank 225 · MID.YOU FLY", "Aufbewahren", "Möbelix FLY: fünf Türen, großer Mittelspiegel, vier Schubladen in Bestands-Kaschmir/Creme statt Graphit", [2.25, 0.58, 2.10], "free", "storage", "wardrobe", WOOD), sourceUrl: "https://www.moebelix.at/p/mid-you-drehtuerenschrank-mit-spiegel-laden-225cm-fly-weiss-graphit-001787045908" },
  item("hallway-tejo-115", "Garderobe Tejo Beige/Kaschmir", "Aufbewahren", "Raumhohe Garderobenkombination mit Spiegel, Sitzbank, Hakenleiste und fünf Einlegeböden", [1.15, 0.375, 2.319], "fixed", "storage", "wardrobe", TEJO_CASHMERE),
  item("hallway-brown-mirror-bench-115", "Vorraumgarderobe Braun mit Spiegel und Sitzbank", "Aufbewahren", "Fotoreferenz: braune Holzfronten, hohe Spiegeltür, schwarze Griffe und Haken, helle gepolsterte Sitzbank", [1.15, 0.375, 2.319], "fixed", "storage", "wardrobe", HALL_BROWN),
  item("dresser", "Kommode", "Aufbewahren", "Breite Kommode mit Schubladen", [1.2, 0.45, 0.82], "free", "storage", "cabinet", WOOD),
  item("shelf", "Regal", "Aufbewahren", "Offenes Bücherregal", [0.9, 0.35, 1.9], "free", "storage", "shelf", WOOD),
  item("lowboard", "Lowboard", "Aufbewahren", "Niedriges Medienmöbel", [1.8, 0.42, 0.5], "free", "storage", "cabinet", WOOD),
  item("dining-table", "Esstisch", "Tische", "Tisch für vier bis sechs Personen", [1.6, 0.9, 0.75], "free", "table", "table", WOOD),
  { ...item(LIVETASTIC_CASHMERE_TABLE.catalogId, LIVETASTIC_CASHMERE_TABLE.name, "Tische", "Runder/ovaler Esstisch in Kaschmir mit gleichfarbigem abgewinkeltem Metall-Sternfuß und 40-cm-Mittelblatt", [1.1, 1.1, 0.76], "fixed", "table", "table", [{ id: LIVETASTIC_CASHMERE_TABLE.materialId, label: "Kaschmir matt", color: "#cfc5c3" }]), sourceUrl: LIVETASTIC_CASHMERE_TABLE.sourceUrl },
  { ...item("dining-table-bozan-110", "Ausziehtisch Bozan 110", "Tische", "Runder Esstisch in Artisan-Eiche mit schwarzem Sternfuß, ausziehbar auf 150 × 110 cm", [1.1, 1.1, 0.76], "fixed", "table", "table", BOZAN_ARTISAN), sourceUrl: "https://www.moebelix.at/p/mid-you-esstisch-ausziehbar-bozan-az-110-150x110cm-eiche-002858001801" },
  item("dining-table-aliexpress-100-140", "AliExpress Tisch 100 → 140", "Tische", "Runder Ausziehtisch mit ovaler 140-cm-Auszugstellung", [1, 1, 0.75], "fixed", "table", "table", TABLE_ALI_OAK),
  item("dining-table-temu-606997-120-160", "Temu Tisch 120 → 160 mit Stauraum", "Tische", "Runder Eiche-Dekor-Tisch mit Stauraumkorpus und ovaler 160-cm-Auszugstellung", [1.2, 1.2, 0.755], "fixed", "table", "table", TABLE_TEMU_OAK),
  item("dining-table-kaufland-567080013-120-160", "Flieks Tisch 120 → 160", "Tische", "Ovaler MDF-Tisch mit strukturiertem Sockel und 40-cm-Mittelblatt", [1.2, 0.8, 0.755], "fixed", "table", "table", TABLE_KAUFLAND_WALNUT),
  item("dining-table-temu-609726-110-150", "Temu Tisch 110 → 150 mit Riffsockel", "Tische", "Runder FAUMRTA-Tisch mit versteckten Auszugsplatten und geriffeltem Mittelsockel", [1.1, 1.1, 0.75], "fixed", "table", "table", TABLE_TEMU_OAK),
  item("rug-200", "Teppich", "Licht/Deko", "Flach gewebter Teppich", [2, 1.4, 0.02], "free", "rug", "rug", FABRIC),
  item("rug-gala-shaggy-2505-100x200", "Hochflor-Teppich Gala Shaggy 2505", "Licht/Deko", "Beige-taupe gestreifter Hochflor-Teppich mit 30-mm-Flor", [2, 1, 0.03], "fixed", "rug", "rug", ZIMMER1_RUG),
  item("rug-temu-shaggy-white-120x200", "Flauschiger Zottelteppich Weiß", "Licht/Deko", "Weißer, weicher Hochflor-Teppich in der gewählten Temu-Ausführung", [1.2, 2, 0.04], "fixed", "rug", "rug", TEMU_SHAGGY_WHITE),
  item("rug-temu-easy-line-120x180", "Easy-Line Color-Block-Teppich", "Licht/Deko", "Flacher Samtteppich mit abstrakten Color-Block-Flächen in Creme, Salbeigrün und warmem Beige", [1.2, 1.8, 0.025], "fixed", "rug", "rug", TEMU_EASY_LINE_COLORBLOCK),
  item("rug-temu-easy-line-140x200", "Vorraumteppich Taupe-Kreisbögen 140 × 200", "Licht/Deko", "Derselbe gewählte Vorraumteppich als größere Vergleichsgröße", [1.4, 2, 0.025], "fixed", "rug", "rug", TEMU_EASY_LINE_COLORBLOCK),
  item("rug-temu-rabbit-ivory-100x180", "Kunstkaninchen-Plüschteppich Elfenbein", "Licht/Deko", "Einfarbiger elfenbeinfarbener Teppich mit dichter, weicher Kunstkaninchen-Plüschoberfläche", [1, 1.8, 0.04], "fixed", "rug", "rug", TEMU_RABBIT_IVORY),
  { ...item(ZIMMER1_MARGARETE.catalogId, ZIMMER1_MARGARETE.name, "Licht/Deko", "Rechteckiger 160 × 220 cm Fellteppich mit dichtem 25-mm-Polyesterflor; helles Offwhite gemäß Nutzerfoto", [1.6, 2.2, 0.028], "fixed", "rug", "rug", [{ id: ZIMMER1_MARGARETE.materialId, label: "Beige · fast weiß laut Foto", color: "#e5e5e1" }]), sourceUrl: ZIMMER1_MARGARETE.sourceUrl },
  item("rug-living-concept-240x240", "Temu Vintage-Samtteppich A8447 · 180 × 250", "Licht/Deko", "Cremefarbener flacher Samtteppich mit zartem Blumenornament in Taupe und breiter antiker Bordüre", [2.5, 1.8, 0.02], "fixed", "rug", "rug", LIVING_RUG_IVORY_GREIGE),
  item("floor-lamp", "Stehleuchte", "Licht/Deko", "Schlanke Leselampe", [0.38, 0.38, 1.65], "fixed", "light", "lamp", WOOD),
  item("plant-medium", "Pflanze", "Licht/Deko", "Mittelgroße Zimmerpflanze", [0.55, 0.55, 1.15], "uniform", "plant", "plant", WOOD),
  item("plant-zimmer1-olive", "Olivpflanze Zimmer 1", "Licht/Deko", "Schlanke 110-cm-Pflanze im matten beigefarbenen Topf", [0.42, 0.42, 1.1], "fixed", "plant", "plant", ZIMMER1_PLANT),
  item(ZIMMER1_FICUS.catalogId, "IKEA FICUS MICROCARPA · beiger Kelchtopf", "Licht/Deko", "95-cm-Chinesische Feige im 35,5 cm hohen Temu-Kelchgefäß", [ZIMMER1_FICUS.width, ZIMMER1_FICUS.depth, ZIMMER1_FICUS.height], "fixed", "plant", "plant", [{ id: "ficus-green", label: "Dunkelgrüne Ficusblätter / Beige-Elfenbein", color: "#31512b" }]),
  ...DEKO_CATALOG,
];

export function filterFurnitureCatalog(query: string, category: FurnitureCategory | "Alle") {
  const needle = query.trim().toLocaleLowerCase("de-AT");
  return FURNITURE_CATALOG.filter((catalogItem) => (
    (category === "Alle" || catalogItem.category === category)
    && (!needle || `${catalogItem.name} ${catalogItem.description} ${catalogItem.category}`.toLocaleLowerCase("de-AT").includes(needle))
  ));
}

export function getFurnitureCatalogItem(id: string) {
  return FURNITURE_CATALOG.find((catalogItem) => catalogItem.id === id);
}

function item(
  id: string,
  name: string,
  category: FurnitureCategory,
  description: string,
  size: [number, number, number],
  resize: FurnitureResizeRule,
  symbol: FurnitureCatalogItem["symbol"],
  fallback3d: string,
  materials: FurnitureMaterial[],
): FurnitureCatalogItem {
  return {
    id,
    name,
    category,
    description,
    defaultSize: { width: size[0], depth: size[1], height: size[2] },
    resize,
    symbol,
    fallback3d,
    renderMode: PHOTO_FIRST_IDS.has(id) ? "parametric" : "auto",
    materials,
    realism: PRODUCT_REALISM[id],
  };
}

export function getProductRealismSpec(id: string) {
  return PRODUCT_REALISM[id];
}
