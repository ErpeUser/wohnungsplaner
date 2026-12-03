import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_APARTMENT_DOCUMENT as doc, LIVING_SOFA_POSITION_NOTE } from "../app/planner/domain/apartment-v3.ts";
import { LIVETASTIC_CASHMERE_TABLE as table } from "../app/planner/domain/livetastic-cashmere-table.ts";
import { ZIMMER1_MARGARETE as rug } from "../app/planner/domain/zimmer1-margarete.ts";
import { getFurnitureCatalogItem } from "../app/planner/catalog/catalog.ts";
import { upgradeSelectedApartmentDocument } from "../app/planner/store/persistence.ts";
import { prepareSavedPlannerDocument } from "../app/planner/store/prepare-saved-planner-document.ts";
import { shoppingItemsForDocument } from "../app/planner/workspace/shopping-items.ts";
import { createReviewScene } from "../app/planner/review/review-models.ts";

test("the selected apartment has the new dining table and Kaleo seats, original white tiles, gold and Margarete", () => {
  const dining = doc.placements.find(item => item.id === table.placementId)!;
  assert.equal(dining.catalogId, table.catalogId);
  assert.deepEqual(dining.size, table.size);
  assert.deepEqual(createReviewScene(table.catalogId, table.materialId, "extended").size, table.extendedSize);
  assert.ok(getFurnitureCatalogItem("dining-table-bozan-110"));
  assert.ok(getFurnitureCatalogItem("chair-aliexpress-woltu-1005013095870024"));
  assert.equal(doc.placements.filter(item => item.id.startsWith("living-kaleo-chair-") && item.catalogId === "chair-kaleo-chenille-beige").length, 4);
  for (const id of ["bad", "wc"]) assert.equal(doc.rooms.find(item => item.id === id)?.surfaces.walls, "tile-white-square");
  assert.ok(!doc.builtIns.some(item => item.id === "builtin-z1-headboard-led"));
  assert.equal(doc.builtIns.find(item => item.id === "builtin-z1-entry-gold-strips")?.materialVariants?.main, "gold-acrylic-mirror");
  assert.equal(doc.placements.find(item => item.catalogId === "hallway-tejo-115")?.materialVariants?.main, "cashmere-matte");
  assert.equal(doc.placements.find(item => item.id === rug.placementId)?.catalogId, rug.catalogId);
  const shopping = shoppingItemsForDocument(doc);
  assert.equal(shopping.find(item => item.id === table.articleId)?.price, 160.65);
  assert.equal(shopping.find(item => item.id === "1634004202")?.quantity, 4);
  for (const id of ["2858001801", "1005013095870024", "601100207687761", "601099584128261", "z1-deko-licht"]) assert.ok(!shopping.some(item => item.id === id), id);
});

test("browser reload migrates the old sofa pose once without moving the rug or changing dimensions", () => {
  const saved = structuredClone(doc);
  const sofa = saved.placements.find(item => item.id === "living-chicago-sofa")!;
  const carpet = saved.placements.find(item => item.id === "living-rug-concept")!;
  sofa.position = { x: 1.55, z: 7.99 };
  sofa.metadata!.notes = sofa.metadata!.notes!.filter(note => note !== LIVING_SOFA_POSITION_NOTE);
  const loaded = prepareSavedPlannerDocument(saved);
  const updated = loaded.placements.find(item => item.id === sofa.id)!;
  assert.deepEqual(updated.position, { x: 2.2, z: 7.99 });
  assert.equal(updated.rotation, 90);
  assert.deepEqual(updated.size, sofa.size);
  assert.deepEqual(loaded.placements.find(item => item.id === carpet.id)?.position, carpet.position);
  const reloaded = prepareSavedPlannerDocument(JSON.parse(JSON.stringify(loaded)));
  assert.deepEqual(reloaded.placements.find(item => item.id === sofa.id)?.position, updated.position);
  updated.position = { x: 2.3, z: 7.8 };
  assert.deepEqual(prepareSavedPlannerDocument(loaded).placements.find(item => item.id === sofa.id)?.position, updated.position);
});

test("saved plans upgrade both product models without resetting user transforms", () => {
  const old = structuredClone(doc);
  const dining = old.placements.find(item => item.id === table.placementId)!;
  dining.catalogId = "dining-table-bozan-110";
  dining.position = { x: 2.25, z: 5.75 };
  dining.rotation = 12;
  const chair = old.placements.find(item => item.id === "living-kaleo-chair-west")!;
  chair.catalogId = "chair-aliexpress-woltu-1005013095870024";
  chair.position = { x: 2.3, z: 4.9 };
  const oldRug = old.placements.find(item => item.id === rug.placementId)!;
  oldRug.catalogId = rug.legacyCatalogId;
  oldRug.size = { width: 1, depth: 1.8, height: 0.04 };
  const updated = upgradeSelectedApartmentDocument(old);
  const loaded = prepareSavedPlannerDocument(old);
  for (const result of [updated, loaded]) {
    const replaced = result.placements.find(item => item.id === dining.id)!;
    assert.equal(replaced.catalogId, table.catalogId);
    assert.deepEqual(replaced.position, dining.position);
    assert.equal(replaced.rotation, dining.rotation);
    assert.equal(result.placements.find(item => item.id === chair.id)?.catalogId, "chair-kaleo-chenille-beige");
    assert.deepEqual(result.placements.find(item => item.id === chair.id)?.position, chair.position);
    assert.equal(result.placements.find(item => item.id === rug.placementId)?.catalogId, rug.catalogId);
  }
  assert.equal(upgradeSelectedApartmentDocument(updated), updated);
});
