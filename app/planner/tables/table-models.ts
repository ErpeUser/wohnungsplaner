import type { Size3 } from "../domain/types.ts";
import { LIVETASTIC_CASHMERE_TABLE, LIVETASTIC_CASHMERE_METADATA } from "../domain/livetastic-cashmere-table.ts";

export type TableModelId =
  | "aliexpress-100-140"
  | "temu-606997-120-160"
  | "kaufland-567080013-120-160"
  | "temu-609726-unknown"
  | "livetastic-cashmere-110-150";

export type TableVariantId = "closed" | "extended";
export type TableShape = "round" | "oval";
export type TableConfidence = "confirmed" | "estimated" | "unknown";
export type TableSourceStatus = "confirmed" | "mirror" | "blocked";
export type TableVisualProfile = "round-metal-frame" | "storage-pedestal" | "fluted-extension-pedestal" | "fluted-round-pedestal" | "cashmere-star-frame";

export type TableVariant = {
  id: TableVariantId;
  label: string;
  shape: TableShape;
  sizeCm: { width: number; depth: number; height: number };
  seatCount: number;
  confidence: TableConfidence;
  notes: readonly string[];
};

export type TableModel = {
  id: TableModelId;
  name: string;
  shortName: string;
  catalogId?: string;
  sourceUrl: string;
  canonicalUrl?: string;
  sourceStatus: TableSourceStatus;
  sourceLabel: string;
  sourceNotes: readonly string[];
  imageUrls: readonly string[];
  variants: readonly TableVariant[];
  materialId: string;
};

const ALIEXPRESS_URL = "https://de.aliexpress.com/item/1005013489223528.html?gatewayAdapt=glo2deu";
const TEMU_STORAGE_URL = "https://www.temu.com/at/g-606997911062061.html";
const VENTE_UNIQUE_URL = "https://www.vente-unique.de/p/ausziehbarer-esstisch-120-160x80-cm-ovaler-esstisch-aus-holz-verdickte-tischplatte-mdf-metall-braun";
const TEMU_UNKNOWN_URL = "https://www.temu.com/at/g-609726356120319.html";

