import { useEffect, useMemo } from "react";
import { BoxGeometry } from "three";
import { getPlannerMaterial } from "../materials.ts";

type WoodPanelProps = {
  name: string;
  size: readonly [number, number, number];
  position?: [number, number, number];
  grain?: "x" | "y";
  materialId?: string;
};

/** Keep veneer grain in metres, including on narrow shelves and side panels. */
export function WoodPanel({ name, size, position, grain = "y", materialId = "scout-oak" }: WoodPanelProps) {
  const [width, height, depth] = size;
  const geometry = useMemo(() => {
    const result = new BoxGeometry(width, height, depth);
    const positions = result.getAttribute("position");
    const normals = result.getAttribute("normal");
    const uv = result.getAttribute("uv");
    for (let vertex = 0; vertex < positions.count; vertex += 1) {
      const x = positions.getX(vertex) + width / 2;
      const y = positions.getY(vertex) + height / 2;
      const z = positions.getZ(vertex) + depth / 2;
      const onEnd = Math.abs(normals.getX(vertex)) > 0.5;
      const onTop = Math.abs(normals.getY(vertex)) > 0.5;
      const [across, along] = grain === "y"
        ? onTop ? [z, x] : [onEnd ? z : x, y]
        : onEnd ? [y, z] : [onTop ? z : y, x];
      uv.setXY(vertex, across, along);
    }
    uv.needsUpdate = true;
    return result;
  }, [width, height, depth, grain]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh name={name} position={position} geometry={geometry} castShadow receiveShadow>
      <primitive object={getPlannerMaterial(materialId)} attach="material" />
    </mesh>
  );
}
