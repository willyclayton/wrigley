# all 112 years on the code as it stands now: freeze a copy, then batch by batch into all3/
cd .; rm -rf /tmp/wrig/frozen3; mkdir -p /tmp/wrig/frozen3 /tmp/wrig/all3
cp -R src scripts public package.json tsconfig.json /tmp/wrig/frozen3/ 2>/dev/null; ln -s $PWD/node_modules /tmp/wrig/frozen3/node_modules
cd /tmp/wrig/frozen3
for i in ${@:-13 14 15 16 11 12 1 2 3 4 5 6 7 8 9 10}; do l=$(sed -n ${i}p /tmp/wrig/batches); OUT=/tmp/wrig/all3/$i.json node scripts/holes.mjs $l > /tmp/wrig/all3/$i.txt 2>&1; echo "batch $i done: $l"; done
