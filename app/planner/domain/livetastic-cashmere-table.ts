import type { PlannerDocumentV3 } from "./types.ts";

/** Dimensions and price from the selected XXXLutz article and user photos. */
export const LIVETASTIC_CASHMERE_TABLE = {
  catalogId: "dining-table-livetastic-cashmere-110",
  placementId: "living-bozan-table",
  articleId: "2858001804",
  name: "Livetastic Ausziehtisch Kaschmir",
  sourceUrl: "https://www.xxxlutz.at/p/livetastic-esstisch-110-150-110-76-cm-nachbildung-metall-holzwerkstoff-ausziehbar-oval-kaschmir-002858001804",
  price: 160.65,
  size: { width: 1.1, depth: 1.1, height: 0.76 },
  extendedSize: { width: 1.5, depth: 1.1, height: 0.76 },
  materialId: "table-livetastic-cashmere",
} as const;

export const LIVETASTIC_CASHMERE_METADATA = {
  source: "XXXLutz Art. 2858001804 · Nutzer-Produktfoto und Maßbild vom 02.12.2026",
  confidence: "confirmed" as const,
  notes: [
    "Geschlossen rund Ø 110 × 76 cm; 150 × 110 cm ausgezogen mit 40-cm-Mittelblatt.",
    "Kaschmirfarbene matte Platte aus Holzwerkstoff und gleichfarbiges Metall-Sterngestell mit vier abgewinkelten Armen; Beschläge und Querschnitte nach Foto angenähert.",
    "Plattenstärke und Rahmenproportionen sind Modellannahmen; keine zusätzlichen Händlermaße.",
    "Nutzerpreis 160,65 € inkl. MwSt., kostenloser Versand; vor Kauf prüfen.",
    "Vier Kaleo-Armlehnstühle bilden die ausgewählte Essgruppe.",
  ],
};

/** Replace only the named dining-table placement; keep saved position, rotation and group. */
export function upgradeLivingDiningTable(document: PlannerDocumentV3): PlannerDocumentV3 {
  const product = LIVETASTIC_CASHMERE_TABLE;
  if (document.id !== "wohnung-v3") return document;
  const previous = document.placements.find(item => item.id === product.placementId && item.roomId === "wohnkueche");
  if (!previous || previous.catalogId === product.catalogId) return document;
  return { ...document, placements: document.placements.map(item => item.id === previous.id ? {
    ...item, catalogId: product.catalogId, size: { ...product.size },
    materialVariants: { main: product.materialId },
    metadata: LIVETASTIC_CASHMERE_METADATA, asset: undefined,
  } : item) };
}
