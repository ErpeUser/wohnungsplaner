import { openingInteriorSide, openingVisibleSegment } from "./geometry.ts";
import { hasLivingSurvey } from "./apartment-plan-revision.ts";
import { LIVING_SURVEY } from "./living-survey.ts";
import type { PlannerDocumentV3, PlannerOpening, Point2 } from "./types.ts";

export type LivingWindowDetail = {
  splitRight: boolean;
  interiorSide: 1 | -1;
  sillWidth: number;
  sillDepth: number;
  sillOffset: number;
  sillThickness: number;
  lowerTransomHeight?: number;
  sillFootprint: Point2[];
};

export function windowInteriorSide(document: PlannerDocumentV3, opening: PlannerOpening): 1 | -1 {
  return openingInteriorSide(document, opening);
}

/** Shared 2D/3D sill envelope. The living-room boards are measured; for
 * bedroom windows only the plausible room-side projection is transferred
 * as a model assumption, never the measured head/sill heights. */
export function livingWindowDetail(document: PlannerDocumentV3, opening: PlannerOpening): LivingWindowDetail | undefined {
  if (document.id !== "wohnung-v3" || opening.kind !== "window") return;
  const wall = document.walls.find(item => item.id === opening.wallId);
  if (!wall) return;
  const line = openingVisibleSegment(document, opening);
  const width = Math.hypot(line.end.x - line.start.x, line.end.z - line.start.z);
  if (width < 0.4) return;
  const tx = (line.end.x - line.start.x) / width;
  const tz = (line.end.z - line.start.z) / width;
  const cx = (line.start.x + line.end.x) / 2;
  const cz = (line.start.z + line.end.z) / 2;
  const side = windowInteriorSide(document, opening);
  const living = opening.id === "living-east-window" || opening.id === "living-feature-window";
  const measured = living && hasLivingSurvey(document);
  const roomEdge = wall.thickness / 2 - (opening.inwardOffset ?? 0) + LIVING_SURVEY.sillProjection;
  const sillDepth = measured ? LIVING_SURVEY.sillDepth : Math.max(.08,roomEdge);
  const sillOffset = side * (roomEdge - sillDepth / 2);
  const sillWidth = measured ? width : width + .04;
  const sillFootprint = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z]) => {
    const u = x * sillWidth / 2;
    const v = sillOffset + z * sillDepth / 2;
    return { x: cx + tx * u - tz * v, z: cz + tz * u + tx * v };
  });
  return { splitRight: opening.id === "living-feature-window", interiorSide: side, sillWidth, sillDepth, sillOffset,
    sillThickness: LIVING_SURVEY.sillTop-LIVING_SURVEY.sillBottom, sillFootprint,
    ...(living?{lowerTransomHeight:measured?LIVING_SURVEY.transom-opening.sill:opening.height*.22}:{}),
  };
}
export function isBalconyDoor(id: string) {
  return id === "living-loggia-door";
}
