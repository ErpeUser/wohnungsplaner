import { openingSegment, pointInPolygon } from "./geometry.ts";
import { deriveRoomPolygon } from "./wall-graph.ts";
import type { PlannerDocumentV3, PlannerOpening, Point2 } from "./types.ts";

export type LivingWindowDetail = {
  splitRight: boolean;
  interiorSide: 1 | -1;
  sillWidth: number;
  sillDepth: number;
  sillOffset: number;
  sillFootprint: Point2[];
};

// The user photo establishes the layout, not new surveyed rough-opening sizes.
// The 35-mm board, 40-mm end horns and 15-cm room-side projection are estimates.
export function livingWindowDetail(document: PlannerDocumentV3, opening: PlannerOpening): LivingWindowDetail | undefined {
  if (document.id !== "wohnung-v3" || opening.kind !== "window") return;
  if (opening.id !== "living-east-window" && opening.id !== "living-feature-window") return;
  const wall = document.walls.find(item => item.id === opening.wallId);
  if (!wall || !document.rooms.some(room => room.id === "wohnkueche")) return;
  const line = openingSegment(document, opening);
  const width = Math.hypot(line.end.x - line.start.x, line.end.z - line.start.z);
  if (width < 0.4) return;
  const tx = (line.end.x - line.start.x) / width;
  const tz = (line.end.z - line.start.z) / width;
  const cx = (line.start.x + line.end.x) / 2;
  const cz = (line.start.z + line.end.z) / 2;
  const polygon = deriveRoomPolygon(document, "wohnkueche");
  const side: 1 | -1 = pointInPolygon({ x: cx - tz * 0.20, z: cz + tx * 0.20 }, polygon) ? 1 : -1;
  const roomEdge = wall.thickness / 2 + 0.15;
  const outerEdge = -0.035;
  const sillDepth = roomEdge - outerEdge;
  const sillOffset = side * (roomEdge + outerEdge) / 2;
  const sillWidth = width + 0.08;
  const sillFootprint = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z]) => {
    const u = x * sillWidth / 2;
    const v = sillOffset + z * sillDepth / 2;
    return { x: cx + tx * u - tz * v, z: cz + tz * u + tx * v };
  });
  return { splitRight: opening.id === "living-feature-window", interiorSide: side, sillWidth, sillDepth, sillOffset, sillFootprint };
}

export function isBalconyDoor(id: string) {
  return id === "living-loggia-door" || id === "zimmer2-balcony-door";
}
