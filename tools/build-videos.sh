#!/usr/bin/env bash
# Renders the floating elf videos into pip/. Needs macOS (Swift + AVFoundation) and rsvg-convert.
set -euo pipefail

cd "$(dirname "$0")"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

rsvg-convert -w 600 -h 600 elf.svg -o "$work/elf.png"
swiftc -O make-elf-video.swift -o "$work/make-elf-video" 2>/dev/null

"$work/make-elf-video" "$work/elf.png" ../pip/elf-buddy.mp4 120
"$work/make-elf-video" "$work/elf.png" ../pip/elf-30.mp4 1800 \
  "⏰ That's 30 minutes! Stretch, grab a snack, or carry on. You're the boss. 🧝"
"$work/make-elf-video" "$work/elf.png" ../pip/elf-60.mp4 3600 \
  "⏰ That's an hour! Stretch, grab a snack, or carry on. You're the boss. 🧝"
