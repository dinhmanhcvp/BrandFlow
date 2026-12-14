#!/bin/bash
# Render bốn hạng chè ra frontend/public/tea/render/<hạng>.jpg (2100x1400, 3:2).
B="/c/Program Files/Blender Foundation/Blender 4.5/blender.exe"
OUT=C:/Users/Admin/Desktop/AI/Brandflow/frontend/public/tea/render
cd "$(dirname "$0")"
for g in non-tom moc-cau dinh che-bup; do "$B" -b -P tea_scenes.py -- $g $OUT/$g.jpg ${1:-480} 2100 1400 2>&1 | grep -E "Time:.*Saving|Error|Traceback"; done
