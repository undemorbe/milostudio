#!/usr/bin/env bash
# Turns rendered frames (avant/.render/<scene>/0000.png...) into the files the site ships (avant/public/3d).
# Needs ffmpeg and cwebp. Usage: scripts/render/encode.sh [scene...]   (default: all scenes)
set -euo pipefail
cd "$(dirname "$0")/../.."

frames=.render
out=public/3d
fps=30
# BT.709 matrix, but tagged with the sRGB curve the renders use: with a BT.709 curve Chrome on macOS
# shows the film a touch lighter than the page around it.
yuv="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=iec61966-2-1"
h264=(-c:v libx264 -preset veryslow -profile:v high -movflags +faststart -an)

film() { # scene crf [filter]
  ffmpeg -v error -y -framerate "$fps" -i "$frames/$1/%04d.png" -vf "${3:+$3,}$yuv" -crf "$2" "${h264[@]}" "$out/$1.mp4"
}
still() { # scene frame
  cwebp -quiet -q 84 -sharp_yuv "$frames/$1/$2.png" -o "$out/$1.webp"
}
sequence() { # folder width quality step
  local dir="$out/block/$1" n=0 i
  mkdir -p "$dir"
  for ((i = 0; i < 72; i += $4)); do
    # A thinned-out sequence still has to end on the finished picture.
    ((i + $4 >= 72)) && i=71
    cwebp -quiet -q "$3" -m 6 -sharp_yuv -resize "$2" 0 "$(printf '%s/block/%04d.png' "$frames" "$i")" -o "$(printf '%s/%03d.webp' "$dir" "$n")"
    n=$((n + 1))
  done
}

scenes=("$@")
[[ ${#scenes[@]} -gt 0 ]] || scenes=(bridge-intro bridge block camera links solid-1 solid-2 solid-3 solid-4 spices fatbike)
mkdir -p "$out"
for scene in "${scenes[@]}"; do
  case "$scene" in
    bridge-intro) film "$scene" 22 ;;
    # Half a swing is rendered; played there and back it makes the loop. The turning frames are not repeated.
    bridge) film "$scene" 22 "split[a][b];[b]reverse,select='between(n,1,118)',setpts=N/($fps*TB)[r];[a][r]concat"; still "$scene" 0000 ;;
    block) sequence wide 1280 78 1; sequence narrow 720 74 2; still "$scene" 0071 ;;
    spices | fatbike) still "$scene" 0000 ;;
    *) film "$scene" 20; still "$scene" 0000 ;;
  esac
  echo "$scene"
done
du -sh "$out"
