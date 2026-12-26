# 用法: pol.sh 标签 质量 "js" "js"… 预置 f(条件) 与暂停的法军开局
F='const f=(q)=>{for(let i=0;i<2500&&!q();i++){G.step();U_.uTime.value+=.1;G.view.fx.F.length=0}};window.f=f;'
H='G.seed=1;G.start(0);G.setAuto(true);G.pause();document.getElementById("hud").style.display="none";'
t=$1;q=$2;j=$3;shift 3
timeout 58 node g2.mjs $t $q ${W:-960} ${HH:-540} "$H$F$j" "$@" 2>&1 | cut -c1-500
