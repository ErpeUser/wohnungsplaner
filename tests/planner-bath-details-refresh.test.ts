import assert from "node:assert/strict";
import test from "node:test";
import { BoxGeometry, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { prepareSavedPlannerDocument } from "../app/planner/store/prepare-saved-planner-document.ts";
import { createSceneModel } from "../app/planner/scene-3d/scene-model.ts";
import { upgradeBathTubReference, upgradeBathSanitaryReference } from "../app/planner/store/persistence.ts";

const findBuiltIn = (document: typeof DEFAULT_APARTMENT_DOCUMENT, id: string) =>
  document.builtIns.find((item) => item.id === id)!;

test("tiled bath apron closes the lower and side seams with the tub", () => {
  const doc = DEFAULT_APARTMENT_DOCUMENT;
  const tub = findBuiltIn(doc, "builtin-bath-tub");
  const apron = findBuiltIn(doc, "builtin-bath-tub-apron");
  const side = findBuiltIn(doc, "builtin-bath-tub-side-apron");
  const top = (item: typeof tub) => (item.elevation ?? 0) + item.size.height;
  const ledge = findBuiltIn(doc, "builtin-bath-tub-end-ledge");
  assert.ok(ledge);
  assert.deepEqual(ledge.position, side.position);
  assert.deepEqual(ledge.size, { width: 0.715, depth: 0.135, height: 0.025 });
  assert.equal(ledge.elevation, top(side));
  assert.ok(Math.abs(top(ledge) - top(tub)) < 1e-8);
  assert.ok(Math.abs(top(tub) - top(apron) - 0.025) < 1e-8);
  assert.equal(top(side), top(apron));
  assert.equal(apron.elevation, 0);
  assert.equal(side.elevation, 0);
  assert.equal(side.size.depth, 0.135);
  assert.equal(apron.rotation, -90);
  assert.equal(side.rotation, 180);
  assert.ok(Math.abs(apron.position.z + apron.size.width / 2 - 9.99) < 1e-8);
  assert.ok(Math.abs(side.position.z - side.size.depth / 2 - 8.26) < 1e-8);
  assert.ok(Math.abs(side.position.z + side.size.depth / 2 - (tub.position.z - tub.size.depth / 2) - 0.005) < 1e-8);
  assert.ok(Math.abs(side.position.z + side.size.depth / 2 - (apron.position.z - apron.size.width / 2)) < 1e-8);
  assert.ok(Math.abs(side.position.x + side.size.width / 2 - (apron.position.x + apron.size.depth / 2)) < 1e-8);
  assert.ok(Math.abs(apron.position.x + apron.size.depth / 2 - (tub.position.x + tub.size.width / 2) + 0.005) < 1e-8);
});

test("both tiled bathtub apron faces are ray-visible from the bathroom side", () => {
  const scene = createSceneModel(DEFAULT_APARTMENT_DOCUMENT, "bad");
  const apron = scene.builtIns.find(item => item.catalogId === "bath-tub-apron")!;
  const side = scene.builtIns.find(item => item.catalogId === "bath-tub-side-apron")!;
  const visibleFromRoom = (item: typeof apron, origin: [number, number, number], direction: [number, number, number]) => {
    const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
    mesh.position.set(...item.position);
    mesh.rotation.y = item.rotationY;
    mesh.scale.set(...item.size);
    mesh.updateMatrixWorld(true);
    try {
      return new Raycaster(new Vector3(...origin), new Vector3(...direction)).intersectObject(mesh).length > 0;
    } finally {
      mesh.geometry.dispose();
      (mesh.material as MeshBasicMaterial).dispose();
    }
  };
  assert.equal(visibleFromRoom(apron, [-1.60, 0.25, 9.19], [-1, 0, 0]), true,
    "the long apron must face into the room from +X");
  assert.equal(visibleFromRoom(side, [-1.60, 0.25, 8.33], [-1, 0, 0]), true,
    "the wall closure must continue the front without a gap");
});

test("the chrome shower is centered on the bathtub by the mirror wall", () => {
  const shower = findBuiltIn(DEFAULT_APARTMENT_DOCUMENT, "builtin-bath-shower-set");
  const tub = findBuiltIn(DEFAULT_APARTMENT_DOCUMENT, "builtin-bath-tub");
  assert.equal(shower.position.x, tub.position.x);
  assert.ok(shower.position.z > 9.9);
  assert.equal(shower.rotation, 180);
  const room = createSceneModel(DEFAULT_APARTMENT_DOCUMENT, "bad");
  assert.ok(room.builtIns.some((x) => x.id === shower.id && x.catalogId === "bath-shower-set"));
});

test("the original beige curtain keeps full purchased fabric dimensions but records half-open styling", () => {
  const curtain = findBuiltIn(DEFAULT_APARTMENT_DOCUMENT, "builtin-bath-shower-curtain");
  assert.deepEqual(curtain.size, { width: 1.8, depth: 0.018, height: 2 });
  assert.ok(curtain.metadata?.notes?.some((note) => /halb geöffnet/.test(note)));
});

test("existing browser saves get the bath seam and shower repair without losing customized furniture", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  const oldApron = findBuiltIn(doc, "builtin-bath-tub-apron");
  oldApron.position = {x:-1.685,z:9.19};
  oldApron.size = {width:1.6,depth:0.035,height:0.53};
  oldApron.elevation = 0.015;
  oldApron.rotation = 90;
  Object.assign(findBuiltIn(doc, "builtin-bath-tub-end-ledge"), {
    position:{x:-2.06,z:9.99}, rotation:0, size:{width:0.74,depth:0.14,height:0.54}, elevation:0.01 });
  const oldSide = findBuiltIn(doc, "builtin-bath-tub-side-apron");
  oldSide.position = {x:-2.06,z:8.305};
  oldSide.size = {width:0.74,depth:0.19,height:0.55};
  oldSide.elevation = 0.01;
  oldSide.rotation = 0;
  const shower = findBuiltIn(doc, "builtin-bath-shower-set");
  shower.position = { x: -2.34, z: 9.62 };
  shower.rotation = 90;

  const movedBed = doc.placements.find((item) => item.id === "zimmer1-bliss-bed")!;
  movedBed.position.x += 0.08;
  const bedBefore = structuredClone(movedBed);
  doc.placements = doc.placements.filter((item) => item.id !== "zimmer1-chair");
  const refreshed = prepareSavedPlannerDocument(doc);
  assert.equal(refreshed.builtIns.filter(item => item.id === "builtin-bath-tub-end-ledge").length, 1);
  for (const id of ["builtin-bath-tub-apron", "builtin-bath-tub-side-apron", "builtin-bath-tub-end-ledge", "builtin-bath-shower-set"]) {
    const current = findBuiltIn(refreshed, id);
    const target = findBuiltIn(DEFAULT_APARTMENT_DOCUMENT, id);
    assert.deepEqual(current.position, target.position);
    assert.deepEqual(current.size, target.size);
    assert.equal(current.elevation, target.elevation);
    assert.equal(current.rotation, target.rotation);
  }
  assert.deepEqual(refreshed.placements.find((x) => x.id === movedBed.id), bedBefore);
  const chair = refreshed.placements.filter((x) => x.id === "zimmer1-chair");
  assert.equal(chair.length, 1);
  assert.equal(chair[0].catalogId, "chair-aliexpress-xuegw-1005012445521181");
  assert.equal(prepareSavedPlannerDocument(refreshed), refreshed, "refresh is idempotent");
});

