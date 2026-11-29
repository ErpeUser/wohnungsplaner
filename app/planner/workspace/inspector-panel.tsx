"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

import { getFurnitureCatalogItem } from "../catalog/catalog.ts";
import type { CommandResult, PlannerCommand } from "../domain/commands.ts";
import type { PlannerBuiltIn, PlannerDocumentV3, PlannerPlacement } from "../domain/types.ts";
import { ChairComparisonPanel } from "./chair-comparison-panel.tsx";
import { getChairModelForCatalogId } from "../chairs/chair-models.ts";
import { getTableModelForCatalogId, metresFromCentimetres } from "../tables/table-models.ts";
import { TableComparisonPanel } from "./table-comparison-panel.tsx";
import { ModelImage, referenceKind } from "./model-evidence.tsx";
import { WC_WALLBOARD_BUILTIN_ID } from "../domain/wc-wallboards.ts";
import { WcWallboardPicker } from "./wc-wallboard-picker.tsx";
import { DINING_CHAIR_IDS, placementLabel } from "./placement-label.ts";
import { formatShoppingPrice, shoppingItemsForSelection, shoppingPriceLabel } from "./shopping-items.ts";
import "./model-switcher.css";

type InspectorPanelProps = {
  document: PlannerDocumentV3;
  selectionId: string | null;
  dispatch(command: PlannerCommand): CommandResult;
  select(id: string | null): void;
  temporarilyHiddenIds?: ReadonlySet<string>;
  onToggleVisibility?(id: string): void;
};

export function InspectorPanel({ document, selectionId, dispatch, select, temporarilyHiddenIds, onToggleVisibility }: InspectorPanelProps) {
  const selected = document.placements.find((placement) => placement.id === selectionId);
  const builtIn = document.builtIns.find((item) => item.id === selectionId);
  const selectedObject = selected ?? builtIn;

  return (
    <aside id="planner-inspector" className="planner-panel planner-panel--inspector" aria-label="Eigenschaften" role="region">
      <header className="planner-panel__header">
        <span className="planner-kicker">Auswahl</span>
        <h2>Eigenschaften</h2>
        <p>{selected ? "Position und Maß präzise anpassen." : builtIn ? "Fest eingebautes Element." : "Element im Plan auswählen."}</p>
      </header>
      {selectedObject && onToggleVisibility ? (
        <label className="planner-visibility-toggle">
          <span>
            <input
              type="checkbox"
              checked={temporarilyHiddenIds?.has(selectedObject.id) ?? false}
              onChange={() => onToggleVisibility(selectedObject.id)}
            />
            Vorübergehend unsichtbar (2D/3D)
          </span>
          <small>Bleibt am selben Ort auswählbar. Gilt nur bis zum Neuladen dieser Seite.</small>
        </label>
      ) : null}
      {selected ? <PlacementFields key={selected.id} document={document} placement={selected} dispatch={dispatch} select={select} /> : builtIn ? (
        <div className="planner-built-in-options">
          <div className="planner-locked-state">
            <span aria-hidden="true">◆</span>
            <div><strong>{builtIn.label}</strong><p>Fest positioniert · gegen Verschieben und Entfernen geschützt</p></div>
          </div>
          <PurchaseDetails document={document} selection={builtIn} />
          {builtIn.id === WC_WALLBOARD_BUILTIN_ID ? <WcWallboardPicker document={document} dispatch={dispatch} compact /> : null}
        </div>
      ) : (
        <div className="planner-empty-state">
          <span aria-hidden="true">＋</span>
          <strong>Noch nichts ausgewählt</strong>
          <p>Klicke ein Möbel im Plan an. Alle Ziehbewegungen bleiben hier numerisch nachvollziehbar.</p>
        </div>
      )}
    </aside>
  );
}

