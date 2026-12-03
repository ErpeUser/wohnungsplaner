import { createStore, type StoreApi } from "zustand/vanilla";

import {
  applyPlannerCommand,
  type CommandError,
  type CommandResult,
  type PlannerCommand,
} from "../domain/commands.ts";
import type { CollisionHit } from "../domain/collisions.ts";
import type { PlannerDocumentV3 } from "../domain/types.ts";
import { createPlannerHistory } from "./history.ts";
import type {
  PlannerImportPreview,
  PlannerRepository,
} from "./persistence.ts";
import type { MigrationResult } from "../domain/migration.ts";

export type PlannerViewMode = "2d" | "3d";
export type PlannerCameraMode = "orbit" | "walk";
export type PlannerPanel = "catalog" | "inspector" | "details";
export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

export type PlannerState = {
  document: PlannerDocumentV3;
  selectionId: string | null;
  activeRoomId: string | null;
  viewMode: PlannerViewMode;
  cameraMode: PlannerCameraMode;
  overlays: PlannerDocumentV3["viewPreferences"]["overlays"];
  panels: Record<PlannerPanel, boolean>;
  autosaveStatus: AutosaveStatus;
  migrationResult: MigrationResult | null;
  warnings: CollisionHit[];
  lastError: CommandError | null;
  canUndo: boolean;
  canRedo: boolean;
};

export type PlannerActions = {
  dispatch(command: PlannerCommand): CommandResult;
  undo(): void;
  redo(): void;
  replaceDocument(document: PlannerDocumentV3): void;
  select(id: string | null): void;
  setActiveRoom(roomId: string | null): void;
  setViewMode(mode: PlannerViewMode): void;
  setCameraMode(mode: PlannerCameraMode): void;
  setPanel(panel: PlannerPanel, open: boolean): void;
  setOverlay(overlay: keyof PlannerState["overlays"], visible: boolean): void;
  setAutosaveStatus(status: AutosaveStatus): void;
  setMigrationResult(result: MigrationResult | null): void;
  hydrate(): MigrationResult | null;
  scheduleSave(): void;
  flushSave(): void;
  importDocument(preview: PlannerImportPreview): PlannerDocumentV3 | null;
  restoreBackup(): MigrationResult | null;
};

export type PlannerStore = StoreApi<PlannerState & PlannerActions>;

