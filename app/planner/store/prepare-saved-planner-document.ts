import { reconcileApartmentPlan } from "../domain/apartment-plan-reconciliation.ts";
import { hasReconciledApartmentPlan } from "../domain/apartment-plan-revision.ts";
import { parsePlannerDocument } from "../domain/schema.ts";
import type { PlannerDocumentV3 } from "../domain/types.ts";

/** The plan correction is a one-time migration. Product dimensions from a
 * saved document are authoritative; legacy product/position refiners must
 * never overwrite a reconciled document or a later personal furniture move. */
export function prepareSavedPlannerDocument(document: PlannerDocumentV3): PlannerDocumentV3 {
  if (document.id !== "wohnung-v3" || hasReconciledApartmentPlan(document)) return document;
  return parsePlannerDocument(reconcileApartmentPlan(document));
}
