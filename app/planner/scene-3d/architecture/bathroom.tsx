import { useTileBoxGeometry } from "../shared/tile-box-geometry.ts";
import { RoundedBox } from "@react-three/drei";
import { DoubleSide } from "three";
import { useEffect, useMemo } from "react";
import { createBathTubGeometry, bathTubInterior } from "../bath-tub-geometry.ts";
import { createWashbasinGeometry, washbasinInterior } from "../washbasin-geometry.ts";
import type { PlannerBuiltIn } from "../../domain/types.ts";
import { getPlannerMaterial } from "../materials.ts";
import type { SceneObject } from "../scene-model.ts";
import { SHARED_BOX, SHARED_CIRCLE, SHARED_CYLINDER, SHARED_MIRROR_LED, SHARED_PLANE, SHARED_TORUS } from "../shared/architecture-primitives.ts";
import { WaffleMat } from "../interior-models.tsx";




/** Open ceramic tub with a real concave interior, not an opaque box. */
export function BathTub({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const shell = useMemo(() => createBathTubGeometry(width, height, depth), [width, height, depth]);
  useEffect(() => () => shell.dispose(), [shell]);
  const interior = bathTubInterior(width, height, depth);
  const ceramic = getPlannerMaterial("ceramic-white");
  const steel = getPlannerMaterial("metal-satin");
  return <group name="bath-tub-open-basin">
    <mesh name="bath-tub-ceramic-shell" geometry={shell} castShadow receiveShadow dispose={null}>
      <primitive object={ceramic} attach="material" />
    </mesh>
    <mesh name="bath-tub-drain-ring" position={[0, interior.floorY + 0.0015, interior.drainZ]}
      scale={[0.042, 0.003, 0.042]} geometry={SHARED_CYLINDER}>
      <primitive object={steel} attach="material" />
    </mesh>
    <mesh name="bath-tub-drain-center" position={[0, interior.floorY + 0.003, interior.drainZ]}
      scale={[0.024, 0.001, 0.024]} geometry={SHARED_CYLINDER}>
      <primitive object={getPlannerMaterial("#777873")} attach="material" />
    </mesh>
    <mesh name="bath-tub-overflow" position={[0, interior.overflowY, interior.overflowZ]}
      rotation={[interior.overflowRotation, 0, 0]} scale={[0.044, 0.005, 0.044]} geometry={SHARED_CYLINDER}>
      <primitive object={steel} attach="material" />
    </mesh>
  </group>;
}

/** Continuous tiled cladding and its independent, flush horizontal ledge. */
export function BathTiledFinish({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const tile = getPlannerMaterial(item.materialId);
  const tileGeometry = useTileBoxGeometry(item.size);
  const hatchSeam = getPlannerMaterial("#b9b1a6");
  const hatchFace = getPlannerMaterial("#f0ede7");
  const hatchLatch = getPlannerMaterial("#a49b8e");
  const hasAccessHatch = item.catalogId === "bath-tub-apron";
  return (
    <group name={"bath-tiled-finish-" + item.source.id}>
      <mesh name={item.catalogId === "bath-tub-end-ledge" ? "bath-tub-end-ledge-top" : item.catalogId === "bath-tub-side-apron" ? "bath-foot-tiled-face" : "bath-apron-tiled-face"}
        scale={[width, height, depth]} geometry={tileGeometry} castShadow receiveShadow>
        <primitive object={tile} attach="material" />
      </mesh>
      {hasAccessHatch ? (
        <group name="bath-apron-access-hatch" position={[width * 0.30, -0.05, depth / 2 + 0.0015]}>
          <mesh name="bath-apron-access-hatch-seam" scale={[0.24, 0.18, 0.0015]} geometry={SHARED_BOX}>
            <primitive object={hatchSeam} attach="material" />
          </mesh>
          <mesh name="bath-apron-access-hatch-door" position={[0, 0, 0.0012]}
            scale={[0.234, 0.174, 0.002]} geometry={SHARED_BOX} castShadow receiveShadow>
            <primitive object={hatchFace} attach="material" />
          </mesh>
          <mesh name="bath-apron-access-hatch-latch" position={[0.103, 0, 0.0028]}
            rotation={[Math.PI / 2, 0, 0]} scale={[0.0045, 0.0045, 0.0045]} geometry={SHARED_CYLINDER}>
            <primitive object={hatchLatch} attach="material" />
          </mesh>
        </group>
      ) : null}
    </group>
  );
}


export function WcFlushPlate({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const plate = getPlannerMaterial(item.materialId);
  const gapMaterial = getPlannerMaterial("#aaa398");
  const recessWidth = width * 0.73, recessHeight = height * 0.59;
  const gap = Math.min(0.002, width * 0.009);
  const available = recessWidth - 3 * gap;
  const largeWidth = available * 0.66, smallWidth = available - largeWidth;
  const left = -recessWidth / 2 + gap + largeWidth / 2;
  const right = recessWidth / 2 - gap - smallWidth / 2;
  return (
    <group name={`wc-flush-plate-${item.source.id}`}>
      <mesh name="wc-flush-face" scale={[width, height, depth]} geometry={SHARED_BOX} castShadow receiveShadow>
        <primitive object={plate} attach="material" />
      </mesh>
      <mesh name="wc-flush-button-recess" position={[0, 0, depth / 2 + 0.0007]}
        scale={[recessWidth, recessHeight, 0.0014]} geometry={SHARED_BOX}>
        <primitive object={gapMaterial} attach="material" />
      </mesh>
      <mesh name="wc-flush-large-button" position={[left, 0, depth / 2 + 0.0025]}
        scale={[largeWidth, recessHeight - gap * 2, 0.003]} geometry={SHARED_BOX} castShadow>
        <primitive object={plate} attach="material" />
      </mesh>
      <mesh name="wc-flush-small-button" position={[right, 0, depth / 2 + 0.0025]}
        scale={[smallWidth, recessHeight - gap * 2, 0.003]} geometry={SHARED_BOX} castShadow>
        <primitive object={plate} attach="material" />
      </mesh>
    </group>
  );
}

/** The shaft is behind the tiled wall; only its plain framed service door is visible. */
export function WcRevisionPanel({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const enamel = getPlannerMaterial(item.materialId);
  const gap = getPlannerMaterial("#a49d92");
  const latch = getPlannerMaterial("#9a9389");
  const frame = Math.min(0.014, width * 0.045, height * 0.045);
  const seam = 0.0015;
  const innerWidth = width - frame * 2, innerHeight = height - frame * 2;
  return (
    <group name={`wc-revision-panel-${item.source.id}`}>
      <mesh name="wc-service-hatch-frame" scale={[width, height, depth]} geometry={SHARED_BOX} castShadow receiveShadow>
        <primitive object={enamel} attach="material" />
      </mesh>
      <mesh name="wc-service-hatch-perimeter-gap" position={[0, 0, depth / 2 + 0.001]}
        scale={[innerWidth, innerHeight, 0.002]} geometry={SHARED_BOX}>
        <primitive object={gap} attach="material" />
      </mesh>
      <mesh name="wc-service-hatch-door" position={[0, 0, depth / 2 + 0.0025]}
        scale={[innerWidth - seam * 2, innerHeight - seam * 2, 0.003]} geometry={SHARED_BOX} receiveShadow>
        <primitive object={enamel} attach="material" />
      </mesh>
      <mesh name="wc-service-hatch-latch" position={[-width * 0.35, 0, depth / 2 + 0.0045]}
        scale={[0.011, 0.001, 0.011]} geometry={SHARED_CYLINDER} rotation={[Math.PI / 2, 0, 0]}>
        <primitive object={latch} attach="material" />
      </mesh>
      <mesh name="wc-service-hatch-latch-center" position={[-width * 0.35, 0, depth / 2 + 0.0055]}
        scale={[0.0055, 0.001, 0.0055]} geometry={SHARED_CYLINDER} rotation={[Math.PI / 2, 0, 0]}>
        <primitive object={enamel} attach="material" />
      </mesh>
    </group>
  );
}


/** Photo-shaped ceramic wall basin with open interior and real sanitary fittings.
 * Local +Z points into the room; the rear deck at -Z touches the wall. */
export function Washbasin({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const geometry = useMemo(() => createWashbasinGeometry(width, height, depth), [width, height, depth]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const detail = washbasinInterior(width, height, depth);
  const ceramic = getPlannerMaterial("ceramic-white");
  const chrome = getPlannerMaterial("chrome-polished");
  const recess = getPlannerMaterial("#4a4b49");
  const top = height / 2;
  const baseZ = detail.faucetZ;
  // Faucet reach scales with the deck depth, while the nominal diameter
  // remains comparable to a real single-lever mixer.
  const reach = Math.min(0.13, depth * 0.32);
  const mixerDiameter = Math.min(0.046, width * 0.095, depth * 0.13);
  const drainZ = detail.drainZ;
  const trapY = -height / 2 - 0.17;
  const outletZ = -depth / 2 + 0.004;
  const trapRun = drainZ - outletZ;
  return <group name="bath-washbasin-realistic">
    <mesh name="bath-basin-ceramic-shell" geometry={geometry} castShadow receiveShadow dispose={null}>
      <primitive object={ceramic} attach="material" />
    </mesh>
    <mesh name="bath-basin-drain-ring" position={[0, detail.floorY + 0.0015, drainZ]}
      scale={[0.043, 0.003, 0.043]} geometry={SHARED_CYLINDER}>
      <primitive object={chrome} attach="material" />
    </mesh>
    <mesh name="bath-basin-drain-center" position={[0, detail.floorY + 0.0031, drainZ]}
      scale={[0.027, 0.001, 0.027]} geometry={SHARED_CYLINDER}>
      <primitive object={recess} attach="material" />
    </mesh>
    <group name="bath-basin-overflow" position={[0, detail.overflowY, detail.overflowZ]} rotation={[detail.overflowRotation, 0, 0]}>
      <mesh scale={[0.023, 0.003, 0.018]} geometry={SHARED_CYLINDER}>
        <primitive object={chrome} attach="material" />
      </mesh>
      <mesh position={[0, 0.0018, 0]} scale={[0.015, 0.001, 0.011]} geometry={SHARED_CYLINDER}>
        <primitive object={recess} attach="material" />
      </mesh>
    </group>
    <group name="bath-basin-chrome-single-lever" position={[0, top, baseZ]}>
      <mesh name="bath-basin-faucet-escutcheon" position={[0, 0.003, 0]}
        scale={[mixerDiameter * 1.16, 0.006, mixerDiameter * 1.16]} geometry={SHARED_CYLINDER}>
        <primitive object={chrome} attach="material" />
      </mesh>
      <RoundedBox name="bath-basin-faucet-body" args={[mixerDiameter, 0.107, mixerDiameter]}
        radius={0.008} smoothness={5} position={[0, 0.056, 0]} castShadow receiveShadow>
        <primitive object={chrome} attach="material" />
      </RoundedBox>
      <RoundedBox name="bath-basin-faucet-spout" args={[0.029, 0.025, reach + 0.009]}
        radius={0.006} smoothness={4} position={[0, 0.080, reach / 2 - 0.004]}
        rotation={[0.075, 0, 0]} castShadow receiveShadow>
        <primitive object={chrome} attach="material" />
      </RoundedBox>
      <mesh name="bath-basin-faucet-aerator" position={[0, 0.060, reach - 0.008]}
        scale={[0.021, 0.009, 0.021]} geometry={SHARED_CYLINDER}>
        <primitive object={chrome} attach="material" />
      </mesh>
      <mesh name="bath-basin-faucet-outlet" position={[0, 0.0545, reach - 0.008]}
        scale={[0.014, 0.001, 0.014]} geometry={SHARED_CYLINDER}>
        <primitive object={recess} attach="material" />
      </mesh>
      <mesh name="bath-basin-faucet-cartridge" position={[0, 0.113, 0]}
        scale={[mixerDiameter * 0.80, 0.012, mixerDiameter * 0.80]} geometry={SHARED_CYLINDER}>
        <primitive object={chrome} attach="material" />
      </mesh>
      <RoundedBox name="bath-basin-faucet-lever" args={[0.027, 0.012, 0.082]}
        radius={0.004} smoothness={4} position={[0, 0.126, 0.020]}
        rotation={[-0.06, 0, 0]} castShadow>
        <primitive object={chrome} attach="material" />
      </RoundedBox>
    </group>
    <group name="bath-basin-chrome-bottle-trap">
      <mesh name="bath-basin-tailpipe" position={[0, -height / 2 - 0.065, drainZ]}
        scale={[0.032, 0.13, 0.032]} geometry={SHARED_CYLINDER} castShadow>
        <primitive object={chrome} attach="material" />
      </mesh>
      <mesh name="bath-basin-trap-nut" position={[0, -height / 2 - 0.014, drainZ]}
        scale={[0.049, 0.023, 0.049]} geometry={SHARED_CYLINDER}>
        <primitive object={chrome} attach="material" />
      </mesh>
      <RoundedBox name="bath-basin-trap-bottle" args={[0.047, 0.112, 0.047]} radius={0.006}
        smoothness={4} position={[0, trapY, drainZ]} castShadow>
        <primitive object={chrome} attach="material" />
      </RoundedBox>
      <mesh name="bath-basin-trap-wall-pipe" position={[0, trapY + 0.023, outletZ + trapRun / 2]}
        rotation={[Math.PI / 2, 0, 0]} scale={[0.032, trapRun, 0.032]} geometry={SHARED_CYLINDER} castShadow>
        <primitive object={chrome} attach="material" />
      </mesh>
      <mesh name="bath-basin-trap-wall-rosette" position={[0, trapY + 0.023, outletZ]}
        rotation={[Math.PI / 2, 0, 0]} scale={[0.060, 0.008, 0.060]} geometry={SHARED_CYLINDER}>
        <primitive object={chrome} attach="material" />
      </mesh>
    </group>
  </group>;
}


export function BathRoundMirror({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const diameter = item.size[0];
  return (
    <group>
      <mesh rotation={[0, Math.PI, 0]} position={[0, 0, 0.02]} scale={[diameter, diameter, 0.018]} geometry={SHARED_CIRCLE} renderOrder={20} castShadow>
        <primitive object={getPlannerMaterial("mirror-glass")} attach="material" side={DoubleSide} />
      </mesh>
      <mesh rotation={[0, Math.PI, 0]} position={[0, 0, 0.027]} scale={[diameter * 0.94, diameter * 0.94, 1]} geometry={SHARED_MIRROR_LED} renderOrder={21}>
        <meshStandardMaterial color="#fff4da" emissive="#ffe4a3" emissiveIntensity={1.4} roughness={0.3} metalness={0.05} />
      </mesh>
      <pointLight position={[0, 0, 0.04]} color="#ffe0a0" intensity={0.16} distance={1.2} decay={2} />
    </group>
  );
}



export function BathMat({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  return <WaffleMat item={item} />;
}



export function BathTowelHookRail({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const oak = getPlannerMaterial("bath-hook-oak-natural");
  const black = getPlannerMaterial("bath-hook-black");
  const diameter = Math.min(0.148, width * 0.39, height * 0.43);
  const horizontal = width * 0.27;
  const vertical = height * 0.27;
  // Four independent round natural-oak plates, not a three-hook metal rail.
  // Sizes are illustration assumptions because the listing does not state cm.
  return (
    <group name="four-oak-black-bath-hooks">
      {[-1, 1].flatMap((row) => [-1, 1].map((column) => (
        <group key={`hook-${row}-${column}`} position={[column * horizontal, row * vertical, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[diameter, depth * 0.16, diameter]} geometry={SHARED_CYLINDER} castShadow receiveShadow>
            <primitive object={oak} attach="material" />
          </mesh>
          <mesh position={[0, 0, depth * 0.14]} scale={[diameter * 0.92, diameter * 0.92, 0.012]} geometry={SHARED_CIRCLE} castShadow>
            <primitive object={oak} attach="material" side={DoubleSide} />
          </mesh>
          <mesh position={[0, -diameter * 0.04, depth * 0.37]} rotation={[Math.PI / 2, 0, 0]}
            scale={[0.028, depth * 0.68, 0.028]} geometry={SHARED_CYLINDER} castShadow>
            <primitive object={black} attach="material" />
          </mesh>
          <RoundedBox position={[0, -diameter * 0.13, depth * 0.72]} rotation={[0.2, 0, -0.12]}
            args={[diameter * 0.46, diameter * 0.68, 0.017]} radius={0.008} smoothness={4} castShadow>
            <primitive object={black} attach="material" />
          </RoundedBox>
        </group>
      )))}
    </group>
  );
}



export function BathShowerRod({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  // The supplied Temu rod is a 171–210 cm pressure-fit tube.  Keep the
  // document's 205 cm setting as the single source of placement truth and
  // model the telescoping sleeve, collars and wall pads inside that existing
  // built-in footprint.
  const rod = getPlannerMaterial(item.materialId || "chrome-polished");
  const plate = getPlannerMaterial("metal-satin");
  const collarX = width * 0.17;
  const plateRadius = Math.max(0.045, Math.min(0.06, width * 0.028));
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} scale={[depth, width, height]} geometry={SHARED_CYLINDER} renderOrder={18} castShadow>
        <primitive object={rod} attach="material" />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[-collarX, 0, 0]} scale={[depth * 1.28, width * 0.21, height * 1.28]} geometry={SHARED_CYLINDER} castShadow>
        <primitive object={rod} attach="material" />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[collarX, 0, 0]} scale={[depth * 1.18, width * 0.16, height * 1.18]} castShadow geometry={SHARED_CYLINDER}>
        <primitive object={rod} attach="material" />
      </mesh>
      {[-collarX, collarX].map((x) => (
        <mesh key={`collar-${x}`} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[depth * 1.35, depth * 1.35, depth * 1.35]} geometry={SHARED_TORUS} castShadow>
          <primitive object={rod} attach="material" />
        </mesh>
      ))}
      {[-0.5, 0.5].map((ratio) => (
        <group key={`mount-${ratio}`} position={[ratio * width, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} scale={[depth * 1.1, depth * 1.4, depth * 1.1]} geometry={SHARED_CYLINDER} castShadow>
            <primitive object={rod} attach="material" />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} scale={[plateRadius, depth * 0.7, plateRadius]} geometry={SHARED_CYLINDER} castShadow>
            <primitive object={plate} attach="material" />
          </mesh>
          <mesh position={[ratio * 0.008, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[plateRadius * 0.94, plateRadius * 0.94, plateRadius * 0.94]} geometry={SHARED_TORUS}>
            <primitive object={plate} attach="material" />
          </mesh>
        </group>
      ))}
      {[-0.5, 0.5].map((ratio) => (
        <mesh key={`end-cap-${ratio}`} position={[ratio * width, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[depth * 1.5, depth * 0.16, depth * 1.5]} geometry={SHARED_CYLINDER} castShadow>
          <primitive object={rod} attach="material" />
        </mesh>
      ))}
    </group>
  );
}



export function BathShowerCurtain({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const hookCount = 12;
  const cloth = getPlannerMaterial("temu-shower-curtain-beige");
  const seam = getPlannerMaterial("shower-curtain-hem-beige");
  const silver = getPlannerMaterial("chrome-polished");
  // Keep the actual 180-cm-wide fabric and all twelve hooks, but gather the
  // panel onto the left half of the full-length rod. The other half is open.
  // Each panel retains additional depth and alternating ripples for soft folds.
  const gatheredWidth = width / 2;
  const step = gatheredWidth / hookCount;
  return <group name="temu-beige-curtain-half-open">
    {Array.from({ length: hookCount }, (_, index) => (
      <group key={`pleat-${index}`} position={[-width / 2 + step * (index + 0.5), 0, 0]}>
        <RoundedBox args={[step * 1.13, height - 0.026, Math.max(0.035, depth * 1.6)]}
          position={[0, -0.004, Math.sin(index * 1.13) * 0.022]} rotation={[0, Math.sin(index * 1.13) * 0.10, 0]}
          radius={0.006} smoothness={3} castShadow receiveShadow>
          <primitive object={cloth} attach="material" />
        </RoundedBox>
        <mesh position={[0, height / 2 - 0.013, 0.002]} scale={[step * 0.95, 0.018, 0.018]} geometry={SHARED_BOX} castShadow>
          <primitive object={seam} attach="material" />
        </mesh>
        <mesh position={[0, -height / 2 + 0.018, Math.sin(index * 1.13) * 0.022]} scale={[step, 0.026, 0.019]} geometry={SHARED_BOX} castShadow>
          <primitive object={seam} attach="material" />
        </mesh>
        <mesh position={[0, height / 2 + 0.023, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.026, 0.008, 0.026]} geometry={SHARED_TORUS} castShadow>
          <primitive object={silver} attach="material" />
        </mesh>
        <mesh position={[0, height / 2 + 0.042, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.032, 0.032, 0.032]} geometry={SHARED_TORUS} castShadow>
          <primitive object={silver} attach="material" />
        </mesh>
      </group>
    ))}
  </group>;
}



export function ScoutBasinCabinet({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const cashmere = getPlannerMaterial("cashmere-matte");
  const oak = getPlannerMaterial("scout-oak");
  const black = getPlannerMaterial("metal-black");
  return (
    <group>
      <mesh scale={[width, height, depth]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={oak} attach="material" /></mesh>
      {[-0.25, 0.25].map((ratio) => (
        <mesh key={ratio} position={[ratio * width, 0.015, depth / 2 + 0.014]} scale={[width * 0.49 - 0.012, height - 0.055, 0.028]} geometry={SHARED_BOX} castShadow>
          <primitive object={cashmere} attach="material" />
        </mesh>
      ))}
      {[-0.25, 0.25].map((ratio) => <mesh key={`grip-${ratio}`} position={[ratio * width, height * 0.35, depth / 2 + 0.036]} scale={[width * 0.34, 0.018, 0.018]} geometry={SHARED_BOX} castShadow><primitive object={black} attach="material" /></mesh>)}
      {[-0.43, 0.43].flatMap((x) => [-0.38, 0.38].map((z) => <mesh key={`${x}-${z}`} position={[x * width, -height / 2 - 0.01, z * depth]} scale={[0.035, 0.035, 0.035]} geometry={SHARED_BOX}><primitive object={black} attach="material" /></mesh>))}
    </group>
  );
}



export function ScoutWasherCabinet({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  const oak = getPlannerMaterial("scout-oak");
  const cashmere = getPlannerMaterial("cashmere-matte");
  const black = getPlannerMaterial("metal-black");
  const side = 0.045;
  const lowerOpening = 0.96;
  const upperHeight = height - lowerOpening;
  return (
    <group>
      {[-1, 1].map((sideSign) => <mesh key={sideSign} position={[sideSign * (width / 2 - side / 2), 0, 0]} scale={[side, height, depth]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={oak} attach="material" /></mesh>)}
      <mesh position={[0, height / 2 - side / 2, 0]} scale={[width, side, depth]} geometry={SHARED_BOX} castShadow><primitive object={oak} attach="material" /></mesh>
      <mesh position={[0, -height / 2 + lowerOpening, 0]} scale={[width - side * 2, side, depth]} geometry={SHARED_BOX} castShadow><primitive object={oak} attach="material" /></mesh>
      <mesh position={[0, height / 2 - upperHeight / 2, -depth * 0.22]} scale={[width - side * 2, upperHeight - side, depth * 0.55]} geometry={SHARED_BOX} castShadow><primitive object={oak} attach="material" /></mesh>
      {[-0.25, 0.25].map((ratio) => <mesh key={ratio} position={[ratio * width, height / 2 - upperHeight / 2, depth / 2 + 0.014]} scale={[width * 0.49 - 0.012, upperHeight - 0.055, 0.028]} geometry={SHARED_BOX} castShadow><primitive object={cashmere} attach="material" /></mesh>)}
      {[-0.25, 0.25].map((ratio) => <mesh key={`grip-${ratio}`} position={[ratio * width, lowerOpening / 2 + 0.04, depth / 2 + 0.038]} scale={[width * 0.31, 0.018, 0.018]} geometry={SHARED_BOX} castShadow><primitive object={black} attach="material" /></mesh>)}
    </group>
  );
}



export function BathShowerSet({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height] = item.size;
  const metal = getPlannerMaterial("metal-satin");
  return (
    <group>
      <mesh scale={[width * 0.16, height, width * 0.16]} geometry={SHARED_CYLINDER} castShadow><primitive object={metal} attach="material" /></mesh>
      {[-0.42, 0.42].map((ratio) => (
        <mesh key={ratio} position={[0, height * ratio, -width * 0.18]} rotation={[Math.PI / 2, 0, 0]} scale={[width * 0.34, width * 0.28, width * 0.34]} geometry={SHARED_CYLINDER} castShadow><primitive object={metal} attach="material" /></mesh>
      ))}
      <RoundedBox args={[width * 1.45, width * 0.42, width * 0.48]} radius={0.018} smoothness={3} position={[0, -height * 0.47, width * 0.06]} castShadow>
        <primitive object={metal} attach="material" />
      </RoundedBox>
      <mesh position={[-width * 0.72, height * 0.2, width * 0.16]} rotation={[0, 0, -0.22]} scale={[width * 0.22, height * 0.32, width * 0.22]} geometry={SHARED_CYLINDER} castShadow><primitive object={metal} attach="material" /></mesh>
      <mesh position={[-width * 0.76, height * 0.37, width * 0.16]} rotation={[Math.PI / 2, 0, 0]} scale={[width * 0.5, width * 0.16, width * 0.34]} geometry={SHARED_CYLINDER} castShadow><primitive object={metal} attach="material" /></mesh>
      <mesh position={[-width * 0.35, -height * 0.18, width * 0.12]} rotation={[0, 0, 0.22]} scale={[width * 0.09, height * 0.58, width * 0.09]} geometry={SHARED_CYLINDER} castShadow><primitive object={metal} attach="material" /></mesh>
    </group>
  );
}



export function WcPaperHolder({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  // User AliExpress reference: two darker wooden ledges (16.99 × 13.97 cm),
  // a 14.98-cm arm and a 9.39-cm iron brace. Mounting is still estimated.
  const wood = getPlannerMaterial("wc-holder-solid-oak");
  const woodEdge = getPlannerMaterial("wc-holder-dark-wood-edge");
  const iron = getPlannerMaterial("wc-holder-black-iron");
  const paper = getPlannerMaterial("wc-paper-white");
  const core = getPlannerMaterial("wc-paper-core");
  const ledgeWidth = 0.17;
  const ledgeDepth = Math.min(depth * 0.94, 0.14);
  const ledgeThickness = 0.023;
  const topX = width / 2 - ledgeWidth / 2 - 0.008;
  const bottomX = -width / 2 + ledgeWidth / 2 + 0.008;
  const topY = height / 2 - 0.023;
  const bottomY = -height / 2 + 0.023;
  const bracketX = 0;
  const frontZ = Math.min(ledgeDepth / 2 - 0.012, depth / 2 - 0.009);
  return (
    <group name="aliexpress-dark-oak-iron-paper-shelf">
      {[{ x: topX, y: topY }, { x: bottomX, y: bottomY }].map(({ x, y }, index) => (
        <group key={`wood-ledge-${index}`} position={[x, y, 0]}>
          <RoundedBox args={[ledgeWidth, ledgeThickness, ledgeDepth]} radius={0.006} smoothness={4} castShadow receiveShadow>
            <primitive object={woodEdge} attach="material" />
          </RoundedBox>
          <mesh position={[0, ledgeThickness / 2 + 0.0008, 0]} rotation={[-Math.PI / 2, 0, 0]}
            scale={[ledgeWidth * 0.94, ledgeDepth * 0.92, 1]} geometry={SHARED_PLANE} receiveShadow>
            <primitive object={wood} attach="material" side={DoubleSide} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={`edge-grain-${side}`} position={[0, -ledgeThickness * 0.2, side * (ledgeDepth / 2 + 0.0008)]}
              scale={[ledgeWidth * 0.93, 0.002, 0.001]} geometry={SHARED_BOX}>
              <primitive object={wood} attach="material" />
            </mesh>
          ))}
        </group>
      ))}
      {/* Continuous bracket between the two offset wooden shelves. */}
      <RoundedBox args={[0.022, 0.0939, 0.024]} radius={0.004} smoothness={3}
        position={[bracketX, 0, frontZ - 0.025]} castShadow>
        <primitive object={iron} attach="material" />
      </RoundedBox>
      <mesh position={[bracketX, 0.01, frontZ - 0.026]} scale={[0.035, 0.003, 0.033]} geometry={SHARED_BOX} castShadow>
        <primitive object={iron} attach="material" />
      </mesh>
      {/* Horizontal 15-cm paper arm and small open end stop. */}
      <mesh position={[0.076, -0.014, frontZ]} rotation={[0, 0, Math.PI / 2]}
        scale={[0.014, 0.15, 0.014]} geometry={SHARED_CYLINDER} castShadow>
        <primitive object={iron} attach="material" />
      </mesh>
      <mesh position={[0.149, -0.003, frontZ]} scale={[0.01, 0.025, 0.01]} geometry={SHARED_CYLINDER} castShadow>
        <primitive object={iron} attach="material" />
      </mesh>
      {/* Visible replaceable paper roll, not a solid blank cylinder. */}
      <mesh position={[0.078, -0.014, frontZ]} rotation={[0, 0, Math.PI / 2]}
        scale={[0.098, 0.105, 0.098]} geometry={SHARED_CYLINDER} castShadow receiveShadow>
        <primitive object={paper} attach="material" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={`paper-core-${side}`} position={[0.078 + side * 0.053, -0.014, frontZ]}>
          <mesh rotation={[0, Math.PI / 2, 0]} scale={[0.031, 0.031, 0.031]} geometry={SHARED_TORUS}>
            <primitive object={core} attach="material" />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} scale={[0.013, 0.013, 0.013]} geometry={SHARED_TORUS}>
            <primitive object={iron} attach="material" />
          </mesh>
        </group>
      ))}
      <mesh position={[0.078, -0.050, frontZ + 0.046]} scale={[0.086, 0.040, 0.002]} geometry={SHARED_BOX} castShadow>
        <primitive object={paper} attach="material" />
      </mesh>
      {/* Wall mounting tabs under the shelves. */}
      {[topY - 0.035, bottomY + 0.032].map((y, index) => (
        <mesh key={`wall-mount-${index}`} position={[bracketX, y, -ledgeDepth / 2 - 0.004]}
          scale={[0.038, 0.038, 0.008]} geometry={SHARED_BOX} castShadow>
          <primitive object={iron} attach="material" />
        </mesh>
      ))}
    </group>
  );
}



export function WcBrush({ item }: { item: SceneObject<PlannerBuiltIn> }) {
  const [width, height, depth] = item.size;
  return (
    <group>
      <mesh position={[0, -height * 0.22, 0]} scale={[width, height * 0.55, depth]} geometry={SHARED_CYLINDER} castShadow><primitive object={getPlannerMaterial("white-matte")} attach="material" /></mesh>
      <mesh position={[0, height * 0.27, 0]} scale={[width * 0.18, height * 0.62, depth * 0.18]} geometry={SHARED_CYLINDER} castShadow><primitive object={getPlannerMaterial("metal-satin")} attach="material" /></mesh>
    </group>
  );
}
