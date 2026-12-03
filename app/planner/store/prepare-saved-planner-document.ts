import { DEFAULT_APARTMENT_DOCUMENT, upgradeZimmer1WallLights } from "../domain/apartment-v3.ts";
import { INTERIOR_UPDATES, refineRoomLayout, upgradeZimmer1NightstandPlacement } from "../domain/room-refinement.ts";
import { projectPublicApartmentDocument } from "../domain/public-scene.ts";
import { restoreWcMeasuredLayout } from "../domain/wc-layout.ts";
import type { PlannerDocumentV3 } from "../domain/types.ts";
import {
  upgradeLivingRugMaterial,
  restoreHallTejoCashmere,
  upgradeZimmer1Chair,
  upgradeSelectedApartmentDocument,
  upgradeWcPhotoReference,
  upgradeZimmer1VanityWallboards,
  upgradeZimmer1WardrobeToFly,
} from "./persistence.ts";

/**
 * The browser's saved V3 document takes a different loading route from the
 * legacy repository. Apply the SAME targeted product updates on this route.
 * Each updater is idempotent and keeps individually moved furniture where
 * possible; do not reset the whole plan to the default document.
 */
export function prepareSavedPlannerDocument(document: PlannerDocumentV3): PlannerDocumentV3 {
  if (document.id !== DEFAULT_APARTMENT_DOCUMENT.id) return document;

  const measured = restoreWcMeasuredLayout(document);
  const withBathroom = refreshLegacyBathroomDetails(measured);
  const withRug = upgradeLivingRugMaterial(withBathroom);
  const withHall = restoreHallTejoCashmere(withRug);
  const withChair = restoreMissingVanityChair(upgradeZimmer1Chair(withHall));
  const withWc = upgradeWcPhotoReference(withChair);
  const withWallboards = upgradeZimmer1VanityWallboards(withWc);
  const withWardrobe = upgradeZimmer1WardrobeToFly(withWallboards);
  const withFlowerWall = upgradeLivingFeatureWall(withWardrobe);
  const updated = upgradeZimmer1WallLights(upgradeZimmer1NightstandPlacement(withFlowerWall));

  const existing = new Set(updated.builtIns.map((item) => item.id));
  const missing = DEFAULT_APARTMENT_DOCUMENT.builtIns.filter(
    (item) => INTERIOR_UPDATES[item.id] && !existing.has(item.id),
  );
  const refined = refineRoomLayout(missing.length
    ? { ...updated, builtIns: [...updated.builtIns, ...missing] }
    : updated);
  return upgradeSelectedApartmentDocument(projectPublicApartmentDocument(refined));
}

/**
 * Rename the former moss panel in already-saved V3 plans. The stable object
 * IDs, catalog IDs, transforms and dimensions remain untouched; only the
 * visible labels and the backing foliage material are upgraded.
 */
function upgradeLivingFeatureWall(document: PlannerDocumentV3): PlannerDocumentV3 {
  const ids = new Set(["builtin-living-moss", "builtin-living-panel-light"]);
  const canonical = new Map(
    DEFAULT_APARTMENT_DOCUMENT.builtIns
      .filter((item) => ids.has(item.id))
      .map((item) => [item.id, item]),
  );
  let changed = false;
  const builtIns = document.builtIns.map((item) => {
    const target = canonical.get(item.id);
    if (!target) return item;
    const nextMaterial = target.materialVariants?.main;
    const materialVariants = nextMaterial && item.materialVariants?.main !== nextMaterial
      ? { ...item.materialVariants, main: nextMaterial }
      : item.materialVariants;
    if (item.label === target.label && materialVariants === item.materialVariants) return item;
    changed = true;
    return { ...item, label: target.label, materialVariants };
  });
  return changed ? { ...document, builtIns } : document;
}

/**
 * Only match the previous stock bath geometry. Never reposition a bathroom
 * element that a person has already adjusted in their own saved layout.
 */
function refreshLegacyBathroomDetails(document: PlannerDocumentV3): PlannerDocumentV3 {
  const canonical = new Map(DEFAULT_APARTMENT_DOCUMENT.builtIns.map((item) => [item.id, item]));
  let changed = false;
  const builtIns = document.builtIns.map((item) => {
    const original = canonical.get(item.id);
    if (!original) return item;
    const oldShower = item.id === "builtin-bath-shower-set" && item.position.x === -2.34
      && item.position.z === 9.62 && item.rotation === 90;
    if (!oldShower) return item;
    changed = true;
    return {
      ...item,
      position: { ...original.position },
      size: { ...original.size },
      elevation: original.elevation,
      rotation: original.rotation,
      label: original.label,
    };
  });
  return changed ? { ...document, builtIns } : document;
}

/** Restore a missing stock vanity chair, never replace a deliberate alternative. */
function restoreMissingVanityChair(document: PlannerDocumentV3): PlannerDocumentV3 {
  if (document.placements.some((item) => item.id === "zimmer1-chair")
    || !document.rooms.some((room) => room.id === "zimmer1")
    || !document.placements.some((item) => item.id === "zimmer1-desk")) return document;
  const defaultChair = DEFAULT_APARTMENT_DOCUMENT.placements.find((item) => item.id === "zimmer1-chair");
  return defaultChair
    ? { ...document, placements: [...document.placements, structuredClone(defaultChair)] }
    : document;
}
