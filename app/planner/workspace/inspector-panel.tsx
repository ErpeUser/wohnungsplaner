"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

import { getFurnitureCatalogItem } from "../catalog/catalog.ts";
import type { CommandResult, PlannerCommand } from "../domain/commands.ts";
import type { PlannerBuiltIn, PlannerDocumentV3, PlannerPlacement } from "../domain/types.ts";
import { getChairModelForCatalogId } from "../chairs/chair-models.ts";
import { getTableModelForCatalogId } from "../tables/table-models.ts";
import { WC_WALLBOARD_BUILTIN_ID } from "../domain/wc-wallboards.ts";
import { WcWallboardPicker } from "./wc-wallboard-picker.tsx";
import { placementLabel } from "./placement-label.ts";
import { formatShoppingPrice, shoppingItemsForSelection, shoppingPriceLabel } from "./shopping-items.ts";

type InspectorPanelProps = {
  document: PlannerDocumentV3;
  selectionId: string | null;
  dispatch(command: PlannerCommand): CommandResult;
  select(id: string | null): void;
  temporarilyHiddenIds?: ReadonlySet<string>;
  onToggleVisibility?(id: string): void;
};

export function InspectorPanel({ document, selectionId, dispatch, temporarilyHiddenIds, onToggleVisibility }: InspectorPanelProps) {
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
      {selected ? <PlacementFields key={selected.id} document={document} placement={selected} dispatch={dispatch} /> : builtIn ? (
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
}: {
  document: PlannerDocumentV3;
  placement: PlannerPlacement;
  dispatch(command: PlannerCommand): CommandResult;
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
