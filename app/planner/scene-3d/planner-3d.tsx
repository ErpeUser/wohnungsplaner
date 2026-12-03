"use client";

import { Canvas, useThree, type RootState } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ACESFilmicToneMapping, SRGBColorSpace } from "three";

import type { PlannerDocumentV3, Point2 } from "../domain/types.ts";
import { loadPlannerAssetManifest, setPlannerAssetManifest } from "../catalog/asset-manifest.ts";
import { setPlannerLiveAssetUrls } from "../catalog/asset-url.ts";
import { PlannerArchitecture } from "./architecture.tsx";
import { CameraController, createOrbitPose, dispatchWalkCommand, orbitFovForRoom, type CameraMode } from "./camera-controller.tsx";
import { Furniture3D } from "./furniture.tsx";
import { RenderReady } from "./render-ready.tsx";
import { PlannerLighting } from "./lighting.tsx";
import { PLANNER_TEXTURE_READY_EVENT } from "./materials.ts";
import {
  chooseQualityTier,
  detectThreeSupport,
  qualitySettings,
  type QualityTier,
  type ThreeSupport,
} from "./quality.ts";
import { createSceneModel, derivePerspectiveCutaway, type PerspectiveCutaway } from "./scene-model.ts";

const EMPTY_CUTAWAY: PerspectiveCutaway = {
  hiddenWallIds: [],
  hiddenOpeningIds: [],
  hiddenObjectIds: [],
  hiddenFixtureIds: [],
};

export type Planner3DProps = {
  document: PlannerDocumentV3;
  activeRoomId: string | null;
  selectionId: string | null;
  temporarilyHiddenIds?: ReadonlySet<string>;
  onSelect(id: string | null): void;
  onReturn2D(): void;
  onToggleDoor?(openingId: string): void;
  cameraMode?: CameraMode;
  quality?: QualityTier;
  supportOverride?: ThreeSupport;
};