test("deliberately changed shower position and chair model remain untouched", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  findBuiltIn(doc, "builtin-bath-shower-set").position.x = -2.20;
  const chair = doc.placements.find((item) => item.id === "zimmer1-chair")!;
  chair.catalogId = "chair-office";
  const next = prepareSavedPlannerDocument(doc);
  assert.equal(findBuiltIn(next, "builtin-bath-shower-set").position.x, -2.20);
  assert.equal(next.placements.find((item) => item.id === "zimmer1-chair")?.catalogId, "chair-office");
});


test("previous default apron faces are turned out into the room when a saved plan is loaded", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  findBuiltIn(doc, "builtin-bath-tub-apron").rotation = 90;
  const previousSide = findBuiltIn(doc, "builtin-bath-tub-side-apron");
  previousSide.rotation = 0;
  previousSide.position = { x: -2.0625, z: 8.4125 };
  previousSide.size = { width: 0.715, depth: 0.035, height: 0.535 };
  const refreshed = prepareSavedPlannerDocument(doc);
  assert.equal(findBuiltIn(refreshed, "builtin-bath-tub-apron").rotation, -90);
  assert.equal(findBuiltIn(refreshed, "builtin-bath-tub-side-apron").rotation, 180);
  assert.equal(prepareSavedPlannerDocument(refreshed), refreshed);
});

