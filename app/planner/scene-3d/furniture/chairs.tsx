import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import type { Material } from "three";
import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, LatheGeometry, Quaternion, TubeGeometry, Vector2, Vector3 } from "three";
import { getChairModelForCatalogId } from "../../chairs/chair-models.ts";
import { createChairCushionGeometry } from "../chair-cushion-geometry.ts";
import { createMetricChairFabricGeometry } from "../chair-fabric-uv.ts";
import { getPlannerMaterial } from "../materials.ts";
import { FurnitureBeam, SHARED_BOX, SHARED_CYLINDER, SHARED_SPHERE } from "./primitives.tsx";



export function PhotoOfficeChair() {
  const blush = getPlannerMaterial("fabric-blush");
  const white = getPlannerMaterial("white-matte");
  const legAngles = [0, 72, 144, 216, 288].map((degrees) => degrees * Math.PI / 180);
  return (
    <group>
      <RoundedBox args={[0.72, 0.18, 0.68]} radius={0.12} smoothness={4} position={[0, 0.52, 0]} castShadow receiveShadow><primitive object={blush} attach="material" /></RoundedBox>
      <RoundedBox args={[0.72, 0.58, 0.17]} radius={0.13} smoothness={4} position={[0, 0.78, -0.25]} rotation={[-0.12, 0, 0]} castShadow receiveShadow><primitive object={blush} attach="material" /></RoundedBox>
      <mesh position={[0, 0.31, 0]} scale={[0.09, 0.38, 0.09]} geometry={SHARED_CYLINDER} castShadow><primitive object={getPlannerMaterial("metal-satin")} attach="material" /></mesh>
      <mesh position={[0, 0.13, 0]} scale={[0.22, 0.08, 0.22]} geometry={SHARED_CYLINDER} castShadow><primitive object={white} attach="material" /></mesh>
      {legAngles.map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh position={[0.22, 0.105, 0]} scale={[0.42, 0.055, 0.075]} geometry={SHARED_BOX} castShadow><primitive object={white} attach="material" /></mesh>
          <mesh position={[0.43, 0.065, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.11, 0.055, 0.11]} geometry={SHARED_CYLINDER} castShadow><primitive object={getPlannerMaterial("metal-dark")} attach="material" /></mesh>
        </group>
      ))}
    </group>
  );
}



