import React, { act } from "react";
import { createRoot, extend, type RootState } from "@react-three/fiber";
import { Box3, ExtrudeGeometry, Group, Mesh, Raycaster, Vector3, type MeshPhysicalMaterial, type Object3D, type WebGLRenderer } from "three";
import { expect, test } from "vitest";

import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { PlannerArchitecture } from "../app/planner/scene-3d/architecture.tsx";
import { createSceneModel, type SceneModel } from "../app/planner/scene-3d/scene-model.ts";
import { createPlanScene } from "../app/planner/plan-2d/plan-scene.ts";

extend({ Group, Mesh, ExtrudeGeometry });
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function renderedArchitecture(scene: SceneModel) {
  const canvas = document.createElement("canvas");
  // Only the GPU boundary is omitted. Rays hit the production meshes and
  // materials after R3F applies the real apartment transforms.
  const gpu = {
    render() {}, setSize() {}, setPixelRatio() {},
    domElement: canvas, shadowMap: { enabled: false },
  } as unknown as WebGLRenderer;
  const root = createRoot(canvas);
  await root.configure({ gl: gpu, frameloop: "never", size: { width: 800, height: 600, top: 0, left: 0 } });
  let state: RootState | undefined;
  await act(async () => {
    state = root.render(<PlannerArchitecture scene={scene} selectionId={null} onSelect={() => {}} />).getState();
  });
  state!.scene.updateMatrixWorld(true);
  return {
    scene: state!.scene,
    async dispose() { await act(async () => root.unmount()); },
  };
}

function localRay(object: Object3D, x: number, y: number, side = 1) {
  const origin = object.localToWorld(new Vector3(x, y, side));
  const direction = new Vector3(0, 0, -side).transformDirection(object.matrixWorld);
  return new Raycaster(origin, direction).intersectObject(object, true);
}

function surfaceMaterial(object: Object3D) {
  expect(object).toBeInstanceOf(Mesh);
  const material = (object as Mesh).material;
  expect(Array.isArray(material)).toBe(false);
  return material as MeshPhysicalMaterial;
}

test("the hall glazed leaf has an opaque lower field on both faces and retains clear upper glazing", async () => {
  const source = createSceneModel(DEFAULT_APARTMENT_DOCUMENT, "vorraum");
  const door = source.doors.find((candidate) => candidate.id === "hall-living-door")!;
  const model = await renderedArchitecture({
    ...source, floors: [], walls: [], windows: [], builtIns: [], placements: [], fixtures: [], doors: [door],
  });
  try {
    const leaf = model.scene.getObjectByName("door-hall-living-door")!;
    expect(leaf).toBeDefined();
    // Broad sample areas distinguish an infilled panel from a thin crossrail.
    // These are model-space probes, not new measurements from a photograph.
    for (const side of [-1, 1]) {
      for (const x of [-0.2, 0, 0.2]) {
        for (const y of [-0.75, -0.55]) {
          const hit = localRay(leaf, x, y, side)[0];
          expect(hit).toBeDefined();
          const material = surfaceMaterial(hit.object);
          expect(material.opacity).toBe(1);
          expect(material.transmission ?? 0).toBe(0);
          expect(Math.min(material.color.r, material.color.g, material.color.b)).toBeGreaterThan(0.75);
        }
      }
      const upper = localRay(leaf, 0, 0.4, side)[0];
      expect(upper).toBeDefined();
      expect(surfaceMaterial(upper.object).transmission).toBeGreaterThan(0.8);

      // The existing 85 × 200 cm leaf edges still contain the new infill.
      for (const x of [-0.42, 0.42]) expect(localRay(leaf, x, -0.65, side).length).toBeGreaterThan(0);
      for (const x of [-0.43, 0.43]) expect(localRay(leaf, x, -0.65, side)).toHaveLength(0);
      for (const y of [-0.99, 0.99]) expect(localRay(leaf, 0, y, side).length).toBeGreaterThan(0);
      for (const y of [-1.01, 1.01]) expect(localRay(leaf, 0, y, side)).toHaveLength(0);
    }
  } finally { await model.dispose(); }
});

