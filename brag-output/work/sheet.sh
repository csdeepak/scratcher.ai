#!/usr/bin/env bash
# Tiles frames into one contact sheet (3 per row, each scaled to 960×540) for a quick visual check.
#   bash brag-output/work/sheet.sh sheet/out.png stills/t001.5.png stills/t005.0.png ...
set -euo pipefail
out=$1; shift
args=(); for f in "$@"; do args+=(-i "$f"); done
n=$#
inputs=""; for i in $(seq 0 $((n - 1))); do inputs+="[$i:v]scale=960:540[v$i];"; done
layout=""; for i in $(seq 0 $((n - 1))); do layout+="$(( (i % 3) * 960 ))_$(( (i / 3) * 540 ))|"; done
streams=""; for i in $(seq 0 $((n - 1))); do streams+="[v$i]"; done
ffmpeg -y -loglevel error "${args[@]}" -filter_complex "${inputs}${streams}xstack=inputs=$n:layout=${layout%|}:fill=white" -frames:v 1 "$out"
