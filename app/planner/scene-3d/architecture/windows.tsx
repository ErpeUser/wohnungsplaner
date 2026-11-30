import { getPlannerMaterial } from "../materials.ts";
import type { LivingWindowDetail } from "../../domain/window-details.ts";
import { GlazingField, PvcFrame, PvcHinges, TiltTurnHandle } from "./opening-details.tsx";
import type { SceneModel } from "../scene-model.ts";
import { SHARED_BOX, SHARED_CYLINDER } from "../shared/architecture-primitives.ts";



export function WindowAssembly({ window }: { window: SceneModel["windows"][number] }) {
  if (window.livingDetail) return <LivingWindowAssembly window={window} detail={window.livingDetail} />;
  const frame = getPlannerMaterial("white-matte");
  const rail = 0.07;
  return (
    <group name={`window-${window.id}`} position={window.position} rotation={[0, window.rotationY, 0]}>
      <mesh scale={[window.width - rail * 1.2, window.height - rail * 1.2, 0.026]} geometry={SHARED_BOX} receiveShadow>
        <primitive object={getPlannerMaterial("glass-clear")} attach="material" />
      </mesh>
      <mesh position={[-window.width / 2 + rail / 2, 0, 0]} scale={[rail, window.height, 0.11]} geometry={SHARED_BOX} castShadow><primitive object={frame} attach="material" /></mesh>
      <mesh position={[window.width / 2 - rail / 2, 0, 0]} scale={[rail, window.height, 0.11]} geometry={SHARED_BOX} castShadow><primitive object={frame} attach="material" /></mesh>
      <mesh position={[0, window.height / 2 - rail / 2, 0]} scale={[window.width, rail, 0.11]} geometry={SHARED_BOX} castShadow><primitive object={frame} attach="material" /></mesh>
      <mesh position={[0, -window.height / 2 + rail / 2, 0]} scale={[window.width, rail, 0.11]} geometry={SHARED_BOX} castShadow><primitive object={frame} attach="material" /></mesh>
      {Array.from({ length: window.mullions }, (_, index) => (
        <mesh key={index} position={[(index + 1) * window.width / (window.mullions + 1) - window.width / 2, 0, 0.012]} scale={[0.055, window.height - rail, 0.075]} geometry={SHARED_BOX} castShadow>
          <primitive object={frame} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, -window.height / 2 - 0.035, -0.035]} scale={[window.width + 0.16, 0.055, 0.22]} geometry={SHARED_BOX} castShadow receiveShadow>
        <primitive object={frame} attach="material" />
      </mesh>
      <mesh position={[window.width * 0.23, 0, 0.075]} scale={[0.15, 0.024, 0.024]} geometry={SHARED_CYLINDER} rotation={[0, 0, Math.PI / 2]} castShadow>
        <primitive object={frame} attach="material" />
      </mesh>
    </group>
  );
}

function LivingWindowAssembly({ window, detail }: { window: SceneModel["windows"][number]; detail: LivingWindowDetail }) {
  const { width, height } = window;
  const side = detail.interiorSide;
  const left = -width / 2;
  const right = width / 2;
  const bottom = -height / 2;
  const top = height / 2;
  const outer = 0.052;
  const crossHeight = 0.06;
  // Photographed lower light occupies roughly the bottom fifth of the frame.
  const crossY = bottom + height * 0.22;
  const innerLeft = left + outer;
  const innerRight = right - outer;
  const split = detail.splitRight;
  const lowLeft = split && side === -1 ? 0.03 : innerLeft;
  const lowRight = split && side === 1 ? -0.03 : innerRight;
  const fullLeft = side === 1 ? 0.03 : innerLeft;
  const fullRight = side === 1 ? innerRight : -0.03;
  const handleX = side === 1 ? lowRight - 0.019 : lowLeft + 0.019;
  const hingeX = side === 1 ? lowLeft + 0.02 : lowRight - 0.02;
  const frame = getPlannerMaterial("white-matte");
  return <group name={"window-" + window.id} position={window.position} rotation={[0, window.rotationY, 0]}>
    <PvcFrame left={left} right={right} bottom={bottom} top={top} rail={outer} depth={0.11} />
    {split ? <mesh position={[0, 0, 0]} scale={[0.06, height - 2 * outer, 0.10]} geometry={SHARED_BOX} castShadow><primitive object={frame} attach="material" /></mesh> : null}
    <mesh position={[(lowLeft + lowRight) / 2, crossY, 0]} scale={[lowRight - lowLeft, crossHeight, 0.1]} geometry={SHARED_BOX} castShadow><primitive object={frame} attach="material" /></mesh>
    <GlazingField name="glass-lower" left={lowLeft} right={lowRight} bottom={bottom + outer} top={crossY - crossHeight / 2} rail={0.026} />
    <group name="sash-upper">
      <GlazingField name="glass-upper" left={lowLeft + 0.003} right={lowRight - 0.003} bottom={crossY + crossHeight / 2 + 0.003} top={top - outer - 0.003} z={side * 0.009} />
      <TiltTurnHandle name="upper-window-handle" x={handleX} y={(crossY + top) / 2} side={side} />
      <PvcHinges x={hingeX} bottom={crossY + crossHeight / 2} top={top - outer} side={side} />
    </group>
    {split ? <group name="sash-full">
      <GlazingField name="glass-full" left={fullLeft + 0.003} right={fullRight - 0.003} bottom={bottom + outer + 0.003} top={top - outer - 0.003} z={side * 0.009} />
      <TiltTurnHandle name="full-window-handle" x={side === 1 ? fullLeft + 0.019 : fullRight - 0.019} y={0} side={side} />
      <PvcHinges x={side === 1 ? fullRight - 0.02 : fullLeft + 0.02} bottom={bottom + outer} top={top - outer} side={side} />
    </group> : null}
    <mesh name="window-sill" position={[0, bottom - 0.0175, detail.sillOffset]} scale={[detail.sillWidth, 0.035, detail.sillDepth]} geometry={SHARED_BOX} castShadow receiveShadow>
      <primitive object={getPlannerMaterial("white-matte")} attach="material" />
    </mesh>
  </group>;
}
