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


## 5. Grundrissrekonstruktion nach Vermietungsplan – 04.12.2026

- Nutzerauftrag: Sämtliche provisorischen Wände, Öffnungen und Außenkonturen aus dem angehängten Wohnungsplan neu aufbauen; vorhandene Produktmaße und Produktmodelle erhalten, Möbel und Wanddekoration passend versetzen. Der Auftrag ersetzt frühere Positionsvorgaben für Wände und Wanddekoration ausdrücklich, nicht deren bestätigte Produktmaße oder Oberflächen.
- Einzige Geometriequelle: `apartment-plan-geometry.ts`. Die 390-Pixel-Maßstabsleiste entspricht 4 m; einheitlicher Maßstab 97,5 px/m, keine getrennte Streckung einzelner Räume. Rasterablesung mit ungefähr 1–3 cm Unsicherheit; keine behauptete Aufmaß- oder Fertigungsgenauigkeit.
- Bestand: 49 Wandsegmente einschließlich der gestuften Installationsschächte; 13 Öffnungen (8 Türen und 5 Fenster/Festverglasungen); 8 zusammenhängend definierte Bereiche. Eigene lichte Konturen dienen der Bemaßung, Flächenprüfung und Möbelplatzierung. Zimmer 2 besitzt ein Fenster, keine Balkontür. Der Außenzugang liegt am schrägen Rücklauf der Wohnküche; Loggia und Balkon erhalten keine erfundene Trennwand.
- Türblätter und Rohöffnungen sind getrennt: sechs Innentüren mit 80 cm Nennblattbreite, erhaltenen 200 cm Höhen und planrichtigem Anschlag. Fensterfelder unterscheiden feste und öffnende Teile; die sichtbaren Fassadenrahmen sitzen rund 9,7 cm innerhalb der gesamten Fassadenachse. Wand- und Fensterhöhen bleiben aus dem bisherigen Modell erhalten.
- 64 Elektrosymbole beziehungsweise Symbolgruppen sind anhand der Legende und ihrer Ankerpunkte eingeordnet. Symboltypen sind in 2D unterscheidbar; vorhandene Montagehöhen bleiben erhalten, neue nicht im 2D-Plan belegte Höhen sind als Annahme dokumentiert. Gruppenanzahlen werden nicht aus unlesbaren Rasterdetails erfunden.
- Sämtliche 92 vorhandenen Möbel-/Küchen-/Dekoobjekte behalten ihre vollständigen gespeicherten Produktdaten außer Position, Rotation und ungültigen alten Wandverweisen. Ausnahme ist allein die unten ausdrücklich bestätigte Teleskop-Montageeinstellung. Dies wurde für Standardmodell, Migration und Import separat verglichen. Zwei zusätzliche geflieste Wannenanschlussteile schließen ausschließlich eine bauliche Restfläche; das vorhandene Wannenprodukt wird nicht gestreckt.
- TV-Gruppe: ursprüngliche 195-cm-Lamellenplatte bleibt erhalten; die bereits in ihren Metadaten dokumentierte 4-cm-Bekleidung der Wohnküchentür ersetzt deren falschen pauschalen 8,5-cm-Rahmen. Gruppenmittelpunkt Z=7,8724105 m. Die im Modell sehr knappen Restabstände sind kein Nachweis der realen Montagepassung außerhalb der Rasterunsicherheit.
- Migration: `apartment-plan-2026-12-04-r1` wird genau einmal angewendet. Alte Einrichtungs-Upgrader und die Küchenboden-Aufbereitung dürfen danach keine Produkte oder Positionen zurücksetzen. Größere eigene Alt-Möbel ohne gültigen Platz bleiben unverändert erhalten und werden dauerhaft sichtbar markiert; neue ungültige Platzierungen bleiben gesperrt.
- Darstellungsreparatur: Offene 2D-Teppichkurven werden nicht mehr mit dem ungültigen Canvas-Füllwert `none` schwarz gefüllt; Teppichmuster und Maße bleiben gleich. Der senkrechte Badspiegel verwendet in 2D seinen tatsächlichen horizontalen Umriss statt einer liegenden Kreisscheibe.
- Quellenwiderspruch: Loggia im Grundriss mit 2,23 m², in der Tabelle mit 2,32 m². Die WNF von 59,49 m² passt zur Grundrissangabe 2,23 m²; Außenflächenangabe weiterhin 6,03 m² (2,23 + 3,80). Geometrie nicht zur Auflösung dieses Widerspruchs verzerren.
- Bestätigte Montageeinstellung: Der Nutzer hat am 04.12.2026 ausdrücklich freigegeben, den dargestellten Auszug derselben Teleskop-Duschstange (171–210 cm) von 205 cm auf die lichte Badweite von rund 185,6 cm einzustellen. Nur der Montageauszug ändert sich; Durchmesser, Höhe, Material, Produktidentität und der 180-cm-Vorhang bleiben erhalten.
- Prüfung: Raumweise 2D-/3D-Kontrolle einschließlich Küche, Blumenwand, Bad/WC, Garderobe, Zimmern und Außenfläche; Produktvergleich und Save/Load-/Import-Stabilität separat geprüft. Produktionsbuild, Typ-/Lint-/Asset-/Referenz- und Datenschutzprüfungen gehören zum Abschlussgate. Technische Live-Bestätigung wird über CI, Cloud Build und `/__codex/health` nachgewiesen; eine ausdrückliche visuelle Nutzerabnahme ist weiterhin offen.

