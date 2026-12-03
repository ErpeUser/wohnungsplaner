import assert from "node:assert/strict";
import test from "node:test";
import { DataTexture, NoColorSpace, SRGBColorSpace, RepeatWrapping } from "three";
import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { OAK_PARQUET, getOakParquetRaster, oakParquetStaveLayout, oakParquetThreePixels } from "../app/planner/domain/oak-parquet.ts";
import { floorTextureRepeat } from "../app/planner/plan-2d/interior-plan-geometry.ts";
import { getPlannerMaterial } from "../app/planner/scene-3d/materials.ts";
import { prepareSavedPlannerDocument } from "../app/planner/store/prepare-saved-planner-document.ts";

test("the three oak rooms use the same material while wet rooms and kitchen tile patches are unchanged", () => {
  for (const id of ["zimmer1", "wohnkueche", "zimmer2"]) {
    assert.equal(DEFAULT_APARTMENT_DOCUMENT.rooms.find(room => room.id === id)?.surfaces.floor, OAK_PARQUET.materialId);
  }
  for (const id of ["bad", "wc", "vorraum", "abstellraum", "balkon"]) {
    assert.notEqual(DEFAULT_APARTMENT_DOCUMENT.rooms.find(room => room.id === id)?.surfaces.floor, OAK_PARQUET.materialId);
  }
  assert.ok(DEFAULT_APARTMENT_DOCUMENT.builtIns.some(item => item.catalogId === "floor-zone-kitchen"));
});

test("photo-calibrated strip parquet has narrow boards and irregular circular end joints", () => {
  const layout = oakParquetStaveLayout();
  assert.equal(layout.length, 32);
  assert.ok(Math.abs(layout.length * OAK_PARQUET.staveWidth - OAK_PARQUET.atlasDepth) < 1e-8);
  assert.ok(new Set(layout.map(row => row.offset)).size > 28);
  assert.ok(new Set(layout.flatMap(row => row.lengths.map(length => length.toFixed(2)))).size > 20);
  for (const row of layout) {
    assert.ok(Math.abs(row.lengths.reduce((sum, length) => sum + length, 0) - OAK_PARQUET.atlasWidth) < 1e-8);
    assert.ok(row.lengths.every(length => length > 0.12 && length < 0.9));
  }
});

test("the albedo is light natural oak with restrained honey-orange warmth and genuine per-stave variation", () => {
  const raster = getOakParquetRaster();
  assert.equal(getOakParquetRaster(), raster);
  const { rgba, width, height } = raster;
  assert.equal(rgba.length, width * height * 4);
  const sums = [0, 0, 0];
  const red: number[] = [];
  for (let i = 0; i < rgba.length; i += 4 * 13) {
    assert.equal(rgba[i + 3], 255);
    for (let c = 0; c < 3; c++) sums[c] += rgba[i + c];
    red.push(rgba[i]);
  }
  const mean = sums.map(sum => sum / red.length);
  assert.equal(OAK_PARQUET.planColor, "#9b7f63");
  assert.ok(mean[0] > 145 && mean[0] < 161);
  assert.ok(mean[0] - mean[1] > 23 && mean[0] - mean[1] < 30);
  assert.ok(mean[1] - mean[2] > 27 && mean[1] - mean[2] < 34);
  red.sort((a, b) => a - b);
  assert.ok(red[Math.floor(red.length * 0.9)] - red[Math.floor(red.length * 0.1)] > 25);
  const flipped = oakParquetThreePixels();
  assert.deepEqual(flipped.subarray(0, width * 4), rgba.subarray((height - 1) * width * 4));
  assert.deepEqual(flipped.subarray((height - 1) * width * 4), rgba.subarray(0, width * 4));
});

test("3D uses the same metre atlas without double tint or deep artificial grooves", () => {
  const material = getPlannerMaterial(OAK_PARQUET.materialId);
  assert.ok(material.map instanceof DataTexture);
  assert.equal(material.map.name, "generated:oak-narrow-photo-calibrated");
  assert.equal(material.color.getHexString(), "ffffff");
  assert.equal(material.map.colorSpace, SRGBColorSpace);
  assert.equal(material.map.wrapS, RepeatWrapping);
  assert.equal(material.map.wrapT, RepeatWrapping);
  assert.equal(material.map.anisotropy, 8);
  assert.notEqual(material.bumpMap, material.map);
  assert.equal(material.bumpMap?.colorSpace, NoColorSpace);
  assert.ok(material.bumpScale < 0.002);
  assert.deepEqual(material.map.repeat.toArray(), floorTextureRepeat(OAK_PARQUET.materialId));
  assert.equal(getPlannerMaterial(OAK_PARQUET.materialId), material);
});

test("older saved oak aliases migrate to the common parquet without changing other finishes", () => {
  const saved = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
  const targetRooms = ["zimmer1", "wohnkueche", "zimmer2"];
  for (const room of saved.rooms) {
    if (targetRooms.includes(room.id)) room.surfaces.floor = room.id === "zimmer2" ? "floor-oak" : "parquet-oak";
  }
  const upgraded = prepareSavedPlannerDocument(saved);
  for (const room of upgraded.rooms) {
    const before = saved.rooms.find(item => item.id === room.id)!;
    assert.equal(room.surfaces.floor, targetRooms.includes(room.id) ? OAK_PARQUET.materialId : before.surfaces.floor);
    assert.equal(room.surfaces.walls, before.surfaces.walls);
    assert.equal(room.surfaces.ceiling, before.surfaces.ceiling);
  }
  assert.deepEqual(upgraded.placements, saved.placements);
});
