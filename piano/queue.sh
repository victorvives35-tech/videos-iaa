#!/bin/sh
# usage: ./queue.sh <pid-to-wait-for|0> v/a v/b ...  renders sequentially after the pid exits
cd "$(dirname "$0")"; W=$1; shift
[ "$W" != 0 ] && while kill -0 "$W" 2>/dev/null; do sleep 5; done
for d in "$@"; do ./make.sh "$d" > "$d/make.log" 2>&1; echo "DONE $d" >> queue.log; done