export const TABLE_MODELS: readonly TableModel[] = [
  {
    id: "aliexpress-100-140",
    name: "AliExpress · rund ausziehbar",
    shortName: "AliExpress 100 → 140",
    catalogId: "dining-table-aliexpress-100-140",
    sourceUrl: ALIEXPRESS_URL,
    canonicalUrl: "https://www.aliexpress.com/item/3256813302908776.html",
    sourceStatus: "mirror",
    sourceLabel: "AliExpress Art. 1005013489223528 · OG-Titel und Maßbild-Spiegel",
    sourceNotes: [
      "Direktseite liefert einen Sicherheits-/Bot-Hinweis; der Produkt-Titel nennt 100 × 100 cm rund und 140 × 100 cm oval.",
      "Die Höhe ist im gespeicherten Datensatz als geschätzte 75 cm markiert, bis ein eindeutiges Maßbild vorliegt.",
    ],
    imageUrls: [
      "https://ae-pic-a1.aliexpress-media.com/kf/S005657650b73487a92a7edecc2eecde9I.jpg",
      "https://www.rathwood.com/cdn/shop/files/092de11d5b818b283f67d5fea393c448.jpg?v=1763777978&width=1280",
    ],
    materialId: "oak-artisan",
    variants: [
      {
        id: "closed",
        label: "geschlossen · rund",
        shape: "round",
        sizeCm: { width: 100, depth: 100, height: 75 },
        seatCount: 4,
        confidence: "estimated",
        notes: ["Runde Grundform, im Produkt-Titel mit 100 × 100 cm angegeben."],
      },
      {
        id: "extended",
        label: "1 Auszug · oval",
        shape: "oval",
        sizeCm: { width: 140, depth: 100, height: 75 },
        seatCount: 6,
        confidence: "estimated",
        notes: ["Ovaler Auszug auf 140 × 100 cm; Höhe vom Produktbild abgeleitet."],
      },
    ],
  },
  {
    id: "temu-606997-120-160",
    name: "Temu · Eiche mit Stauraum",
    shortName: "Temu 120 → 160",
    catalogId: "dining-table-temu-606997-120-160",
    sourceUrl: TEMU_STORAGE_URL,
    canonicalUrl: "https://www.temu.com/at/ausziehbarer-runder-esstisch-eichenende-erweiterbare-tischplatte-mit-aufbewahrungsschrank-und-schiebeturen-und-verstellbaren-regalen-esszimmer-wohnzimmer-120-160x120x75-5cm-g-606997911062061.html",
    sourceStatus: "mirror",
    sourceLabel: "Temu g-606997911062061 · Canonical-Slug und dimensionsgleicher Mirror",
    sourceNotes: [
      "Die Live-Seite ist durch Login/Captcha geschützt; der Canonical-Slug und der dimensionsgleiche Mirror nennen 120–160 × 120 × 75,5 cm.",
      "Stauraum unter der Platte mit Schiebetüren und verstellbaren Regalböden ist als Produktmerkmal dokumentiert.",
    ],
    imageUrls: [
      "/planner-assets/references/tables/temu-606997/normal.png",
    ],
    materialId: "oak-natural",
    variants: [
      {
        id: "closed",
        label: "geschlossen · rund",
        shape: "round",
        sizeCm: { width: 120, depth: 120, height: 75.5 },
        seatCount: 6,
        confidence: "estimated",
        notes: ["Runde Platte Ø120 cm mit Stauraumkorpus."],
      },
      {
        id: "extended",
        label: "1 Auszug · oval",
        shape: "oval",
        sizeCm: { width: 160, depth: 120, height: 75.5 },
        seatCount: 8,
        confidence: "estimated",
        notes: ["Ausgezogen 160 × 120 cm; zwei bis drei zusätzliche Plätze gegenüber der runden Stellung."],
      },
    ],
  },
  {
    id: "kaufland-567080013-120-160",
    name: "Vente-Unique · Ausziehtisch mit Strukturfuß",
    shortName: "Vente-Unique 120 → 160",
    catalogId: "dining-table-kaufland-567080013-120-160",
    sourceUrl: VENTE_UNIQUE_URL,
    sourceStatus: "confirmed",
    sourceLabel: "Vente-Unique Art. 5034153 · Bezugslink; Maßgrafik und gespeicherte Bildbelege aus der bisherigen Kaufland-Referenz",
    sourceNotes: [
      "Die Galerie nennt 120–160 × 80 × 75,5 cm, 1,8 cm Plattenstärke, 60-cm-Endstücke und ein 40-cm-Mittelblatt.",
      "Das Produkt ist ein ovaler MDF-/Holzdekor-Tisch mit zwei separaten, vertikal geriffelten Querwangen (je 10,8 × 51,2 cm) und 60 kg Belastbarkeit.",
    ],
    imageUrls: [
      "/planner-assets/references/tables/kaufland-567080013/normal.png",
      "/planner-assets/references/tables/kaufland-567080013/dimensions.jpg",
    ],
    materialId: "walnut",
    variants: [
      {
        id: "closed",
        label: "geschlossen · oval",
        shape: "oval",
        sizeCm: { width: 120, depth: 80, height: 75.5 },
        seatCount: 4,
        confidence: "confirmed",
        notes: ["Geschlossene Stellung mit 120 × 80 cm."],
      },
      {
        id: "extended",
        label: "1 Auszug · oval",
        shape: "oval",
        sizeCm: { width: 160, depth: 80, height: 75.5 },
        seatCount: 6,
        confidence: "confirmed",
        notes: ["40-cm-Mittelblatt zwischen zwei 60-cm-Endstücken; ausgezogen 160 × 80 cm."],
      },
    ],
  },
  {
    id: "temu-609726-unknown",
    name: "Temu · FAUMRTA Rund-/Ovaltisch",
    shortName: "Temu 110 → 150",
    catalogId: "dining-table-temu-609726-110-150",
    sourceUrl: TEMU_UNKNOWN_URL,
    sourceStatus: "confirmed",
    sourceLabel: "Temu g-609726356120319 · sichtbare Maßgrafik und Produktansicht",
    sourceNotes: [
      "Die angemeldete Produktseite zeigt 110 cm rund, 150 × 110 cm oval und 75 cm Höhe.",
      "Die Maßgrafik zeigt einen geriffelten zylindrischen Mittelsockel, versteckte Auszugsplatten und 50 kg Belastbarkeit.",
    ],
    imageUrls: [],
    materialId: "oak-natural",
    variants: [
      {
        id: "closed",
        label: "geschlossen · rund",
        shape: "round",
        sizeCm: { width: 110, depth: 110, height: 75 },
        seatCount: 6,
        confidence: "confirmed",
        notes: ["Sichtbare Maßgrafik: runde 110-cm-Stellung."],
      },
      {
        id: "extended",
        label: "1 Auszug · oval",
        shape: "oval",
        sizeCm: { width: 150, depth: 110, height: 75 },
        seatCount: 8,
        confidence: "confirmed",
        notes: ["Sichtbare Maßgrafik: 150 × 110 cm mit versteckten Auszugsplatten."],
      },
    ],
  },
  {
    id: "livetastic-cashmere-110-150",
    name: LIVETASTIC_CASHMERE_TABLE.name,
    shortName: "Livetastic Kaschmir 110 → 150",
    catalogId: LIVETASTIC_CASHMERE_TABLE.catalogId,
    sourceUrl: LIVETASTIC_CASHMERE_TABLE.sourceUrl,
    sourceStatus: "confirmed",
    sourceLabel: LIVETASTIC_CASHMERE_METADATA.source,
    sourceNotes: LIVETASTIC_CASHMERE_METADATA.notes,
    imageUrls: [],
    materialId: LIVETASTIC_CASHMERE_TABLE.materialId,
    variants: [
      { id: "closed", label: "Geschlossen · rund", shape: "round", sizeCm: { width: 110, depth: 110, height: 76 }, seatCount: 4, confidence: "confirmed", notes: ["110 cm Durchmesser, Höhe 76 cm. Vier Stühle im Plan."] },
      { id: "extended", label: "Ausgezogen · oval", shape: "oval", sizeCm: { width: 150, depth: 110, height: 76 }, seatCount: 4, confidence: "confirmed", notes: ["40-cm-Mittelblatt; Tiefe, Höhe und Gestell bleiben unverändert. Vier Stühle im Plan."] },
    ],
  },
];

