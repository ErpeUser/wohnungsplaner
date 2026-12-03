import assert from "node:assert/strict";
import test from "node:test";
import { DataTexture } from "three";

import { getFurnitureCatalogItem } from "../app/planner/catalog/catalog.ts";
import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { inspectPlacement } from "../app/planner/domain/collisions.ts";
import { upgradeZimmer1NightstandPlacement } from "../app/planner/domain/room-refinement.ts";
import { getPlannerMaterial } from "../app/planner/scene-3d/materials.ts";

test("keeps the selected sand-beige wallpaper on all three Zimmer 1 wall sections", () => {
  const wallpaperWalls = DEFAULT_APARTMENT_DOCUMENT.builtIns.filter((item) => (
    item.roomId === "zimmer1" && item.catalogId === "wall-finish-vintage-fabric-wallpaper"
  ));
  assert.equal(wallpaperWalls.length, 3);
  assert.ok(wallpaperWalls.every((item) => item.materialVariants?.main === "wallpaper-vintage-brown-fabric"));

  const accent = wallpaperWalls.find((item) => item.id === "builtin-z1-bed-accent-wall");
  assert.ok(accent);
  assert.deepEqual(accent.position, { x: 0.068, z: 1.665 });
  assert.deepEqual(accent.size, { width: 3.33, depth: 0.008, height: 2.54 });
  assert.equal(accent.rotation, 90);
});

test("keeps the Zimmer 1 wallpaper light sand-beige without a second brown tint", () => {
  const wallpaper = getPlannerMaterial("wallpaper-vintage-brown-fabric");
  assert.equal(wallpaper.color.getHexString(), "ffffff");

  const texture = wallpaper.map;
  assert.ok(texture instanceof DataTexture);
  const pixels = texture.image.data as Uint8Array;
  const sums = [0, 0, 0];
  let pixelCount = 0;
  for (let offset = 0; offset < pixels.length; offset += 4) {
    sums[0] += pixels[offset] ?? 0;
    sums[1] += pixels[offset + 1] ?? 0;
    sums[2] += pixels[offset + 2] ?? 0;
    pixelCount += 1;
  }
  const average = sums.map((sum) => sum / pixelCount);
  assert.ok(average[0] > 210 && average[0] < 222, `Unexpected wallpaper red channel: ${average[0]}`);
  assert.ok(average[1] > 193 && average[1] < 205, `Unexpected wallpaper green channel: ${average[1]}`);
  assert.ok(average[2] > 168 && average[2] < 180, `Unexpected wallpaper blue channel: ${average[2]}`);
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