export function createPlannerStore(options: {
  initialDocument: PlannerDocumentV3;
  repository?: PlannerRepository;
  autosaveDelayMs?: number;
}): PlannerStore {
  const history = createPlannerHistory(options.initialDocument);
  const autosaveDelayMs = options.autosaveDelayMs ?? 300;
  let autosaveTimer: ReturnType<typeof setTimeout> | null = null;
  let autosaveGeneration = 0;
  const cancelPendingAutosave = () => {
    autosaveGeneration += 1;
    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = null;
  };

  return createStore<PlannerState & PlannerActions>((set, get) => ({
    document: options.initialDocument,
    selectionId: null,
    activeRoomId: options.initialDocument.viewPreferences.activeRoomId,
    viewMode: "2d",
    cameraMode: "orbit",
    overlays: { ...options.initialDocument.viewPreferences.overlays },
    panels: { catalog: true, inspector: true, details: false },
    autosaveStatus: "idle",
    migrationResult: null,
    warnings: [],
    lastError: null,
    canUndo: false,
    canRedo: false,

    dispatch(command) {
      const result = applyPlannerCommand(get().document, command);
      if (result.error) {
        set({ warnings: result.warnings, lastError: result.error });
        return result;
      }
      history.push(result.document);
      set({
        document: result.document,
        warnings: result.warnings,
        lastError: null,
        canUndo: history.canUndo(),
        canRedo: history.canRedo(),
      });
      get().scheduleSave();
      return result;
    },
    undo() {
      if (!history.canUndo()) return;
      const before = get().document;
      const document = withCurrentViewPreferences(history.undo(), get());
      set({
        document,
        selectionId: validSelection(get().selectionId, document),
        activeRoomId: document.viewPreferences.activeRoomId,
        overlays: { ...document.viewPreferences.overlays },
        warnings: [],
        lastError: null,
        canUndo: history.canUndo(),
        canRedo: history.canRedo(),
      });
      if (document !== before) get().scheduleSave();
    },
    redo() {
      if (!history.canRedo()) return;
      const before = get().document;
      const document = withCurrentViewPreferences(history.redo(), get());
      set({
        document,
        selectionId: validSelection(get().selectionId, document),
        activeRoomId: document.viewPreferences.activeRoomId,
        overlays: { ...document.viewPreferences.overlays },
        warnings: [],
        lastError: null,
        canUndo: history.canUndo(),
        canRedo: history.canRedo(),
      });
      if (document !== before) get().scheduleSave();
    },
    replaceDocument(document) {
      cancelPendingAutosave();
      history.reset(document);
      set({
        document,
        selectionId: validSelection(get().selectionId, document),
        activeRoomId: document.viewPreferences.activeRoomId,
        overlays: { ...document.viewPreferences.overlays },
        warnings: [],
        lastError: null,
        canUndo: false,
        canRedo: false,
        autosaveStatus: "idle",
      });
    },
    select(selectionId) { set({ selectionId }); },
    setActiveRoom(activeRoomId) {
      if (activeRoomId !== null && !get().document.rooms.some((room) => room.id === activeRoomId)) return;
      set((state) => ({
        activeRoomId,
        document: {
          ...state.document,
          updatedAt: new Date().toISOString(),
          viewPreferences: { ...state.document.viewPreferences, activeRoomId },
        },
      }));
      get().scheduleSave();
    },
    setViewMode(viewMode) { set({ viewMode }); },
    setCameraMode(cameraMode) { set({ cameraMode }); },
    setPanel(panel, open) {
      set((state) => ({ panels: { ...state.panels, [panel]: open } }));
    },
    setOverlay(overlay, visible) {
      set((state) => ({
        overlays: { ...state.overlays, [overlay]: visible },
        document: {
          ...state.document,
          updatedAt: new Date().toISOString(),
          viewPreferences: {
            ...state.document.viewPreferences,
            overlays: { ...state.document.viewPreferences.overlays, [overlay]: visible },
          },
        },
      }));
      get().scheduleSave();
    },
    setAutosaveStatus(autosaveStatus) { set({ autosaveStatus }); },
    setMigrationResult(migrationResult) { set({ migrationResult }); },
    hydrate() {
      if (!options.repository) return null;
      cancelPendingAutosave();
      const result = options.repository.load();
      history.reset(result.document);
      set({
        document: result.document,
        selectionId: validSelection(get().selectionId, result.document),
        activeRoomId: result.document.viewPreferences.activeRoomId,
        overlays: { ...result.document.viewPreferences.overlays },
        migrationResult: result,
        warnings: [],
        lastError: null,
        canUndo: false,
        canRedo: false,
        autosaveStatus: "idle",
      });
      return result;
    },
    scheduleSave() {
      if (!options.repository) return;
      cancelPendingAutosave();
      set({ autosaveStatus: "idle" });
      autosaveTimer = setTimeout(() => get().flushSave(), autosaveDelayMs);
    },
    flushSave() {
      if (!options.repository || autosaveTimer === null) return;
      clearTimeout(autosaveTimer);
      autosaveTimer = null;
      const generation = autosaveGeneration;
      const document = get().document;
      set({ autosaveStatus: "saving" });
      try {
        const saved = options.repository.save(document);
        if (generation !== autosaveGeneration) return;
        set({
          document: get().document === document ? saved : get().document,
          autosaveStatus: "saved",
        });
      } catch {
        if (generation === autosaveGeneration) set({ autosaveStatus: "error" });
      }
    },
    importDocument(preview) {
      if (!options.repository) return null;
      cancelPendingAutosave();
      const document = options.repository.commitImport(preview);
      history.reset(document);
      set({
        document,
        selectionId: validSelection(get().selectionId, document),
        activeRoomId: document.viewPreferences.activeRoomId,
        overlays: { ...document.viewPreferences.overlays },
        migrationResult: preview,
        warnings: [],
        lastError: null,
        canUndo: false,
        canRedo: false,
        autosaveStatus: "saved",
      });
      return document;
    },
    restoreBackup() {
      if (!options.repository) return null;
      cancelPendingAutosave();
      const result = options.repository.restoreBackup();
      if (!result) return null;
      const document = options.repository.save(result.document);
      history.reset(document);
      set({
        document,
        selectionId: validSelection(get().selectionId, document),
        activeRoomId: document.viewPreferences.activeRoomId,
        overlays: { ...document.viewPreferences.overlays },
        migrationResult: result,
        warnings: [],
        lastError: null,
        canUndo: false,
        canRedo: false,
        autosaveStatus: "saved",
      });
      return result;
    },
  }));
}

function withCurrentViewPreferences(document: PlannerDocumentV3, state: Pick<PlannerState, "activeRoomId" | "overlays">): PlannerDocumentV3 {
  return {
    ...document,
    viewPreferences: {
      ...document.viewPreferences,
      activeRoomId: state.activeRoomId,
      overlays: { ...state.overlays },
    },
  };
}

function validSelection(selectionId: string | null, document: PlannerDocumentV3) {
  if (!selectionId) return null;
  return document.placements.some((item) => item.id === selectionId)
    || document.builtIns.some((item) => item.id === selectionId)
    ? selectionId
    : null;
}
