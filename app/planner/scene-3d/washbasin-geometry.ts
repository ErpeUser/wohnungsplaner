import { BufferGeometry, Float32BufferAttribute } from "three";

/** Approximate the photographed sanitary ware, preserving the existing plan envelope.
 * The back edge is -Z (faucet deck), the front edge +Z (room). */
export function washbasinInterior(width: number, height: number, depth: number) {
  const top = height / 2;
  const floorY = -top + height * 0.26;
  const openingW = width * 0.86;
  const openingD = depth * 0.65;
  const openingZ = depth * 0.065;
  const roll = Math.min(0.004, height * 0.025, depth * 0.015);
  const overflowY = top - height * 0.23;
  // Interpolate the actual inner rear wall between its first two sloped rings.
  const a = { y: top - height * 0.12, z: depth * 0.07 - openingD * 0.95 / 2 };
  const b = { y: floorY + height * 0.24, z: depth * 0.085 - openingD * 0.72 / 2 };
  const slope = (b.z - a.z) / (b.y - a.y);
  const overflowZ = a.z + (overflowY - a.y) * slope + 0.002;
  return {
    floorY, openingW, openingD, openingZ, roll, drainZ: depth * 0.09,
    faucetZ: -depth * 0.395, overflowY, overflowZ, overflowRotation: Math.PI / 2 + Math.atan(slope),
  };
}

type Ring = { w: number; d: number; r: number; y: number; z: number };

/** Closed outer ceramic shell with an open, smoothly curved inner bowl.
 * No glass, transparent cap, or top polygon spans the opening. */
export function createWashbasinGeometry(width: number, height: number, depth: number) {
  const { floorY, openingW, openingD, openingZ, roll } = washbasinInterior(width, height, depth);
  const top = height / 2;
  const outerR = Math.min(0.026, width * 0.06, depth * 0.09);
  const innerR = Math.min(0.065, openingW * 0.17, openingD * 0.28);
  const rings: Ring[] = [
    { w: width * 0.85, d: depth * 0.77, r: outerR, y: -top, z: depth * 0.015 },
    { w: width * 0.93, d: depth * 0.87, r: outerR, y: -top + height * 0.13, z: depth * 0.012 },
    { w: width * 0.987, d: depth * 0.985, r: outerR, y: top - height * 0.28, z: 0 },
    { w: width, d: depth, r: outerR, y: top - roll, z: 0 },
    { w: width - 2 * roll, d: depth - 2 * roll, r: outerR, y: top, z: 0 },
    { w: openingW + 2 * roll, d: openingD + 2 * roll, r: innerR, y: top, z: openingZ },
    { w: openingW, d: openingD, r: innerR, y: top - roll, z: openingZ },
    { w: openingW * 0.96, d: openingD * 0.95, r: innerR * 0.98, y: top - height * 0.12, z: depth * 0.07 },
    { w: openingW * 0.80, d: openingD * 0.72, r: innerR * 0.86, y: floorY + height * 0.24, z: depth * 0.085 },
    { w: openingW * 0.68, d: openingD * 0.58, r: innerR * 0.72, y: floorY + height * 0.06, z: depth * 0.09 },
    { w: openingW * 0.65, d: openingD * 0.55, r: innerR * 0.68, y: floorY, z: depth * 0.09 },
  ];
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  const arcSegments = 12, count = 4 * (arcSegments + 1);
  function vertex(x: number, y: number, z: number) {
    positions.push(x, y, z);
    uvs.push(x / width + 0.5, z / depth + 0.5);
  }
  for (const ring of rings) {
    const radius = Math.min(ring.r, ring.w / 2, ring.d / 2);
    const centers = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (let corner = 0; corner < 4; corner++) {
      const [sx, sz] = centers[corner];
      for (let step = 0; step <= arcSegments; step++) {
        const angle = corner * Math.PI / 2 + step / arcSegments * Math.PI / 2;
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
      indices.push(a, b, d, b, c, d);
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
