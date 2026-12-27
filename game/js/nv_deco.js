// 船上的画：船艉彩绘、海军旗、信号三角旗
import * as T from 'three';
import {lis,crown,eagle,burg,dragon} from './fx.js';
const {sin,cos,min,max,abs,hypot,PI,sqrt}=Math;
// 船艉图：窗、壁柱、雕饰、船名
const STC=new Map;
export function sternOld(q,c,P,n){const k=q.en+q.side+q.cls;if(STC.has(k))return STC.get(k);const W=768,H=512,e=document.createElement('canvas');e.width=W;e.height=H;const x=e.getContext('2d'),S=.72*W,gold=n==='fr'?'#c9a24a':n==='sp5'?'#caa03e':'#cdaa5c',base=P.band[0]===P.base?'#242222':P.base;x.fillStyle=base;x.fillRect(0,0,W,H);const rows=c.d>2?3:c.d>1?2:1,wn=c.d>2?9:c.d>1?7:5;
 const win=(X,Y,w,h)=>{x.globalAlpha=1;x.fillStyle='#cfc6ac';x.fillRect(X-2,Y-3,w+4,h+6);x.globalAlpha=.4;x.globalCompositeOperation='source-over';x.fillStyle='#1b2a35';x.clearRect(X,Y,w,h);x.globalAlpha=.45;x.fillStyle='#31485a';x.fillRect(X,Y,w,h);x.globalAlpha=1;x.fillStyle='#d8d0b8';for(let i=1;i<3;i++)x.fillRect(X+w*i/3-1,Y,2,h);for(let i=1;i<4;i++)x.fillRect(X,Y+h*i/4-1,w,2)};
 const top=H*.10,bot=H*.80,rh=(bot-top)/ (rows+.35);for(let r=0;r<rows;r++){const Y=bot-rh*(r+1)+rh*.18,h=rh*.62;x.fillStyle=gold;x.fillRect(S*.02,Y-rh*.14,S*.96,5);x.fillRect(S*.02,Y+h+rh*.08,S*.96,7);x.fillStyle=P.band[0]===P.base?'#2c2a28':P.band[0];x.fillRect(S*.02,Y-rh*.10,S*.96,h+rh*.16);for(let i=0;i<wn;i++){const cw=S*.94/wn,X=S*.03+cw*i;win(X+cw*.16,Y,cw*.68,h);x.fillStyle=gold;x.fillRect(X-2,Y-4,5,h+8)}x.fillRect(S*.97-3,Y-4,5,h+8);
  for(let i=0;i<3;i++){const cw=W*.25/3,X=S+W*.012+cw*i;x.fillStyle=P.band[0]===P.base?'#2c2a28':P.band[0];x.fillRect(X,Y-rh*.10,cw,h+rh*.16);win(X+cw*.16,Y,cw*.68,h);x.fillStyle=gold;x.fillRect(X-1,Y-4,4,h+8)}x.fillStyle=gold;x.fillRect(S,Y-rh*.14,W-S,5);x.fillRect(S,Y+h+rh*.08,W-S,6)}
 // 上檐雕饰
 x.strokeStyle=gold;x.lineWidth=4;x.beginPath();x.moveTo(6,H*.12);x.quadraticCurveTo(S/2,-H*.02,S-6,H*.12);x.stroke();x.fillStyle=gold;for(let i=0;i<13;i++){const u=i/12,X=20+u*(S-40),Y=H*.115-sin(u*PI)*H*.05;x.beginPath();x.arc(X,Y,5+3*(i%2),0,7);x.fill()}x.beginPath();x.ellipse(S/2,H*.10,34,17,0,0,7);x.fill();x.fillStyle=n==='gb'?'#8c2c22':n==='fr'?'#2a4076':'#a5281f';x.beginPath();x.ellipse(S/2,H*.10,24,11,0,0,7);x.fill();
 // 船名
 x.fillStyle=P.band[0]===P.base?'#211f1e':'#1b1a1a';x.fillRect(0,H*.84,S,H*.16);x.fillStyle=gold;x.fillRect(0,H*.835,S,4);x.textAlign='center';x.textBaseline='middle';let f=46;x.font=`700 ${f}px Georgia,"Times New Roman",serif`;const nm=q.en.toUpperCase();while(x.measureText(nm).width>S*.86)x.font=`700 ${--f}px Georgia,"Times New Roman",serif`;x.fillText(nm,S/2,H*.915);
 const t=new T.CanvasTexture(e);t.flipY=false;t.premultiplyAlpha=false;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;const o=t;STC.set(k,o);return o}

