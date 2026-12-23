#!/usr/bin/env bash
# Convierte el video del hero en los fotogramas que usa src/scripts/hero-film.ts.
# Uso: tools/build-film.sh video.mp4   (necesita ffmpeg con libwebp)
# Si cambia la duración del video, actualiza `count` en SETS (hero-film.ts).
set -euo pipefail
video="$1"
out="$(dirname "$0")/../public/assets/img/hero/film"
rm -rf "$out"; mkdir -p "$out/d" "$out/m"
ffmpeg -v error -i "$video" -an -vf "fps=12,scale=1440:-2:flags=lanczos" -c:v libwebp -quality 52 -compression_level 6 -start_number 0 "$out/d/%03d.webp"  # escritorio
ffmpeg -v error -i "$video" -an -vf "fps=8,scale=960:-2:flags=lanczos" -c:v libwebp -quality 50 -compression_level 6 -start_number 0 "$out/m/%03d.webp"   # celular
ls "$out/d" | wc -l; ls "$out/m" | wc -l