test("a customized apron is not overwritten by the targeted bath migration", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  const apron = findBuiltIn(doc, "builtin-bath-tub-apron");
  apron.position.x += 0.04;
  const before = structuredClone(apron);
  const updated = upgradeBathTubReference(doc);
  assert.equal(updated, doc);
  assert.deepEqual(findBuiltIn(updated, apron.id), before);
  assert.equal(upgradeBathTubReference(updated), updated);
});


test("the bathroom vent is above the washer and the stock basin faces the room without changing its dimensions", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  const basin = findBuiltIn(doc, "builtin-bath-basin");
  const vent = findBuiltIn(doc, "builtin-bath-ventilation");
  const washer = findBuiltIn(doc, "builtin-bath-washer");
  assert.deepEqual(basin.size, { width: 0.6, depth: 0.42, height: 0.18 });
  assert.equal(basin.rotation, 180);
  assert.ok(Math.abs(basin.position.z + basin.size.depth / 2 - 9.99) < 1e-8);
  assert.equal(vent.rotation, 180);
  assert.deepEqual(vent.size, { width: 0.27, depth: 0.024, height: 0.29 });
  assert.equal(vent.elevation, 2.08);
  assert.equal(vent.materialVariants?.main, "wc-vent-warmwhite");
  assert.equal(vent.collision, "decorative");
  assert.ok(Math.abs(vent.position.x - washer.position.x) < 0.08);
  assert.ok(Math.abs(vent.position.z - vent.size.depth / 2 - 9.989) < 1e-8);
  // A prior save gets just the missing vent and stock basin orientation.
  doc.builtIns = doc.builtIns.filter(item => item.id !== vent.id);
  basin.position.z = 9.79;
  basin.rotation = 0;
  const oldWasher = structuredClone(washer);
  const updated = upgradeBathSanitaryReference(doc);
  assert.equal(findBuiltIn(updated, basin.id).rotation, 180);
  assert.equal(findBuiltIn(updated, basin.id).position.z, 9.78);
  assert.deepEqual(findBuiltIn(updated, vent.id), vent);
  assert.deepEqual(findBuiltIn(updated, washer.id), oldWasher);
  assert.equal(upgradeBathSanitaryReference(updated), updated);
  basin.position.x += 0.03;
  const personalized = upgradeBathSanitaryReference(doc);
  assert.equal(findBuiltIn(personalized, basin.id), basin);
});


test("a saved bathroom with missing fixed tub parts receives the complete stock installation once", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  const ids = ["builtin-bath-tub", "builtin-bath-tub-apron", "builtin-bath-tub-side-apron", "builtin-bath-tub-end-ledge"];
  doc.builtIns = doc.builtIns.filter(item => !ids.includes(item.id));
  const updated = upgradeBathTubReference(doc);
  for (const id of ids) {
    assert.equal(updated.builtIns.filter(item => item.id === id).length, 1);
    assert.deepEqual(findBuiltIn(updated, id), findBuiltIn(DEFAULT_APARTMENT_DOCUMENT, id));
  }
  assert.equal(upgradeBathTubReference(updated), updated);
  const customized = structuredClone(doc);
  const wall = customized.walls.find(item => item.roomIds.includes("bad"))!;
  wall.start.x += 0.1;
  assert.equal(upgradeBathTubReference(customized), customized);
});

test("the previously thin apron is migrated even if already rotated toward the room", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  const side = findBuiltIn(doc, "builtin-bath-tub-side-apron");
  side.position = { x: -2.0625, z: 8.4125 };
  side.size = { width: 0.715, depth: 0.035, height: 0.535 };
  side.rotation = 180;
  const updated = upgradeBathTubReference(doc);
  assert.deepEqual(findBuiltIn(updated, side.id).size, { width: 0.715, depth: 0.135, height: 0.535 });
  assert.equal(upgradeBathTubReference(updated), updated);
});


test("the prior solid wall closure is split into the base and independently selectable ledge exactly once", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  doc.builtIns = doc.builtIns.filter(item => item.id !== "builtin-bath-tub-end-ledge");
  const side = findBuiltIn(doc, "builtin-bath-tub-side-apron");
  side.size.height = 0.557;
  const migrated = upgradeBathTubReference(doc);
  const base = findBuiltIn(migrated, side.id);
  const ledge = findBuiltIn(migrated, "builtin-bath-tub-end-ledge");
  assert.equal(base.size.height, 0.535);
  assert.equal(ledge.elevation, base.size.height);
  assert.ok(Math.abs(ledge.elevation! + ledge.size.height - 0.56) < 1e-8);
  assert.equal(migrated.builtIns.filter(item => item.id === ledge.id).length, 1);
  assert.equal(upgradeBathTubReference(migrated), migrated);
});