export function getTableModel(id: string | undefined) {
  return TABLE_MODELS.find((model) => model.id === id);
}

export function getTableModelForCatalogId(catalogId: string | undefined) {
  return TABLE_MODELS.find((model) => model.catalogId === catalogId);
}

export function getTableVariant(model: TableModel, id: string | undefined) {
  return model.variants.find((variant) => variant.id === id);
}

export function tableModelHasGeometry(model: TableModel) {
  return model.variants.length > 0 && Boolean(model.catalogId);
}

/**
 * Keeps the product comparison visually honest: each measured source has its
 * own construction instead of falling back to one generic brown cylinder.
 * The profile is deliberately derived from the stable catalog id so saved
 * placements and AI commands remain portable.
 */
export function tableVisualProfile(catalogId: string | undefined): TableVisualProfile {
  if (catalogId === LIVETASTIC_CASHMERE_TABLE.catalogId) return "cashmere-star-frame";
  if (catalogId === "dining-table-temu-606997-120-160") return "storage-pedestal";
  if (catalogId === "dining-table-kaufland-567080013-120-160") return "fluted-extension-pedestal";
  if (catalogId === "dining-table-temu-609726-110-150") return "fluted-round-pedestal";
  return "round-metal-frame";
}

export function metresFromCentimetres(sizeCm: { width: number; depth: number; height: number }): Size3 {
  return {
    width: Number((sizeCm.width / 100).toFixed(4)),
    depth: Number((sizeCm.depth / 100).toFixed(4)),
    height: Number((sizeCm.height / 100).toFixed(4)),
  };
}