// ---------- 十六、十七世纪船艉：彩绘格子、小窗、雕像柱、纹章 ----------
const ARMS={es:(x,X,Y,s)=>{x.fillStyle='#9a2226';x.fillRect(X-s,Y-s,s*2,s*2.1);x.fillStyle='#d8cfb4';x.fillRect(X,Y-s,s,s*1.05);x.fillRect(X-s,Y+s*.05,s,s*1.05);x.fillStyle='#caa03e';for(const[a,b]of[[-.5,-.5],[.5,.55]]){x.fillRect(X+a*s-s*.24,Y+b*s-s*.22,s*.48,s*.44);for(const q of[-1,0,1])x.fillRect(X+a*s+q*s*.2-s*.07,Y+b*s-s*.38,s*.14,s*.2)}x.fillStyle='#6a2a5e';for(const[a,b]of[[.5,-.5],[-.5,.55]])x.fillRect(X+a*s-s*.14,Y+b*s-s*.26,s*.28,s*.5)},
 pt:(x,X,Y,s)=>{x.fillStyle='#d9d2c0';x.fillRect(X-s,Y-s,s*2,s*2.2);x.strokeStyle='#9a2226';x.lineWidth=s*.34;x.strokeRect(X-s*.86,Y-s*.86,s*1.72,s*1.92);x.fillStyle='#24407c';for(const[a,b]of[[0,-.42],[0,.12],[0,.66],[-.42,.12],[.42,.12]])x.fillRect(X+a*s-s*.13,Y+b*s-s*.17,s*.26,s*.34)},
 fr:(x,X,Y,s)=>{x.fillStyle='#24407c';x.beginPath();x.ellipse(X,Y,s,s*1.1,0,0,7);x.fill();for(const[a,b]of[[-.4,-.36],[.4,-.36],[0,.38]])lis(x,X+a*s,Y+b*s,s*.34,'#d8b04a')},
 en:(x,X,Y,s)=>{x.fillStyle='#d9d2c0';x.fillRect(X-s,Y-s,s*2,s*2.1);x.fillStyle='#9a2226';x.fillRect(X-s*.2,Y-s,s*.4,s*2.1);x.fillRect(X-s,Y-s*.15,s*2,s*.4)},
 sw:(x,X,Y,s)=>{x.fillStyle='#24407c';x.fillRect(X-s,Y-s,s*2,s*2.1);for(const[a,b]of[[-.45,-.4],[.45,-.4],[0,.45]])crown(x,X+a*s,Y+b*s,s*.42,'#d8b04a')},
 hr:(x,X,Y,s)=>{x.fillStyle='#cfa437';x.beginPath();x.ellipse(X,Y,s*1.05,s*1.15,0,0,7);x.fill();eagle(x,X,Y,s*.86,'#15120f',1,'#a5281f','')},
 nl:(x,X,Y,s)=>{x.fillStyle='#b0432c';x.beginPath();x.ellipse(X,Y,s,s*1.1,0,0,7);x.fill();x.fillStyle='#d8b04a';x.beginPath();x.ellipse(X,Y+s*.1,s*.5,s*.66,0,0,7);x.fill();x.fillRect(X+s*.3,Y-s*.8,s*.12,s*1.0)}};
