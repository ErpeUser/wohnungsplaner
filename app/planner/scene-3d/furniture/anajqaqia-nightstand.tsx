import { RoundedBox } from "@react-three/drei";
import { ExtrudeGeometry, Shape } from "three";
import { getPlannerMaterial } from "../materials.ts";
import { SHARED_BOX, SHARED_CYLINDER } from "./primitives.tsx";

// Unit envelope, scaled to 40 × 40 × 60 cm by FurnitureModel. Front = +Z.
// Continuous side board: full-height back and gently lowered front corner.
const profile = new Shape();
profile.moveTo(-0.5, 0);
profile.lineTo(0.5, 0);
profile.lineTo(0.5, 0.885);
profile.quadraticCurveTo(0.5, 1, 0.36, 1);
profile.lineTo(-0.5, 1);
profile.closePath();
const SIDE_BOARD = new ExtrudeGeometry(profile, { depth: 0.045, bevelEnabled: false, curveSegments: 16 });

export function AnajqaqiaNightstand() {
  const white = getPlannerMaterial("white-matte");
  const gold = getPlannerMaterial("metal-gold");
  const inset = getPlannerMaterial("white-lacquer");
  const shadow = getPlannerMaterial("screen-black");
  return (
    <group name="anajqaqia-white-gold-nightstand">
      {[-0.455, 0.5].map((x) => (
        <mesh key={x} geometry={SIDE_BOARD} position={[x, 0, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow>
          <primitive object={white} attach="material" />
        </mesh>
      ))}
      {/* Back, bottom, shelf and worktop are separate panels: the niche is actually open. */}
      <mesh position={[0, 0.5, -0.478]} scale={[0.91, 1, 0.044]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={white} attach="material" /></mesh>
      <mesh position={[0, 0.019, 0]} scale={[0.91, 0.038, 0.91]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={white} attach="material" /></mesh>
      <mesh position={[0, 0.023, 0.46]} scale={[0.91, 0.046, 0.035]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={white} attach="material" /></mesh>
      <mesh position={[0, 0.635, 0.09]} scale={[0.91, 0.027, 0.75]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={white} attach="material" /></mesh>
      <mesh position={[0, 0.758, -0.285]} scale={[0.91, 0.225, 0.022]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={white} attach="material" /></mesh>
      <RoundedBox args={[0.91, 0.032, 0.94]} radius={0.006} smoothness={3} position={[0, 0.874, 0.008]} castShadow receiveShadow><primitive object={white} attach="material" /></RoundedBox>
      {/* Recessed two unequal drawer fronts, 20 cm and 16 cm in the dimension image. */}
      {[{ y: 0.207, h: 1 / 3 }, { y: 0.510, h: 4 / 15 }].map(({ y, h }) => (
        <group key={y}>
          <RoundedBox args={[0.89, h, 0.044]} radius={0.004} smoothness={3} position={[0, y, 0.453]} castShadow receiveShadow><primitive object={white} attach="material" /></RoundedBox>
          <RoundedBox args={[0.33, 0.022, 0.049]} radius={0.008} smoothness={5} position={[0, y + h / 2 - 0.017, 0.475]} castShadow receiveShadow><primitive object={gold} attach="material" /></RoundedBox>
        </group>
      ))}
      {/* Indirect blue strip just under the upper shelf; no opaque glowing front. */}
      <mesh position={[0, 0.855, 0.37]} scale={[0.86, 0.008, 0.022]} geometry={SHARED_BOX}><meshStandardMaterial color="#dceeff" emissive="#80bcff" emissiveIntensity={0.7} roughness={0.45} /></mesh>
      <pointLight position={[0, 0.79, 0.16]} color="#a6d6ff" intensity={0.16} distance={0.48} decay={2} />
      {/* Flush white charging insert visible in the gallery, schematic only. */}
      <RoundedBox args={[0.40, 0.008, 0.12]} radius={0.003} smoothness={3} position={[0, 0.894, -0.265]} receiveShadow><primitive object={inset} attach="material" /></RoundedBox>
      {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 0.9, -0.265]} scale={[0.071, 0.004, 0.071]} geometry={SHARED_CYLINDER}><primitive object={inset} attach="material" /></mesh>)}
      {[-0.025, 0.025].map((x) => <mesh key={x} position={[x, 0.9, -0.265]} scale={[0.022, 0.003, 0.014]} geometry={SHARED_BOX}><primitive object={shadow} attach="material" /></mesh>)}
    </group>
  );
}
