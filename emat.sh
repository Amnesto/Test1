#!/bin/bash
# 整个年代两两对打：emat.sh 年代 种子起 场数 → 结果写到 /tmp/r/em_<年代>_<种子>.txt；同时跑 $P 个（默认 3）
cd "$(dirname "$0")"; node -e "import('./game/js/data.js').then(d=>{const N=d.nats('$1');for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)console.log(N[i]+','+N[j])})" | xargs -P ${P:-3} -I{} node eramat.mjs {} $2 $3 $1 > /tmp/r/em_$1_$2.txt