## 6. Bestandsaufmaß Wohnbereich – 04.12.2026

- Der Nutzer hat den vorherigen rekonstruierten Stand positiv bestätigt und das neue Aufmaßblatt (Endstand mit Maßketten, Wandansicht und privaten Fotos) als vorrangige Quelle für die Wohnküche ergänzt. Keine Originalfotos oder PDF in das öffentliche Repository übernehmen.
- Maßkette von Tür 1 bis Tür 2: 110 / 463 / 159,5 / 117 cm (letzteres bis zur Steckdosenaußenkante, nicht die gesamte Wand). Fenster F1 74,5 cm; Lamellenfeld 130,5 cm; F2 115 cm und F3 103 cm als zusammenhängende 218-cm-Anlage. Balkontür 84 cm Blatt / 100 cm Öffnung; Zimmertüren 80 cm Blatt, 4-cm-Rahmen.
- Lichte Höhe Wohnküche 250 cm, Fensterbank OK 65,5 / UK 62 cm, Tiefe 18 cm und Überstand 4 cm. Fensterrahmenoberkante 225 cm und Querprofilmitte 90,5 cm laut Schätzung im Aufmaß; Profilquerschnitte bleiben modelliert. F1/F2 mit Beschlägen, F3 fest; Balkontür ohne erfundenen horizontalen Riegel.
- Die geschätzten Winkel werden für einen geschlossenen Anschluss an die vorhandene Zimmer-2-Fassade auf ca. 109,65° / 90° / 160,35° angepasst; die gemessenen Längen bleiben unverändert. Die angrenzende Zimmer-2-Trennwand verschiebt sich aus dieser Einpassung ca. 12,75 cm; nicht vermessene Konturen und Flächenangaben bleiben aus dem Vermietungsplan abgeleitet.
- Lamellen 130,5 × 250 cm, Blumenfeld 148 × 75 cm (Breite geschätzt), Uhr 50 × 50 cm, Leuchte 18 × 20 cm (geschätzt); Montagehöhen nach Wandansicht angenähert. TV-Lamellen behalten 195 cm Breite und folgen der neuen Raumhöhe. Übrige Produktmaße und Materialien erhalten.
- Steckdosen und Schalter am vermessenen Wandzug nach Foto und Maßkette positioniert; Montagehöhen 30/105 cm geschätzt. Einheitliche kleinere 3D-Abdeckplatten, stimmige Türbekleidungen, begrenzte Lamellenreliefs, Fensterbänke auch in 2D; in Zimmer 1/2 nur analoger geschätzter Fensterbanküberstand, keine Übertragung der gemessenen Wohnküchen-Fensterhöhen.
- Migration r2: Bereits rekonstruierte r1-Pläne nicht erneut komplett einrichten, sondern neue Architektur und betroffene Bestandsobjekte übernehmen. Nicht betroffene gespeicherte Möbelpositionen/Produktmaße erhalten, bei ungültiger Lage in betroffenen Räumen neu einpassen; persönliche Änderungen nicht pauschal durch Standardwerte ersetzen. Neue visuelle Nutzerabnahme offen.
- Rechnerische lichte Grundrissflächen nach Aufmaß-Einpassung: Wohnküche ca. 22,65 m² und Zimmer 2 ca. 9,70 m²; offizielle Mietplanflächen 21,82 bzw. 10,15 m² bleiben ausdrücklich separat und werden nicht als nachgemessene Flächen ausgegeben.
- Nachprüfung anhand der privaten Fotoreferenz: normale weiße Innentürblätter flach mit schmaler Schattenfuge und dezenten metallischen Drückern/Scharnieren statt einer breiten schwarzen Umrandung. Übertragung ausschließlich auf gewöhnliche weiße Innentüren; Türmaße, Anschlag, Sicherheitstür und Glastür bleiben unverändert. 8-cm-Steckdosenabdeckungen erhalten eine sichtbare, maßstäblich plausiblere runde Schuko-Einlage; Profil- und Beschlagmaße bleiben geschätzt. Keine Änderung der Produktdaten.
