#!/bin/bash
# hoja de contactos de build/fotos -> build/hoja.jpg
cd "$(dirname "$0")/.." && montage build/fotos/t*.jpg -tile ${1:-4}x -geometry 480x853+4+4 -background '#111' build/hoja.jpg