export function Planner3D({
  document,
  activeRoomId,
  selectionId,
  temporarilyHiddenIds,
  onSelect,
  onReturn2D,
  onToggleDoor,
  cameraMode = "orbit",
  quality: qualityOverride,
  supportOverride,
}: Planner3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [, setLiveAssetVersion] = useState(0);
  const reducedMotion = useReducedMotion();
  const support = useMemo(() => supportOverride ?? detectThreeSupport(), [supportOverride]);
  const tier = useMemo(() => qualityOverride ?? chooseQualityTier(), [qualityOverride]);
  const quality = useMemo(() => qualitySettings(tier), [tier]);
  const scene = useMemo(() => createSceneModel(document, activeRoomId), [activeRoomId, document]);
  const visibilityKey = useMemo(() => JSON.stringify([...(temporarilyHiddenIds ?? [])].sort()), [temporarilyHiddenIds]);
  const orbitPose = useMemo(() => createOrbitPose(scene, activeRoomId), [activeRoomId, scene]);
  const initialOrbitX = orbitPose.position[0];
  const initialOrbitZ = orbitPose.position[2];
  // Autosave and object updates rebuild the scene without moving the real
  // camera. Keep the cutaway camera stable until the start position changes.
  const initialOrbitCamera = useMemo<Point2>(() => ({
    x: initialOrbitX,
    z: initialOrbitZ,
  }), [initialOrbitX, initialOrbitZ]);
  const [orbitCamera, setOrbitCamera] = useState<Point2>(initialOrbitCamera);
  const [automaticCutaway, setAutomaticCutaway] = useState(true);
  const cutawayAvailable = Boolean(activeRoomId) && activeRoomId !== "balkon" && cameraMode === "orbit";
  const cutawayEnabled = cutawayAvailable && automaticCutaway;
  const cutaway = useMemo(
    () => cutawayEnabled ? derivePerspectiveCutaway(scene, orbitCamera, selectionId) : EMPTY_CUTAWAY,
    [cutawayEnabled, orbitCamera, scene, selectionId],
  );

  useEffect(() => {
    let cancelled = false;
    void loadPlannerAssetManifest().then((manifest) => {
      if (cancelled) return;
      setPlannerAssetManifest(manifest);
      setPlannerLiveAssetUrls(manifest.assets);
      setLiveAssetVersion((version) => version + 1);
    });
    return () => { cancelled = true; };
  }, []);
  const updateOrbitCamera = useCallback((next: Point2) => {
    setOrbitCamera((previous) => (
      Math.hypot(next.x - previous.x, next.z - previous.z) < 0.015 ? previous : next
    ));
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setOrbitCamera(initialOrbitCamera));
    return () => window.cancelAnimationFrame(frame);
  }, [initialOrbitCamera]);

  useEffect(() => {
    const canvas = hostRef.current?.querySelector("canvas");
    if (!canvas) return;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      setFailure(null);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    return () => {
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
    };
  }, [activeRoomId, support.supported]);

  const toggleFullscreen = useCallback(() => {
    const element = hostRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void }) | null;
    if (!element) return;
    const fullscreenDocument = globalThis.document;
    const current = fullscreenDocument.fullscreenElement
      ?? (fullscreenDocument as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement
      ?? null;
    if (current === element) {
      const exit = (fullscreenDocument as Document & { webkitExitFullscreen?: () => Promise<void> | void }).exitFullscreen
        ?? (fullscreenDocument as Document & { webkitExitFullscreen?: () => Promise<void> | void }).webkitExitFullscreen;
      if (exit) void Promise.resolve(exit.call(fullscreenDocument)).catch(() => undefined);
      return;
    }
    const request = element.requestFullscreen ?? element.webkitRequestFullscreen;
    if (request) void Promise.resolve(request.call(element)).catch(() => undefined);
  }, []);

  useEffect(() => {
    const sync = () => {
      const fullscreenDocument = globalThis.document;
      const current = fullscreenDocument.fullscreenElement
        ?? (fullscreenDocument as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement
        ?? null;
      setIsFullscreen(current === hostRef.current);
    };
    globalThis.document.addEventListener("fullscreenchange", sync);
    globalThis.document.addEventListener("webkitfullscreenchange", sync);
    sync();
    return () => {
      globalThis.document.removeEventListener("fullscreenchange", sync);
      globalThis.document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  if (!support.supported || failure) {
    return (
      <ThreeFallback
        message={failure ?? support.reason ?? "Die 3D-Ansicht ist auf diesem Gerät nicht verfügbar."}
        onReturn2D={onReturn2D}
      />
    );
  }

  return (
    <div ref={hostRef} className="planner-3d" data-quality={tier}>
      <Canvas
        key={activeRoomId ?? "all"}
        id="planner-3d-canvas"
        aria-label="3D-Planungsfläche"
        tabIndex={0}
        frameloop="demand"
        dpr={quality.dpr}
        shadows={quality.shadows ? "percentage" : false}
        camera={{
          position: orbitPose.position,
          fov: orbitFovForRoom(activeRoomId),
          near: 0.05,
          far: 80,
        }}
        gl={{
          antialias: tier !== "low",
          alpha: false,
          powerPreference: tier === "high" ? "high-performance" : "low-power",
        }}
        onCreated={(state) => {
          configureRenderer(state);
          state.gl.domElement.tabIndex = 0;
          state.gl.domElement.setAttribute("aria-label", "3D-Planungsfläche");
        }}
      >
        <PlannerTextureInvalidator />
        <PlannerContextRecovery />
        <color attach="background" args={[activeRoomId === "balkon" ? "#dbe9ed" : "#e4e2dc"]} />
        <Suspense fallback={null}>
          <PlannerLighting quality={quality} scene={scene} visibilityKey={visibilityKey} />
          <PlannerArchitecture
            scene={scene}
            selectionId={selectionId}
            temporarilyHiddenIds={temporarilyHiddenIds}
            onSelect={onSelect}
            onToggleDoor={onToggleDoor}
            cutaway={cutawayEnabled}
            walkthrough={cameraMode === "walk"}
            hiddenWallIds={cutaway.hiddenWallIds}
            hiddenOpeningIds={cutaway.hiddenOpeningIds}
            hiddenObjectIds={cutaway.hiddenObjectIds}
            hiddenFixtureIds={cutaway.hiddenFixtureIds}
          />
          <Furniture3D
            scene={scene}
            selectionId={selectionId}
            temporarilyHiddenIds={temporarilyHiddenIds}
            onSelect={onSelect}
            hiddenObjectIds={cutaway.hiddenObjectIds}
          />
          <RenderReady renderKey={`${activeRoomId ?? "all"}:${document.updatedAt}:${cameraMode}:${visibilityKey}`} />
        </Suspense>
        <CameraController
          document={document}
          scene={scene}
          mode={cameraMode}
          activeRoomId={activeRoomId}
          reducedMotion={reducedMotion}
          onOrbitCameraChange={updateOrbitCamera}
        />
      </Canvas>
      <FullscreenToolbar isFullscreen={isFullscreen} onToggle={toggleFullscreen} />
      <CameraOverlay
        mode={cameraMode}
        cutawayAvailable={cutawayAvailable}
        cutawayEnabled={cutawayEnabled}
        onToggleCutaway={() => setAutomaticCutaway((current) => !current)}
      />
      {contextLost ? (
        <div className="planner-3d__context-alert" role="alert">
          <strong>3D-Kontext wurde unterbrochen</strong>
          <span>Der Grafik-Kontext wurde unterbrochen. Deine Planung ist unverändert gespeichert.</span>
          <button type="button" onClick={onReturn2D}>Zu 2D</button>
        </div>
      ) : null}
      <div className="planner-3d__quality" aria-hidden="true">3D · {tier === "high" ? "Hoch" : tier === "balanced" ? "Ausgewogen" : "Effizient"}</div>
    </div>
  );
}

function FullscreenToolbar({ isFullscreen, onToggle }: { isFullscreen: boolean; onToggle(): void }) {
  return (
    <div className="planner-3d__topbar" role="toolbar" aria-label="3D-Ansicht">
      <span>{isFullscreen ? "3D · Vollbild" : "3D · Ansicht"}</span>
      <button
        type="button"
        aria-pressed={isFullscreen}
        aria-label={isFullscreen ? "Vollbild schließen" : "3D-Vollbild öffnen"}
        onClick={onToggle}
      >
        {isFullscreen ? "Vollbild schließen" : "Vollbild"}
      </button>
    </div>
  );
}

function PlannerTextureInvalidator() {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const redraw = () => invalidate();
    window.addEventListener(PLANNER_TEXTURE_READY_EVENT, redraw);
    return () => window.removeEventListener(PLANNER_TEXTURE_READY_EVENT, redraw);
  }, [invalidate]);

  return null;
}

function PlannerContextRecovery() {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    const redraw = () => invalidate();
    gl.domElement.addEventListener("webglcontextrestored", redraw);
    return () => gl.domElement.removeEventListener("webglcontextrestored", redraw);
  }, [gl, invalidate]);

  return null;
}

