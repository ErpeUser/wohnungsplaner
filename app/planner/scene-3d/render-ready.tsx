"use client";

import { useProgress } from "@react-three/drei";
import { addAfterEffect, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { PLANNER_TEXTURE_READY_EVENT } from "./materials.ts";

/** Reports an actual settled WebGL render, never just that a canvas mounted. */
export function RenderReady({ renderKey }: { renderKey: string }) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const active = useProgress((state) => state.active);
  const errors = useProgress((state) => state.errors);
  const frames = useRef(0);
  const ready = useRef(false);
  const renderedFrame = useRef(gl.info.render.frame);

  useEffect(() => {
    const canvas = gl.domElement;
    const reset = () => {
      frames.current = 0;
      ready.current = false;
      renderedFrame.current = gl.info.render.frame;
      canvas.setAttribute("data-render-ready", "false");
      canvas.setAttribute("data-render-key", renderKey);
      invalidate();
    };
    const lost = () => {
      ready.current = false;
      canvas.setAttribute("data-render-ready", "false");
      canvas.setAttribute("data-render-error", "webglcontextlost");
    };
    reset();
    canvas.addEventListener("webglcontextlost", lost);
    window.addEventListener(PLANNER_TEXTURE_READY_EVENT, reset);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      window.removeEventListener(PLANNER_TEXTURE_READY_EVENT, reset);
      canvas.setAttribute("data-render-ready", "false");
    };
  }, [gl, invalidate, renderKey]);

  // useFrame runs before gl.render. Only the after-render phase can confirm
  // that this canvas produced a new frame rather than retaining its old image.
  useEffect(() => addAfterEffect(() => {
    if (ready.current || gl.info.render.frame === renderedFrame.current) return;
    renderedFrame.current = gl.info.render.frame;
    if (active || errors.length || gl.getContext().isContextLost()) {
      frames.current = 0;
      return;
    }
    frames.current += 1;
    if (frames.current >= 4 && gl.info.render.calls > 0) {
      gl.domElement.removeAttribute("data-render-error");
      gl.domElement.setAttribute("data-render-ready", "true");
      gl.domElement.setAttribute("data-render-key", renderKey);
      ready.current = true;
      gl.domElement.dispatchEvent(new CustomEvent("planner:render-ready", { bubbles: true }));
    }
  }), [active, errors, gl, renderKey]);

  useFrame(() => {
    if (ready.current) return;
    if (errors.length || gl.getContext().isContextLost()) {
      gl.domElement.setAttribute("data-render-error", errors.join("; ") || "webglcontextlost");
      return;
    }
    if (active) frames.current = 0;
    invalidate();
  });
  return null;
}
