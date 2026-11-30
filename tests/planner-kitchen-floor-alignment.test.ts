import assert from "node:assert/strict";
import test from "node:test";

import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { placementPolygon } from "../app/planner/domain/geometry.ts";
import { refineRoomLayout } from "../app/planner/domain/room-refinement.ts";
import { createPlanScene } from "../app/planner/plan-2d/plan-scene.ts";
import { createSceneModel } from "../app/planner/scene-3d/scene-model.ts";
import { kitchenTileFaces } from "../app/planner/plan-2d/interior-plan-geometry.ts";
import { createKitchenTiles } from "../app/planner/scene-3d/interior-geometry.ts";
import type { PlannerDocumentV3, Point2 } from "../app/planner/domain/types.ts";

const WEST_TILE = "builtin-kitchen-tile-west";
const NORTH_TILE = "builtin-kitchen-tile-north";
const WEST_BASE = "builtin-kitchen-base-west";
const WEST_TOP = "builtin-kitchen-worktop-west";
const get = (doc: PlannerDocumentV3, id: string) => doc.builtIns.find(item => item.id === id)!;
const maxZ = (points: readonly Point2[]) => Math.max(...points.map(point => point.z));
const minZ = (points: readonly Point2[]) => Math.min(...points.map(point => point.z));
const minX = (points: readonly Point2[]) => Math.min(...points.map(point => point.x));
const maxX = (points: readonly Point2[]) => Math.max(...points.map(point => point.x));
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
const runEnd = (doc: PlannerDocumentV3) => Math.max(...[WEST_BASE, WEST_TOP].map(id => maxZ(placementPolygon(get(doc, id)))));

test("the base plan's tiles stop 13 cm before the outermost appliance-run edge as shown in the supplier perspectives", () => {
  const doc = DEFAULT_APARTMENT_DOCUMENT;
  near(maxZ(placementPolygon(get(doc, WEST_TILE))), runEnd(doc) - .13);
});

test("both scene builders repair stale floor patches with the PDF-derived inset", () => {
  const doc = structuredClone(refineRoomLayout(DEFAULT_APARTMENT_DOCUMENT));
  // A saved plan from the previous (incorrectly flush) revision must also be repaired.
  Object.assign(get(doc, WEST_TILE), { position: { x: .685, z: 5.436 }, size: { width: 1.25, depth: 1.312, height: .003 } });
  Object.assign(get(doc, NORTH_TILE), { position: { x: 1.225, z: 4.185 }, size: { width: 2.45, depth: 1.43, height: .018 } });
  const snapshot = structuredClone(doc);
  const plan = createPlanScene(doc, { activeRoomId: "wohnkueche", overlays: doc.viewPreferences.overlays });
  const scene = createSceneModel(doc, "wohnkueche");
  const north = plan.builtIns.find(item => item.id === NORTH_TILE)!.points;
  const west = plan.builtIns.find(item => item.id === WEST_TILE)!.points;
  near(runEnd(doc), 6.092);
  near(maxZ(west), runEnd(doc) - .13);
  near(minZ(west), maxZ(north));
  near(minX(west), .06);
  near(maxX(west), 1.31);
  near(minZ(north), 3.53);
  near(maxX(north), 2.44);
  for (const id of [NORTH_TILE, WEST_TILE]) {
    const points = plan.builtIns.find(item => item.id === id)!.points;
    const object = scene.builtIns.find(item => item.id === id)!;
    assert.deepEqual(placementPolygon(object.source), points);
    near(object.position[0] + object.size[0] / 2, maxX(points));
    near(object.position[2] + object.size[2] / 2, maxZ(points));
  }
  assert.deepEqual(doc, snapshot, "scene creation must not mutate the loaded plan");
});

test("the actual 2D and 3D tile faces reach the recessed tile edge without scaling the 20 cm grid", () => {
  const doc = refineRoomLayout(DEFAULT_APARTMENT_DOCUMENT);
  const item = get(doc, WEST_TILE);
  const faces = kitchenTileFaces(placementPolygon(item));
  const mesh = createKitchenTiles(item.size.width, item.size.depth, item.position.x, item.position.z);
  near(Math.max(...faces.map(face => face.z + face.depth)), runEnd(doc) - .13);
  near(Math.max(...Array.from(mesh.positions).filter((_, index) => index % 3 === 2)) + item.position.z, runEnd(doc) - .13);
  assert.ok(faces.some(face => Math.abs(face.width - .198) < 1e-6 && Math.abs(face.depth - .198) < 1e-6));
});