test("the WC plate has two broad light rockers separated by a recessed vertical seam inside its existing envelope", async () => {
  const source = createSceneModel(DEFAULT_APARTMENT_DOCUMENT, "wc");
  const flush = source.builtIns.find((item) => item.catalogId === "wc-flush-plate")!;
  const model = await renderedArchitecture({
    ...source, floors: [], walls: [], windows: [], doors: [], placements: [], fixtures: [], builtIns: [flush],
  });
  try {
    const plate = model.scene.getObjectByName(`wc-flush-plate-${flush.source.id}`)!;
    expect(plate).toBeDefined();
    const left = localRay(plate, -0.04, 0.03)[0];
    const right = localRay(plate, 0.06, 0.03)[0];
    expect(left).toBeDefined();
    expect(right).toBeDefined();
    expect(left.object).not.toBe(right.object);
    for (const x of [-0.04, 0.06]) {
      for (const y of [-0.03, 0, 0.03]) {
        const hit = localRay(plate, x, y)[0];
        const localHit = plate.worldToLocal(hit.point.clone());
        // A broad raised control must cover these points, not the backing plate.
        expect(localHit.z).toBeGreaterThan(flush.size[2] / 2 + 0.002);
        const material = surfaceMaterial(hit.object);
        expect(material.opacity).toBe(1);
        expect(Math.min(material.color.r, material.color.g, material.color.b)).toBeGreaterThan(0.75);
      }
    }
    const recessWidth = flush.size[0] * 0.73;
    const gap = Math.min(0.002, flush.size[0] * 0.009);
    const seamX = -recessWidth / 2 + gap + (recessWidth - 3 * gap) * 0.66 + gap / 2;
    for (const y of [-0.03, 0, 0.03]) {
      const seam = localRay(plate, seamX, y)[0];
      expect(seam.object).not.toBe(left.object);
      expect(seam.object).not.toBe(right.object);
      expect(plate.worldToLocal(seam.point.clone()).z).toBeLessThan(flush.size[2] / 2 + 0.002);
    }

    // A border ray locates the actual outer plate, independent of child order.
    const body = localRay(plate, -0.11, 0)[0].object;
    const bounds = new Box3().setFromObject(body);
    expect(bounds.getSize(new Vector3()).x).toBeCloseTo(0.25, 4);
    expect(bounds.getSize(new Vector3()).y).toBeCloseTo(0.18, 4);
    expect(bounds.getSize(new Vector3()).z).toBeCloseTo(0.02, 4);
    expect(bounds.getCenter(new Vector3()).x).toBeCloseTo(flush.position[0], 4);
    expect(bounds.getCenter(new Vector3()).z).toBeCloseTo(flush.position[2], 4);
    expect(bounds.min.y).toBeCloseTo(0.92, 4);
  } finally { await model.dispose(); }
});

test("Wohnkueche reference windows have separate sash glazing, low fixed lights and real inward projecting sills in both views", async () => {
  const source = createSceneModel(DEFAULT_APARTMENT_DOCUMENT, "wohnkueche");
  const plan = createPlanScene(DEFAULT_APARTMENT_DOCUMENT, { activeRoomId: "wohnkueche", overlays: DEFAULT_APARTMENT_DOCUMENT.viewPreferences.overlays });
  const model = await renderedArchitecture({
    ...source, floors: [], walls: [], doors: [], builtIns: [], placements: [], fixtures: [],
  });
  try {
    for (const id of ["living-east-window", "living-feature-window"]) {
      const window = source.windows.find(item => item.id === id)!;
      const group = model.scene.getObjectByName("window-" + id)!;
      expect(group).toBeDefined();
      const upper = group.getObjectByName("sash-upper")!;
      const lower = group.getObjectByName("glass-lower")!;
      const sill = group.getObjectByName("window-sill")!;
      expect(upper).toBeDefined();
      expect(lower).toBeDefined();
      expect(sill).toBeInstanceOf(Mesh);
      expect(group.getObjectByName("glass-full") !== undefined).toBe(id === "living-feature-window");
      const glass = upper.getObjectByName("glass-upper")!;
      expect(surfaceMaterial(glass).transmission).toBeGreaterThan(0.8);
      expect(surfaceMaterial(lower).transmission).toBeGreaterThan(0.8);
      expect(sill.scale.x).toBeCloseTo(window.width + 0.08, 5);
      expect(sill.scale.y).toBeCloseTo(0.035, 5);
      expect(sill.position.y + sill.scale.y / 2).toBeCloseTo(-window.height / 2, 5);
      const footprint = plan.openings.find(item => item.id === id)?.sillFootprint;
      expect(footprint).toHaveLength(4);
      const corners = [-1, 1].flatMap(x => [-1, 1].map(z => group.localToWorld(new Vector3(x * sill.scale.x / 2, sill.position.y, sill.position.z + z * sill.scale.z / 2))));
      for (const point of footprint!) {
        expect(corners.some(corner => Math.hypot(corner.x - point.x, corner.z - point.z) < 1e-5)).toBe(true);
      }
    }
  } finally { await model.dispose(); }
});

test("balcony doors have separated upper and lower glazing and vertical window-style handles while retaining door poses", async () => {
  const source = createSceneModel(DEFAULT_APARTMENT_DOCUMENT, null);
  const doors = source.doors.filter(door => ["living-loggia-door", "zimmer2-balcony-door"].includes(door.id));
  const model = await renderedArchitecture({
    ...source, floors: [], walls: [], windows: [], builtIns: [], placements: [], fixtures: [], doors,
  });
  try {
    expect(doors).toHaveLength(2);
    for (const door of doors) {
      const leaf = model.scene.getObjectByName("door-" + door.id)!;
      const lower = leaf.getObjectByName("balcony-glass-lower")!;
      const upper = leaf.getObjectByName("balcony-glass-upper")!;
      const rail = leaf.getObjectByName("balcony-crossrail")!;
      expect(lower).toBeDefined();
      expect(upper).toBeDefined();
      expect(rail).toBeDefined();
      expect(surfaceMaterial(upper).transmission).toBeGreaterThan(0.8);
      expect(upper.position.y - upper.scale.y / 2).toBeGreaterThan(lower.position.y + lower.scale.y / 2);
      expect(leaf.getObjectByName("balcony-window-handle")).toBeDefined();
      expect(leaf.rotation.y).toBeCloseTo(-door.baseAngle, 5);
    }
  } finally { await model.dispose(); }
});
