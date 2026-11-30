import type { PlannerDocumentV3 } from "./types.ts";

/** Retailer dimensions; appearance derived from the user-supplied photo, not the beige swatch. */
export const ZIMMER1_MARGARETE = {
  catalogId: "rug-margarete-8104009902-160x220",
  legacyCatalogId: "rug-temu-rabbit-ivory-100x180",
  placementId: "zimmer1-temu-shaggy-rug",
  articleId: "8104009902",
  name: "Luca Bessoni Fellteppich Margarete · Beige",
  sourceUrl: "https://www.moebelix.at/p/luca-bessoni-fellteppich-margarete-beige-160x220-cm-008104009902",
  imageUrl: "https://media.moebelix.com/i/moebelix/PIdfJcXXKEOXQpVzW1FPqfAA/?%24hq%24=&fmt=auto&w=1200",
  price: 119,
  pileHeight: 0.025,
  // Total thickness includes an estimated 3 mm backing; the retailer specifies pile only.
  size: { width: 1.6, depth: 2.2, height: 0.028 },
  position: { x: 1.57, z: 1.8 },
  rotation: 90,
  materialId: "rug-margarete-pile",
} as const;

export const ZIMMER1_MARGARETE_METADATA = {
  source: "Möbelix · Art. 8104009902 · Händlermaße und Nutzerfoto vom 30.11.2026",
  confidence: "confirmed" as const,
  notes: [
    "160 × 220 cm, rechteckig, maschinell getuftet, Oberfläche und Rücken Polyester; Flor ca. 25 mm. Gesamthöhe 28 mm ist eine Modellannahme.",
    "Nutzerfoto: nahezu weißer, sehr heller neutraler Fellflor statt stark gelbem Beige; dicht, weich, feinkörnig, ohne Muster, Fransen oder grobe Plüschblasen.",
    "Die 220-cm-Seite bleibt entlang des Bettes ausgerichtet. Wegen der zusätzlichen Breite liegt der Teppich teilweise unter dem Bett; die Schrankfront bleibt frei.",
    "Preis 119 € laut jüngerer indexierter Händlerseite; ältere Aktionsansicht 69 €. Livepreis vor Kauf prüfen, Versand nicht enthalten.",
  ],
};

/** Replace only the explicitly superseded bedroom rug; preserve custom positions and unrelated furniture. */
export function upgradeZimmer1Margarete(document: PlannerDocumentV3): PlannerDocumentV3 {
  const product = ZIMMER1_MARGARETE;
  const previous = document.placements.find(item => item.id === product.placementId && item.roomId === "zimmer1" && item.catalogId === product.legacyCatalogId);
  if (!previous) return document;
  const atDefault = Math.abs(previous.position.x - 1.125) < 0.001
    && Math.abs(previous.position.z - 2.0975) < 0.001 && previous.rotation === 90;
  return { ...document, placements: document.placements.map(item => item.id === previous.id ? {
    ...item, catalogId: product.catalogId, size: { ...product.size },
    position: atDefault ? { ...product.position } : item.position,
    rotation: atDefault ? product.rotation : item.rotation,
    materialVariants: { main: product.materialId },
    metadata: ZIMMER1_MARGARETE_METADATA,
    asset: undefined,
  } : item) };
}
