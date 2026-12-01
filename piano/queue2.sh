#!/bin/sh
cd "$(dirname "$0")"; for d in "$@"; do ./resume.sh "$d" >> "$d/make.log" 2>&1; echo "DONE $d" >> queue.log; done
