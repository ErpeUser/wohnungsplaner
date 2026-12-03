import assert from "node:assert/strict";
import test from "node:test";

import {
  TABLE_MODELS,
  getTableModel,
  getTableVariant,
  metresFromCentimetres,
  tableModelHasGeometry,
  tableVisualProfile,
} from "../app/planner/tables/table-models.ts";

test("führt alle fünf Tischquellen mit belegten Größenständen", () => {
  assert.equal(TABLE_MODELS.length, 5);
  assert.deepEqual(TABLE_MODELS.map((model) => model.id), [
    "aliexpress-100-140",
    "temu-606997-120-160",
    "kaufland-567080013-120-160",
    "temu-609726-unknown",
    "livetastic-cashmere-110-150",
  ]);

  const ali = getTableModel("aliexpress-100-140");
  assert.ok(ali);
  assert.equal(ali?.variants.length, 2);
  assert.deepEqual(getTableVariant(ali!, "extended")?.sizeCm, { width: 140, depth: 100, height: 75 });
  assert.equal(ali?.variants[0]?.confidence, "estimated");
  assert.ok(ali?.imageUrls.length);

  const temu = getTableModel("temu-606997-120-160");
  assert.deepEqual(getTableVariant(temu!, "closed")?.sizeCm, { width: 120, depth: 120, height: 75.5 });
  assert.deepEqual(getTableVariant(temu!, "extended")?.sizeCm, { width: 160, depth: 120, height: 75.5 });
  assert.equal(temu?.variants[1]?.seatCount, 8);

  const kaufland = getTableModel("kaufland-567080013-120-160");
  assert.deepEqual(getTableVariant(kaufland!, "closed")?.sizeCm, { width: 120, depth: 80, height: 75.5 });
  assert.deepEqual(getTableVariant(kaufland!, "extended")?.sizeCm, { width: 160, depth: 80, height: 75.5 });
  assert.equal(kaufland?.sourceStatus, "confirmed");
  assert.equal(kaufland?.sourceUrl, "https://www.vente-unique.de/p/ausziehbarer-esstisch-120-160x80-cm-ovaler-esstisch-aus-holz-verdickte-tischplatte-mdf-metall-braun");
  assert.equal(kaufland?.shortName, "Vente-Unique 120 → 160");
});

test("konvertiert Zentimeter ohne Rundungsfehler für die Planungsgeometrie", () => {
  assert.deepEqual(metresFromCentimetres({ width: 160, depth: 80, height: 75.5 }), {
    width: 1.6,
    depth: 0.8,
    height: 0.755,
  });
});

test("zeigt die jetzt belegte Temu-Quelle mit den sichtbaren Maßen an", () => {
  const unknown = getTableModel("temu-609726-unknown");
  assert.ok(unknown);
  assert.equal(unknown?.sourceStatus, "confirmed");
  assert.deepEqual(getTableVariant(unknown!, "extended")?.sizeCm, { width: 150, depth: 110, height: 75 });
  assert.equal(tableModelHasGeometry(unknown!), true);
  assert.equal(unknown?.sourceUrl, "https://www.temu.com/at/g-609726356120319.html");
});

test("ordnet den belegten Tischmodellen unterschiedliche sichtbare Bauformen zu", () => {
  const profiles = TABLE_MODELS.filter(tableModelHasGeometry).map((model) => tableVisualProfile(model.catalogId!));
  assert.deepEqual(profiles, ["round-metal-frame", "storage-pedestal", "fluted-extension-pedestal", "fluted-round-pedestal", "cashmere-star-frame"]);
  assert.equal(tableVisualProfile("dining-table-does-not-exist"), "round-metal-frame");
});


test("Livetastic Kaschmir hat zwei belegte Ausziehzustände", () => {
  const model = getTableModel("livetastic-cashmere-110-150");
  assert.ok(model);
  assert.equal(model.catalogId, "dining-table-livetastic-cashmere-110");
  assert.deepEqual(getTableVariant(model, "closed")?.sizeCm, { width: 110, depth: 110, height: 76 });
  assert.deepEqual(getTableVariant(model, "extended")?.sizeCm, { width: 150, depth: 110, height: 76 });
  assert.equal(tableVisualProfile(model.catalogId), "cashmere-star-frame");
});