function PurchaseDetails({ document, selection }: {
  document: PlannerDocumentV3;
  selection: PlannerBuiltIn | PlannerPlacement;
}) {
  const items = shoppingItemsForSelection(document, selection);
  const catalogId = selection.catalogId;
  const sourceUrl = catalogId ? getFurnitureCatalogItem(catalogId)?.sourceUrl
    ?? getChairModelForCatalogId(catalogId)?.sourceUrl
    ?? getTableModelForCatalogId(catalogId)?.sourceUrl : undefined;
  return (
    <section className="planner-purchase" aria-label="Kaufdaten">
      <span className="planner-kicker">Einkaufsliste</span>
      {items.length ? items.map((item) => (
        <div className="planner-purchase__item" key={item.id}>
          <strong className="planner-purchase__name">{item.name}</strong>
          <div className="planner-purchase__price">
            <span>{(item.quantity ?? 1) > 1 ? "Listenbetrag" : "Preis"}</span>
            <strong>{shoppingPriceLabel(item)}</strong>
          </div>
          {item.price !== null && (item.quantity ?? 1) > 1
            ? <small>{item.quantity} × {formatShoppingPrice(item.price)} je Einkaufseinheit</small> : null}
          {item.amountLabel ? <small>{item.amountLabel}</small> : null}
          {item.alternative ? <small>Backup · nicht zur Zwischensumme addiert</small> : null}
          {item.existing ? <small>Bestand · nicht zur Zwischensumme addiert</small> : null}
          {item.reference ? <small>Modellreferenz · Kaufentscheidung offen · nicht zur Zwischensumme addiert</small> : null}
          {item.url ? <a href={item.url} target="_blank" rel="noreferrer">Produkt bei {item.retailer} öffnen ↗</a> : <small>Produktlink noch offen</small>}
        </div>
      )) : (
        <div className="planner-purchase__item">
          <small>Kein Einkaufsartikel hinterlegt · Preis offen</small>
          {sourceUrl ? <a href={sourceUrl} target="_blank" rel="noreferrer">Produktquelle öffnen ↗</a> : <small>Produktlink noch offen</small>}
        </div>
      )}
    </section>
  );
}

