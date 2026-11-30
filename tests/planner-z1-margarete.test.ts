import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { ZIMMER1_MARGARETE as product, upgradeZimmer1Margarete } from "../app/planner/domain/zimmer1-margarete.ts";
import { getFurnitureCatalogItem } from "../app/planner/catalog/catalog.ts";
import { shoppingItemsForDocument, shoppingItemsForSelection } from "../app/planner/workspace/shopping-items.ts";
import { createSceneModel } from "../app/planner/scene-3d/scene-model.ts";
import { getPlannerMaterial } from "../app/planner/scene-3d/materials.ts";

test("Margarete replaces the planned rug at exact dimensions and appears once in shopping", () => {
  const doc = DEFAULT_APARTMENT_DOCUMENT;
  const rug = doc.placements.find(item => item.id === product.placementId)!;
  assert.equal(rug.catalogId, product.catalogId);
  assert.deepEqual(rug.size, product.size);
  assert.deepEqual(getFurnitureCatalogItem(product.catalogId)?.defaultSize, product.size);
  assert.equal(rug.position.z + 0.8, 2.6);
  assert.ok(rug.position.z + 0.8 < 2.98 - 0.58 / 2);
  assert.equal(doc.placements.filter(item => item.catalogId === product.catalogId).length, 1);
  const items = shoppingItemsForDocument(doc);
  assert.equal(items.filter(item => item.id === product.articleId).length, 1);
  assert.equal(items.some(item => item.id === "601099532250952"), false);
  assert.equal(shoppingItemsForSelection(doc, rug)[0].price, product.price);
  assert.deepEqual(createSceneModel(doc, "zimmer1").placements.find(item => item.id === rug.id)?.size, [1.6, 0.028, 2.2]);
  const material = getPlannerMaterial(product.materialId);
  assert.ok(material.map && material.bumpMap);
  assert.equal(material.map.name, "photo:margarete-8104009902");
});

test("migration replaces old rug without moving any other placement and is idempotent", () => {
  const doc = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  const rug = doc.placements.find(item => item.id === product.placementId)!;
  rug.catalogId = product.legacyCatalogId;
  rug.position = { x: 1.125, z: 2.0975 };
  rug.size = { width: 1, depth: 1.8, height: 0.04 };
  const migrated = upgradeZimmer1Margarete(doc);
  assert.deepEqual(migrated.placements.find(item => item.id === rug.id)?.position, product.position);
  assert.deepEqual(migrated.placements.filter(item => item.id !== rug.id), doc.placements.filter(item => item.id !== rug.id));
  assert.equal(upgradeZimmer1Margarete(migrated), migrated);
  rug.position = { x: 1.7, z: 1.9 };
  assert.deepEqual(upgradeZimmer1Margarete(doc).placements.find(item => item.id === rug.id)?.position, rug.position);
});