const SGL={te:'en',es:'es',sp:'es',pt:'pt',fv:'fr',fb:'fr',ec:'en',sw:'sw',hr:'hr',nd:'nl'};
export function stern(s,c){const key='n'+s.en+s.cls;if(STC.has(key))return STC.get(key);const P=c.pl||{},W=512,H=512,e=document.createElement('canvas');const tex=()=>{const t=new T.CanvasTexture(e);t.flipY=false;t.premultiplyAlpha=false;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;STC.set(key,t);return t};if(c.fam!=='wood'&&!(c.fam==='oar'&&c.gs)||P.st==='plain'){if(STC.has('0'))return STC.get('0');e.width=e.height=4;const t=tex();STC.delete(key);STC.set('0',t);return t}
 e.width=W;e.height=H;const x=e.getContext('2d'),S=.72*W,L=P.st==='17',gold=P.tr&&P.tr!=='#1b1a1a'?P.tr:'#c9a24a',up=P.up?.[0]||P.hu,r=(q,a,b,w,h)=>{x.fillStyle=q;x.fillRect(a,b,w,h)};let sd=7;for(const ch of s.en)sd=(sd*31+ch.charCodeAt(0))%99991;const R=()=>{sd=sd*16807%2147483647;return sd/2147483647};
 r(P.hu,0,0,W,H);const rows=L?(c.L>42?3:2):(c.L>30?2:1),top=H*.20,bot=H*.86,rh=(bot-top)/rows,cs=[P.up?.[0]||'#8c2c22',P.up?.[1]||P.up?.[0]||'#7c5b33',P.up?.[2]||'#5d7a4a'];
 const win=(X,Y,w,h)=>{r('#d8cfb4',X-2,Y-2,w+4,h+4);x.clearRect(X,Y,w,h);x.globalAlpha=.5;r('#33424a',X,Y,w,h);x.globalAlpha=1;x.strokeStyle='#8d8468';x.lineWidth=1.4;for(let i=-3;i<8;i++){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.beginPath();x.moveTo(X+i*w/4,Y);x.lineTo(X+i*w/4+h,Y+h);x.moveTo(X+i*w/4+h,Y);x.lineTo(X+i*w/4,Y+h);x.stroke();x.restore()}};
 for(let j=0;j<rows;j++){const Y=top+j*rh;r(cs[j%3],0,Y,W,rh);r(gold,0,Y,W,L?7:4);r(gold,0,Y+rh-6,W,4);const n=L?7:5;for(let i=0;i<n;i++){const w=S/n,X=i*w,mid=i===(n>>1);if(j===0&&mid&&rows>1){(ARMS[SGL[s.nat]]||ARMS.es)(x,X+w/2,Y+rh*.5,min(w*.62,rh*.30));if(L)crown(x,X+w/2,Y+rh*.5-min(w*.62,rh*.30)*1.5,w*.40,gold)}else if(i%2===(j+1)%2||rows===1&&i%2)win(X+w*.24,Y+rh*.28,w*.52,rh*.48);else if(L){/* 雕像 */x.fillStyle=gold;x.beginPath();x.ellipse(X+w/2,Y+rh*.30,w*.10,rh*.09,0,0,7);x.fill();x.beginPath();x.moveTo(X+w*.32,Y+rh*.42);x.lineTo(X+w*.68,Y+rh*.42);x.lineTo(X+w*.60,Y+rh*.86);x.lineTo(X+w*.40,Y+rh*.86);x.fill()}else{const q=P.pt||['#c9a24a','#8c2c22'];x.fillStyle=q[(i+j)%q.length];x.beginPath();x.moveTo(X+w/2,Y+rh*.18);x.lineTo(X+w*.86,Y+rh*.5);x.lineTo(X+w/2,Y+rh*.82);x.lineTo(X+w*.14,Y+rh*.5);x.fill()}r(gold,X-2,Y,L?6:3,rh)}
  for(let i=0;i<3;i++){const w=(W-S)/3,X=S+i*w;win(X+w*.2,Y+rh*.26,w*.6,rh*.5);r(gold,X-1,Y,4,rh)}}
 // 上檐与船名
 r(cs[1],0,0,W,top);x.fillStyle=gold;for(let i=0;i<15;i++){x.beginPath();x.arc(12+i*(S-24)/14,top*.80,L?6:3.5,0,7);x.fill()}if(L){x.beginPath();x.ellipse(S*.2,top*.42,40,18,-.2,0,7);x.ellipse(S*.8,top*.42,40,18,.2,0,7);x.fill();eagle(x,S/2,top*.45,34,gold,0,gold,'')}
 r('#1d1a18',0,H*.86,S,H*.14);x.fillStyle=gold;x.textAlign='center';x.textBaseline='middle';let f=38;const nm=/[A-Za-z]/.test(s.en)?s.en.toUpperCase():'';x.font=`700 ${f}px Georgia,serif`;while(x.measureText(nm).width>S*.88&&f>10)x.font=`700 ${--f}px Georgia,serif`;x.fillText(nm,S/2,H*.93);
 // 旧木头的斑驳
 x.globalAlpha=.05;for(let i=0;i<260;i++)r(R()>.5?'#000':'#fff',R()*W,R()*H,2+R()*26,1+R()*3);x.globalAlpha=1;return tex()}
