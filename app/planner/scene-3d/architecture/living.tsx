import { RoundedBox } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import { DoubleSide, MeshStandardMaterial, Object3D, type BufferGeometry, type InstancedMesh, type Material } from "three";
import type { PlannerBuiltIn } from "../../domain/types.ts";
import { getPlannerMaterial } from "../materials.ts";
import type { SceneObject } from "../scene-model.ts";
import { CLOCK_NUMERALS, SHARED_BOX, SHARED_CIRCLE, SHARED_PLANE, SHARED_SPHERE, VORRAUM_PLANT_TEXTURE } from "../shared/architecture-primitives.ts";

export function VorraumWallDecor({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, , depth] = item.size;
  // A 48 x 62 cm print is legible at the entrance while keeping both door
  // handles and the coat unit visually clear.
  const frameWidth = 0.48;
  const frameHeight = 0.62;
  const frameDepth = 0.038;
  // The wall is the negative-local-Z side after the -90° wall rotation.
  // Put the *whole* decoration on the room side.  Moving only the paper and
  // plates still left the frame intersecting the wall and made it disappear
  // from oblique camera angles.
  const front = -(depth / 2 + 0.012);
  const frameSurface = -(frameDepth / 2 + 0.018);
  const plantDiameter = 0.25;
  const plantSurface = front - 0.028;
  return (
    <group name="vorraum-wall-decor">
      <group position={[width * 0.26, 0.19, front]}>
        <RoundedBox args={[frameWidth, frameHeight, frameDepth]} radius={0.012} smoothness={4} castShadow receiveShadow>
          <primitive object={getPlannerMaterial("oak-light")} attach="material" />
        </RoundedBox>
        <mesh position={[0, 0, frameSurface]} scale={[frameWidth - 0.045, frameHeight - 0.045, 0.012]} geometry={SHARED_BOX} renderOrder={30}>
          <meshBasicMaterial color="#f2e6d5" side={DoubleSide} depthTest={false} />
        </mesh>
        <mesh position={[-0.035, -0.01, frameSurface - 0.008]} scale={[0.014, 0.19, 0.01]} geometry={SHARED_BOX} renderOrder={31}>
          <meshBasicMaterial color="#a7835f" side={DoubleSide} depthTest={false} />
        </mesh>
        {[-0.08, 0.02, 0.11].flatMap((y, index) => [
          <mesh key={`left-${index}`} position={[-0.085, y, frameSurface - 0.009]} rotation={[0, 0, -0.45]} scale={[0.095, 0.036, 0.012]} geometry={SHARED_SPHERE} renderOrder={32}>
            <meshBasicMaterial color="#ad8963" side={DoubleSide} depthTest={false} />
          </mesh>,
          <mesh key={`right-${index}`} position={[0.02, y + 0.025, frameSurface - 0.009]} rotation={[0, 0, 0.45]} scale={[0.095, 0.036, 0.012]} geometry={SHARED_SPHERE} renderOrder={32}>
            <meshBasicMaterial color="#ad8963" side={DoubleSide} depthTest={false} />
          </mesh>,
        ])}
      </group>
      {/* Supplied wall-plant SVG. The physical scale is the exact diameter:
          0.25 m = 25 cm. */}
      <group position={[width * 0.34, -0.19, plantSurface]}>
        <mesh rotation={[0, Math.PI / 2, 0]} scale={[plantDiameter, plantDiameter, 0.02]} geometry={SHARED_CIRCLE} renderOrder={40}>
          <meshBasicMaterial color="#ede4d5" side={DoubleSide} depthTest={false} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} scale={[plantDiameter, plantDiameter, 1]} geometry={SHARED_PLANE} renderOrder={41}>
          <meshBasicMaterial map={VORRAUM_PLANT_TEXTURE} transparent={false} toneMapped={false} side={DoubleSide} depthTest={false} />
        </mesh>
        {[[-0.045, 0.035, 0.06, 0.035], [0.01, 0.06, 0.055, 0.03], [-0.015, -0.005, 0.045, 0.025], [0.045, -0.055, 0.05, 0.028]].map(([x, y, sx, sy], index) => (
          <mesh key={`plant-leaf-${index}`} position={[x, y, -0.012]} rotation={[0, Math.PI / 2, index % 2 ? 0.28 : -0.28]} scale={[sx, sy, 0.008]} geometry={SHARED_SPHERE} renderOrder={42}>
            <meshBasicMaterial color={index % 2 ? "#71845d" : "#87996e"} toneMapped={false} side={DoubleSide} depthTest={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function LivingTelevision({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  return (
    <group>
      <mesh scale={[width, height, depth]} geometry={SHARED_BOX} castShadow><primitive object={getPlannerMaterial("metal-black")} attach="material" /></mesh>
      <mesh position={[0, 0, depth / 2 + 0.012]} scale={[width * 0.94, height * 0.9, 0.018]} geometry={SHARED_BOX}><primitive object={getPlannerMaterial("tv-display")} attach="material" /></mesh>
      <mesh position={[0, -height * 0.43, depth / 2 + 0.025]} scale={[0.08, 0.012, 0.012]} geometry={SHARED_BOX}><primitive object={getPlannerMaterial("metal-satin")} attach="material" /></mesh>
    </group>
  );
}

export function LivingFloatingCabinet({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  return (
    <group>
      <mesh scale={item.size} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={getPlannerMaterial("cabinet-black")} attach="material" /></mesh>
      {[-1, 0, 1].map((index) => (
        <mesh key={index} position={[index * width / 3, 0, depth / 2 + 0.014]} scale={[width / 3 - 0.015, height - 0.018, 0.028]} geometry={SHARED_BOX} castShadow>
          <primitive object={getPlannerMaterial("drawer-charcoal")} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, height / 2 + 0.014, 0]} scale={[width + 0.025, 0.028, depth + 0.025]} geometry={SHARED_BOX} castShadow><primitive object={getPlannerMaterial("screen-black")} attach="material" /></mesh>
    </group>
  );
}

type FloralInstance = {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
};
type FloralWallLayout = {
  petals: FloralInstance[][];
  leaves: [FloralInstance[], FloralInstance[]];
  centers: FloralInstance[];
  buds: FloralInstance[];
};
function flowerMaterial(name: string, color: string) {
  const material = new MeshStandardMaterial({ color, roughness: 0.92 });
  material.name = name;
  return material;
}
const FLOWER_PETAL_MATERIALS = [
  flowerMaterial("planner-flower-ivory", "#f0e7d7"),
  flowerMaterial("planner-flower-butter", "#e7c64f"),
  flowerMaterial("planner-flower-lilac", "#a48bb3"),
  flowerMaterial("planner-flower-plum", "#72527c"),
  flowerMaterial("planner-flower-blush", "#c5a0ad"),
];
const FLOWER_CENTER_MATERIAL = flowerMaterial("planner-flower-center", "#c6a45e");
const FLOWER_BUD_MATERIAL = flowerMaterial("planner-flower-bud", "#e7dcc8");
const FLOWER_LEAF_MATERIALS = [getPlannerMaterial("leaf-green"), getPlannerMaterial("leaf-olive")] as const;
function floralNoise(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return value - Math.floor(value);
}
function createFloralLayout(width: number, height: number, depth: number): FloralWallLayout {
  // 22 x 17 larger, clearly separated flower heads remain recognizable in the room overview.
  const columns = Math.max(2,Math.round(width/.047));
  const rows = Math.max(2,Math.round(height/.047));
  const backing=Math.min(.012,depth*.25);
  const relief=depth-backing;
  const petals = FLOWER_PETAL_MATERIALS.map(() => [] as FloralInstance[]);
  const leaves: [FloralInstance[], FloralInstance[]] = [[], []];
  const centers: FloralInstance[] = [];
  const buds: FloralInstance[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const index = row * columns + column;
      const noise = (offset: number) => floralNoise(index * 23 + offset);
      const x = -width / 2 + 0.04 + column * ((width - 0.08) / (columns - 1)) + (noise(1) - 0.5) * 0.014;
      const y = -height / 2 + 0.04 + row * ((height - 0.08) / (rows - 1)) + (noise(2) - 0.5) * 0.012;
      const flowerScale = 0.78 + noise(3) * 0.42;
      const rotation = noise(4) * Math.PI * 2;
      const flowerZ = depth / 2 - .011 + noise(5) * .003;
      const colorRoll = noise(6);
      const colorIndex = colorRoll < 0.23 ? 0 : colorRoll < 0.55 ? 1 : colorRoll < 0.78 ? 2 : colorRoll < 0.96 ? 3 : 4;
      for (let petal = 0; petal < 6; petal += 1) {
        const angle = rotation + (petal / 6) * Math.PI * 2;
        const radius = 0.012 * flowerScale;
        petals[colorIndex]!.push({
          position: [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, flowerZ],
          rotation: [0, 0, angle],
          scale: [0.02 * flowerScale, 0.0115 * flowerScale, 0.0045 * flowerScale],
        });
      }
      centers.push({
        position: [x, y, flowerZ + 0.005],
        rotation: [0, 0, rotation],
        scale: [0.0075 * flowerScale, 0.0075 * flowerScale, 0.0065 * flowerScale],
      });
      // Four larger oval leaves per flower make the green foliage clearly visible between blossoms.
      for (let leaf = 0; leaf < 4; leaf += 1) {
        const angle = rotation + 0.38 + leaf * (Math.PI / 2) + (noise(7 + leaf) - 0.5) * 0.4;
        const leafScale = 0.78 + noise(11 + leaf) * 0.42;
        leaves[(row + column + leaf) % 2]!.push({
          position: [
            x + Math.cos(angle) * 0.022 * flowerScale,
            y + Math.sin(angle) * 0.022 * flowerScale,
            -depth/2+backing+relief*.38+noise(15+leaf)*relief*.12,
          ],
          rotation: [0, 0, angle],
          scale: [0.028 * leafScale, 0.0085 * leafScale, 0.0045 * leafScale],
        });
      }
      if (noise(17) > 0.38) {
        const budAngle = rotation + noise(18) * Math.PI * 2;
        buds.push({
          position: [
            x + Math.cos(budAngle) * 0.033 * flowerScale,
            y + Math.sin(budAngle) * 0.033 * flowerScale,
            depth/2-.022+noise(19)*.004,
          ],
          rotation: [0, 0, budAngle],
          scale: [0.0055 * flowerScale, 0.0055 * flowerScale, 0.0045 * flowerScale],
        });
      }
    }
  }
  return { petals, leaves, centers, buds };
}
function InstancedParts({
  name, geometry, material, instances,
}: {
  name: string;
  geometry: BufferGeometry;
  material: Material;
  instances: readonly FloralInstance[];
}) {
  const meshRef = useRef<InstancedMesh>(null!);
  const transform = useMemo(() => new Object3D(), []);
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    instances.forEach((instance, index) => {
      transform.position.set(...instance.position);
      transform.rotation.set(...instance.rotation);
      transform.scale.set(...instance.scale);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
  }, [instances, transform]);
  if (!instances.length) return null;
  return (
    <instancedMesh ref={meshRef} name={name} args={[geometry, material, instances.length]}
      castShadow receiveShadow dispose={null} />
  );
}
export function FlowerWall({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const layout = useMemo(() => createFloralLayout(width, height, depth), [width, height, depth]);
  return (
    <group name={"living-floral-wall-" + item.id}>
      <mesh name={"floral-wall-backing-" + item.id} position={[0,0,-depth/2+Math.min(.012,depth*.25)/2]} scale={[width,height,Math.min(.012,depth*.25)]} geometry={SHARED_BOX} castShadow receiveShadow>
        <primitive object={getPlannerMaterial("flower-wall-foliage")} attach="material" />
      </mesh>
      {layout.leaves.map((instances, index) => (
        <InstancedParts key={"leaf-" + index} name={"floral-wall-leaves-" + index + "-" + item.id}
          geometry={SHARED_SPHERE} material={FLOWER_LEAF_MATERIALS[index]} instances={instances} />
      ))}
      {layout.petals.map((instances, index) => (
        <InstancedParts key={"petal-" + index} name={"floral-wall-petals-" + index + "-" + item.id}
          geometry={SHARED_SPHERE} material={FLOWER_PETAL_MATERIALS[index]!} instances={instances} />
      ))}
      <InstancedParts name={"floral-wall-centers-" + item.id} geometry={SHARED_SPHERE}
        material={FLOWER_CENTER_MATERIAL} instances={layout.centers} />
      <InstancedParts name={"floral-wall-buds-" + item.id} geometry={SHARED_SPHERE}
        material={FLOWER_BUD_MATERIAL} instances={layout.buds} />
    </group>
  );
}

export function WallClock({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const silver = getPlannerMaterial("metal-satin");
  const dark = getPlannerMaterial("metal-dark");
  const dial = getPlannerMaterial("white-matte");
  const markerRadius = Math.min(width, height) * 0.025;
  const minuteTicks = useMemo(() => Array.from({ length: 60 }, (_, index) => {
    const angle = (index / 60) * Math.PI * 2;
    const major = index % 5 === 0;
    return {
      position: [
        Math.sin(angle) * width * 0.32,
        Math.cos(angle) * height * 0.335,
        depth * 0.545,
      ] as [number, number, number],
      rotation: [0, 0, -angle] as [number, number, number],
      scale: [
        width * (major ? 0.012 : 0.007),
        height * (major ? 0.028 : 0.015),
        depth * 0.022,
      ] as [number, number, number],
    };
  }), [width, height, depth]);
  return (
    <group name={"wall-clock-" + item.id}>
      {/* Softened silver profile and fine minute track; the saved clock envelope stays unchanged. */}
      <RoundedBox args={[width, height, depth * 0.72]} radius={0.012} smoothness={5}
        position={[0, 0, -depth * 0.14]} castShadow receiveShadow>
        <primitive object={silver} attach="material" />
      </RoundedBox>
      <RoundedBox args={[width * 0.88, height * 0.9, depth * 0.34]} radius={0.009} smoothness={4}
        position={[0, 0, depth * 0.2]} castShadow>
        <primitive object={dark} attach="material" />
      </RoundedBox>
      <RoundedBox args={[width * 0.82, height * 0.84, depth * 0.25]} radius={0.006} smoothness={4}
        position={[0, 0, depth * 0.34]} castShadow>
        <primitive object={silver} attach="material" />
      </RoundedBox>
      <RoundedBox args={[width * 0.7, height * 0.72, depth * 0.1]} radius={0.003} smoothness={4}
        position={[0, 0, depth * 0.47]} receiveShadow>
        <primitive object={dial} attach="material" />
      </RoundedBox>
      <InstancedParts name={"clock-minute-ticks-" + item.id} geometry={SHARED_BOX}
        material={dark} instances={minuteTicks} />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * Math.PI * 2;
        const x = Math.sin(angle) * width * 0.245;
        const y = Math.cos(angle) * height * 0.285;
        const major = index % 3 === 0;
        return (
          <mesh key={"clock-marker-" + index} position={[x, y, depth * 0.55]}
            rotation={[0, 0, -angle]}
            scale={[major ? width * 0.026 : width * 0.014, major ? height * 0.08 : height * 0.05, depth * 0.035]}
            geometry={SHARED_BOX}>
            <primitive object={dark} attach="material" />
          </mesh>
        );
      })}
      <RoundedBox args={[width * 0.042, height * 0.24, depth * 0.035]} radius={0.001} smoothness={3}
        position={[0, 0, depth * 0.57]} rotation={[0, 0, -0.55]} castShadow>
        <primitive object={dark} attach="material" />
      </RoundedBox>
      <RoundedBox args={[width * 0.025, height * 0.3, depth * 0.03]} radius={0.001} smoothness={3}
        position={[width * 0.025, -height * 0.015, depth * 0.575]} rotation={[0, 0, 0.96]} castShadow>
        <primitive object={dark} attach="material" />
      </RoundedBox>
      <mesh position={[0, 0, depth * 0.61]}
        scale={[markerRadius * 1.1, markerRadius * 1.1, depth * 0.06]}
        geometry={SHARED_SPHERE} castShadow>
        <primitive object={silver} attach="material" />
      </mesh>
      <mesh name={"clock-roman-numerals-" + item.id} position={[0, 0, depth * 0.585]}
        scale={[width, height, 1]} geometry={CLOCK_NUMERALS} dispose={null}>
        <primitive object={dark} attach="material" />
      </mesh>
    </group>
  );
}

export function WallLight({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  return (
    <group>
      <mesh scale={item.size} geometry={SHARED_BOX} castShadow><primitive object={getPlannerMaterial("white-matte")} attach="material" /></mesh>
      <pointLight position={[0, -item.size[1] * 0.55, item.size[2] * 0.9]} color="#ffd8a2" intensity={0.48} distance={2.3} decay={2} />
    </group>
  );
}