export function TemuIvoryExecutiveChair() {
  const leather = getPlannerMaterial("leather-ivory-pebble");
  const seam = getPlannerMaterial("fabric-sand");
  const chrome = getPlannerMaterial("chrome-polished");
  const black = getPlannerMaterial("screen-black");
  const legAngles = [0, 72, 144, 216, 288].map((degrees) => degrees * Math.PI / 180);
  return (
    <group>
      <mesh position={[0, 0.22, 0]} scale={[0.105, 0.31, 0.105]} geometry={SHARED_CYLINDER} castShadow><primitive object={chrome} attach="material" /></mesh>
      <mesh position={[0, 0.11, 0]} scale={[0.24, 0.075, 0.24]} geometry={SHARED_CYLINDER} castShadow><primitive object={black} attach="material" /></mesh>
      {legAngles.map((angle) => (
        <group key={angle} rotation={[0, angle, 0]}>
          <mesh position={[0.23, 0.095, 0]} rotation={[0, 0, -0.08]} scale={[0.44, 0.055, 0.07]} geometry={SHARED_BOX} castShadow><primitive object={chrome} attach="material" /></mesh>
          <mesh position={[0.46, 0.052, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.105, 0.055, 0.105]} geometry={SHARED_CYLINDER} castShadow><primitive object={black} attach="material" /></mesh>
        </group>
      ))}

      <RoundedBox args={[0.86, 0.18, 0.7]} radius={0.1} smoothness={6} position={[0, 0.5, 0.04]} castShadow receiveShadow><primitive object={leather} attach="material" /></RoundedBox>
      <RoundedBox args={[0.7, 0.1, 0.58]} radius={0.075} smoothness={6} position={[0, 0.57, 0.065]} castShadow><primitive object={leather} attach="material" /></RoundedBox>
      <RoundedBox args={[0.58, 0.01, 0.016]} radius={0.005} smoothness={3} position={[0, 0.62, 0.345]} castShadow><primitive object={seam} attach="material" /></RoundedBox>
      <RoundedBox args={[0.22, 0.12, 0.5]} radius={0.055} smoothness={5} position={[-0.34, 0.59, 0.02]} rotation={[0, 0, -0.1]} castShadow><primitive object={leather} attach="material" /></RoundedBox>
      <RoundedBox args={[0.22, 0.12, 0.5]} radius={0.055} smoothness={5} position={[0.34, 0.59, 0.02]} rotation={[0, 0, 0.1]} castShadow><primitive object={leather} attach="material" /></RoundedBox>

      <RoundedBox args={[0.62, 0.55, 0.16]} radius={0.08} smoothness={6} position={[0, 0.76, -0.255]} rotation={[-0.07, 0, 0]} castShadow receiveShadow><primitive object={leather} attach="material" /></RoundedBox>
      <RoundedBox args={[0.72, 0.22, 0.18]} radius={0.09} smoothness={6} position={[0, 0.99, -0.27]} rotation={[-0.04, 0, 0]} castShadow><primitive object={leather} attach="material" /></RoundedBox>
      <RoundedBox args={[0.5, 0.01, 0.016]} radius={0.005} smoothness={3} position={[0, 0.82, -0.352]} rotation={[-0.07, 0, 0]} castShadow><primitive object={seam} attach="material" /></RoundedBox>
      <RoundedBox args={[0.17, 0.38, 0.15]} radius={0.07} smoothness={5} position={[-0.34, 0.8, -0.22]} rotation={[-0.06, 0, -0.08]} castShadow><primitive object={leather} attach="material" /></RoundedBox>
      <RoundedBox args={[0.17, 0.38, 0.15]} radius={0.07} smoothness={5} position={[0.34, 0.8, -0.22]} rotation={[-0.06, 0, 0.08]} castShadow><primitive object={leather} attach="material" /></RoundedBox>

      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.43, 0, 0]}>
          <mesh position={[0, 0.62, 0.02]} scale={[0.055, 0.28, 0.055]} geometry={SHARED_BOX} castShadow><primitive object={black} attach="material" /></mesh>
          <RoundedBox args={[0.15, 0.08, 0.38]} radius={0.035} smoothness={4} position={[0, 0.76, -0.01]} castShadow><primitive object={leather} attach="material" /></RoundedBox>
        </group>
      ))}

      <mesh position={[0, 0.39, 0.31]} scale={[0.48, 0.035, 0.42]} geometry={SHARED_BOX} castShadow><primitive object={chrome} attach="material" /></mesh>
      <RoundedBox args={[0.58, 0.105, 0.35]} radius={0.055} smoothness={5} position={[0, 0.42, 0.33]} castShadow><primitive object={leather} attach="material" /></RoundedBox>
      <mesh position={[0, 0.43, 0.51]} scale={[0.02, 0.02, 0.02]} geometry={SHARED_SPHERE} castShadow><primitive object={chrome} attach="material" /></mesh>
    </group>
  );
}



export type ComparisonChairVariant = "woltu-chenille" | "kaleo" | "temu-swivel" | "faux-leather" | "velvet-swivel" | "amber";



export function KaleoArmchair() {
  return <ComparisonChair variant="kaleo" materialId="fabric-kaleo-chenille" />;
}



