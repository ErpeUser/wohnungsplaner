# AGENTS.md
- Nur dieses Repository auf `main` bearbeiten; keine Klone, Nebenbranches, Worktrees oder PRs. Vorher `git status`, `npm run github:status` und `PROJECT_CONTEXT.md` lesen.
- Parallel nur unabhängige Dateien mit klarer Zuständigkeit bearbeiten; genau ein Koordinator integriert, installiert, baut, committet und synchronisiert. Workspace-Sperren nie umgehen; fremde Änderungen erhalten.
- Vor Integration aktuellen Stand und Diff erneut prüfen; bei weitergezogenem `main` Änderungen neu abgleichen. Nur geprüfte Dateien committen, kein Force-Push, Hard-Reset, blindes Merge, Clean oder Auto-Stash; Hooks erhalten.
- Node 24+; zuerst `npm run workspace:prepare`. Pakete, Builds und Reports nur nach `../Wohnungsplaner_Generated`; kein npm-Install im Quellordner, keine Links, kein lokales Docker.
- Pläne, Browserprofile, Originalmodelle, Referenzen, Lizenzen und `Wohnungsplaner starten.cmd` erhalten. Branches/Worktrees erst nach nachgewiesener Integration und Sicherung entfernen.
- Keine Tests oder Testframeworks hinzufügen. Änderungen mit `npm run validate`, `npm run build`, `npm run privacy:check:strict` und `npm run git:policy` prüfen; 2D/3D sichtbar mit vorhandenem Browser und Referenzen vergleichen.
- Bestehenden CI-/Cloud-Build-Weg nutzen; unveränderliche Commit-Images, Secrets nur extern. Vor Veröffentlichung aktuellen `main` prüfen.
- Fertig erst mit belegtem CI-/Cloud-Build-Erfolg, erwartetem `sourceCommit` unter `https://wohnplaner.web.app/__codex/health` und gleichem sauberem PC-/GitHub-Stand. `github:sync` nur sauber und FF-only; Nutzerabnahme getrennt in `PROJECT_CONTEXT.md` dokumentieren.
