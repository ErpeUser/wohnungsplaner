# AGENTS.md

## Projektregeln

- **Quelle:** Dieses Repository ist die einzige bearbeitbare Projektquelle. Arbeite ausschließlich auf `main`; keine Klone, Nebenbranches, Worktrees oder Pull Requests.
- **Projektkontext:** Vor visuellen Änderungen `PROJECT_CONTEXT.md` lesen. Nutzerentscheidungen, offene Abnahmen und den Status nach bestätigten Änderungen dort aktuell halten; allgemeine Arbeitsregeln bleiben in dieser Datei.
- **Generated:** `../Wohnungsplaner_Generated` ist nur für regenerierbare Abhängigkeiten, Builds, Tests, Browser-Artefakte, Caches, Logs und Reports. Keine Quelldateien dorthin kopieren. Keine Symlinks, Junctions oder generierten Output-Ordner im Quellprojekt.
- **Setup:** Node.js 24+. Vor npm-Arbeiten `npm run workspace:prepare`; kein `npm install` oder `npm ci` im Quellordner. Die vorhandenen npm-Skripte und Resolver verwenden.
- **Daten schützen:** Browserprofile und gespeicherte Wohnungspläne sind Nutzerdaten. Originalmodelle, Assets, Quellen und Lizenzen nicht ungeprüft löschen oder überschreiben. Die versionierte Startdatei `Wohnungsplaner starten.cmd` erhalten.
- **Änderungen:** Klein und gezielt arbeiten. Vorher betroffene Module, Imports, Typen, Persistenz, Tests und – bei 2D/3D-Änderungen – Asset-Pfade prüfen. Asset-Änderungen samt Manifest/Sidecar konsistent halten.
- **Prüfung:** Passende Modultests ausführen; als Standard `npm run workspace:test`, `npm run typecheck`, `npm run lint`, `npm run assets:check`, `npm run build`, `npm run privacy:check:strict` und `npm run git:policy`. Für größere/übergreifende Änderungen zusätzlich `npm run validate` und/oder `npm run quality:check`. Visuelle Änderungen mit einem bereits verfügbaren Browser prüfen; keine Browser-Binärdateien ohne Auftrag herunterladen.
- **Git:** Vor lokaler Synchronisierung `npm run github:status`; `npm run github:sync` nur bei sauberem Arbeitsbaum. Nur beabsichtigte Dateien committen. Niemals Force-Push, `git reset --hard`, `git clean -fd`, `git checkout -- .`, blindes Merge oder automatisches Stash/Pop; Hooks nicht umgehen.
- **Deployment:** `cloudbuild.yaml` baut und veröffentlicht über Google Cloud Build, Artifact Registry und Cloud Run. Docker bleibt auf entfernten Build-Workern; niemals Docker Desktop/Engine/WSL-Container lokal installieren. Secrets gehören außerhalb des Repositories in Secret Manager.
- **Workflows:** Den bestehenden CI-Workflow wiederverwenden. Neue GitHub-Actions-Workflows nur bei echtem Bedarf und ausdrücklichem Auftrag anlegen.
- **Ergebnis:** Tests, Commit, Cloud-Build und Live-Deployment getrennt bewerten. Änderungen erst als live melden, wenn der Deployment-Lauf erfolgreich ist und `https://wohnplaner.web.app/__codex/health` den erwarteten Commit bestätigt.