function CameraOverlay({
  mode,
  cutawayAvailable,
  cutawayEnabled,
  onToggleCutaway,
}: {
  mode: CameraMode;
  cutawayAvailable: boolean;
  cutawayEnabled: boolean;
  onToggleCutaway(): void;
}) {
  if (mode === "orbit") {
    return (
      <div className="planner-3d__camera planner-3d__camera--orbit" aria-label="3D-Ansicht steuern">
        <span className="planner-3d__camera-help">Ziehen zum Drehen · Zoom und Reset über die Bedienelemente</span>
        <button type="button" aria-label="3D verkleinern" onClick={() => dispatchWalkCommand("zoom-out")}>−</button>
        <button type="button" aria-label="3D vergrößern" onClick={() => dispatchWalkCommand("zoom-in")}>+</button>
        <button type="button" aria-label="3D-Ansicht zurücksetzen" onClick={() => dispatchWalkCommand("reset")}>Ansicht zurücksetzen</button>
        {cutawayAvailable ? (
          <button
            type="button"
            aria-label={cutawayEnabled ? "Automatischen Wandschnitt ausschalten" : "Automatischen Wandschnitt einschalten"}
            aria-pressed={cutawayEnabled}
            onClick={onToggleCutaway}
          >
            {cutawayEnabled ? "Schnitt · Auto" : "Alle Wände"}
          </button>
        ) : null}
      </div>
    );
  }
  return (
    <div className="planner-3d__camera" aria-label="Rundgangsteuerung">
      <span>Im Bild ziehen zum Umsehen · WASD oder Pfeile zum Gehen · +/− zum Zoomen</span>
      <div>
        <button type="button" aria-label="Vorwärts" onClick={() => dispatchWalkCommand("forward")}>↑</button>
        <button type="button" aria-label="Links" onClick={() => dispatchWalkCommand("left")}>←</button>
        <button type="button" aria-label="Zurück" onClick={() => dispatchWalkCommand("back")}>↓</button>
        <button type="button" aria-label="Rechts" onClick={() => dispatchWalkCommand("right")}>→</button>
        <button type="button" aria-label="3D verkleinern" onClick={() => dispatchWalkCommand("zoom-out")}>−</button>
        <button type="button" aria-label="3D vergrößern" onClick={() => dispatchWalkCommand("zoom-in")}>+</button>
        <button type="button" onClick={() => dispatchWalkCommand("reset")}>Start</button>
      </div>
    </div>
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

function configureRenderer({ gl }: RootState) {
  gl.outputColorSpace = SRGBColorSpace;
  gl.toneMapping = ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.16;
  gl.shadowMap.autoUpdate = true;
}

function ThreeFallback({ message, onReturn2D }: { message: string; onReturn2D(): void }) {
  return (
    <div className="planner-3d-fallback" role="alert">
      <span className="planner-kicker">Sichere Ansicht</span>
      <strong>3D konnte nicht dargestellt werden</strong>
      <p>{message}</p>
      <button type="button" onClick={onReturn2D}>Zu 2D</button>
    </div>
  );
}