function PlacementFields({
  document,
  placement,
  dispatch,
  select,
}: {
  document: PlannerDocumentV3;
  placement: PlannerPlacement;
  dispatch(command: PlannerCommand): CommandResult;
  select(id: string | null): void;
}) {
  const catalogItem = getFurnitureCatalogItem(placement.catalogId);
  const send = (command: PlannerCommand) => dispatch(command)?.error?.message ?? null;

  return (
    <div className="planner-inspector__form" aria-label="Numerische Objektbearbeitung">
      <div className="planner-selection-summary">
        <span className="planner-selection-summary__swatch" aria-hidden="true" />
        <span><strong>{placementLabel(placement)}</strong><small>{placement.roomId}</small></span>
      </div>
      <PurchaseDetails document={document} selection={placement} />
      <ModelSwitcher document={document} placement={placement} dispatch={dispatch} select={select} />
      <fieldset>
        <legend>Position</legend>
        <div className="planner-field-grid">
          <NumericField
            label="Position X in Zentimetern"
            value={placement.position.x * 100}
            onCommit={(value) => send({
              type: "movePlacement",
              placementId: placement.id,
              position: { ...placement.position, x: value / 100 },
            })}
          />
          <NumericField
            label="Position Z in Zentimetern"
            value={placement.position.z * 100}
            onCommit={(value) => send({
              type: "movePlacement",
              placementId: placement.id,
              position: { ...placement.position, z: value / 100 },
            })}
          />
        </div>
      </fieldset>
      <fieldset>
        <legend>Maße</legend>
        <div className="planner-field-grid">
          <NumericField
            label="Breite in Zentimetern"
            value={placement.size.width * 100}
            minimum={10}
            onCommit={(value) => send({ type: "resizePlacement", placementId: placement.id, size: { ...placement.size, width: value / 100 } })}
          />
          <NumericField
            label="Tiefe in Zentimetern"
            value={placement.size.depth * 100}
            minimum={10}
            onCommit={(value) => send({ type: "resizePlacement", placementId: placement.id, size: { ...placement.size, depth: value / 100 } })}
          />
          <NumericField
            label="Höhe in Zentimetern"
            value={placement.size.height * 100}
            minimum={1}
            onCommit={(value) => send({ type: "resizePlacement", placementId: placement.id, size: { ...placement.size, height: value / 100 } })}
          />
          <NumericField
            label="Drehung in Grad"
            value={placement.rotation}
            step={5}
            suffix="°"
            onCommit={(value) => send({ type: "rotatePlacement", placementId: placement.id, rotation: value })}
          />
        </div>
      </fieldset>
      <label className="planner-select-field">
        <span>Material</span>
        <select
          aria-label="Material"
          value={placement.materialVariants?.main ?? catalogItem?.materials[0]?.id ?? "default"}
          onChange={(event) => send({
            type: "setPlacementMaterial",
            placementId: placement.id,
            slot: "main",
            materialId: event.target.value,
          })}
        >
          {(catalogItem?.materials ?? [{ id: "default", label: "Standard" }]).map((material) => (
            <option key={material.id} value={material.id}>{material.label}</option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="planner-button--danger"
        onClick={() => dispatch({ type: "removePlacement", placementId: placement.id })}
      >
        Möbel entfernen
      </button>
    </div>
  );
}

function ModelSwitcher({
  document,
  placement,
  dispatch,
  select,
}: {
  document: PlannerDocumentV3;
  placement: PlannerPlacement;
  dispatch(command: PlannerCommand): CommandResult;
  select(id: string | null): void;
}) {
  const originalTableSelected = placement.id === "living-bozan-table";
  const originalChairSelected = DINING_CHAIR_IDS.some((id) => id === placement.id);
  const tableSelected = originalTableSelected || Boolean(getTableModelForCatalogId(placement.catalogId));
  const chairSelected = originalChairSelected || Boolean(getChairModelForCatalogId(placement.catalogId));
  const originalDiningGroup = originalTableSelected || originalChairSelected;
  const availableTabs: Array<"chair" | "table"> = originalDiningGroup ? ["chair", "table"] : chairSelected ? ["chair"] : tableSelected ? ["table"] : [];
  const [activeTab, setActiveTab] = useState<"chair" | "table">(chairSelected ? "chair" : "table");
  const modelTabs = useRef<Array<HTMLButtonElement | null>>([]);
  if (!availableTabs.length) return null;
  const currentTab = availableTabs.includes(activeTab) ? activeTab : availableTabs[0];

  const handleModelTabKeyDown = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home"
      ? 0
      : event.key === "End"
        ? availableTabs.length - 1
        : (index + (event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1) + availableTabs.length) % availableTabs.length;
    setActiveTab(availableTabs[next]);
    modelTabs.current[next]?.focus();
  };

  const tableTargetId = tableSelected ? placement.id : originalDiningGroup ? "living-bozan-table" : undefined;
  const target = currentTab === "table" ? document.placements.find((item) => item.id === tableTargetId) : chairSelected ? placement : undefined;
  const catalogItem = target ? getFurnitureCatalogItem(target.catalogId) : undefined;
  const confidence = target ? evidenceForPlacement(target) : "Beleg unklar";
  const referenceUrl = target ? referenceForPlacement(target.catalogId) : undefined;
  const referenceLink = referenceUrl ?? getChairModelForCatalogId(target?.catalogId)?.sourceUrl ?? getTableModelForCatalogId(target?.catalogId)?.sourceUrl;

  return (
    <section className="planner-model-switcher" aria-label="Modellwechsel">
      <div className="planner-model-switcher__header">
        <span className="planner-kicker">{originalDiningGroup ? "Essgruppe" : "Modell"}</span>
        <strong>Modell für dieses Objekt</strong>
      </div>
      <div
        className="planner-model-switcher__tabs"
        role="tablist"
        aria-label="Modelle wechseln"
        onKeyDown={(event) => handleModelTabKeyDown(event, availableTabs.indexOf(currentTab))}
      >
        {availableTabs.map((tab, index) => (
          <button
            key={tab}
            ref={(element) => { modelTabs.current[index] = element; }}
            id={`planner-${tab}-model-tab`}
            type="button"
            role="tab"
            aria-selected={currentTab === tab}
            aria-controls={currentTab === tab ? `planner-${tab}-model-panel` : undefined}
            tabIndex={currentTab === tab ? 0 : -1}
            className="planner-model-switcher__tab"
            style={availableTabs.length === 1 ? { gridColumn: "1 / -1" } : undefined}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "chair" ? "Stuhlmodell ändern" : "Tischmodell ändern"}
          </button>
        ))}
      </div>
      {target ? <div className="planner-model-switcher__current">
        {referenceLink ? <a className="planner-model-switcher__thumb" href={referenceLink} target="_blank" rel="noreferrer" aria-label={`Bildquelle öffnen · ${catalogItem?.name ?? target.catalogId}`}>
          <ModelImage src={referenceUrl} name={catalogItem?.name ?? target.catalogId} kind={referenceKind(referenceUrl)} />
        </a> : <span className="planner-model-switcher__thumb"><ModelImage name={catalogItem?.name ?? target.catalogId} /></span>}
        <span>
          <small>Aktuell im Plan</small>
          <strong>{placementLabel(target)}</strong>
          <small>{Math.round(target.size.width * 100)} × {Math.round(target.size.depth * 100)} × {Math.round(target.size.height * 100)} cm · {confidence}</small>
        </span>
      </div> : null}
      {currentTab === "chair" ? (
        <div id="planner-chair-model-panel" role="tabpanel" aria-labelledby="planner-chair-model-tab" className="planner-model-switcher__panel">
          <ChairComparisonPanel
            key={`${placement.id}:${placement.catalogId}`}
            document={document}
            placementId={chairSelected ? placement.id : undefined}
            dispatch={dispatch}
            select={select}
          />
        </div>
      ) : (
        <div id="planner-table-model-panel" role="tabpanel" aria-labelledby="planner-table-model-tab" className="planner-model-switcher__panel">
          <TableComparisonPanel
            key={`${target?.id}:${target?.catalogId}:${target?.size.width}:${target?.size.depth}:${target?.size.height}`}
            document={document}
            placementId={tableTargetId}
            dispatch={dispatch}
            select={select}
          />
        </div>
      )}
    </section>
  );
}
function referenceForPlacement(catalogId: string) {
  const chair = getChairModelForCatalogId(catalogId);
  const table = getTableModelForCatalogId(catalogId);
  return chair?.imageUrls[0] ?? table?.imageUrls[0];
}

function evidenceForPlacement(placement: PlannerPlacement) {
  const chair = getChairModelForCatalogId(placement.catalogId);
  const table = getTableModelForCatalogId(placement.catalogId);
  const catalog = getFurnitureCatalogItem(placement.catalogId);
  const sameSize = (size: PlannerPlacement["size"]) => (
    ["width", "depth", "height"] as const
  ).every((axis) => Math.abs(placement.size[axis] - size[axis]) < 0.0001);
  const variant = table?.variants.find((item) => sameSize(metresFromCentimetres(item.sizeCm)));
  const recordedSize = chair ? metresFromCentimetres(chair.sizeCm) : table ? variant && metresFromCentimetres(variant.sizeCm) : catalog?.defaultSize;
  const sourceConfidence = chair?.confidence ?? (table ? variant?.confidence : catalog?.realism?.confidence === "verified" ? "confirmed" : catalog?.realism?.confidence);

  // Adding from the catalogue historically stamps every placement "confirmed".
  // That instance flag cannot upgrade an estimated or missing product source.
  if (!recordedSize || !sameSize(recordedSize) || !sourceConfidence || sourceConfidence === "unknown" || table?.sourceStatus === "blocked") return "Beleg unklar";
  if (sourceConfidence === "estimated" || chair?.sourceStatus === "estimated" || table?.sourceStatus === "mirror" || placement.metadata?.confidence === "estimated") return "Beleg geschätzt";
  return "Beleg bestätigt";
}

function NumericField({
  label,
  value,
  onCommit,
  step = 1,
  minimum,
  suffix = "cm",
}: {
  label: string;
  value: number;
  onCommit(value: number): string | null;
  step?: number;
  minimum?: number;
  suffix?: string;
}) {
  const errorId = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(() => formatNumber(value));
  const [error, setError] = useState<string | null>(null);
  const cancelOnBlur = useRef(false);
  const commit = () => {
    setEditing(false);
    if (cancelOnBlur.current) { cancelOnBlur.current = false; return; }
    const parsed = Number(draft.trim().replace(",", "."));
    if (!draft.trim() || !Number.isFinite(parsed) || (minimum !== undefined && parsed < minimum)) {
      setError(minimum === undefined ? "Bitte eine gültige Zahl eingeben." : `Der Wert muss mindestens ${minimum} sein.`);
      return;
    }
    if (parsed === Number(formatNumber(value))) { setError(null); return; }
    const commandError = onCommit(parsed);
    setError(commandError);
    if (commandError) setDraft(formatNumber(value));
  };

  return (
    <label className="planner-number-field">
      <span>{label}</span>
      <span className="planner-number-field__control" data-invalid={Boolean(error)}>
        <input
          type="number"
          inputMode="decimal"
          aria-label={label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          value={editing ? draft : formatNumber(value)}
          onFocus={() => {
            setDraft(formatNumber(value));
            setEditing(true);
          }}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              cancelOnBlur.current = true;
              setDraft(formatNumber(value));
              setError(null);
              event.currentTarget.blur();
            }
          }}
          step={step}
          min={minimum}
        />
        <small>{suffix}</small>
      </span>
      {error ? <small id={errorId} className="planner-field-error" role="alert">{error}</small> : null}
    </label>
  );
}

function formatNumber(value: number) {
  return String(Number(value.toFixed(2)));
}
