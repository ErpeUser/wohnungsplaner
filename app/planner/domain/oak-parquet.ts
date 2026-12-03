/**
 * Photo-calibrated narrow strip oak parquet, shared by Zimmer 1, Wohnküche
 * and Zimmer 2. Only sampled colour statistics and visual proportions are
 * retained from the private reference photos, never source-image pixels.
 *
 * The 52.5 mm stave pitch is the previous planner estimate, not a measured
 * dimension. The photos show irregular short strips, fine longitudinal
 * pores, occasional medullary rays and a light natural-oak palette with a subtle extra honey-orange warmth.
 * This shared atlas is used by both the 2D plan and the 3D room renderer.
 * The room photographs show the long direction towards the east window
 * walls (world X); the short stave pitch is therefore along world Z.
 */
export const OAK_PARQUET = {
  materialId: "parquet-oak-narrow",
  staveWidth: 0.0525,
  atlasWidth: 3.2,
  atlasDepth: 1.68,
  width: 2048,
  height: 1024,
  planColor: "#967b66",
} as const;

const STAVES = 32;
const PIXELS_PER_STAVE = OAK_PARQUET.height / STAVES;
const PALETTE: readonly [number, number, number][] = [
  [155, 129, 102], [162, 138, 112], [149, 123, 99],
  [136, 110, 86], [174, 149, 122], [162, 135, 106],
  [150, 125, 103], [143, 114, 89], [181, 159, 133],
  [157, 130, 107], [147, 122, 98], [159, 133, 108],
];

function random(seed: number) {
  let n = seed >>> 0;
  return () => {
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    return (n >>> 0) / 4294967296;
  };
}

function smoothSample(profile: Float32Array, x: number) {
  const pos = ((x % profile.length) + profile.length) % profile.length;
  const i = Math.floor(pos);
  const a = pos - i;
  const t = a * a * (3 - 2 * a);
  return profile[i] * (1 - t) + profile[(i + 1) % profile.length] * t;
}

type StavePiece = {
  start: number;
  length: number;
  color: readonly [number, number, number];
  coarse: Float32Array;
  fine: Float32Array;
  phase: number;
  curvature: number;
  tilt: number;
  knot: { x: number; t: number; strength: number } | null;
  seed: number;
};

type Stave = { offset: number; pieces: StavePiece[] };

function createStaves(): Stave[] {
  const rng = random(0x5c2a9f13);
  return Array.from({ length: STAVES }, () => {
    const count = 7 + Math.floor(rng() * 4);
    const weights = Array.from({ length: count }, () => 0.62 + rng() * 1.05);
    const total = weights.reduce((sum, n) => sum + n, 0);
    let start = 0;
    const pieces = weights.map((weight, i): StavePiece => {
      // The final segment closes the circular repeat exactly; each row's
      // independent phase prevents a transverse tile seam.
      const end = i === count - 1 ? OAK_PARQUET.width : start + Math.round(OAK_PARQUET.width * weight / total);
      const base = PALETTE[Math.floor(rng() * PALETTE.length)];
      const shift = (rng() - 0.5) * 10;
      const color = [base[0] + shift - 7, base[1] + shift - 7, base[2] + shift - 6] as const;
      const coarse = Float32Array.from({ length: 64 }, () => (rng() - 0.5) * 15);
      const fine = Float32Array.from({ length: 128 }, () => {
        const pore = rng();
        return pore < 0.27 ? -5 - rng() * 17 : (rng() - 0.4) * 9;
      });
      const piece = {
        start, length: end - start, color, coarse, fine,
        phase: rng() * Math.PI * 2,
        curvature: 0.35 + rng() * 2.4,
        tilt: (rng() - 0.5) * 6,
        knot: rng() < 0.055 ? { x: 7 + rng() * 18, t: 0.2 + rng() * 0.6, strength: 0.6 + rng() * 0.4 } : null,
        seed: 1 + Math.floor(rng() * 0x7ffffffe),
      };
      start = end;
      return piece;
    });
    return { offset: Math.floor(rng() * OAK_PARQUET.width), pieces };
  });
}

