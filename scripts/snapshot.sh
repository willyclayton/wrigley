#!/bin/bash
# Build a frozen copy of the app for renders, so Vite's hot reload can't break a render mid-shot.
# Usage: scripts/snapshot.sh <outdir> [port]   then render with BASE=http://127.0.0.1:<port>/app.html
set -e
OUT=${1:?outdir}; PORT=${2:-5181}
cd "$(dirname "$0")/.."
npx vite build --outDir "$OUT" --emptyOutDir --logLevel error
ln -sfn "$PWD/public" "$OUT/public"   # the app fetches public/data/... at run time
echo "serve with: (cd $OUT && python3 -I -m http.server $PORT --bind 127.0.0.1)"
