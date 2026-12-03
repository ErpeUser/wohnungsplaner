#!/usr/bin/env bash
set -euo pipefail

commit="$1"
project="$2"
region="$3"
repository="$4"
service="$5"
mode=$(sed -n 's/.*"mode"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' /workspace/deploy-plan.json)
if [ "$mode" = "skip" ]; then
  echo "No production image required"
  exit 0
fi
[[ "$commit" =~ ^[0-9a-f]{40}$ ]] || { echo "A full source commit is required" >&2; exit 1; }
image="$region-docker.pkg.dev/$project/$repository/$service"
base_commit=$(sed -n 's/.*"baseCommit"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' /workspace/deploy-plan.json)
cache=()
if [[ "$base_commit" =~ ^[0-9a-f]{40}$ ]] && docker pull "$image:$base_commit"; then
  cache=(--cache-from "$image:$base_commit")
fi
if [ "$mode" = "runtime" ] && [ "${#cache[@]}" -gt 0 ]; then
  docker build "${cache[@]}" --file Dockerfile.runtime --build-arg "BASE_IMAGE=$image:$base_commit" --tag "$image:$commit" .
else
  docker build "${cache[@]}" --file Dockerfile --tag "$image:$commit" .
fi
docker push "$image:$commit"
