#!/bin/bash
# build.sh <worktree> <outdir> <port>: type-check, build (one at a time), serve
set -e; cd "$1"; until mkdir /tmp/wrig/build.lock 2>/dev/null; do p=$(cat /tmp/wrig/build.lock/pid 2>/dev/null); [ -n "$p" ] && ! kill -0 $p 2>/dev/null && rm -rf /tmp/wrig/build.lock; sleep 2; done
echo $$ > /tmp/wrig/build.lock/pid; trap 'rm -rf /tmp/wrig/build.lock' EXIT
npx tsc --noEmit; scripts/snapshot.sh "$2" "$3" >/dev/null 2>&1
curl -sI 127.0.0.1:$3 >/dev/null || (cd "$2" && nohup python3 -I -m http.server $3 --bind 127.0.0.1 >/dev/null 2>&1 &)
echo built $2 on $3