/** Geometric layout in metres, including the wraparound offset per stave. */
export function oakParquetStaveLayout() {
  return createStaves().map(stave => ({
    offset: stave.offset / OAK_PARQUET.width * OAK_PARQUET.atlasWidth,
    lengths: stave.pieces.map(piece => piece.length / OAK_PARQUET.width * OAK_PARQUET.atlasWidth),
  }));
}

export type OakParquetRaster = {
  width: number;
  height: number;
  rgba: Uint8Array;
};

let raster: OakParquetRaster | undefined;
const byte = (value: number) => Math.max(0, Math.min(255, Math.round(value)));

/** A single cached, deterministic atlas in plan coordinates (+X, +Z). */
export function getOakParquetRaster(): OakParquetRaster {
  if (raster) return raster;
  const { width, height } = OAK_PARQUET;
  const rgba = new Uint8Array(width * height * 4);
  const staves = createStaves();
  for (let column = 0; column < STAVES; column++) {
    const stave = staves[column];
    const z0 = column * PIXELS_PER_STAVE;
    for (const piece of stave.pieces) {
      const rng = random(piece.seed);
      for (let py = 0; py < piece.length; py++) {
        const t = py / piece.length;
        const x = (piece.start + py - stave.offset + width) % width;
        const bend = piece.curvature * Math.sin(t * 4.8 + piece.phase)
          + 0.65 * Math.sin(t * 13 + piece.phase * 2) + piece.tilt * (t - 0.5);
        // Longitudinal variation stays gentle; end joints are not grooves.
        const streak = Math.sin(t * 5 + piece.phase) * 1.9;
        const ray = rng() < 0.085;
        const rayCenter = rng() * PIXELS_PER_STAVE;
        const rayWidth = 0.6 + rng() * 2.4;
        for (let px = 0; px < PIXELS_PER_STAVE; px++) {
          const u = px + 0.5;
          let warped = u + bend * (0.65 + 0.35 * Math.sin(u * 0.18 + piece.phase));
          let knotShade = 0;
          if (piece.knot) {
            const dx = (u - piece.knot.x) / 3.3;
            const dy = (t - piece.knot.t) / 0.035;
            const distance = dx * dx + dy * dy;
            const influence = Math.exp(-distance * 0.14);
            warped += Math.sign(dx) * influence * 2.6;
            knotShade = piece.knot.strength * (Math.exp(-distance * 1.8) * -51
              - Math.exp(-distance * 0.4) * (4 + 8 * Math.cos(Math.sqrt(distance) * 5)));
          }
          const longGrain = smoothSample(piece.coarse, warped * 0.71);
          const pores = smoothSample(piece.fine, warped * 2.6 + 0.32 * Math.sin(t * 18 + piece.phase));
          const micro = (rng() - 0.5) * 3.8;
          const rayFleck = ray ? Math.max(0, 1 - Math.abs(u - rayCenter) / rayWidth) * 9 : 0;
          const seam = (px === 0 ? -12 : px === PIXELS_PER_STAVE - 1 ? -2.5 : 0)
            + (py === 0 ? -13 : py === piece.length - 1 ? -2 : 0);
          const value = longGrain + pores + streak + micro + rayFleck + knotShade + seam + 2;
          const offset = ((z0 + px) * width + x) * 4;
          rgba[offset] = byte(piece.color[0] + value);
          rgba[offset + 1] = byte(piece.color[1] + value * 0.96);
          rgba[offset + 2] = byte(piece.color[2] + value * 0.87);
          rgba[offset + 3] = 255;
        }
      }
    }
  }
  raster = { width, height, rgba };
  return raster;
}

/** ShapeGeometry uses UV=(x,-z), unlike the plan's (x,+z). */
export function oakParquetThreePixels() {
  const { width, height, rgba } = getOakParquetRaster();
  const flipped = new Uint8Array(rgba.length);
  const stride = width * 4;
  for (let y = 0; y < height; y++) {
    flipped.set(rgba.subarray(y * stride, (y + 1) * stride), (height - 1 - y) * stride);
  }
  return flipped;
}