// ---------- 特拉法加用的几面 ----------
function flagOld(k){const e=document.createElement('canvas'),W=e.width=384,H=e.height=k==='pen'||k==='penF'||k==='penS'?48:224,x=e.getContext('2d'),r=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},bl='#1f2f5c',rd='#9a2226',wh='#dcd6c8';
 const jack=(X,Y,w,h)=>{x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);r(bl,0,0,w,h);const L=(c,n,o=0)=>{x.strokeStyle=c;x.lineWidth=n;for(const s of[0,1]){x.beginPath();s?x.moveTo(w,0):x.moveTo(0,0);s?x.lineTo(0,h):x.lineTo(w,h);x.stroke()}};L(wh,h*.20);x.strokeStyle=rd;x.lineWidth=h*.066;const d=hypot(w,h),nx=h/d*h*.033,ny=w/d*h*.033;for(const[a,b,c,e,s]of[[0,0,w/2,h/2,1],[w,h,w/2,h/2,-1],[w,0,w/2,h/2,1],[0,h,w/2,h/2,-1]]){const q=(c-a)*(e-b)>0?-1:1;x.beginPath();x.moveTo(a+nx*s*q,b+ny*s);x.lineTo(c+nx*s*q,e+ny*s);x.stroke()}r(wh,w/2-h*.165,0,h*.33,h);r(wh,0,h/2-h*.165,w,h*.33);r(rd,w/2-h*.10,0,h*.20,h);r(rd,0,h/2-h*.10,w,h*.20);x.restore()};
 if(k==='gbE'){r(wh,0,0,W,H);r(rd,W/2-16,0,32,H);r(rd,0,H/2-16,W,32);jack(0,0,W/2-16,H/2-16)}else if(k==='gbJ')jack(0,0,W,H);else if(k==='gbW'){r(wh,0,0,W,H);r(rd,W/2-20,0,40,H);r(rd,0,H/2-20,W,40)}else if(k==='gbB')r(bl,0,0,W,H);
 else if(k==='frC'){r('#22386f',0,0,W/3,H);r(wh,W/3,0,W/3+1,H);r(rd,W*2/3,0,W/3+1,H)}else if(k==='es'){r('#a5281f',0,0,W,H);r('#d0a23a',0,H/4,W,H/2);/* 1785 年海军旗：黄条上偏旗杆一侧放卡斯蒂利亚与莱昂的简徽 */x.save();x.translate(W*.33,H/2);x.fillStyle='#a5281f';x.beginPath();x.ellipse(0,4,30,40,0,0,7);x.fill();r('#d0a23a',-26,-20,26,24);x.fillStyle='#d8cfb4';x.fillRect(0,-20,26,24);x.fillStyle='#a5281f';x.fillRect(-19,-13,12,13);x.fillStyle='#6a2a5e';x.fillRect(7,-13,12,13);x.fillStyle='#d0a23a';x.fillRect(-20,-56,40,12);for(const q of[-14,0,14]){x.beginPath();x.arc(q,-58,6,0,7);x.fill()}x.restore()}
 else{const c=k==='pen'?[wh,rd]:k==='penF'?['#22386f',wh,rd]:['#a5281f','#d0a23a','#a5281f'];c.forEach((q,i)=>r(q,0,0,0,0));x.clearRect(0,0,W,H);const n=c.length;x.beginPath();x.moveTo(0,0);x.lineTo(W,H*.40);x.lineTo(W,H*.60);x.lineTo(0,H);x.clip();if(k==='pen'){r(wh,0,0,W,H);r(rd,0,0,W*.12,H);r(rd,W*.12,H*.42,W,H*.16)}else for(let i=0;i<n;i++)r(c[i],0,H*i/n,W,H/n+1)}
 return e}

