import { getOakParquetRaster } from "../domain/oak-parquet.ts";

let canvas: HTMLCanvasElement | undefined;

/** Exact same world-coordinate raster as the 3D floor. No image request or
 * private photo; the fallback flat colour is used during SSR. */
export function getOakParquetPlanCanvas(): HTMLCanvasElement | undefined {
  if (canvas) return canvas;
  if (typeof document === "undefined") return undefined;
  const candidate = document.createElement("canvas");
  const { width, height, rgba } = getOakParquetRaster();
  candidate.width = width;
  candidate.height = height;
  const context = candidate.getContext("2d");
  if (!context) return undefined;
  const data = context.createImageData(width, height);
  data.data.set(rgba);
  context.putImageData(data, 0, 0);
  canvas = candidate;
  return canvas;
}
