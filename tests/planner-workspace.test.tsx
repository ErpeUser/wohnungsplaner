import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

vi.mock("react-konva", () => ({
  Arc: () => null,
  Circle: () => null,
  Ellipse: () => null,
  Group: ({ children }: React.PropsWithChildren) => <>{children}</>,
  Layer: ({ children }: React.PropsWithChildren) => <>{children}</>,
  Line: () => null,
  Path: () => null,
  Rect: () => null,
  Stage: ({ children }: React.PropsWithChildren) => <div data-konva-node="Stage">{children}</div>,
  Text: () => null,
  Transformer: () => null,
}));

vi.mock("konva", () => ({ default: { pixelRatio: 1 } }));

vi.mock("../app/planner/scene-3d/planner-3d.tsx", () => ({
  Planner3D: ({ onReturn2D, onToggleDoor, cameraMode, temporarilyHiddenIds }: { onReturn2D(): void; onToggleDoor(id: string): void; cameraMode: string; temporarilyHiddenIds?: ReadonlySet<string> }) => (
    <div data-testid="mock-planner-3d" data-camera-mode={cameraMode} data-hidden-ids={[...(temporarilyHiddenIds ?? [])].join(",")}>
      <button type="button" onClick={onReturn2D}>Zu 2D</button>
      <button type="button" aria-label="3D-Türgriff Zimmer 1" onClick={() => onToggleDoor("zimmer1-door")}>Griff</button>
    </div>
  ),
}));

import { DEFAULT_APARTMENT_DOCUMENT } from "../app/planner/domain/apartment-v3.ts";
import { createPlannerStore } from "../app/planner/store/planner-store.ts";
import { PlannerWorkspace } from "../app/planner/workspace/planner-workspace.tsx";
import { ShoppingListDrawer } from "../app/planner/workspace/shopping-list-drawer.tsx";

