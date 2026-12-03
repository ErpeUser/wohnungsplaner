'use client';
import { useEffect, useMemo } from 'react';
import { DoubleSide, Shape } from 'three';
import { floorTextureRepeat } from '../plan-2d/interior-plan-geometry.ts';
import { getPlannerMaterial } from './materials.ts';
import { clonePlannerTexture, requestPlannerTextureUpload } from './materials/texture-factory.ts';
import type { SceneFloor } from './scene-model.ts';

/** Floor UVs are metre coordinates; do not multiply by the room size again. */
export function InteriorFloor({ floor }: { floor: SceneFloor }) {
  const shape = useMemo(() => {
    const result = new Shape();
    floor.points.forEach((p, i) => i === 0 ? result.moveTo(p.x, -p.z) : result.lineTo(p.x, -p.z));
    result.closePath();
    return result;
  }, [floor.points]);
  const material = useMemo(() => {
    const source = getPlannerMaterial(floor.materialId);
    const result = source.clone();
    result.name = `${source.name}-${floor.id}-metre-uv`;
    const repeat = floorTextureRepeat(floor.materialId);
    if (source.map) {
      result.map = clonePlannerTexture(source.map);
      if (repeat) result.map.repeat.set(...repeat);
    }
    if (source.bumpMap) {
      result.bumpMap = source.bumpMap === source.map ? result.map : clonePlannerTexture(source.bumpMap);
      if (result.bumpMap) {
        if (repeat) result.bumpMap.repeat.set(...repeat);
      }
    }
    result.side = DoubleSide;
    return result;
  }, [floor.id, floor.materialId]);
  useEffect(() => {
    requestPlannerTextureUpload(material.map);
    requestPlannerTextureUpload(material.bumpMap);
    return () => {
      material.map?.dispose();
      if (material.bumpMap !== material.map) material.bumpMap?.dispose();
      material.dispose();
    };
  }, [material]);
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, .012, 0]} receiveShadow>
    <shapeGeometry args={[shape]} />
    <primitive object={material} attach="material" />
  </mesh>;
}
