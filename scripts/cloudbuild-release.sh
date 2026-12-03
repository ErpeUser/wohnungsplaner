#!/usr/bin/env bash
set -euo pipefail

action="$1"
COMMIT_SHA="$2"
BUILD_ID="$3"
PROJECT_ID="$4"
_REGION="$5"
_REPOSITORY="$6"
_SERVICE="$7"

resolve_python() {
  local sdk_root bundled
  if command -v python3 >/dev/null 2>&1; then
    command -v python3
    return
  fi
  # The Google Cloud CLI Debian images ship bundled Python, not system python3.
  sdk_root=$(gcloud info --format='value(installation.sdk_root)')
  bundled="$sdk_root/platform/bundledpythonunix/bin/python3"
  if [ -x "$bundled" ]; then
    printf '%s\n' "$bundled"
    return
  fi
  echo "No executable Python found in the Google Cloud CLI image" >&2
  return 1
}

github_json() {
  curl --fail --silent --show-error --connect-timeout 10 --max-time 25 --retry 2 --retry-delay 2 \
    -H 'Accept: application/vnd.github+json' "$1"
}
current_main() {
  github_json "https://api.github.com/repos/ErpeUser/wohnungsplaner/branches/main" |
    "$python_bin" -c 'import json, re, sys; value=json.load(sys.stdin)["commit"]["sha"]; re.fullmatch(r"[0-9a-f]{40}", value) or sys.exit("Invalid main commit"); print(value)'
}
mark_superseded() {
  echo "This build was superseded by a newer main commit; production remains unchanged"
  "$python_bin" -c '
import json
path = "/workspace/deploy-plan.json"
with open(path, encoding="utf-8") as handle:
    plan = json.load(handle)
plan["mode"] = "skip"
plan["reason"] = "Superseded by a newer main commit."
with open(path, "w", encoding="utf-8") as handle:
    json.dump(plan, handle, indent=2)
    handle.write("\n")
'
}

case "$action" in
gate)
mode=$(sed -n 's/.*"mode"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' /workspace/deploy-plan.json)
if [ "$mode" = "skip" ]; then
  echo "No production files changed; GitHub deployment gate is not required"
  exit 0
fi
if ! [[ "${COMMIT_SHA:-}" =~ ^[0-9a-f]{40}$ ]]; then
  echo "A full Git commit SHA is required for production deployment" >&2
  exit 1
fi
python_bin=$(resolve_python)
latest_main_sha=$(current_main)
if [ "$latest_main_sha" != "$COMMIT_SHA" ]; then mark_superseded; exit 0; fi
check_url="https://api.github.com/repos/ErpeUser/wohnungsplaner/commits/${COMMIT_SHA}/check-runs?per_page=100"
gate_state="missing"
deadline=$((SECONDS + 600))
while [ "$SECONDS" -lt "$deadline" ]; do
  if check_json=$(github_json "$check_url"); then
    gate_state=$(printf '%s' "$check_json" | EXPECTED_COMMIT="$COMMIT_SHA" "$python_bin" -c '
import json, os, sys
runs = [item for item in json.load(sys.stdin).get("check_runs", [])
        if item.get("name") == "Fast quality gate"
        and item.get("head_sha") == os.environ["EXPECTED_COMMIT"]
        and item.get("app", {}).get("slug") == "github-actions"]
if not runs:
    print("missing")
else:
    run = max(runs, key=lambda item: item.get("id", 0))
    print("{}:{}".format(run.get("status", "missing"), run.get("conclusion") or ""))
')
    echo "GitHub Fast quality gate: $gate_state"
    case "$gate_state" in
      completed:success) break ;;
      completed:*)
        latest_main_sha=$(current_main)
if [ "$latest_main_sha" != "$COMMIT_SHA" ]; then mark_superseded; exit 0; fi
        echo "GitHub Fast quality gate did not succeed: $gate_state" >&2; exit 1 ;;
    esac
  else
    echo "GitHub temporarily unavailable; retrying within the bounded gate wait" >&2
  fi
  remaining=$((deadline - SECONDS))
  if [ "$remaining" -le 0 ]; then break; fi
  if [ "$remaining" -gt 20 ]; then sleep 20; else sleep "$remaining"; fi
done
latest_main_sha=$(current_main)
if [ "$latest_main_sha" != "$COMMIT_SHA" ]; then mark_superseded; exit 0; fi
if [ "$gate_state" != "completed:success" ]; then
  echo "GitHub Fast quality gate did not succeed within ten minutes: $gate_state" >&2
  exit 1
fi
;;
deploy)
mode=$(sed -n 's/.*"mode"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' /workspace/deploy-plan.json)
if [ "$mode" = "skip" ]; then
  echo "Cloud Run deployment skipped for mode: $mode"
  exit 0
fi
if ! [[ "${COMMIT_SHA:-}" =~ ^[0-9a-f]{40}$ ]]; then
  echo "A full Git commit SHA is required for Cloud Run deployment" >&2
  exit 1