function SoftChairSeat({ width, depth, seatHeight, material, thickness = 0.055, name }: { width: number; depth: number; seatHeight: number; material: Material; thickness?: number; name?: string }) {
  const geometry = useMemo(() => createChairCushionGeometry(width, depth, thickness), [width, depth, thickness]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh name={name} geometry={geometry} position={[0, seatHeight - thickness / 2, 0.025]} castShadow receiveShadow dispose={null}>
    <primitive object={material} attach="material" />
  </mesh>;
}



function ChairUpholstery({ width, depth, height, seatHeight, seatWidth, seatDepth, armHeight, materialId, channels, softSeat = false, metricFabric = false, woltu = false, kaleo = false, armWidth = 0.055, baseHeight = 0.39, cushionThickness = 0.055, backrestHeight = 0.34 }: {
  width: number; depth: number; height: number; seatHeight: number; seatWidth: number; seatDepth: number;
  armHeight: number; materialId: string; channels: boolean; softSeat?: boolean; metricFabric?: boolean; woltu?: boolean; kaleo?: boolean; armWidth?: number; baseHeight?: number; cushionThickness?: number; backrestHeight?: number;
}) {
  const { shell, rim, seams } = useMemo(() => {
    // A continuous padded U shell gives the back and arms one smooth outline.
    // Its lower rim tapers toward the seat, while the upper back leans outward.
    const curve = new CatmullRomCurve3(kaleo ? [
      // Photo-derived contour; measured arm height and thickness remain explicit.
      new Vector3(-width * 0.39, seatHeight + 0.045, depth * 0.45),
      new Vector3(-width / 2 + armWidth / 2, armHeight - 0.0016, depth * 0.23),
      new Vector3(-width / 2 + armWidth / 2, armHeight - 0.0016, -depth * 0.04),
      new Vector3(-width * 0.46, height - 0.11, -depth * 0.31),
      // The reference chair has a broad back, rounded shoulders and a shallow
      // dip at the centre of its top edge; the old 0.31-width shoulders were
      // visibly too narrow and made the chair read like a generic tub.
      new Vector3(-width * 0.37, height - 0.0025, -depth / 2 + armWidth / 2),
      new Vector3(0, height - 0.010, -depth / 2 + armWidth / 2),
      new Vector3(width * 0.37, height - 0.0025, -depth / 2 + armWidth / 2),
      new Vector3(width * 0.46, height - 0.11, -depth * 0.31),
      new Vector3(width / 2 - armWidth / 2, armHeight - 0.0016, -depth * 0.04),
      new Vector3(width / 2 - armWidth / 2, armHeight - 0.0016, depth * 0.23),
      new Vector3(width * 0.39, seatHeight + 0.045, depth * 0.45),
    ] : woltu ? [
      new Vector3(-width * 0.407, seatHeight + 0.018, depth * 0.368),
      new Vector3(-width * 0.462, seatHeight + 0.048, depth * 0.21),
      new Vector3(-width * 0.465, armHeight, -depth * 0.03),
      new Vector3(-width * 0.42, height - 0.068, -depth * 0.30),
      new Vector3(-width * 0.30, height - 0.008, -depth * 0.42),
      new Vector3(0, height - 0.002, -depth * 0.45),
      new Vector3(width * 0.30, height - 0.008, -depth * 0.42),
      new Vector3(width * 0.42, height - 0.068, -depth * 0.30),
      new Vector3(width * 0.465, armHeight, -depth * 0.03),
      new Vector3(width * 0.462, seatHeight + 0.048, depth * 0.21),
      new Vector3(width * 0.407, seatHeight + 0.018, depth * 0.368),
    ] : [
      new Vector3(-width * 0.46, armHeight, depth * 0.31),
      new Vector3(-width * 0.49, armHeight + 0.012, depth * 0.06),
      new Vector3(-width * 0.43, height - 0.075, -depth * 0.30),
      new Vector3(-width * 0.29, height - 0.006, -depth * 0.44),
      new Vector3(0, height - 0.002, -depth * 0.46),
      new Vector3(width * 0.29, height - 0.006, -depth * 0.44),
      new Vector3(width * 0.43, height - 0.075, -depth * 0.30),
      new Vector3(width * 0.49, armHeight + 0.012, depth * 0.06),
      new Vector3(width * 0.46, armHeight, depth * 0.31),
    ]);
    const segments = woltu || kaleo ? 112 : 56;
    const rows = woltu || kaleo ? 40 : 8;
    const stride = rows + 1;
    const layer = (segments + 1) * stride;
    const positions: number[] = [];
    const uv: number[] = [];
    const indices: number[] = [];
    for (let side = 0; side < 2; side++) {
      for (let u = 0; u <= segments; u++) {
        const top = curve.getPoint(u / segments);
        const tangent = curve.getTangent(u / segments);
        const normal = new Vector3(tangent.z, 0, -tangent.x).normalize();
        const rearBlend = woltu ? Math.exp(-Math.pow((u / segments - 0.5) / 0.25, 4)) : 0;
        const bottom = kaleo ? new Vector3(top.x * 0.86, baseHeight + 0.035, top.z * 0.76 + 0.025) : woltu
          ? new Vector3(top.x * 0.90, seatHeight - cushionThickness + rearBlend * (height - backrestHeight - (seatHeight - cushionThickness)) * 0.2, top.z * 0.80 + 0.018)
          : new Vector3(top.x * 0.91, seatHeight - 0.055, top.z * 0.8 + 0.015);
        for (let v = 0; v <= rows; v++) {
          const point = bottom.clone().lerp(top, v / rows);
          if (woltu) {
            const u01 = u / segments, v01 = v / rows;
            // Soft padded inner face; narrow recessed seams form the three upper panels.
            const back = Math.exp(-Math.pow((u01 - 0.5) / 0.30, 8));
            const horizontal = Math.exp(-Math.pow((v01 - (0.50 + 0.24 * Math.abs(u01 - 0.5))) / 0.026, 2));
            const vertical = Math.exp(-Math.pow((u01 - 0.40) / 0.013, 2)) + Math.exp(-Math.pow((u01 - 0.60) / 0.013, 2));
            const lower = Math.exp(-Math.pow((u01 - 0.5) / 0.012, 2)) * (1 - Math.min(1, v01 / 0.51));
            const tuck = back * (horizontal + vertical * Math.min(1, Math.max(0, (v01 - 0.46) / 0.09)) + lower) * 0.0035;
            const offset = Math.sin(v01 * Math.PI) * (side === 0 ? 0.012 : -0.009) - side * 0.039 + (side === 1 ? tuck : 0);
            point.addScaledVector(normal, offset);
            point.x = Math.max(-width / 2 + 0.001, Math.min(width / 2 - 0.001, point.x));
            point.y = Math.min(height - 0.0004, point.y);
          } else if (kaleo) {
            const u01 = u / segments, v01 = v / rows;
            const back = Math.exp(-Math.pow((u01 - 0.5) / 0.26, 8));
            // Recessed tailoring follows the curved inner back instead of floating straight tubes.
            const horizontal = Math.exp(-Math.pow((v01 - 0.53 - 0.25 * Math.abs(u01 - 0.5)) / 0.018, 2));
            const vertical = (Math.exp(-Math.pow((u01 - 0.40) / 0.014, 2)) + Math.exp(-Math.pow((u01 - 0.60) / 0.014, 2))) * Math.min(1, Math.max(0, v01 / 0.05));

            const padding = Math.sin(v01 * Math.PI) * 0.012;
            const offset = (side === 0 ? 1 : -1) * (armWidth / 2 + padding) + (side === 1 ? back * (horizontal + vertical) * 0.005 : 0);
            point.addScaledVector(normal, offset);
            point.x = Math.max(-width / 2, Math.min(width / 2, point.x));
            point.z = Math.max(-depth / 2, Math.min(depth / 2, point.z));
            point.y = Math.min(height - 0.0016, point.y);
          } else point.addScaledVector(normal, Math.sin(v / rows * Math.PI) * 0.012 - side * 0.036);
          positions.push(point.x, point.y, point.z);
          uv.push(u / segments, v / rows);
        }
      }
    }
    for (let side = 0; side < 2; side++) {
      for (let u = 0; u < segments; u++) for (let v = 0; v < rows; v++) {
        const a = side * layer + u * stride + v;
        const b = a + stride;
        if (side === 0) indices.push(a, a + 1, b, b, a + 1, b + 1);
        else indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    for (let u = 0; u < segments; u++) {
      const a = u * stride + rows;
      const b = a + stride;
      indices.push(a, a + layer, b, b, a + layer, b + layer);
      const lower = u * stride;
      indices.push(lower, lower + stride, lower + layer, lower + stride, lower + stride + layer, lower + layer);
    }
    for (const u of [0, segments]) for (let v = 0; v < rows; v++) {
      const a = u * stride + v;
      if (u === 0) indices.push(a, a + layer, a + 1, a + 1, a + layer, a + layer + 1);
      else indices.push(a, a + 1, a + layer, a + 1, a + layer + 1, a + layer);
    }
    const shell = new BufferGeometry();
    shell.setAttribute("position", new Float32BufferAttribute(positions, 3));
    shell.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    shell.setIndex(indices);
    shell.computeVertexNormals();
    const seams: BufferGeometry[] = [];
    if (kaleo) {
      const surfacePoint = (u: number, v: number, side: 0 | 1) => {
        const top = curve.getPoint(u);
        const tangent = curve.getTangent(u);
        const normal = new Vector3(tangent.z, 0, -tangent.x).normalize();
        const bottom = new Vector3(top.x * 0.86, baseHeight + 0.035, top.z * 0.76 + 0.025);
        const point = bottom.lerp(top, v);
        const back = Math.exp(-Math.pow((u - 0.5) / 0.26, 8));
        const horizontal = Math.exp(-Math.pow((v - 0.53 - 0.25 * Math.abs(u - 0.5)) / 0.018, 2));
        const vertical = (Math.exp(-Math.pow((u - 0.40) / 0.014, 2)) + Math.exp(-Math.pow((u - 0.60) / 0.014, 2))) * Math.min(1, Math.max(0, v / 0.05));
        const padding = Math.sin(v * Math.PI) * 0.012;
        const offset = (side === 0 ? 1 : -1) * (armWidth / 2 + padding) + (side === 1 ? back * (horizontal + vertical) * 0.005 : 0);
        point.addScaledVector(normal, offset + (side === 0 ? 0.0015 : -0.0015));
        point.x = Math.max(-width / 2, Math.min(width / 2, point.x));
        point.z = Math.max(-depth / 2, Math.min(depth / 2, point.z));
        point.y = Math.min(height - 0.0016, point.y);
        return point;
      };
      const samples = (from: number, to: number, count: number) =>
        Array.from({ length: count }, (_, index) => from + (to - from) * index / (count - 1));
      const addSeam = (name: string, values: [number, number][], side: 0 | 1) => {
        const line = new CatmullRomCurve3(values.map(([u, v]) => surfacePoint(u, v, side)));
        const source = new TubeGeometry(line, Math.max(32, values.length * 2), 0.00125, 6, false);
        const geometry = metricFabric ? createMetricChairFabricGeometry(source) : source;
        if (metricFabric) source.dispose();
        geometry.name = name;
        seams.push(geometry);
      };
      const seamHeight = (u: number) => 0.53 + 0.25 * Math.abs(u - 0.5);
      addSeam("kaleo-front-horizontal-stitch", samples(0.36, 0.64, 32).map(u => [u, seamHeight(u)]), 1);
      for (const u of [0.40, 0.60]) {
        addSeam(`kaleo-front-panel-stitch-${u.toFixed(2)}`, samples(0.05, 0.98, 36).map(v => [u, v]), 1);
      }
      addSeam("kaleo-back-centre-stitch", samples(0.05, 0.98, 36).map(v => [0.5, v]), 0);
    }

    const rim = new TubeGeometry(curve, 72, kaleo ? 0.0065 : 0.0016, kaleo ? 8 : 6, false);
    if (!metricFabric) return { shell, rim, seams };
    const mapped = { shell: createMetricChairFabricGeometry(shell), rim: createMetricChairFabricGeometry(rim), seams };
    shell.dispose(); rim.dispose();
    return mapped;
  }, [width, depth, height, seatHeight, armHeight, metricFabric, woltu, kaleo, armWidth, baseHeight, cushionThickness, backrestHeight]);
  useEffect(() => {
    if (metricFabric) return () => { shell.dispose(); rim.dispose(); seams.forEach((geometry) => geometry.dispose()); };
  }, [shell, rim, seams, metricFabric]);
  const fabric = getPlannerMaterial(materialId);
  const seamMaterial = useMemo(() => kaleo ? fabric.clone() : null, [fabric, kaleo]);
  useEffect(() => () => seamMaterial?.dispose(), [seamMaterial]);
  return <group>
    <mesh name={woltu ? "woltu-upholstered-shell" : kaleo ? "kaleo-upholstered-shell" : undefined} geometry={shell} castShadow receiveShadow dispose={metricFabric ? null : undefined}><primitive object={fabric} attach="material" /></mesh>
    <mesh geometry={rim} castShadow dispose={metricFabric ? null : undefined}><primitive object={fabric} attach="material" /></mesh>
    {seams.map((geometry) => <mesh key={geometry.name} name={geometry.name} geometry={geometry} material={seamMaterial!} castShadow receiveShadow dispose={metricFabric ? null : undefined} />)}


    {softSeat ? <SoftChairSeat width={seatWidth} depth={seatDepth} seatHeight={seatHeight} material={fabric} thickness={cushionThickness} name={woltu ? "woltu-seat-cushion" : undefined} /> :
      <RoundedBox args={[seatWidth, 0.055, seatDepth]} radius={0.025} smoothness={6} position={[0, seatHeight - 0.0275, 0.025]} castShadow receiveShadow><primitive object={fabric} attach="material" /></RoundedBox>}
    {kaleo ? <SoftChairSeat width={width - 0.03} depth={depth - 0.05} seatHeight={seatHeight - cushionThickness} material={fabric} thickness={seatHeight - cushionThickness - baseHeight} name="kaleo-lower-upholstery" /> : null}
    {channels && !woltu && !kaleo ? [-1, 1].map((side) => <ChairStitch key={side} points={[
      [side * seatWidth * 0.22, seatHeight + 0.045, -depth * 0.32],
      [side * seatWidth * 0.22, (height + seatHeight) / 2, -depth * 0.355],
      [side * seatWidth * 0.22, height - 0.035, -depth * 0.42],
    ]} materialId={materialId} metricFabric={metricFabric} />) : null}
    {!woltu && !kaleo ? <ChairStitch points={[
      [-seatWidth * 0.42, seatHeight + (height - seatHeight) * 0.55, -depth * 0.33],
      [0, seatHeight + (height - seatHeight) * 0.48, -depth * 0.365],
      [seatWidth * 0.42, seatHeight + (height - seatHeight) * 0.55, -depth * 0.33],
    ]} materialId={materialId} metricFabric={metricFabric} /> : null}
  </group>;
}



function ChairStitch({ points, materialId, metricFabric = false }: { points: [number, number, number][]; materialId: string; metricFabric?: boolean }) {
  const geometry = useMemo(() => {
    const source = new TubeGeometry(new CatmullRomCurve3(points.map((point) => new Vector3(...point))), 24, 0.0011, 5, false);
    if (!metricFabric) return source;
    const mapped = createMetricChairFabricGeometry(source);
    source.dispose();
    return mapped;
  }, [points, metricFabric]);
  useEffect(() => {
    if (metricFabric) return () => geometry.dispose();
  }, [geometry, metricFabric]);
  return <mesh geometry={geometry} dispose={metricFabric ? null : undefined}><primitive object={getPlannerMaterial(materialId)} attach="material" /></mesh>;
}



function KaleoDiscBase({ footSpan, baseHeight }: { footSpan: number; baseHeight: number }) {
  const radius = footSpan / 2;
  const geometry = useMemo(() => new LatheGeometry([
    new Vector2(0, 0), new Vector2(radius - 0.004, 0), new Vector2(radius, 0.005),
    new Vector2(radius - 0.003, 0.011), new Vector2(radius * 0.83, 0.025),
    new Vector2(radius * 0.50, 0.048), new Vector2(0.055, 0.073),
    new Vector2(0.029, 0.084), new Vector2(0.026, 0.092),
    new Vector2(0.026, baseHeight - 0.022), new Vector2(0.070, baseHeight - 0.018),
    new Vector2(0.070, baseHeight), new Vector2(0, baseHeight),
  ], 96), [radius, baseHeight]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh name="kaleo-powder-coated-disc" geometry={geometry} castShadow receiveShadow dispose={null}>
    <primitive object={getPlannerMaterial("metal-kaleo-black")} attach="material" />
  </mesh>;
}


function WoltuSwivelBase({ seatHeight, footSpan, cushionThickness }: { seatHeight: number; footSpan: number; cushionThickness: number }) {
  const black = getPlannerMaterial("metal-black");
  const taperedLeg = useMemo(() => {
    const geometry = SHARED_BOX.clone();
    const position = geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      const taper = position.getY(i) < 0 ? 0.56 : 1;
      position.setXYZ(i, position.getX(i) * taper, position.getY(i), position.getZ(i) * taper);
    }
    geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere();
    return geometry;
  }, []);
  useEffect(() => () => taperedLeg.dispose(), [taperedLeg]);
  const seatBottom = seatHeight - cushionThickness;
  const foot = footSpan / 2 - 0.012;
  return <group name="woltu-swivel-base">
    <mesh name="woltu-swivel-housing" position={[0, seatBottom - 0.038, 0]} scale={[0.085, 0.075, 0.085]} geometry={SHARED_BOX} castShadow><primitive object={black} attach="material" /></mesh>
    <mesh name="woltu-seat-mounting-plate" position={[0, seatBottom - 0.005, 0]} scale={[0.145, 0.012, 0.12]} geometry={SHARED_BOX} castShadow><primitive object={black} attach="material" /></mesh>
    {[-1, 1].flatMap((x) => [-1, 1].map((z) => {
      const top = new Vector3(x * 0.032, seatBottom - 0.056, z * 0.032);
      const bottom = new Vector3(x * foot, 0.019, z * foot);
      const direction = top.clone().sub(bottom);
      const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize());
      return <group key={x + ":" + z} name={"woltu-leg-" + x + "-" + z}>
        <mesh name="woltu-tapered-leg" geometry={taperedLeg} position={top.clone().add(bottom).multiplyScalar(0.5)} quaternion={rotation} scale={[0.043, direction.length(), 0.024]} castShadow receiveShadow dispose={null}><primitive object={black} attach="material" /></mesh>
        <mesh position={[x * foot, 0.006, z * foot]} scale={[0.024, 0.012, 0.024]} geometry={SHARED_BOX} castShadow receiveShadow><primitive object={black} attach="material" /></mesh>
      </group>;
    }))}
  </group>;
}

export function ComparisonChair({ variant, materialId }: { variant: ComparisonChairVariant; materialId: string }) {
  const id = variant === "woltu-chenille" ? "chair-aliexpress-woltu-1005013095870024" : variant === "kaleo" ? "chair-kaleo-chenille-beige" : variant === "amber" ? "chair-amber-chenille-beige" : variant === "temu-swivel" ? "chair-temu-swivel-upholstered" : variant === "velvet-swivel" ? "chair-temu-velvet-swivel-arm" : "chair-temu-faux-leather-metal";
  const model = getChairModelForCatalogId(id)!;
  const width = model.sizeCm.width / 100;
  const depth = model.sizeCm.depth / 100;
  const height = model.sizeCm.height / 100;
  const seatHeight = model.seatCm.height / 100;
  const armless = variant === "faux-leather";
  const woltu = variant === "woltu-chenille";
  const armHeight = armless ? seatHeight + 0.035 : (model.armHeightCm ? model.armHeightCm / 100 : seatHeight + 0.18);
  return <group name={woltu ? "woltu-chenille-dining-chair" : undefined} scale={[1 / width, 1 / height, 1 / depth]}>
    <ChairUpholstery width={width} depth={depth} height={height} seatHeight={seatHeight} seatWidth={model.seatCm.width / 100} seatDepth={model.seatCm.depth / 100} armHeight={armHeight} materialId={materialId} channels={variant !== "amber" && !armless} softSeat={woltu || variant === "kaleo" || variant === "amber"} metricFabric={woltu || variant === "kaleo" || variant === "amber"} woltu={woltu} kaleo={variant === "kaleo"} armWidth={(model.armWidthCm ?? 5.5) / 100} baseHeight={(model.baseHeightCm ?? 39) / 100} cushionThickness={(model.cushionThicknessCm ?? 5.5) / 100} backrestHeight={(model.backrestHeightCm ?? 34) / 100} />
    {woltu ? <WoltuSwivelBase seatHeight={seatHeight} footSpan={(model.footSpanCm ?? 52) / 100} cushionThickness={(model.cushionThicknessCm ?? 7) / 100} /> : variant === "kaleo" ? <KaleoDiscBase footSpan={(model.footSpanCm ?? 50) / 100} baseHeight={(model.baseHeightCm ?? 39) / 100} /> : variant === "amber" ? <group>
      <FurnitureBeam start={[0, 0.035, 0]} end={[0, seatHeight - 0.055, 0]} width={0.046} round />
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) => <FurnitureBeam key={angle} start={[0, 0.04, 0]} end={[Math.cos(angle) * width * 0.49, 0.018, Math.sin(angle) * depth * 0.49]} width={0.026} depth={0.034} />)}
    </group> : <group>
      {model.swivel ? <mesh position={[0, seatHeight - 0.075, 0]} scale={[0.075, 0.08, 0.075]} geometry={SHARED_CYLINDER} castShadow><primitive object={getPlannerMaterial("metal-black")} attach="material" /></mesh> : null}
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <group key={`${x}-${z}`}>
        <FurnitureBeam start={[x * (armless ? width * 0.31 : 0.055), seatHeight - 0.06, z * (armless ? depth * 0.30 : 0.05)]} end={[x * width * 0.46, 0.015, z * depth * 0.43]} width={variant === "temu-swivel" ? 0.027 : 0.025} depth={variant === "temu-swivel" ? 0.027 : 0.018} round={variant === "temu-swivel"} />
        {variant === "temu-swivel" ? <FurnitureBeam start={[x * 0.035, seatHeight - 0.09, z * 0.025]} end={[x * width * 0.36, 0.12, z * depth * 0.34]} width={0.006} round /> : null}
      </group>))}
    </group>}
  </group>;
}
