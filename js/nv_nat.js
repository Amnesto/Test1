// 各国海军的特点。re 舷炮装填秒数（生力时） mre 炮位装填倍数 ft 疲劳后的倍数 rig 打帆桅的比例 will 坚持的底线
// skr 炮术折算 fs 着火倍数 ms 枪弓火力 bd 白刃加成 gap 贴近距离（米） cr 扎堆程度 stun 会挂翼帆 brd 爱不爱靠帮 rm 爱不爱撞 shy 多近就躲靠帮（米） cry 喊声 sk 炮术 wl 斗志
const n=(name,o)=>({name,re:260,mre:1,ft:1.6,rig:.2,will:1.6,skr:.8,fs:1,ms:1,bd:0,gap:70,cr:1,stun:0,brd:.2,rm:.1,cry:'roar',sk:.65,wl:1,...o});
export const NAT={
 // 1805 年
 gb:n('英国',{re:128,ft:1.85,rig:.12,will:2.0,skr:1,fs:.4,bd:.38,gap:38,stun:1,brd:.25,cry:'hurrah',sk:.97}),
 fr:n('法国',{re:215,rig:.55,will:1.30,skr:.65,ms:1.5,gap:62,cr:.7,brd:.4,cry:'vive',sk:.67}),
 sp5:n('西班牙',{re:250,rig:.42,will:1.12,skr:.65,ms:.9,gap:62,cr:.7}),
 // 大航海
 es:n('西班牙',{re:430,sk:.60,will:1.75,ms:1.35,bd:.34,gap:40,brd:.8}),
 fv:n('法国',{re:420,sk:.56,will:1.45,ms:1.0,bd:.15,gap:40,brd:.7,cry:'vive'}),
 az:n('阿兹特克',{re:600,sk:.30,will:1.75,ms:.85,bd:-.22,gap:12,brd:1}),
 pt:n('葡萄牙',{re:205,sk:.88,will:1.9,ms:1.15,bd:.42,gap:150,brd:.35}),
 te:n('英国',{re:200,sk:.86,will:1.85,rig:.15,ms:1.1,bd:.20,gap:165,brd:.12,shy:175,cry:'hurrah'}),
 jn:n('日本',{re:520,sk:.46,will:1.6,ms:1.45,bd:.30,gap:26,brd:.8}),
 // 三十年战争
 sw:n('瑞典',{re:300,sk:.68,will:1.6,gap:85,brd:.3}),
 hr:n('帝国',{re:340,sk:.54,will:1.35,gap:70,brd:.3}),
 sp:n('西班牙',{re:345,sk:.62,will:1.65,ms:1.3,bd:.22,gap:65,brd:.38}),
 fb:n('法国',{re:310,sk:.62,will:1.45,rig:.35,gap:75,brd:.4,cry:'vive'}),
 ec:n('英国',{re:250,sk:.78,will:1.7,rig:.12,gap:80,bd:.1,brd:.2,cry:'hurrah'}),
 nd:n('荷兰',{re:195,sk:.87,will:1.85,rig:.35,gap:100,bd:.15,brd:.3}),
 // 七年战争
 px:n('普鲁士',{re:240,sk:.54,will:1.45,gap:60,brd:.3}),
 au:n('奥地利',{re:245,sk:.50,will:1.35,gap:60,brd:.3}),
 fk:n('法国',{re:195,sk:.68,will:1.35,rig:.55,ms:1.3,gap:95,cry:'vive'}),
 ge:n('英国',{re:145,ft:1.8,rig:.12,sk:.93,will:1.95,skr:1,fs:.5,bd:.3,gap:45,cry:'hurrah'}),
 // 拿破仑时期补一家
 pr:n('普鲁士',{re:225,sk:.58,will:1.5,gap:60,brd:.3}),
 // 线膛枪时代
 us:n('联邦',{re:130,sk:.80,will:2.0,rm:.25,gap:300,cry:'hurrah'}),
 cs:n('邦联',{re:140,sk:.74,will:2.1,rm:.6,gap:240}),
 pk:n('普鲁士',{re:140,sk:.74,will:1.9,rm:.2,gap:340}),
 fi:n('法国',{re:135,sk:.76,will:1.9,rm:.25,gap:320,cry:'vive'}),
 ah:n('奥地利',{re:140,sk:.73,will:2.15,rm:.7,gap:220,bd:.1}),
 bc:n('英国',{re:120,sk:.86,will:2.1,rm:.15,gap:320,bd:.2,cry:'hurrah'}),
 rs:n('俄国',{re:150,sk:.72,will:2.0,rm:.15,gap:300,bd:.1}),
 qb:n('清朝',{re:420,mre:1.6,sk:.34,will:1.15,ms:.7,gap:80,brd:.35}),
 bk:n('幕末日本',{re:230,mre:1.3,sk:.55,will:1.75,ms:1.1,bd:.35,rm:.3,brd:.45,gap:90}),
 // 帝国黄昏
 bx:n('英国（1879）',{sk:.74,will:2.3,mre:1.05,rm:.3,gap:1100,cry:'hurrah'}),
 zu:n('祖鲁',{}),
 qg:n('清朝',{sk:.58,will:2.0,mre:1.35,rm:.3,gap:1400}),
 jp:n('日本',{sk:.80,will:2.4,mre:.95,rm:.05,gap:1900}),
 bw:n('英国（1899）',{sk:.86,will:2.4,mre:.95,rm:.05,gap:1900,cry:'hurrah'}),
 fz:n('法国',{sk:.78,will:2.2,rm:.1,gap:1800,cry:'vive'}),
 gz:n('德国',{sk:.82,will:2.3,mre:.98,rm:.1,gap:1800}),
 uz:n('美国',{sk:.80,will:2.3,rm:.05,gap:1900,cry:'hurrah'})};
// 各年代的通用参数。hk 舷炮准头 rk 舷炮射程折扣 r0 膛线炮、r0s 滑膛炮命中掉一半的距离 near 「近了再打」 eff 打得准的距离 mx 最远开火 see 看得见 nr 算作被围攻的距离 lk 撞到一起缠住的机会
export const EV={
 dis:{hk:.50,rk:.56,r0:170,r0s:150,near:150,eff:200,mx:700,see:2600,nr:300,lk:.30,dk:1},
 tyw:{hk:.72,rk:.76,r0:200,r0s:170,near:200,eff:300,mx:950,see:2600,nr:380,lk:.08,dk:1},
 syw:{hk:.95,rk:.96,r0:240,r0s:200,near:260,eff:400,mx:1200,see:2600,nr:420,lk:.05,dk:1},
 nap:{hk:1,rk:1,r0:260,r0s:200,near:260,eff:400,mx:1250,see:2600,nr:420,lk:.05,dk:1},
 in:{hk:1,rk:1,r0:340,r0s:260,near:350,eff:600,mx:1800,see:3600,nr:800,lk:.0015,dk:1},
 bx:{hk:1,rk:1,r0:560,r0s:260,near:1200,eff:2000,mx:4000,see:7000,nr:2200,lk:0,dk:1}};
