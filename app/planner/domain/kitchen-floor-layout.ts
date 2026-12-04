import { hasReconciledApartmentPlan } from "./apartment-plan-revision.ts";
import { placementPolygon } from "./geometry.ts";
import type { PlannerBuiltIn } from "./types.ts";

// Measured room envelope; 1.25 m arm depth is a perspective-based estimate.
export const KITCHEN_FLOOR_REFERENCE = Object.freeze({
  originX: 0.06,
  originZ: 3.53,
  clearNorthWidth: 2.38,
  armDepth: 1.25,
  // BD19929-2.PDF, pp. 5-8: the tile edge is visibly recessed.
  // Approx. 13 cm from the front perspectives on pp. 5 and 7, not a dimensioned value.
  westEndInset: 0.13,
});

const NORTH_TILE = "builtin-kitchen-tile-north";
const WEST_TILE = "builtin-kitchen-tile-west";
const EDGE_IDS = ["builtin-kitchen-base-west", "builtin-kitchen-worktop-west"];
const round = (value: number) => Number(value.toFixed(6));

/** Keep the two L-shaped patches contiguous and stop the west arm before the
 * outermost cabinet/worktop edge by the supplier-perspective inset.
 * Also repairs older saved scene geometry.
 * No furniture positions or unrelated built-ins are changed.
 */
export function alignKitchenFloorZones<T extends { id: string; builtIns: PlannerBuiltIn[] }>(document: T): T {
  if (document.id !== "wohnung-v3" || hasReconciledApartmentPlan(document)) return document;
  const items = document.builtIns;
  const edges = EDGE_IDS.map(id => items.find(item => item.id === id && item.roomId === "wohnkueche"));
  if (edges.some(item => !item)) return document;
  if (![NORTH_TILE, WEST_TILE].every(id => items.some(item => item.id === id && item.roomId === "wohnkueche" && item.catalogId === "floor-zone-kitchen"))) return document;

  const { originX, originZ, clearNorthWidth, armDepth, westEndInset } = KITCHEN_FLOOR_REFERENCE;
  const splitZ = round(originZ + armDepth);
  const endZ = round(Math.max(...edges.flatMap(item => item ? placementPolygon(item).map(point => point.z) : [])) - westEndInset);
  if (!Number.isFinite(endZ) || endZ <= splitZ) return document;

  let changed = false;
  const builtIns = items.map(item => {
    if (item.roomId !== "wohnkueche" || item.catalogId !== "floor-zone-kitchen" || (item.id !== NORTH_TILE && item.id !== WEST_TILE)) return item;
    const north = item.id === NORTH_TILE;
    const width = north ? clearNorthWidth : armDepth;
    const depth = north ? armDepth : round(endZ - splitZ);
    const position = { x: round(originX + width / 2), z: round((north ? originZ : splitZ) + depth / 2) };
    const size = { width, depth, height: 0.003 };
    if (item.position.x === position.x && item.position.z === position.z && item.size.width === width && item.size.depth === depth && item.size.height === size.height && item.rotation === 0 && item.elevation === 0.0122 && item.collision === "decorative") return item;
    changed = true;
    return { ...item, position, size, rotation: 0, elevation: 0.0122, collision: "decorative" as const };
  });
  return changed ? { ...document, builtIns } : document;
}