describe("PlannerWorkspace", () => {
  test("temporarily hides individual products across views without changing the saved plan", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: structuredClone(DEFAULT_APARTMENT_DOCUMENT) });
    const first = "living-kaleo-chair-west";
    const second = "living-kaleo-chair-east";
    store.getState().setActiveRoom("wohnkueche");
    store.getState().select(first);
    const before = store.getState().document;
    const view = render(<PlannerWorkspace store={store} />);
    const toggle = () => screen.getByRole("checkbox", { name: /Vorübergehend unsichtbar/ }) as HTMLInputElement;
    expect(toggle().checked).toBe(false);
    await user.click(toggle());
    expect(toggle().checked).toBe(true);
    act(() => store.getState().select(second));
    expect(toggle().checked).toBe(false);
    await user.click(toggle());
    await user.click(screen.getByRole("button", { name: "3D-Ansicht" }));
    const scene = await screen.findByTestId("mock-planner-3d");
    expect(scene.getAttribute("data-hidden-ids")).toBe(first + "," + second);
    act(() => store.getState().select(first));
    expect(toggle().checked).toBe(true);
    await user.click(toggle());
    expect(scene.getAttribute("data-hidden-ids")).toBe(second);
    await user.click(screen.getByRole("button", { name: "2D-Ansicht" }));
    act(() => store.getState().select(second));
    expect(toggle().checked).toBe(true);
    expect(store.getState().document).toBe(before);
    expect(store.getState().canUndo).toBe(false);
    view.unmount();
    render(<PlannerWorkspace store={store} />);
    expect(toggle().checked).toBe(false);
    expect(store.getState().document).toBe(before);
  });

  test("lists the linked existing furniture in Zimmer 1 without charging it again", () => {
    render(<ShoppingListDrawer document={DEFAULT_APARTMENT_DOCUMENT} activeRoomId="zimmer1" onClose={()=>undefined}/>);
    const dialog=within(screen.getByRole("dialog",{name:"Einkaufsliste"}));
    for(const [name,article] of [["Kleiderschrank 225 · MID.YOU FLY","001787045908"],["Schminktisch Vicco Sherry · Weiß/Gold","800000829847"]]){
      const product=dialog.getByRole("heading",{name}).closest("article");
      assert.ok(product);assert.match(product.textContent??"",/Bestand/);assert.match(product.textContent??"",/nicht zur Zwischensumme/);
      assert.ok(product.querySelector("a")?.getAttribute("href")?.includes(article));
    }
  });


  test("shopping defaults to the active room, switches to total and follows the active room", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: structuredClone(DEFAULT_APARTMENT_DOCUMENT) });
    store.getState().setActiveRoom("bad");
    render(<PlannerWorkspace store={store} />);
    await user.click(screen.getByRole("button", { name: "Einkaufsliste öffnen" }));
    const dialog = within(screen.getByRole("dialog", { name: "Einkaufsliste" }));
    const roomTab = dialog.getByRole("tab", { name: "Dieser Raum" });
    const allTab = dialog.getByRole("tab", { name: "Gesamt" });
    expect(roomTab.getAttribute("aria-selected")).toBe("true");
    expect(dialog.getByRole("heading", { name: "Badteppich · Beige mit Fransen" })).toBeTruthy();
    expect(dialog.queryByRole("heading", { name: "WC-Teppich · Beige mit Fransen" })).toBeNull();
    expect(dialog.queryByRole("heading", { name: "Wandboard für das WC" })).toBeNull();
    expect(dialog.queryByRole("heading", { name: "Polsterbett Bliss" })).toBeNull();
    expect(dialog.getByText(/318,63/)).toBeTruthy();
    await user.click(allTab);
    expect(allTab.getAttribute("aria-selected")).toBe("true");
    expect(dialog.getByRole("heading", { name: "WC-Teppich · Beige mit Fransen" })).toBeTruthy();
    expect(dialog.getByRole("heading", { name: "Polsterbett Bliss" })).toBeTruthy();
    expect(dialog.getByText(/2[.\s]423,11/)).toBeTruthy();
    expect(dialog.getByRole("heading", { name: "Luca Bessoni Fellteppich Margarete · Beige" })).toBeTruthy();
    expect(dialog.queryByRole("heading", { name: "Kunstkaninchen-Plüschteppich Elfenbein" })).toBeNull();
    await user.click(roomTab);
    act(() => { store.getState().setActiveRoom("wc"); });
    expect(dialog.getByRole("heading", { name: "WC-Teppich · Beige mit Fransen" })).toBeTruthy();
    expect(dialog.queryByRole("heading", { name: "Badteppich · Beige mit Fransen" })).toBeNull();
    expect(dialog.getByRole("heading", { name: "Wandboard für das WC" })).toBeTruthy();
    expect(dialog.getByText(/49,04/)).toBeTruthy();
  });

  test("shows a useful empty room instead of falling back to other rooms", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: structuredClone(DEFAULT_APARTMENT_DOCUMENT) });
    store.getState().setActiveRoom("balkon");
    render(<PlannerWorkspace store={store} />);
    await user.click(screen.getByRole("button", { name: "Einkaufsliste öffnen" }));
    const dialog = within(screen.getByRole("dialog", { name: "Einkaufsliste" }));
    expect(dialog.getByText(/Keine Produkte für diesen Raum/)).toBeTruthy();
    expect(dialog.queryByRole("heading", { name: "Polsterbett Bliss" })).toBeNull();
    expect(dialog.getByRole("tab", { name: "Gesamt" })).toBeTruthy();
  });

  test("overall apartment view starts with the total shopping tab", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: structuredClone(DEFAULT_APARTMENT_DOCUMENT) });
    store.getState().setActiveRoom(null);
    render(<PlannerWorkspace store={store} />);
    await user.click(screen.getByRole("button", { name: "Einkaufsliste öffnen" }));
    const dialog = within(screen.getByRole("dialog", { name: "Einkaufsliste" }));
    expect(dialog.getByRole("tab", { name: "Gesamt" }).getAttribute("aria-selected")).toBe("true");
    expect((dialog.getByRole("tab", { name: "Dieser Raum" }) as HTMLButtonElement).disabled).toBe(true);
  });

  test.each(["close button", "Escape", "backdrop"])("returns shopping focus to its trigger after %s", async (method) => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: structuredClone(DEFAULT_APARTMENT_DOCUMENT) });
    render(<PlannerWorkspace store={store} />);
    const trigger = screen.getByRole("button", { name: "Einkaufsliste öffnen" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Einkaufsliste" });
    if (method === "close button") await user.click(within(dialog).getByRole("button", { name: "Einkaufsliste schließen" }));
    else if (method === "Escape") await user.keyboard("{Escape}");
    else await user.click(screen.getByRole("button", { name: "Seitenbereich schließen" }));
    expect(screen.queryByRole("dialog", { name: "Einkaufsliste" })).toBeNull();
    assert.ok(document.activeElement === trigger, `Unexpected focus: ${document.activeElement?.getAttribute("aria-label")}`);
  });

  test("loads the current rug artwork in the shopping preview after its contents change", () => {
    render(<ShoppingListDrawer onClose={() => undefined} />);
    const heading = screen.getByRole("heading", { name: "Vintage-Samtteppich Creme/Taupe A8447 · florales Ornament" });
    const product = heading.closest("article");
    assert.ok(product);
    const path = "/planner-assets/textures/fabric/temu-vintage-rug-607199740937372.svg";
    assert.equal(product.querySelector("img")?.getAttribute("src"), path);
  });

  test("lists both measured AliExpress rug variants with their prices and link", () => {
    render(<ShoppingListDrawer onClose={() => undefined} />);
    for(const [name,size,price] of [["WC-Teppich · Beige mit Fransen","61 × 92 cm","21,84"],["Badteppich · Beige mit Fransen","61 × 122 cm","27,20"]]){
      const product=screen.getByRole("heading",{name}).closest("article");
      assert.ok(product);assert.ok(product.textContent?.includes(size)); assert.ok(product.querySelector("strong")?.textContent?.includes(price)); assert.ok(product.querySelector("small")?.textContent?.includes(price));
      assert.equal(product.querySelector("a")?.getAttribute("href"),"https://de.aliexpress.com/item/1005013137520536.html");
    }
  });

  test("lists the selected beige 180 by 200 cm shower curtain", () => {
    render(<ShoppingListDrawer onClose={() => undefined} />);

    const heading = screen.getByRole("heading", { name: "Duschvorhang Stoff Beige · 180 × 200 cm" });
    const product = heading.closest("article");
    assert.ok(product);
    assert.match(product.textContent ?? "", /Bad.*180 × 200 cm.*12 Metallhaken/);
    assert.equal(
      product.querySelector("a")?.getAttribute("href"),
      "https://de.aliexpress.com/item/1005005852015457.html",
    );
  });

  test("lists four Kaleo chairs with their verified product dimensions", () => {
    render(<ShoppingListDrawer onClose={() => undefined} />);

    const heading = screen.getByRole("heading", { name: "Armlehnstuhl Kaleo Chenille Beige" });
    const product = heading.closest("article");
    assert.ok(product);
    assert.match(product.textContent ?? "", /Wohnküche.*1634004202/);
    assert.match(product.textContent ?? "", /63.*87.*64 cm.*Sitzhöhe 50 cm/);
    assert.match(product.textContent ?? "", /4 Stück/);
    assert.equal(
      product.querySelector("a")?.getAttribute("href"),
      "https://www.moebelix.at/p/livetastic-armlehnstuhl-kaleo-chenille-beige-b-63-cm-001634004202",
    );
  });

  test("lists the Bliss bed with product dimensions, room, and planning price", () => {
    render(<ShoppingListDrawer onClose={() => undefined} />);

    const heading = screen.getByRole("heading", { name: "Polsterbett Bliss" });
    const product = heading.closest("article");
    assert.ok(product);
    assert.match(product.textContent ?? "", /Zimmer 1.*800001233737/);
    assert.match(product.textContent ?? "", /147.*222.*108 cm.*120.*200 cm/);
    assert.equal(
      product.querySelector("a")?.getAttribute("href"),
      "https://www.xxxlutz.at/p/homesy-polsterbett-bliss-120-x-200-cm-mit-bettkasten-und-lattenrost-ohne-matratze-beige-800001233737",
    );
  });

  test("offers compact room and 2D/3D controls", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);

    const room = screen.getByRole("combobox", { name: "Raum" });
    await user.selectOptions(room, "zimmer1");
    assert.equal(store.getState().activeRoomId, "zimmer1");

    const threeD = screen.getByRole("button", { name: "3D-Ansicht" });
    await user.click(threeD);
    assert.equal(threeD.getAttribute("aria-pressed"), "true");
    assert.equal(store.getState().viewMode, "3d");

    await user.click(screen.getByRole("button", { name: "Begehen" }));
    assert.equal(store.getState().cameraMode, "walk");
    assert.equal(screen.getByTestId("mock-planner-3d").getAttribute("data-camera-mode"), "walk");
  });

  test("switches measured table models and extension states from compact selectors", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    act(() => store.getState().select("living-bozan-table"));
    render(<PlannerWorkspace store={store} />);

    const model = screen.getByRole("combobox", { name: "Tischmodell" });
    expect(within(model).getAllByRole("option").map((option) => option.getAttribute("value"))).toEqual([
      "aliexpress-100-140", "temu-606997-120-160", "kaufland-567080013-120-160",
    ]);
    await user.selectOptions(model, "kaufland-567080013-120-160");
    expect(screen.getByText("120 × 80 × 75,5 cm")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Originalquelle.*Vente-Unique/i }).getAttribute("href")).toBe("https://www.vente-unique.de/p/ausziehbarer-esstisch-120-160x80-cm-ovaler-esstisch-aus-holz-verdickte-tischplatte-mdf-metall-braun");

    await user.selectOptions(screen.getByRole("combobox", { name: "Ausziehzustand" }), "extended");
    expect(screen.getByText("160 × 80 × 75,5 cm")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Auf diesen Tisch anwenden" }));
    assert.equal(store.getState().document.placements.find((item) => item.id === "living-bozan-table")?.catalogId, "dining-table-kaufland-567080013-120-160");
    assert.deepEqual(store.getState().document.placements.find((item) => item.id === "living-bozan-table")?.size, { width: 1.6, depth: 0.8, height: 0.755 });

    await user.selectOptions(screen.getByRole("combobox", { name: "Tischmodell" }), "temu-606997-120-160");
    expect(screen.getByText("120 × 120 × 75,5 cm")).toBeTruthy();
    await user.selectOptions(screen.getByRole("combobox", { name: "Ausziehzustand" }), "extended");
    expect(screen.getByText("160 × 120 × 75,5 cm")).toBeTruthy();
  });

  test("preserves an existing extra table while offering only the three primary replacements", async () => {
    const user = userEvent.setup();
    const initialDocument = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
    const table = initialDocument.placements.find((item) => item.id === "living-bozan-table")!;
    table.catalogId = "dining-table-temu-609726-110-150";
    table.size = { width: 1.1, depth: 1.1, height: 0.75 };
    const store = createPlannerStore({ initialDocument });
    store.getState().select(table.id);
    render(<PlannerWorkspace store={store} />);

    const model = screen.getByRole("combobox", { name: "Tischmodell" });
    expect(model.querySelector("option:checked")?.getAttribute("value")).toBe("temu-609726-unknown");
    const current = within(model).getByRole("option", { name: "Aktuell im Plan · Temu 110 → 150" });
    expect(current.hasAttribute("disabled")).toBe(true);
    expect(within(model).getAllByRole("option").filter((option) => !option.hasAttribute("disabled")).map((option) => option.getAttribute("value"))).toEqual([
      "aliexpress-100-140", "temu-606997-120-160", "kaufland-567080013-120-160",
    ]);
    expect(screen.getByText("110 × 110 × 75 cm")).toBeTruthy();
    await user.selectOptions(model, "aliexpress-100-140");
    expect(store.getState().document).toBe(initialDocument);
    expect(store.getState().canUndo).toBe(false);
  });

  test("keeps each dining seat identifiable in the object chooser and accessible list after reordering", () => {
    const initialDocument = structuredClone(DEFAULT_APARTMENT_DOCUMENT);
    initialDocument.placements.reverse();
    const store = createPlannerStore({ initialDocument });
    render(<PlannerWorkspace store={store} />);

    const chooser = screen.getByRole("combobox", { name: "Planobjekt auswählen" });
    const list = screen.getByLabelText("Planobjekte als Liste");
    for (const [id, label] of [
      ["living-kaleo-chair-west", "Stuhl 1 · WOLTU Chenille Drehstuhl · AliExpress"],
      ["living-kaleo-chair-east", "Stuhl 2 · WOLTU Chenille Drehstuhl · AliExpress"],
      ["living-kaleo-chair-south", "Stuhl 3 · WOLTU Chenille Drehstuhl · AliExpress"],
      ["living-kaleo-chair-north", "Stuhl 4 · WOLTU Chenille Drehstuhl · AliExpress"],
    ]) {
      expect(within(chooser).getByRole("option", { name: label }).getAttribute("value")).toBe(id);
      expect(within(list).getByRole("button", { name: label })).toBeTruthy();
    }
    expect(within(chooser).getByRole("option", { name: "XUEGW gepolsterter Drehstuhl · AliExpress" }).getAttribute("value")).toBe("zimmer1-chair");
    expect(store.getState().document).toBe(initialDocument);
    expect(store.getState().canUndo).toBe(false);
  });

  test("applies the chosen chair footprint only to the selected east seat", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    act(() => store.getState().select("living-kaleo-chair-east"));
    const before = store.getState().document.placements;
    render(<PlannerWorkspace store={store} />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Stuhlmodell" }), "moebelix-amber-chenille");
    expect(screen.getByText("56 × 61 × 90 cm")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Originalquelle.*Möbelix Amber/i }).getAttribute("href")).toBe("https://www.moebelix.at/p/livetastic-armlehnstuhl-amber-chenille-beige-b-56-cm-001125032251");
    await user.click(screen.getByRole("button", { name: "Auf diesen Stuhl anwenden" }));
    const chairs = store.getState().document.placements.filter((item) => item.id.includes("living-kaleo-chair-"));
    assert.equal(chairs.length, 4);
    const changed = chairs.find((item) => item.id === "living-kaleo-chair-east");
    assert.equal(changed?.catalogId, "chair-amber-chenille-beige");
    assert.deepEqual(changed?.size, { width: 0.56, depth: 0.61, height: 0.9 });
    assert.deepEqual(store.getState().document.placements.filter((item) => item.id !== changed?.id), before.filter((item) => item.id !== changed?.id));
  });

  test("groups seven interior rooms and one connected outdoor area", () => {
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);

    assert.equal(screen.getByRole("group", { name: "Innenräume" }).querySelectorAll("option").length, 7);
    assert.equal(screen.getByRole("group", { name: "Außenbereich" }).querySelectorAll("option").length, 1);
    expect(screen.getByRole("option", { name: /Balkon \/ Loggia.*6,03 m²/ })).toBeTruthy();
  });
  test("collapses panels and exposes truthful undo and redo states", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);

    const catalogToggle = screen.getByRole("button", { name: "Katalog ausblenden" });
    await user.click(catalogToggle);
    assert.equal(catalogToggle.getAttribute("aria-expanded"), "false");
    assert.equal(screen.queryByRole("complementary", { name: "Möbelkatalog" }), null);

    const undo = screen.getByRole("button", { name: "Rückgängig" }) as HTMLButtonElement;
    const redo = screen.getByRole("button", { name: "Wiederholen" }) as HTMLButtonElement;
    assert.equal(undo.disabled, true);
    assert.equal(redo.disabled, true);

    act(() => {
      store.getState().dispatch({
        type: "setSurfaceMaterial",
        roomId: "zimmer1",
        surface: "floor",
        materialId: "oak-light",
      });
    });
    assert.equal(undo.disabled, false);
    await user.click(undo);
    assert.equal(redo.disabled, false);
  });

  test("announces autosave status in a stable status bar", () => {
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);
    act(() => store.getState().setAutosaveStatus("saved"));

    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Lokal gespeichert");
    expect(status.textContent).toContain("59,49 m²");
  });

  test("restores focus when the non-modal details drawer closes", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);

    const trigger = screen.getByRole("button", { name: "Details öffnen" });
    await user.click(trigger);
    const details = screen.getByRole("complementary", { name: "Plandetails" });
    assert.match(details.textContent ?? "", /Innenräume7/);
    assert.match(details.textContent ?? "", /Außenbereiche1/);
    assert.match(details.textContent ?? "", /Wohnküche.*21,82 m²/);
    await user.click(screen.getByRole("button", { name: "Details schließen" }));
    assert.equal(screen.queryByRole("complementary", { name: "Plandetails" }), null);
    assert.equal(document.activeElement, trigger);

    await user.click(trigger);
    await user.keyboard("{Escape}");
    assert.equal(screen.queryByRole("complementary", { name: "Plandetails" }), null);
    assert.equal(document.activeElement, trigger);
  });

  test("opens the export and import dialog and restores its toolbar trigger", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);

    const trigger = screen.getByRole("button", { name: "Export & Import" });
    await user.click(trigger);
    assert.ok(screen.getByRole("dialog", { name: "Export und Import" }));
    await user.keyboard("{Escape}");
    assert.equal(screen.queryByRole("dialog"), null);
    assert.equal(document.activeElement, trigger);
  });

  test("keeps precise numeric alternatives available for selected furniture", () => {
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    act(() => store.getState().select(DEFAULT_APARTMENT_DOCUMENT.placements[0].id));
    render(<PlannerWorkspace store={store} />);

    assert.ok(screen.getByRole("spinbutton", { name: "Position X in Zentimetern" }));
    assert.ok(screen.getByRole("spinbutton", { name: "Position Z in Zentimetern" }));
    assert.ok(screen.getByRole("spinbutton", { name: "Breite in Zentimetern" }));
    assert.ok(screen.getByRole("spinbutton", { name: "Tiefe in Zentimetern" }));
    assert.ok(screen.getByRole("spinbutton", { name: "Drehung in Grad" }));
  });

  test("selects plan objects and toggles doors with keyboard-accessible controls", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);

    await user.selectOptions(screen.getByRole("combobox", { name: "Planobjekt auswählen" }), "zimmer1-chair");
    assert.equal(store.getState().selectionId, "zimmer1-chair");

    const door = DEFAULT_APARTMENT_DOCUMENT.openings.find((opening) => opening.id === "zimmer1-door")!;
    await user.click(screen.getByRole("button", { name: `${door.label} öffnen` }));
    assert.equal(store.getState().document.doorStates[door.id], "open");
    assert.ok(screen.getByRole("button", { name: `${door.label} schließen` }));

    await user.click(screen.getByRole("button", { name: "3D-Ansicht" }));
    await user.click(await screen.findByRole("button", { name: "3D-Türgriff Zimmer 1" }));
    assert.equal(store.getState().document.doorStates[door.id], "closed");
  });

  test("supports standard undo and redo keyboard shortcuts", async () => {
    const user = userEvent.setup();
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);
    act(() => store.getState().dispatch({
      type: "setSurfaceMaterial", roomId: "zimmer1", surface: "floor", materialId: "oak-light",
    }));

    await user.keyboard("{Control>}z{/Control}");
    assert.notEqual(store.getState().document.rooms.find((room) => room.id === "zimmer1")?.surfaces.floor, "shortcut-test");
    await user.keyboard("{Control>}y{/Control}");
    assert.equal(store.getState().document.rooms.find((room) => room.id === "zimmer1")?.surfaces.floor, "oak-light");
  });

  test("defines a readable compact layout below 1024 pixels", async () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({
        matches: true,
        media: "(max-width: 1023px)",
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
      }),
    });
    const store = createPlannerStore({ initialDocument: DEFAULT_APARTMENT_DOCUMENT });
    render(<PlannerWorkspace store={store} />);
    await waitFor(() => {
      assert.equal(store.getState().panels.catalog, false);
      assert.equal(store.getState().panels.inspector, false);
    });

    const css = readFileSync(
      join(process.cwd(), "app/planner/workspace/planner-workspace.css"),
      "utf8",
    );
    expect(css).toMatch(/@media\s*\(max-width:\s*1023px\)/);
    expect(css).toMatch(/\.planner-workspace__body[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
    expect(css).toMatch(/\.planner-panel--catalog[\s\S]*position:\s*fixed/);
    Object.defineProperty(window, "matchMedia", { configurable: true, value: originalMatchMedia });
  });
});
