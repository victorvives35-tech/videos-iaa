#!/bin/bash
# detached render queue: renders every name in queue_list2.txt (in order) that has no "DONE v/<name>" in queue.log
cd "$(dirname "$0")"
while true; do
  n=$(while read -r x; do [ -n "$x" ] && ! grep -qx "DONE v/$x" queue.log && echo "$x" && break; done < queue_list2.txt)
  [ -z "$n" ] && { sleep 60; continue; }
  ./resume.sh "v/$n" > "v/$n/make.log" 2>&1; echo "DONE v/$n" >> queue.log
done
