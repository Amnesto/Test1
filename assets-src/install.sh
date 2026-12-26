#!/bin/bash
# 把导出好的兵种装进游戏：install.sh <导出目录> <兵种...>
D=$1; shift; cd "$(dirname "$0")/.."
for k in "$@"; do [ -f $D/$k.bin ] || { echo "缺 $k"; continue; }; cp $D/$k.bin $D/${k}_c.webp assets-src/raw/; cp $D/$k.json $D/${k}_n.webp game/assets/; rm -f assets-src/raw/${k}_norod.*; done
R=(); for k in "$@"; do case $k in es_arq|fv_arq|??_musk|px_line|px_gren|au_line|au_gren|au_cro|fk_line|fk_guard|fk_gren|ge_line|ge_gren) R+=($k);; esac; done
H=(); for k in "$@"; do case $k in es_sword|es_gin|az_war|az_eag|az_jag|az_gen) H+=($k);; esac; done
cd assets-src; [ ${#H[@]} -gt 0 ] && python3 hub.py "${H[@]}"; [ ${#R[@]} -gt 0 ] && python3 rod.py "${R[@]}"; python3 skin.py "$@"; cd ..; python3 pack.py
