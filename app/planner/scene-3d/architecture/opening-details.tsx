import { getPlannerMaterial } from "../materials.ts";
import { SHARED_BOX, SHARED_CYLINDER } from "../shared/architecture-primitives.ts";

type Rect = { left: number; right: number; bottom: number; top: number };
type FrameProps = Rect & { rail: number; depth: number; z?: number; materialId?: string };

export function PvcFrame({ left, right, bottom, top, rail, depth, z = 0, materialId = "white-matte" }: FrameProps) {
  const material = getPlannerMaterial(materialId);
  return <group>
    {[left + rail / 2, right - rail / 2].map(x => <mesh key={x} position={[x, (bottom + top) / 2, z]} scale={[rail, top - bottom, depth]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={material} attach="material" /></mesh>)}
    {[bottom + rail / 2, top - rail / 2].map(y => <mesh key={y} position={[(left + right) / 2, y, z]} scale={[right - left - 2 * rail, rail, depth]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={material} attach="material" /></mesh>)}
  </group>;
}

/** Each field has its own glass, sash and thin recessed seal, not a glass
 * slab behind painted lines. All dimensions are local metres. */
export function GlazingField({ name, left, right, bottom, top, rail = 0.035, z = 0, glassMaterialId = "glass-clear" }: Rect & { name: string; rail?: number; z?: number; glassMaterialId?: string }) {
  const inset = rail + 0.006;
  return <>
    <PvcFrame left={left} right={right} bottom={bottom} top={top} rail={rail} depth={0.075} z={z} />
    <PvcFrame left={left + rail} right={right - rail} bottom={bottom + rail} top={top - rail} rail={0.006} depth={0.039} z={z} materialId="drawer-charcoal" />
    <mesh name={name} position={[(left + right) / 2, (bottom + top) / 2, z]} scale={[right - left - 2 * inset, top - bottom - 2 * inset, 0.024]} geometry={SHARED_BOX} receiveShadow>
      <primitive object={getPlannerMaterial(glassMaterialId)} attach="material" />
    </mesh>
  </>;
}

export function TiltTurnHandle({ name, x, y, side }: { name: string; x: number; y: number; side: 1 | -1 }) {
  const white = getPlannerMaterial("white-matte");
  const metal = getPlannerMaterial("metal-satin");
  return <group name={name} position={[x, y, side * 0.05]}>
    <mesh scale={[0.032, 0.075, 0.013]} geometry={SHARED_BOX} castShadow><primitive object={white} attach="material" /></mesh>
    <mesh position={[0, 0, side * 0.024]} rotation={[Math.PI / 2, 0, 0]} scale={[0.025, 0.046, 0.025]} geometry={SHARED_CYLINDER} castShadow><primitive object={metal} attach="material" /></mesh>
    <mesh position={[0, -0.045, side * 0.042]} scale={[0.019, 0.114, 0.021]} geometry={SHARED_BOX} castShadow><primitive object={white} attach="material" /></mesh>
  </group>;
}

export function PvcHinges({ x, bottom, top, side }: { x: number; bottom: number; top: number; side: 1 | -1 }) {
  return <group>{[bottom + 0.09, top - 0.09].map(y => <mesh key={y} position={[x, y, side * 0.052]} scale={[0.025, 0.085, 0.026]} geometry={SHARED_CYLINDER} castShadow><primitive object={getPlannerMaterial("white-matte")} attach="material" /></mesh>)}</group>;
}