// ---------- 海军旗 ----------
const RD='#9a2226',WT='#dcd6c8',BU='#1f2f5c',YL='#cfa437';
const cv=(W,H)=>{const e=document.createElement('canvas');e.width=W;e.height=H;return[e,e.getContext('2d')]};
// 1606 与 1801 两种联合旗，1707—1800 年没有圣帕特里克的红叉
function union(x,X,Y,w,h,irish){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);x.fillStyle=BU;x.fillRect(0,0,w,h);x.strokeStyle=WT;x.lineWidth=h*.2;x.beginPath();x.moveTo(0,0);x.lineTo(w,h);x.moveTo(w,0);x.lineTo(0,h);x.stroke();x.fillStyle=WT;x.fillRect(w/2-h*.165,0,h*.33,h);x.fillRect(0,h/2-h*.165,w,h*.33);x.fillStyle=RD;x.fillRect(w/2-h*.1,0,h*.2,h);x.fillRect(0,h/2-h*.1,w,h*.2);x.restore()}
const star=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i%2?r*.4:r;x.lineTo(X+cos(a)*q,Y+sin(a)*q)}x.fill()};
const cpat=(x,X,Y,s,c,w)=>{/* 铁十字 / 基督骑士团十字 */const P=(k,q)=>{x.fillStyle=q;for(let i=0;i<4;i++){x.save();x.translate(X,Y);x.rotate(i*PI/2);x.beginPath();x.moveTo(-s*.16*k,0);x.quadraticCurveTo(-s*.18*k,-s*.6,-s*.42*k,-s*(k>1?1.06:1));x.lineTo(s*.42*k,-s*(k>1?1.06:1));x.quadraticCurveTo(s*.18*k,-s*.6,s*.16*k,0);x.fill();x.restore()}};if(w)P(1.25,w);P(1,c)};
const DRAW={
 burgE:(x,W,H,r)=>{r(WT,0,0,W,H);burg(x,W,H,'#a5281f',30)},
 frW:(x,W,H,r)=>{r('#ded9cc',0,0,W,H)},
 frLys:(x,W,H,r)=>{r('#24407c',0,0,W,H);for(const[a,b]of[[.28,.30],[.66,.30],[.47,.74]])lis(x,W*a,H*b,44,'#d8b04a')},
 ptE:(x,W,H,r)=>{r(WT,0,0,W,H);ARMS.pt(x,W*.46,H*.52,56);crown(x,W*.46,H*.13,44,'#c9a03a')},
 ptX:(x,W,H,r)=>{r(WT,0,0,W,H);cpat(x,W*.46,H/2,92,'#a5281f')},
 swE:(x,W,H,r)=>{r('#24407c',0,0,W,H);r('#d0a83a',W*.26,0,36,H);r('#d0a83a',0,H/2-18,W,36);x.globalCompositeOperation='destination-out';for(const[a,b]of[[0,.38],[.62,1]]){x.beginPath();x.moveTo(W+2,H*a);x.lineTo(W+2,H*b);x.lineTo(W*.66,H*(a?.62:.38));x.lineTo(W*.72,H*(a?.62:.38));x.fill()}x.globalCompositeOperation='source-over'},
 hrE:(x,W,H,r)=>{r(YL,0,0,W,H);eagle(x,W*.48,H*.53,96,'#15120f',1,'#a5281f','')},
 auE:(x,W,H,r)=>{r(RD,0,0,W,H);r(WT,0,H/3,W,H/3);const X=W*.38,Y=H*.52,s=46;x.fillStyle=G1;x.fillRect(X-s-4,Y-s-4,s*2+8,s*2.2+8);r(RD,X-s,Y-s,s*2,s*2.2);r(WT,X-s,Y-s*.3,s*2,s*.75);crown(x,X,Y-s*1.55,34,'#c9a03a')},
 tuE:(x,W,H,r)=>{/* 都铎海军旗：绿白横条，角上圣乔治十字 */for(let i=0;i<7;i++)r(i%2?WT:'#3f6b45',0,H*i/7,W,H/7+1);const w=W*.40,h=H*4/7;r(WT,0,0,w,h);r(RD,w/2-13,0,26,h);r(RD,0,h/2-13,w,26)},
 enR:(x,W,H,r)=>{r(RD,0,0,W,H);r(WT,0,0,W*.42,H*.46);r(RD,W*.18,0,W*.06,H*.46);r(RD,0,H*.18,W*.42,H*.10)},
 enJ:(x,W,H)=>union(x,0,0,W,H),
 gbR7:(x,W,H,r)=>{r(RD,0,0,W,H);union(x,0,0,W*.46,H*.5)},
 gbW7:(x,W,H,r)=>{r(WT,0,0,W,H);r(RD,W/2-16,0,32,H);r(RD,0,H/2-16,W,32);union(x,0,0,W/2-16,H/2-16)},
 gbB7:(x,W,H,r)=>{r(BU,0,0,W,H);union(x,0,0,W*.46,H*.5)},
 nlE:(x,W,H,r)=>{r('#c2662a',0,0,W,H/3+1);r(WT,0,H/3,W,H/3+1);r('#2a4a86',0,H*2/3,W,H/3+1)},
 pxE:(x,W,H,r)=>{r(WT,0,0,W,H);eagle(x,W*.48,H*.52,92,'#141216',0,'#c8993a','crown')},
 pkE:(x,W,H,r)=>{r(WT,0,0,W,H);eagle(x,W*.42,H*.52,84,'#141216',0,'#c8993a','crown');cpat(x,W*.10,H*.20,26,'#17171a');x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(W+2,0);x.lineTo(W*.74,H/2);x.lineTo(W+2,H);x.fill();x.globalCompositeOperation='source-over'},
 dkE:(x,W,H,r)=>{r(WT,0,0,W,H);const k='#17171a',cx=W*.48;r(k,cx-15,0,30,H);r(k,0,H/2-15,W,30);r(WT,cx-11,0,3,H);r(WT,cx+8,0,3,H);r(WT,0,H/2-11,W,3);r(WT,0,H/2+8,W,3);x.fillStyle=WT;x.beginPath();x.arc(cx,H/2,46,0,7);x.fill();x.strokeStyle=k;x.lineWidth=4;x.stroke();eagle(x,cx,H/2,40,k,0,'#a5281f','');r(k,0,0,cx-15,H*.15);r(WT,0,H*.15,cx-15,H*.14);r('#a5281f',0,H*.29,cx-15,H*.145);cpat(x,(cx-15)/2,H*.215,34,k,WT)},
 ruE:(x,W,H,r)=>{r(WT,0,0,W,H);x.strokeStyle='#24407c';x.lineWidth=30;x.beginPath();x.moveTo(0,0);x.lineTo(W,H);x.moveTo(W,0);x.lineTo(0,H);x.stroke()},
 qgT:(x,W,H,r)=>{r(YL,0,0,W,H);x.save();x.scale(W/640,H/560);x.translate(-20,70);dragon(x,'#2f6a97','#1b3c60');x.restore();x.globalCompositeOperation='destination-in';x.beginPath();x.moveTo(0,0);x.lineTo(W,H*.92);x.lineTo(0,H);x.fill();x.globalCompositeOperation='source-over'},
 qgE:(x,W,H,r)=>{r(YL,0,0,W,H);x.save();x.scale(W/540,H/450);dragon(x,'#2f6a97','#1b3c60');x.restore();x.fillStyle='#a5281f';x.beginPath();x.arc(W*.16,H*.14,15,0,7);x.fill()},
 qgW:(x,W,H,r)=>{r('#a5281f',0,0,W,H);x.fillStyle=YL;x.fillRect(12,12,W-24,H-24);x.fillStyle='#a5281f';x.font=`700 ${H*.62}px 'STKaiti','KaiTi','Kaiti SC','STSong','Songti SC','SimSun','Noto Serif CJK SC',serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('清',W*.40,H*.54);x.globalCompositeOperation='destination-in';x.beginPath();x.moveTo(0,0);x.lineTo(W,H/2);x.lineTo(0,H);x.fill();x.globalCompositeOperation='source-over'},
 qbG:(x,W,H,r)=>{/* 绿营旗：三角绿旗镶红边 */const T=(k,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,H*k);x.lineTo(W*(1-k*2.2),H*(.92-k*.35));x.lineTo(0,H*(1-k));x.fill()};T(0,'#a5281f');T(.10,'#2f5f43');x.fillStyle='#d8b04a';x.beginPath();x.arc(W*.24,H*.56,34,0,7);x.fill();x.fillStyle='#2f5f43';x.beginPath();x.arc(W*.24,H*.56,24,0,7);x.fill();x.fillStyle='#d8b04a';x.beginPath();x.arc(W*.24,H*.56,11,0,7);x.fill()},
 jpH:(x,W,H,r)=>{r(WT,0,0,W,H);x.fillStyle='#a5281f';x.beginPath();x.arc(W/2,H/2,H*.30,0,7);x.fill()},
 jpN:(x,W,H,r)=>{r(WT,0,0,W,H);const X=W*.42,Y=H/2;x.fillStyle='#a5281f';for(let i=0;i<16;i++){const a=(i-.25)/16*2*PI;x.beginPath();x.moveTo(X,Y);x.lineTo(X+cos(a)*600,Y+sin(a)*600);x.lineTo(X+cos(a+PI/16)*600,Y+sin(a+PI/16)*600);x.fill()}x.beginPath();x.arc(X,Y,H*.25,0,7);x.fill()},
 us34:(x,W,H,r)=>us(x,W,H,r,34),us45:(x,W,H,r)=>us(x,W,H,r,45),
 csaE:(x,W,H,r)=>{/* 1861 年「星杠旗」 */r(RD,0,0,W,H);r(WT,0,H/3,W,H/3);r(BU,0,0,W*.38,H*2/3);for(let i=0;i<11;i++){const a=i/11*2*PI;star(x,W*.19+sin(a)*H*.21,H/3-cos(a)*H*.21,13,WT)}}};
const G1='#c9a03a';
function us(x,W,H,r,n){for(let i=0;i<13;i++)r(i%2?WT:RD,0,H*i/13,W,H/13+1);r(BU,0,0,W*.44,H*7/13);const R=n>40?[8,7,8,7,8,7]:[7,7,6,7,7],h=H*7/13/R.length;R.forEach((k,j)=>{for(let i=0;i<k;i++)star(x,W*.44*(i+.5+(k<8&&n>40?.25:0))/(n>40?8:7),h*(j+.5),8,WT)})}
// 长旒：各国底色
const PENC={tuE:['#3f6b45',WT],burgE:['#a5281f','#d9d2c0','#a5281f'],frW:['#ded9cc'],frLys:['#24407c'],ptE:['#d9d2c0','#a5281f'],swE:['#24407c','#d0a83a','#24407c'],hrE:[YL,'#15120f'],auE:[RD,WT,RD],enR:[WT,RD],gbR7:[RD],gbW7:[WT],nlE:['#c2662a',WT,'#2a4a86'],pxE:[WT,'#17171a'],pkE:['#17171a',WT],dkE:['#17171a',WT,'#a5281f'],ruE:[WT,'#24407c'],qgT:[YL],qbG:['#2f5f43','#a5281f'],qgE:[YL],qgW:['#a5281f'],jpH:[WT,'#a5281f'],jpN:[WT,'#a5281f'],us34:[BU,RD],us45:[BU,RD],csaE:[RD,WT,RD],gbE:[WT],frC:['#22386f',WT,RD],es:['#a5281f','#d0a23a','#a5281f']};
const FT={};export function flagT(k){if(FT[k])return FT[k];let e,x;if(k.startsWith('p:')){const L=PENC[k.slice(2)]||[WT];[e,x]=cv(384,48);x.beginPath();x.moveTo(0,0);x.lineTo(384,19);x.lineTo(384,29);x.lineTo(0,48);x.clip();L.forEach((q,i)=>{x.fillStyle=q;x.fillRect(0,48*i/L.length,384,48/L.length+1)});if(k==='p:enR'||k==='p:gbW7'||k==='p:gbE'){x.fillStyle=WT;x.fillRect(0,0,384,48);x.fillStyle=RD;x.fillRect(46,0,14,48);x.fillRect(0,18,110,12)}else if(k==='p:tuE'){x.fillStyle=WT;x.fillRect(0,0,96,48);x.fillStyle=RD;x.fillRect(36,0,14,48);x.fillRect(0,18,96,12)}else if(k==='p:us34'||k==='p:us45'){x.fillStyle=BU;x.fillRect(0,0,120,48);for(let i=0;i<7;i++)star(x,12+i*16,24,6,WT);x.fillStyle=RD;x.fillRect(120,0,264,24);x.fillStyle=WT;x.fillRect(120,24,264,24)}}
 else if(k.startsWith('a:')){/* 将旗：底色加纹 */[e,x]=cv(384,224);const b=k.slice(2);(DRAW[b]||DRAW.burgE)(x,384,224,(c,a,q,w,h)=>{x.fillStyle=c;x.fillRect(a,q,w,h)})}
 else if(DRAW[k]){[e,x]=cv(384,224);DRAW[k](x,384,224,(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)})}else e=flagOld(k);const t=new T.CanvasTexture(e);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return FT[k]=t}
// 旗子的小图，给界面用
export const flagURL=(k,w=48,h=28)=>{const c=flagT(k).image,[e,x]=cv(w*2,h*2);x.drawImage(c,0,0,w*2,h*2);return e.toDataURL()};
