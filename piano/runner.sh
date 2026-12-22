#!/bin/bash
# detached render queue: renders every name in queue_list.txt (in order) that has no "DONE v/<name>" in queue.log
cd "$(dirname "$0")"
while pgrep -f "render.js v/burj" >/dev/null; do sleep 30; done
grep -q "DONE v/burj2" queue.log || { ./resume.sh v/burj >> v/burj/make.log 2>&1; echo "DONE v/burj2" >> queue.log; }
while true; do
  n=$(while read -r x; do [ -n "$x" ] && ! grep -qx "DONE v/$x" queue.log && echo "$x" && break; done < queue_list.txt)
  [ -z "$n" ] && { sleep 60; continue; }
  ./resume.sh "v/$n" > "v/$n/make.log" 2>&1; echo "DONE v/$n" >> queue.log
done