fi
python_bin=$(resolve_python)
latest_main_sha=$(current_main)
if [ "$latest_main_sha" != "$COMMIT_SHA" ]; then mark_superseded; exit 0; fi
candidate_tag="candidate-${BUILD_ID:0:12}"
image="${_REGION}-docker.pkg.dev/${PROJECT_ID}/${_REPOSITORY}/${_SERVICE}:${COMMIT_SHA}"
cleanup_candidate() {
  gcloud run services update-traffic "${_SERVICE}" --region "${_REGION}" --remove-tags "$candidate_tag" >/dev/null 2>&1 || true
}
trap cleanup_candidate EXIT
gcloud run deploy "${_SERVICE}" \
  --image "$image" --region "${_REGION}" --platform managed \
  --allow-unauthenticated --port 8080 --cpu 1 --memory 1Gi \
  --concurrency 40 --min 0 --max 2 --cpu-boost --no-traffic --tag "$candidate_tag" \
  --set-env-vars HOST=0.0.0.0,PLANNER_PIN_REQUIRED=1,CODEX_SOURCE_COMMIT=${COMMIT_SHA} \
  --set-secrets PLANNER_ACCESS_PIN=PLANNER_ACCESS_PIN:latest,PLANNER_COOKIE_KEY=PLANNER_COOKIE_KEY:latest

service_json=$(gcloud run services describe "${_SERVICE}" --region "${_REGION}" --format=json)
candidate_info=$(printf '%s' "$service_json" | CANDIDATE_TAG="$candidate_tag" "$python_bin" -c '
import json, os, sys
data = json.load(sys.stdin)
target = next((item for item in data.get("status", {}).get("traffic", []) if item.get("tag") == os.environ["CANDIDATE_TAG"]), None)
if target is None: raise SystemExit("Candidate traffic tag missing")
url, revision = target.get("url", ""), target.get("revisionName", "")
if not url or not revision: raise SystemExit("Candidate URL or revision missing")
print(url + "\t" + revision)
')
candidate_url="${candidate_info%%$'\t'*}"
revision="${candidate_info#*$'\t'}"
if [ -z "$candidate_url" ] || [ -z "$revision" ] || [ "$revision" = "$candidate_info" ]; then
  echo "Could not resolve candidate URL and revision" >&2; exit 1
fi
verify_health() {
  local label="$1"; local payload="$2"
  printf '%s health: %s\n' "$label" "$payload"
  printf '%s' "$payload" | EXPECTED_COMMIT="$COMMIT_SHA" EXPECTED_REVISION="$revision" EXPECTED_SERVICE="$_SERVICE" "$python_bin" -c '
import json, os, sys
health = json.load(sys.stdin)
expected = {"status": "ok", "sourceCommit": os.environ["EXPECTED_COMMIT"],
            "revision": os.environ["EXPECTED_REVISION"], "service": os.environ["EXPECTED_SERVICE"]}
for key, value in expected.items():
    if health.get(key) != value: raise SystemExit("Health mismatch for " + key)
'
}
candidate_health=$(curl --fail --silent --show-error --connect-timeout 10 --max-time 30 --retry 5 --retry-delay 2 --retry-connrefused "$candidate_url/__codex/health")
verify_health "Candidate" "$candidate_health"
root_status=$(curl --silent --show-error --connect-timeout 10 --max-time 30 --output /dev/null --write-out '%{http_code}' "$candidate_url/")
[ "$root_status" = "401" ] || { echo "PIN-protected candidate root returned $root_status, expected 401" >&2; exit 1; }

latest_main_sha=$(current_main)
if [ "$latest_main_sha" != "$COMMIT_SHA" ]; then
  echo "Candidate stale; main advanced to $latest_main_sha. Production traffic unchanged."
  exit 0
fi
gcloud run services update-traffic "${_SERVICE}" --region "${_REGION}" --to-revisions "${revision}=100"
gcloud run services update-traffic "${_SERVICE}" --region "${_REGION}" --remove-tags "$candidate_tag" >/dev/null
trap - EXIT
service_json=$(gcloud run services describe "${_SERVICE}" --region "${_REGION}" --format=json)
active_revision=$(printf '%s' "$service_json" | "$python_bin" -c '
import json, sys
data=json.load(sys.stdin)
active=[x for x in data.get("status",{}).get("traffic",[]) if x.get("percent")==100 and not x.get("tag")]
if len(active)!=1: raise SystemExit("Expected exactly one untagged 100-percent target")
print(active[0].get("revisionName",""))
')
[ "$active_revision" = "$revision" ] || { echo "Traffic target mismatch: $active_revision" >&2; exit 1; }
service_url=$(printf '%s' "$service_json" | "$python_bin" -c 'import json,sys; print(json.load(sys.stdin).get("status",{}).get("url",""))')
[ -n "$service_url" ] || { echo "Cloud Run service URL missing" >&2; exit 1; }
service_health=$(curl --fail --silent --show-error --connect-timeout 10 --max-time 30 --retry 5 --retry-delay 2 --retry-connrefused "$service_url/__codex/health")
verify_health "Cloud Run production" "$service_health"
hosting_health=$(curl --fail --silent --show-error --connect-timeout 10 --max-time 30 --retry 5 --retry-delay 2 --retry-connrefused "https://wohnplaner.web.app/__codex/health")
verify_health "Firebase Hosting" "$hosting_health"
echo "Production verified: commit $COMMIT_SHA, revision $revision, traffic 100 percent."
;;
*) echo "Unknown release action: $action" >&2; exit 2 ;;
esac
