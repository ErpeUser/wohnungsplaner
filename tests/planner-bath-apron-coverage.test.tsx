import React, { act } from "react";
import { createRoot, extend, type RootState } from "@react-three/fiber";
import { Box3, BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Raycaster, Vector3, type WebGLRenderer } from "three";
import { expect, test } from "vitest";

import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { PlannerArchitecture } from "../app/planner/scene-3d/architecture.tsx";
import { createSceneModel } from "../app/planner/scene-3d/scene-model.ts";

extend({ Group, Mesh, BufferAttribute, BufferGeometry, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry });
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

test("the production tub has an open bowl, continuous tiled front and a separate end ledge", async () => {
  const source = createSceneModel(DEFAULT_APARTMENT_DOCUMENT, "bad");
  const tub = source.builtIns.find(item => item.catalogId === "sanitary-bathtub")!;
  const apron = source.builtIns.find(item => item.catalogId === "bath-tub-apron")!;
  const side = source.builtIns.find(item => item.catalogId === "bath-tub-side-apron")!;
  const ledge = source.builtIns.find(item => item.catalogId === "bath-tub-end-ledge")!;
  expect(ledge).toBeDefined();
  const scene = { ...source, floors: [], walls: [], doors: [], windows: [], placements: [], fixtures: [], builtIns: [tub, apron, side, ledge] };
  const canvas = document.createElement("canvas");
  const gpu = { render() {}, setSize() {}, setPixelRatio() {}, domElement: canvas, shadowMap: { enabled: false } } as unknown as WebGLRenderer;
  const root = createRoot(canvas);
  await root.configure({ gl: gpu, frameloop: "never", size: { width: 800, height: 600, top: 0, left: 0 } });
  let state: RootState | undefined;
  try {
    await act(async () => { state = root.render(<PlannerArchitecture scene={scene} selectionId={null} onSelect={() => {}} />).getState(); });
    state!.scene.updateMatrixWorld(true);
    const shell = state!.scene.getObjectByName("bath-tub-ceramic-shell") as Mesh;
    expect(shell).toBeDefined();
    const bounds = new Box3().setFromObject(shell);
    expect(bounds.getSize(new Vector3()).x).toBeCloseTo(0.72, 5);
    expect(bounds.getSize(new Vector3()).z).toBeCloseTo(1.6, 5);
    expect(bounds.max.y).toBeCloseTo(0.56, 5);
    const down = new Vector3(0, -1, 0);
    const floor = new Raycaster(new Vector3(tub.position[0], 1, tub.position[2]), down).intersectObject(shell)[0];
    expect(floor).toBeDefined();
    expect(floor.point.y).toBeLessThan(0.2);
    const lip = new Raycaster(new Vector3(tub.position[0] + 0.32, 1, tub.position[2]), down).intersectObject(shell)[0];
    expect(lip.point.y).toBeGreaterThan(0.53);
    for (const [name, item] of [["bath-apron-tiled-face", apron], ["bath-foot-tiled-face", side]] as const) {
      const mesh = state!.scene.getObjectByName(name) as Mesh;
      expect(mesh).toBeDefined();
      const box = new Box3().setFromObject(mesh);
      expect(box.min.y).toBeCloseTo(0, 5);
      expect(box.max.y).toBeCloseTo(0.535, 5);
      expect((mesh.material as MeshStandardMaterial).name).toBe("planner-material-tile-white-square");
      expect((mesh.material as MeshStandardMaterial).map).toBeDefined();
      expect(mesh.geometry.getAttribute("uv")).toBeDefined();
      expect(item.size[2]).toBeCloseTo(item.catalogId === "bath-tub-side-apron" ? 0.135 : 0.035, 5);
    }
    const apronFace = state!.scene.getObjectByName("bath-apron-tiled-face") as Mesh;
    const sideFace = state!.scene.getObjectByName("bath-foot-tiled-face") as Mesh;
    const longFront = new Raycaster(new Vector3(-1.60, 0.25, 9.19), new Vector3(-1, 0, 0)).intersectObject(apronFace)[0];
    const shortFront = new Raycaster(new Vector3(-1.60, 0.25, 8.33), new Vector3(-1, 0, 0)).intersectObject(sideFace)[0];
    expect(longFront, "long tiled face must be visible from the room (+X)").toBeDefined();
    expect(shortFront, "the wall closure must continue the front from +X").toBeDefined();
    expect(shortFront.point.x).toBeCloseTo(longFront.point.x, 5);
    const ledgeMesh = state!.scene.getObjectByName("bath-tub-end-ledge-top") as Mesh;
    expect(ledgeMesh).toBeDefined();
    const cap = new Raycaster(new Vector3(-2.06, 1, 8.32), down).intersectObject(ledgeMesh)[0];
    expect(cap.point.y).toBeCloseTo(0.56, 5);
    const capBounds = new Box3().setFromObject(ledgeMesh);
    expect(capBounds.min.y).toBeCloseTo(new Box3().setFromObject(sideFace).max.y, 5);
    expect((ledgeMesh.material as MeshStandardMaterial).name).toBe("planner-material-tile-white-square");
    expect(capBounds.min.z).toBeCloseTo(8.26, 5);
    expect(capBounds.max.z).toBeCloseTo(new Box3().setFromObject(apronFace).min.z, 5);
    const hatch = state!.scene.getObjectByName("bath-apron-access-hatch-door") as Mesh;
    expect(hatch).toBeDefined();
    const hatchBounds = new Box3().setFromObject(hatch).getSize(new Vector3());
    expect(hatchBounds.y).toBeCloseTo(0.174, 4);
    expect(hatchBounds.z).toBeCloseTo(0.234, 4);
    expect(state!.scene.getObjectByName("bath-tub-drain-ring")).toBeDefined();
    expect(state!.scene.getObjectByName("bath-tub-overflow")).toBeDefined();
  } finally { await act(async () => root.unmount()); }
});
