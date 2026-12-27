#!/bin/bash
# crew.sh <导出目录> <乘员...>：走一遍成品流程（甲衣、肤色），再从 game-bin 挪到 crew/，不单独打包
D=$1; shift; cd "$(dirname "$0")"; NOPACK=1 bash install.sh $D "$@"; mkdir -p crew; for k in "$@"; do mv ../game-bin/$k.* ../game-bin/${k}_[cn].webp crew/; done
