# Projektkontext – Wohnplaner

Diese Datei bewahrt nutzerspezifische Gestaltungsentscheidungen und offene Abnahmen. Vor visuellen Änderungen lesen und nach bestätigten Änderungen aktualisieren. `AGENTS.md` bleibt auf allgemeine Arbeitsregeln beschränkt.

## Status richtig lesen

- **Im Code:** Änderung ist in `main`; das beweist weder Deployment noch visuelle Abnahme.
- **Live bestätigt:** Commit/Revision und öffentliche Auslieferung wurden geprüft.
- **Visuell abgenommen:** Der Nutzer hat das sichtbare Ergebnis bestätigt.
- Unbekannte oder nicht belegte Zustände ausdrücklich offen lassen. Alte Commits nicht automatisch als erledigte Aufgaben behandeln.

## 1. Armlehnstuhl Kaleo Chenille Beige

- Produkt: [Möbelix – Livetastic Armlehnstuhl Kaleo Chenille Beige](https://www.moebelix.at/p/livetastic-armlehnstuhl-kaleo-chenille-beige-b-63-cm-001634004202)
- Katalog-ID: `chair-kaleo-chenille-beige`; Modell: `CHAIR_MODELS` in `app/planner/chairs/chair-models.ts`.
- Produktmaße: 63 × 64 × 87 cm; Sitz 46 × 46 cm, Sitzhöhe 50 cm; Armlehnenhöhe 66 cm; Chenille beige; 360° drehbar; schwarzer runder Tellerfuß.
- Weitere Modellparameter: Armlehnenbreite 5,5 cm; Fußspanne 50 cm; Fußhöhe 39 cm.
- Gestaltungsziel: Die echte Produkt-Silhouette nach Produktfotos treffen – breite, weich gerundete Polsterschale mit integrierten Armlehnen, breiter Rückenlehne und leicht abgesenkter Mitte der oberen Kontur. Die Form ist wichtiger als zusätzliche Ziernähte. Chenille-Farbton, Maße, Sitzhöhe und schwarzer Tellerfuß nicht ohne Auftrag verändern.
- Relevanter 3D-Code: `app/planner/scene-3d/furniture/chairs.tsx` (`KaleoArmchair`, Kaleo-Zweig von `ChairUpholstery`, `KaleoDiscBase`).
- Relevanter 2D-Code: Kaleo-Symbol in `app/planner/plan-2d/furniture-layer.tsx`.
- Verlauf: Commit `6d54dda` verfeinerte zuerst Polsterung/Nähte; danach meldete der Nutzer, dass die Stühle weiterhin gleich aussahen. Commit `70ccc68` verbreiterte daraufhin die Kaleo-Schale/obere Rückenlehne und änderte zusätzlich das 2D-Symbol.
- **Status:** Die gezielte Formüberarbeitung ist im Code vorhanden und wurde laut damaligem Verlauf deployed. Eine ausdrückliche visuelle Abnahme durch den Nutzer nach der zweiten Formänderung ist nicht dokumentiert. Bei Wiederaufnahme zuerst aktuelle Live-Ansicht und Referenz vergleichen; nicht bloß Nähte nacharbeiten.

## 2. Eichenparkett / Boden

- Gemeinsame Implementierung für 2D und 3D: `app/planner/domain/oak-parquet.ts`.
- Aktuelle Codebasis: `OAK_PARQUET.planColor = "#C88C4C"`; die deterministische Palette liegt in `PALETTE`.
- Gestaltungsziel laut aktueller Nutzerauswahl: **Gold-Kupfereiche #C88C4C**, zwischen Kupfereiche #C28A50 und intensivem Eichenorange #CD8D48. Deutlich orangegoldener und wärmer als der vorherige Ton, mit natürlichem Holzcharakter; keine erneute Farbänderung ohne Auftrag.
- Dielenaufteilung, Stabbreite, Maserung, Verlegerichtung und Geometrie unverändert lassen, sofern nicht ausdrücklich beauftragt.
- Verlauf: `39517bf` hellte den zuvor zu braunen Boden ab; `ffcdbb0` fügte anschließend eine leichte Eichenorange-/Honignuance hinzu. Der zweite Commit trug `[skip ci]`; später wurde ein Cloud Build manuell angestoßen.
- Nach erneuter Nutzerkorrektur am 03.12.2026: 2D-Grundfarbe `#9b7f63`; alle zwölf Atlasfarben einheitlich um RGB (+5, +4, −3) angepasst. Dielenlayout und Maserung unverändert; Farbstatistik-Test entsprechend präzisiert.
- Vorherige Farbfeinkorrektur live bestätigt: Commit `ffc3f9f` (Cloud Build `e8b9b797`, Revision `wohnungsplaner-00104-ziv`); der nachfolgende Sicherheitscommit `c0ee453` wurde ebenfalls erfolgreich ausgeliefert.
- Gewählte Gold-Kupfereiche: 2D-Grundfarbe `#C88C4C`; alle zwölf Atlasfarben gegenüber `#9b7f63` exakt gemäß Vorschau um RGB (+45, +13, −23) verschoben. Alle 2.097.152 Atlaspixel geprüft, keine abgeschnittenen Farbkanäle; Dielenlayout und 2D-/3D-Atlas-Zuordnung unverändert.
- **Status:** Gold-Kupfereiche live bestätigt: Commit `cd53f01`, Cloud Build `2285ecd4-aa71-4667-8b4a-b45b4383cc41`, Revision `wohnungsplaner-00110-cuf`. Die ausdrückliche visuelle Nutzerabnahme bleibt offen.

## 3. Weitere bekannte visuelle Anforderungen

- **Tapetenwände Zimmer 1:** warmes, helles Sandbeige mit feiner sichtbarer Leinenstruktur; keine braune/graue Abdunklung. 2D- und 3D-Darstellung gemeinsam prüfen. Wandposition und -größe nicht verändern. Historischer Commit: `74e1db9`.
- **Blumenwand:** klar erkennbare, dichte Blüten statt Moosfläche oder bloßer Farbpunkte. Holzlamellen erhalten; 2D/3D und gespeicherte Pläne/Datenmigration gemeinsam berücksichtigen. Historische Arbeiten: `618da52`, `4fec75a`, `9ca0b04`. Visuelle Abnahme nicht allein aus Commit oder Test ableiten.

## Pflege

Neue konkrete Nutzerwünsche, Korrekturen und noch offene visuelle Abnahmen hier knapp ergänzen. Nach bestätigter Live- und Nutzerabnahme Status aktualisieren; erledigte Punkte nicht löschen, sondern als abgeschlossen kennzeichnen, wenn sie für spätere Regressionen relevant bleiben.

## 4. Konsolidierung vom 03.12.2026

- Nutzerauftrag: Tests und Testframeworks entfernen; Quellen auf `main` konsolidieren; PC und GitHub synchronisieren; CI, Cloud Build und sichtbare 2D-/3D-Darstellung getrennt nachweisen.
- Parallelbetrieb: unabhängige Dateizuständigkeiten, ein Integrator, atomare Workspace-Sperre für Git-/Installations-/Buildvorgänge; keine automatischen Resets oder Stashes.
- Veröffentlichung: Anwendung und Assets im gleichen unveränderlichen Commit-Image. Kein veränderlicher Live-Asset-Zeiger; ältere Builds dürfen keinen neueren Stand überlagern.
- Statische Prüfungen und echter Produktionsbuild bleiben erhalten. Modell- und UI-Abnahme erfolgt sichtbar im vorhandenen Browser; eine Nutzerabnahme wird erst nach Rückmeldung eingetragen.

## 4. Konsolidierung und Darstellungsreparaturen – 03.12.2026

- Nutzerauftrag: Tests und Testframeworks vollständig entfernen; Build-, Typ-, Lint-, Asset-, Datenschutz- und sichtbare Browserprüfung behalten. Nur `main`, ein koordinierter Schreib-/Build-/Sync-Prozess.
- Alle 43 in den Screenshots erkennbaren Commits sind Vorfahren von `cd53f01`; ihre betroffenen Produktdateien sind erhalten oder später weiterentwickelt. Rote historische Checks bedeuten keinen verlorenen Commit.
- Der lokale WOLTU-WC-Wandboard-Versuch wird gesichert, aber nicht über die dokumentierte aktuelle Simple-Auswahl und die neuere WC-Persistenzkorrektur gelegt.
- Teppiche: alle Bodenbeläge unter Möbeln in 2D; Vintage-Motiv priorisieren; 3D-Maße nur einmal skalieren, geschlossene bodenliegende Geometrie statt schwebender oder fast deckungsgleicher Flächen.
- SCOUT: Außenmaße 60 × 56 × 34 cm beziehungsweise 63 × 191 × 24 cm erhalten. Kaschmir/Evoak, offene Regalfächer, profilierte Fronten, passende Griffposition und Siphonausschnitt anhand der hinterlegten Produktbilder; innere Brett- und Ausschnittmaße bleiben geschätzt.
- Küchenrückwand: beide Renderpfade verwenden dieselbe Komponente mit metrischer horizontaler Holzmaserung. Badspiegel: Ø 60 cm, Raumreflexion und rückwärtiger Lichtkranz nach Referenzbild.
- Reproduzierter 3D-Fehler: Nach Raumwechsel unzentrierte Tisch-/Küchen-/Sofageometrie, nach vollständigem Reload korrekt. Canvas-Lebensdauer pro Raum trennen; keine vermeintliche Formkorrektur an korrekt aufgebauten Möbeln vornehmen.
- Weitere Reparaturen: Textur-Uploads erst nach Bildankunft, sichere Autosave-Abgabe beim Verlassen, GLTF-Material-Cleanup, stabiler Wandschnitt und begrenzte Gehbewegung nach längerer Pause.
- Cloud Build veröffentlicht App und Assets im selben unveränderlichen Commit-Image. Alte separate Live-Asset-Zeiger werden nicht weiter angewendet; veraltete Builds dürfen keinen neuen Stand überschreiben.
- **Abnahme:** Änderungen mit Build und sichtbarem Raumwechsel prüfen; technische Live-Bestätigung und ausdrückliche Nutzerabnahme getrennt bewerten.
