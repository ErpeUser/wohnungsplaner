import assert from "node:assert/strict";
import test from "node:test";

import { getFurnitureCatalogItem } from "../app/planner/catalog/catalog.ts";
import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { inspectPlacement } from "../app/planner/domain/collisions.ts";
import { upgradeZimmer1NightstandPlacement } from "../app/planner/domain/room-refinement.ts";

test("uses warm taupe only on the wall directly behind the Zimmer 1 bed", () => {
  const accent = DEFAULT_APARTMENT_DOCUMENT.builtIns.find((item) => item.id === "builtin-z1-bed-accent-wall");

  assert.ok(accent);
  assert.equal(accent.roomId, "zimmer1");
  assert.equal(accent.catalogId, "wall-finish-vintage-fabric-wallpaper");
  assert.equal(accent.materialVariants?.main, "wallpaper-vintage-brown-fabric");
  assert.deepEqual(accent.position, { x: 0.068, z: 1.665 });
  assert.deepEqual(accent.size, { width: 3.33, depth: 0.008, height: 2.54 });
  assert.equal(accent.rotation, 90);
});

test("places the verified Anajqaqia model while retaining both former catalogue models", () => {
  const selected = getFurnitureCatalogItem("nightstand-aliexpress-anajqaqia-1005013668032240");
  const reserve = getFurnitureCatalogItem("nightstand-aliexpress-woltu-1005012793801128");
  assert.ok(getFurnitureCatalogItem("nightstand-led-2drawer-white"));
  assert.ok(reserve);
  assert.deepEqual(reserve.defaultSize, { width: 0.396, depth: 0.3, height: 0.604 });
  assert.ok(selected);
  assert.deepEqual(selected.defaultSize, { width: 0.4, depth: 0.4, height: 0.6 });
  assert.equal(selected.resize, "fixed");
  assert.equal(selected.renderMode, "parametric");
  assert.equal(selected.realism?.confidence, "verified");
  const nightstand = DEFAULT_APARTMENT_DOCUMENT.placements.find((item) => item.id === "zimmer1-led-nightstand")!;
  assert.equal(nightstand.catalogId, selected.id);
  assert.equal(nightstand.roomId, "zimmer1");
  assert.deepEqual(nightstand.size, selected.defaultSize);
  assert.deepEqual(nightstand.position, { x: 0.27, z: 1.76 });
  assert.equal(nightstand.rotation, 270);
  assert.equal(nightstand.materialVariants?.main, "white-matte");
  assert.equal(nightstand.metadata?.confidence, "confirmed");
  assert.match(nightstand.metadata?.source ?? "", /1005013668032240/);
  assert.deepEqual(inspectPlacement(DEFAULT_APARTMENT_DOCUMENT, nightstand).hard, []);
});

test("migrates only the stock nightstand from either legacy model and preserves deliberately moved coordinates", () => {
  for (const oldId of ["nightstand-led-2drawer-white", "nightstand-aliexpress-woltu-1005012793801128"]) {
    const legacy = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
    const original = legacy.placements.find((item) => item.id === "zimmer1-led-nightstand")!;
    legacy.placements = legacy.placements.map((item) => item.id === original.id ? { ...item, catalogId: oldId, size: { width: 0.396, depth: 0.3, height: 0.604 }, position: { x: 0.22, z: 1.76 } } : item);
    legacy.placements.push({ ...original, id: "reserve-example", catalogId: oldId });
    const migrated = upgradeZimmer1NightstandPlacement(legacy);
    const active = migrated.placements.find((item) => item.id === original.id)!;
    assert.equal(active.catalogId, "nightstand-aliexpress-anajqaqia-1005013668032240");
    assert.deepEqual(active.position, { x: 0.27, z: 1.76 });
    assert.equal(migrated.placements.find((item) => item.id === "reserve-example")?.catalogId, oldId);
    assert.equal(upgradeZimmer1NightstandPlacement(migrated), migrated);
    const moved = { ...legacy, placements: legacy.placements.map(item => item.id === original.id ? { ...item, position: { x: 0.55, z: 1.7 } } : item) };
    assert.deepEqual(upgradeZimmer1NightstandPlacement(moved).placements.find(item => item.id === original.id)?.position, { x: 0.55, z: 1.7 });
  }
});
