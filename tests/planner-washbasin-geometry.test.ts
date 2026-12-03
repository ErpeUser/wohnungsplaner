import assert from "node:assert/strict";
import test from "node:test";
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { createWashbasinGeometry, washbasinInterior } from "../app/planner/scene-3d/washbasin-geometry.ts";

test("the photographed washbasin is a real open ceramic bowl with an exact external envelope and rear mixer deck", () => {
  const dimensions = [0.6, 0.18, 0.42] as const;
  const detail = washbasinInterior(...dimensions);
  const geometry = createWashbasinGeometry(...dimensions);
  const material = new MeshBasicMaterial();
  try {
    const size = geometry.boundingBox!.getSize(new Vector3());
    for (const [actual, expected] of [[size.x, 0.6], [size.y, 0.18], [size.z, 0.42]]) {
      assert.ok(Math.abs(actual - expected) < 1e-6);
    }
    const mesh = new Mesh(geometry, material);
    mesh.updateMatrixWorld(true);
    const cast = (x: number, z: number) => new Raycaster(new Vector3(x, 1, z), new Vector3(0, -1, 0)).intersectObject(mesh)[0];
    assert.ok(Math.abs(cast(0, detail.drainZ).point.y - detail.floorY) < 1e-6);
    assert.ok(Math.abs(cast(0, detail.faucetZ).point.y - 0.09) < 1e-6);
    assert.ok(cast(0.282, 0).point.y > 0.08);
    const overflow = new Raycaster(new Vector3(0, detail.overflowY, 0), new Vector3(0, 0, -1)).intersectObject(mesh)[0];
    assert.ok(overflow && Math.abs(overflow.point.z - detail.overflowZ + 0.002) < 1e-5);
    assert.ok(Array.from(geometry.getAttribute("normal").array).every(Number.isFinite));
  } finally { geometry.dispose(); material.dispose(); }
});
