#!/usr/bin/env bash
# Install in the user's shell only. Run from an extracted copy of the project.
set -euo pipefail
umask 077
fail() { printf '%s\n' "$*" >&2; exit 1; }
id=karen.clock
src=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
config="$HOME/.config/omarchy"
dest="$config/plugins/$id"
files=(manifest.json Panel.qml BarWidget.qml Persian.js Model.js NOTICE.md LICENSE)
[[ $# -le 1 ]] || fail 'Usage: bash install.sh [--check | --remove]'
case "${1:-}" in
  --help|-h) echo 'Usage: bash install.sh [--check | --remove]'; exit 0 ;;
  --check|--remove|'') ;;
  *) fail 'Unknown option. Use --help.' ;;
esac
for cmd in omarchy omarchy-shell jq; do
  command -v "$cmd" >/dev/null || fail "Command not found: $cmd"
done
omarchy-shell shell ping >/dev/null || fail 'Run this inside your Omarchy session.'
if command -v omarchy-hyprland-session-locked >/dev/null && omarchy-hyprland-session-locked; then
  fail 'Unlock the desktop first.'
fi
[[ ! -L "$dest" ]] || fail 'Refusing to replace a symlink.'
if [[ -e "$dest" ]]; then
  jq -e '.id=="karen.clock" and .omarchy.clonedFrom=="omarchy.clock"' "$dest/manifest.json" >/dev/null ||
    fail 'Unexpected plugin in destination.'
  [[ ! -e "$dest/.git" ]] || fail 'Manage this Git checkout through the Omarchy plugin manager.'
  [[ "$src/" != "$(realpath "$dest")/"* ]] || fail 'Run from a separate source directory.'
fi
plugins=$(omarchy-shell shell listPlugins)
active() { jq -e --arg id "$1" 'any(.[]; .id==$id and .enabled)' <<<"$plugins" >/dev/null; }
was_active=0
if active "$id"; then was_active=1; fi
if [[ ${1:-} == --remove ]]; then
  [[ -d "$dest" ]] || { echo 'Already removed.'; exit 0; }
else
  jq -e 'any(.[]; .id=="omarchy.clock")' <<<"$plugins" >/dev/null || fail 'Built-in clock unavailable.'
  jq -e 'all(.[]; (.enabled and .clonedFrom=="omarchy.clock" and .id!="karen.clock") | not)' <<<"$plugins" >/dev/null ||
    fail 'Disable the other clock clone before installing.'
  for file in "${files[@]}"; do
    [[ -f "$src/$file" && ! -L "$src/$file" ]] || fail "Missing or unsafe file: $file"
  done
  omarchy plugin validate "$src"
  [[ ${1:-} != --check ]] || { echo 'Checks passed. No changes made.'; exit 0; }
fi

mkdir -p "$config/plugins" "$config/persian-calendar-backups"
backup=$(mktemp -d "$config/persian-calendar-backups/release-XXXXXX")
echo "Backup: $backup"
[[ ! -f "$config/shell.json" ]] || cp -a -- "$config/shell.json" "$backup/"
rollback() {
  trap - ERR
  set +e
  echo "Operation failed. Attempting to restore the previous clock. Backup: $backup" >&2
  if [[ -d "$dest" && ! -d "$backup/stage" && ${1:-} != --remove ]]; then
    omarchy plugin disable "$id" >/dev/null 2>&1
    mv -- "$dest" "$backup/failed"
  fi
  if [[ -d "$backup/plugin" && ! -e "$dest" ]]; then mv -- "$backup/plugin" "$dest"; fi
  omarchy-shell shell rescanPlugins >/dev/null
  if (( was_active )); then omarchy plugin enable "$id" >/dev/null; fi
  omarchy restart shell >/dev/null
  exit 1
}
if [[ ${1:-} != --remove ]]; then
  mkdir "$backup/stage"
  for file in "${files[@]}"; do install -m644 -- "$src/$file" "$backup/stage/"; done
fi
trap 'rollback "${1:-}"' ERR
if [[ ${1:-} == --remove && $was_active == 1 ]]; then omarchy plugin disable "$id"; fi
if [[ -d "$dest" ]]; then mv -- "$dest" "$backup/plugin"; fi
if [[ ${1:-} != --remove ]]; then mv -- "$backup/stage" "$dest"; fi
omarchy-shell shell rescanPlugins >/dev/null
if [[ ${1:-} != --remove ]]; then omarchy plugin enable "$id"; fi
omarchy restart shell
omarchy-shell shell ping >/dev/null
trap - ERR
echo 'Done.'
