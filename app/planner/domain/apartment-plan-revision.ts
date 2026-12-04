import type { PlannerDocumentV3, PlannerPlacement } from "./types.ts";
export const APARTMENT_PLAN_REVISION = "apartment-plan-2026-12-04-r1";
export const LIVING_SURVEY_REVISION = "apartment-living-survey-2026-12-04-r2";
export function hasLivingSurvey(document: { rooms?: PlannerDocumentV3["rooms"] }): boolean {
  return Boolean(document.rooms?.length && document.rooms.every(room => room.metadata?.notes?.includes(LIVING_SURVEY_REVISION)));
}
export const APARTMENT_PLAN_UNFITTED_PLACEMENT_NOTE = APARTMENT_PLAN_REVISION + ":preserved-unfitted-placement";
export function hasReconciledApartmentPlan(document: { id?: string; rooms?: PlannerDocumentV3["rooms"] }): boolean {
  return Boolean(document.rooms?.length && document.rooms.every(room => room.metadata?.notes?.includes(APARTMENT_PLAN_REVISION)));
}

/** Only an existing placement explicitly retained by this apartment migration
 * may remain outside a corrected room while its new position is resolved. */
export function isPreservedUnfittedPlanPlacement(
  document: { id?: string; rooms?: PlannerDocumentV3["rooms"] },
  placement: Pick<PlannerPlacement, "metadata">,
): boolean {
  return document.id === "wohnung-v3" && hasReconciledApartmentPlan(document)
    && Boolean(placement.metadata?.notes?.includes(APARTMENT_PLAN_UNFITTED_PLACEMENT_NOTE));
}
