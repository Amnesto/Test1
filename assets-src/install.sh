#!/bin/bash
# 把导出好的兵种装进游戏：install.sh <导出目录> <兵种...>
D=$1; shift; cd "$(dirname "$0")/.."
for k in "$@"; do [ -f $D/$k.bin ] || { echo "缺 $k"; continue; }; [ -f $D/${k}_c.webp ] || { cp $D/$k.bin assets-src/raw/; cp $D/$k.bin game-bin/; cp $D/$k.json game-bin/; continue; }; cp $D/$k.bin $D/${k}_c.webp assets-src/raw/; [ -f $D/${k}_d.png ] && cp $D/${k}_d.png assets-src/raw/; cp $D/$k.json $D/${k}_n.webp game-bin/; rm -f assets-src/raw/${k}_norod.*; done
S=(); for k in "$@"; do case $k in *_gun) [ -f $D/${k}_c.webp ] && S+=($k);; *) S+=($k);; esac; done
R=(); for k in "$@"; do case $k in fr_line|fr_light|fr_guard|fr_yg|br_line|br_guard|br_high|br_rifle|br_lite|pr_line|pr_land|pr_jag|pr_fus|es_arq|fv_arq|sp_arq|fb_gard|ot_jgun|??_musk|px_line|px_gren|px_fus|px_jag|au_hun|fk_sui|ge_high|us_iron|cs_shar|zu_gun|au_line|au_gren|au_cro|fk_line|fk_guard|fk_gren|ge_line|ge_gren|us_inf|cs_inf|cs_tex|ah_line|ah_jag) R+=($k);; esac; done
H=(); for k in "$@"; do case $k in es_sword|es_gin|es_tlax|az_cua|az_war|az_eag|az_jag|az_gen) H+=($k);; esac; done
B=(); for k in "$@"; do case $k in us_inf|us_iron|us_shar|cs_shar|fi_chas|bx_nav|qg_mao|us_art|cs_inf|cs_tex|cs_art|pk_line|pk_gd|pk_jag|pk_art|fi_line|fi_gd|fi_art|ah_line|ah_jag|ah_art|bx_inf|bx_art|qg_inf|qg_dao|qg_art|jp_inf|jp_gd|jp_art) B+=($k);; esac; done
cd assets-src; [ ${#B[@]} -gt 0 ] && python3 boxout.py "${B[@]}"; [ ${#H[@]} -gt 0 ] && python3 hub.py "${H[@]}"; [ ${#R[@]} -gt 0 ] && python3 rod.py "${R[@]}"; [ ${#S[@]} -gt 0 ] && python3 mail.py "${S[@]}"; [ ${#S[@]} -gt 0 ] && python3 skin.py "${S[@]}"; cd ..; python3 pack.py
