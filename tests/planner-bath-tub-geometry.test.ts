import assert from "node:assert/strict";
import test from "node:test";
import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { bathTubInterior, createBathTubGeometry } from "../app/planner/scene-3d/bath-tub-geometry.ts";

test("the ceramic bathtub preserves its rectangular envelope and has a truly open recessed bowl", () => {
  const geometry = createBathTubGeometry(0.72, 0.56, 1.6);
  const material = new MeshBasicMaterial();
  try {
    const size = geometry.boundingBox!.getSize(new Vector3());
    assert.ok(Math.abs(size.x - 0.72) < 1e-6);
    assert.ok(Math.abs(size.z - 1.6) < 1e-6);
    assert.ok(Math.abs(geometry.boundingBox!.max.y - 0.28) < 1e-6);
    const mesh = new Mesh(geometry, material);
    mesh.updateMatrixWorld(true);
    const down = new Vector3(0, -1, 0);
    const center = new Raycaster(new Vector3(0, 1, 0), down).intersectObject(mesh)[0];
    assert.ok(center);
    assert.ok(Math.abs(center.point.y - bathTubInterior(0.72, 0.56, 1.6).floorY) < 1e-6);
    const edge = new Raycaster(new Vector3(0.32, 1, 0), down).intersectObject(mesh)[0];
    assert.ok(edge && edge.point.y > 0.25);
    for (const z of [-0.3, 0.3]) {
      const bottom = new Raycaster(new Vector3(0, 1, z), down).intersectObject(mesh)[0];
      assert.ok(bottom && bottom.point.y < -0.10);
    }
    const interior = bathTubInterior(0.72, 0.56, 1.6);
    const rear = new Raycaster(new Vector3(0, interior.overflowY, 0), new Vector3(0, 0, 1)).intersectObject(mesh)[0];
    assert.ok(rear && Math.abs(rear.point.z - interior.overflowZ - 0.0025) < 1e-5);
    assert.ok(Array.from(geometry.getAttribute("normal").array).every(Number.isFinite));
  } finally { geometry.dispose(); material.dispose(); }
});
