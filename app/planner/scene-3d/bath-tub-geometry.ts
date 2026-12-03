import { BufferGeometry, Float32BufferAttribute } from "three";

/** Visual interior dimensions derived from the existing exterior. No manufacturer
 * drawing is available; preserve the plan's documented width, length and height. */
export function bathTubInterior(width: number, height: number, depth: number) {
  const lip = Math.min(0.055, width * 0.10, depth * 0.08);
  const floorY = -height / 2 + Math.min(0.125, height * 0.24);
  const drainZ = depth * 0.27;
  const overflowY = height / 2 - Math.min(0.115, height * 0.22);
  // Match the exact straight section of the inner end wall below the rolled rim.
  const top = height / 2;
  const roll = Math.min(0.006, lip / 6, height * 0.025);
  const levels = [
    { y: top - roll, z: depth / 2 - lip },
    { y: top - height * 0.17, z: depth / 2 - lip - depth * (0.055 / 2 - 0.013) },
    { y: floorY + height * 0.14, z: depth / 2 - lip - depth * (0.18 / 2 - 0.048) },
  ];
  const segment = overflowY >= levels[1].y ? 0 : 1;
  const a = levels[segment], b = levels[segment + 1];
  const slope = (a.z - b.z) / Math.max(0.00001, a.y - b.y);
  const overflowZ = a.z + (overflowY - a.y) * slope - 0.0025;
  return { lip, floorY, drainZ, overflowY, overflowZ, overflowRotation: Math.PI / 2 + Math.atan(slope) };
}

type Ring = { w: number; d: number; r: number; y: number; z: number };
const arcSegments = 12;

/** Rounded rectangular cross sections, smoothly joined from the bottom of the
 * outer shell, over the rolled rim, down the sloped interior to the basin floor.
 * There is intentionally no polygon covering the opening at rim height. */
export function createBathTubGeometry(width: number, height: number, depth: number) {
  const { lip, floorY } = bathTubInterior(width, height, depth);
  const top = height / 2;
  const corner = Math.min(0.035, width * 0.08, depth * 0.08);
  const innerW = width - 2 * lip, innerD = depth - 2 * lip;
  const innerR = Math.min(0.135, innerW * 0.25, innerD * 0.20);
  const roll = Math.min(0.006, lip / 6, height * 0.025);
  const rings: Ring[] = [
    { w: width * 0.68, d: depth * 0.65, r: innerR * 0.70, y: -top + height * 0.12, z: depth * 0.07 },
    { w: width * 0.76, d: depth * 0.78, r: innerR * 0.72, y: -top + height * 0.20, z: depth * 0.055 },
    { w: width - 2 * roll, d: depth - 2 * roll, r: corner, y: top - height * 0.075, z: 0 },
    { w: width, d: depth, r: corner, y: top - roll, z: 0 },
    { w: width - 2 * roll, d: depth - 2 * roll, r: corner, y: top, z: 0 },
    { w: innerW + 2 * roll, d: innerD + 2 * roll, r: innerR, y: top, z: 0 },
    { w: innerW, d: innerD, r: innerR, y: top - roll, z: 0 },
    { w: innerW - width * 0.035, d: innerD - depth * 0.055, r: innerR * 0.94, y: top - height * 0.17, z: depth * 0.013 },
    { w: innerW - width * 0.11, d: innerD - depth * 0.18, r: innerR * 0.86, y: floorY + height * 0.14, z: depth * 0.048 },
    { w: innerW - width * 0.14, d: innerD - depth * 0.23, r: innerR * 0.72, y: floorY + height * 0.035, z: depth * 0.060 },
    { w: innerW - width * 0.17, d: innerD - depth * 0.26, r: innerR * 0.66, y: floorY, z: depth * 0.065 },
  ];
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  const count = 4 * (arcSegments + 1);
  function vertex(x: number, y: number, z: number) {
    positions.push(x, y, z);
    uvs.push(x / width + 0.5, z / depth + 0.5);
  }
  for (const ring of rings) {
    const radius = Math.min(ring.r, ring.w / 2, ring.d / 2);
    const centers = [[1,1],[-1,1],[-1,-1],[1,-1]];
    for (let cornerIndex = 0; cornerIndex < 4; cornerIndex++) {
      const [sx, sz] = centers[cornerIndex];
      for (let step = 0; step <= arcSegments; step++) {
        const angle = cornerIndex * Math.PI / 2 + step / arcSegments * Math.PI / 2;
        vertex(sx * (ring.w / 2 - radius) + radius * Math.cos(angle), ring.y,
          ring.z + sz * (ring.d / 2 - radius) + radius * Math.sin(angle));
      }
    }
  }
  for (let row = 0; row < rings.length - 1; row++) {
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      const a = row * count + i, b = (row + 1) * count + i;
      const c = (row + 1) * count + next, d = row * count + next;
      indices.push(a,b,d,b,c,d);
    }
  }
  const floorCenter = positions.length / 3;
  vertex(0, floorY, rings[rings.length - 1].z);
  const last = (rings.length - 1) * count;
  for (let i = 0; i < count; i++) indices.push(last + i, floorCenter, last + (i + 1) % count);
  const bottomCenter = positions.length / 3;
  vertex(0, rings[0].y, rings[0].z);
  for (let i = 0; i < count; i++) indices.push(i, (i + 1) % count, bottomCenter);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}
