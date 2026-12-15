#!/bin/sh
set -e
mkdir -p work/rooms
for r in "$@"; do
 blender -t 12 -b -noaudio --python-exit-code 1 -P tools/rooms.py -- $r 4096 >work/rooms/$r-hi.log 2>&1 || { tail -20 work/rooms/$r-hi.log; exit 1; }
done
