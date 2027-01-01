#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"; HERE="$(pwd)"; ID="$(basename "$HERE")"
KIT="${PVKIT:-$HERE/../_kit}"; BLENDER="${BLENDER:-blender}"; PY="${PY:-python3}"; SPP="${SPP:-20}"; RUN="${RUN:-$HERE/work/run}"
MOODS="morning sunset night"; SOLO="boat"; POSED="wheel"; POSES=6
export PYTHONDONTWRITEBYTECODE=1; mkdir -p "$RUN" work
blend() { nice -n 10 "$BLENDER" -b --factory-startup -t "${THREADS:-0}" --python-exit-code 1 --python build_scene.py -- --out "$RUN" --name t --spp "$SPP" "$@" > "$RUN/blender.log" 2>&1 || { tail -30 "$RUN/blender.log"; exit 1; }; grep -E "^(JOB|MOOD|NAV|SOLO|JOBS DONE)" "$RUN/blender.log" || true; }
pix() { "$PY" -W ignore "$KIT/pixelize.py" "$RUN/$1.npz" "$RUN/$1.png" --look "$2" "${@:3}"; }
colours() { case $1 in morning) echo day;; *) echo "$1";; esac; }
echo "== place"; "$PY" place.py
echo "== ref"; blend --live work/place.npz --jobs ref
for m in $MOODS; do
  echo "== $m"
  jobs="base:$m,small:$m,big:$m,shape:$m"
  for t in $SOLO; do jobs="$jobs,$t:$m"; done
  for t in $POSED; do for ((k = 0; k < POSES; k++)); do jobs="$jobs,$t:$m:$k:$POSES"; done; done
  blend --live work/place.npz --jobs "$jobs"
done
echo "== pixels"
for m in $MOODS; do
  l=$(colours $m)
  pix t_base_$m $l --calm
  "$PY" -W ignore "$KIT/detail.py" "$RUN/t_base_$m.npz" "$RUN/t_base_$m.png"
  for t in $SOLO; do pix t_${t}_$m $l --alpha; done
  for t in $POSED; do for ((k = 0; k < POSES; k++)); do pix t_${t}_${m}_${k}_$POSES $l --alpha; done; done
done
echo "== live"; "$PY" -W ignore live.py "$RUN" t
echo "== walk"; NAV=1 blend --walk --live work/place.npz
"$PY" -W ignore "$KIT/walkmap.py" "$ID" "$RUN/t_nav.npz" "$RUN/walk.png" "$RUN/t_base_morning.npz"
