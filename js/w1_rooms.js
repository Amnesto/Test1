// 一栋房子里头怎么分：几层、几间、门开在哪、楼梯在哪、哪些窗口能站人。纯几何，规则（w1_house.js）和画面（w1_hview.js）都按它来。
// 门窗位置是搭房子时顺手记下的真位置（h.ops，见 house.js）；没有窗的墙就凿枪眼。坐标都是房子自己的：X 沿面宽，Z 沿进深，+Z 是正面。
const {abs,min,max,hypot,sin,cos,PI,floor,round,ceil}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
const NO=/^(wreck|rock|cwall|pile|gate|tomb|wagon|tentb|ship|teocalli|ziggurat|pagoda|castle|windmill|chkp|tower8|tower6|termite|hog)$/,RND=/^(yurt|tent|zulu|celt)$/;
export const livable=h=>!h.gone&&!h.ru&&!NO.test(h.k||'')&&!(RND.test(h.st)&&!h.k)&&h.w>4&&h.d>4&&!(h.gd>1.2);
// 空壳子：窗洞是真的洞，没有楼板；敞着的大厅：中间没有隔墙
export const HULL={shell:1,frame:1,abbey:1},HALL={plant:1,frame:1,barn:1,church:1,hall:1,abbey:1,granary:1,station:1,chapel:1,storehouse:1};
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export function rooms(h){
 if(h.pn!==undefined)return h.pn;if(!livable(h))return h.pn=null;
 const k=h.k||'',hull=!!HULL[k],hall=!!HALL[k],/* 有的房子墙缩在外框里头（柱廊、台阶）：各缩进多少 */[sx_,sz_]={reich:[.5,.5],silo:[.2,.2],cntemple:[h.w*.07,h.d*.19+.6]}[k]||[0,0],W=h.w-sx_*2,D=h.d-sz_*2,R=rnd((h.x*71+h.z*313|0)+7),ops=(h.ops||[]).slice(),t=k==='abbey'?1:hull?.5:k==='reich'?.4:.34,ch=k==='church'?{zb:-D/2+1.5,zf:-D/2+1.5+D*.66,x:W*.31}:null,ix=W/2-t,iz=D/2-t,len=s=>s%2?D:W;
 // ---- 楼层：按窗台高低分 ----
 const sill=ops.filter(o=>o[0]==='w').map(o=>o[3]).sort((a,b)=>a-b),fl=[max(k==='reich'?1.25:k==='station'?.78:k==='church'?.34:k==='cntemple'?.96:.14,min((h.gd||0)+.07,(sill[0]??.95)-.42,.75))];if(!hull&&!/^(silo|plant|church|chapel|barn|hall|castle|cntemple|windmill|station)$/.test(k)){let last=(sill[0]??.95)+0;for(let i=0;i<sill.length&&fl.length<4;i++){const s=sill[i];if(s-last<1.9)continue;const n=sill.filter(q=>abs(q-s)<.25).length;if(n<2)continue;const y=s-.95;if(y+2>(h.h+(h.pr?.8:.3)))break;fl.push(y);last=s}}
 const nf=fl.length,P={h,t,W,D,sx_,sz_,top:k==='reich'?h.h*.86-.06:h.h,fl,nf,hull,hall,nar:ch,rm:[],win:[],ext:[],post:[],st:[],ix,iz,nx:1,nz:1};
 // ---- 门 ----
 const ds=ops.filter(o=>o[0]==='d'&&o[3]<1.6);for(const o of ds)if(!P.ext.some(e=>e.s===o[1]&&abs(e.u-o[2])<1.5))P.ext.push({s:o[1],u:clamp(o[2],-len(o[1])/2+.9,len(o[1])/2-.9),w:min(o[4],3.4),h:o[5],k:'d'});
 if(!P.ext.length)P.ext.push({s:0,u:0,w:1.2,h:2.1,k:'d',cut:1});if(W*D>170&&P.ext.length<2){const e=P.ext[0];P.ext.push(ch?{s:1,u:-D*.22,w:1.1,h:2.1,k:'d',cut:1}:{s:(e.s+2)%4,u:clamp(-e.u*.6,-len(e.s)/2+2,len(e.s)/2-2),w:1.1,h:2.1,k:'d',cut:1})}
 // ---- 窗口：每层每面墙，隔得太近的只留一个；没窗的墙凿枪眼 ----
 for(let f=0;f<nf;f++)for(let s=0;s<4;s++){const L=ops.filter(o=>o[0]==='w'&&o[1]===s&&o[3]-fl[f]>.3&&o[3]-fl[f]<(nf>1?1.8:2.4)&&abs(o[2])<len(s)/2-.55&&!(f===0&&P.ext.some(e=>e.s===s&&abs(e.u-o[2])<(e.w+o[4])/2))).sort((a,b)=>a[2]-b[2]);let last=-1e9;for(const o of L){if(o[2]-last<1.55)continue;last=o[2];P.win.push({s,u:o[2],y:o[3],w:min(o[4],2.8),h:min(o[5],2.4),f})}
  if(!L.length&&!hull){const q=len(s),n=max(1,min(8,round((q-1.4)/3.4)));for(let i=0;i<n;i++){const u=((i+.5)/n-.5)*(q-1.2);if(f===0&&P.ext.some(e=>e.s===s&&abs(e.u-u)<e.w/2+.7))continue;if(ch&&(s===2||s%2&&(u<ch.zb+.9||u>ch.zf-.9)||!s&&abs(u)>ch.x-.75))continue;P.win.push({s,u,y:fl[f]+1.0,w:.62,h:.55,f,cut:1})}}}
 // ---- 分间：隔墙躲开窗户 ----
 const span=hall?13:W*D>170?6:4.7;let nx=max(1,round(2*ix/span)),nz=ch||2*iz>(hall?16:9.4)?2:1,XB=[];if(ch)nx=1;
 if(k==='shell'){const n=max(1,round(W/11));nx=n+1;nz=1;for(let i=1;i<=n;i++)XB.push((i/(n+1)-.5)*W)}else if(k==='abbey'){nx=3;nz=1;XB=[-W*.17,W*.17]}else{const U=[...P.win.filter(w=>w.s%2===0).map(w=>[w.u,w.w]),...P.ext.filter(e=>e.s%2===0).map(e=>[e.u,e.w])];for(let i=1;i<nx;i++){const x0=(i/nx-.5)*2*ix;let b=x0,bs=1e9;for(let d=-1.9;d<=1.9;d+=.1){const x=x0+d,c=U.reduce((m,[u,w])=>max(m,w/2+.28-abs(u-x)),0)*9+abs(d);if(c<bs){bs=c;b=x}}XB.push(b)}}
 let ZB=[];if(nz===2){const U=P.win.filter(w=>w.s%2===1);let b=0,bs=1e9;for(let z=-1.6;z<=1.6;z+=.1){const c=U.reduce((m,w)=>max(m,w.w/2+.28-abs(w.u-z)),0)*9+abs(z);if(c<bs){bs=c;b=z}}ZB=[ch?ch.zf:b]}
 P.nx=nx;P.nz=nz;P.XB=XB;P.ZB=ZB;const xs=[-ix,...XB,ix],zs=[-iz,...ZB,iz],id=(f,i,j)=>f*nx*nz+j*nx+i;
 for(let f=0;f<nf;f++)for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)P.rm.push({id:id(f,i,j),f,i,j,x0:xs[i],x1:xs[i+1],z0:zs[j],z1:zs[j+1],nb:[],y:fl[f]});if(ch){const[a,b]=P.rm;a.z0=ch.zb+t;b.x0=-(b.x1=ch.x-t)}
 const at=P.at=(f,x,z)=>{let i=0,j=0;while(i<nx-1&&x>xs[i+1])i++;while(j<nz-1&&z>zs[j+1])j++;return id(f,i,j)};
 // ---- 楼梯：靠着大门那间的隔墙 ----
 const e0=P.ext[0],E=(s,u,o)=>s===0?[u,D/2-o]:s===1?[W/2-o,u]:s===2?[u,-D/2+o]:[-W/2+o,u];P.E=E;
 if(nf>1){const n=nx*nz>9?2:1;for(let q=0;q<n;q++){const p=E(P.ext[min(q,P.ext.length-1)].s,P.ext[min(q,P.ext.length-1)].u,t+.6);let r=P.rm[at(0,...p)];if(q&&P.st[0].r===r.id)r=P.rm[id(0,(r.i+(nx>>1))%nx,r.j)];const rd=r.z1-r.z0,L=clamp((fl[1]-fl[0])*1.12,2.2,max(2.2,rd-1.9)),sd=r.i>0&&(r.i===nx-1||R()<.5)?-1:1,x=sd>0?r.x1-.62:r.x0+.62,dn=P.ext.some(e=>{const o=E(e.s,e.u,t);return hypot(o[0]-x,o[1]-(r.z0+1))<1.6})?-1:1;const a=dn>0?r.z0+.75:r.z1-.75;P.st.push({r:r.id,x,sd,z0:a,z1:a+dn*L,dn,L,w:.86})}}
 // ---- 屋里的门：同排左右相通，前后排隔一间通一间 ----
 const link=(a,b,n)=>{a.nb.push({r:b.id,p:n});b.nb.push({r:a.id,p:n.slice().reverse()})};P.dr=[];
 for(let f=0;f<nf;f++){for(let j=0;j<nz;j++)for(let i=0;i<nx-1;i++){const a=P.rm[id(f,i,j)],b=P.rm[id(f,i+1,j)],x=a.x1;let z=k==='shell'?D*.3:k==='abbey'?D*.445:hall?(a.z0+a.z1)/2:(a.z0+a.z1)/2+(R()-.5)*(a.z1-a.z0)*.4;for(const s of P.st){const q=P.rm[s.r];if(q.j!==j||!((q.i===i&&s.sd>0)||(q.i===i+1&&s.sd<0)))continue;/* 躲开楼梯 */const far=s.dn>0?a.z1-.85:a.z0+.85;z=far}P.dr.push({f,ax:0,x,z,w:hall||hull?0:.96,a:a.id,b:b.id});link(a,b,[[x-.55,z],[x+.55,z]])}
  if(nz===2)for(let i=0;i<nx;i++){if(nx>2&&i%2&&i<nx-1)continue;const a=P.rm[id(f,i,0)],b=P.rm[id(f,i,1)],z=a.z1;let x=(a.x0+a.x1)/2+(hall?0:(R()-.5)*(a.x1-a.x0)*.3);for(const s of P.st){const q=P.rm[s.r];if(q.i===i&&abs(s.x-x)<1.2)x=s.x-s.sd*1.6}P.dr.push({f,ax:1,x,z,w:hall||hull?0:.96,a:a.id,b:b.id});link(a,b,[[x,z-.55],[x,z+.55]])}
  if(f<nf-1)for(const s of P.st){const lo=P.rm[s.r+f*nx*nz],hi=P.rm[s.r+(f+1)*nx*nz],m=s.x-s.sd*1.15;/* 底下绕到梯口，上去，再从楼梯井旁边走开 */link(lo,hi,[[m,s.z0,lo.y],[s.x,s.z0,lo.y],[s.x,s.z1,hi.y],[m,s.z1,hi.y]]);lo.nb[lo.nb.length-1].s=1;hi.nb[hi.nb.length-1].s=-1;hi.nb[hi.nb.length-1].st=lo.nb[lo.nb.length-1].st=s}}
 // ---- 每个窗口归哪间；人站在离墙四十来厘米的地方，窗台太高就垫个箱子 ----
 for(const w of P.win){const p=E(w.s,w.u,t+.44);w.x=p[0];w.z=p[1];w.nx=[0,1,0,-1][w.s];w.nz=[1,0,-1,0][w.s];w.r=at(w.f,p[0],p[1]);w.up=max(0,w.y-fl[w.f]-1.12)}
 /* 楼梯占住的窗口不站人 */P.win=P.win.filter(w=>!P.st.some(s=>{const q=P.rm[s.r];return P.rm[w.r].i===q.i&&P.rm[w.r].j===q.j&&abs(w.x-s.x)<.75&&w.z>min(s.z0,s.z1)-.5&&w.z<max(s.z0,s.z1)+.5}));
 for(const e of P.ext)door(P,e);
 // ---- 守门、守楼梯口的位子：在门里头斜对着，不正对着门洞站 ----
 P.ext.forEach((e,q)=>{const r=P.rm[e.r];for(const s of[-1,1]){const n=[0,1,0,-1][e.s],m=[1,0,-1,0][e.s],a=2.3*s,b=min(3.1,(e.s%2?r.x1-r.x0:r.z1-r.z0)-.9);let x=e.ix+(m?a:0)-n*b,z=e.iz+(m?0:a)-m*b;x=clamp(x,r.x0+.5,r.x1-.5);z=clamp(z,r.z0+.5,r.z1-.5);if(P.st.some(t=>t.r===r.id&&abs(t.x-x)<.8))x=clamp(x-P.st.find(t=>t.r===r.id).sd*1.3,r.x0+.5,r.x1-.5);const dx=e.ix-x,dz=e.iz-z,l=hypot(dx,dz)||1;if(P.post.some(o=>o.f===0&&hypot(o.x-x,o.z-z)<1))continue;P.post.push({x,z,nx:dx/l,nz:dz/l,f:0,r:r.id,e:q})}});
 for(const s of P.st)for(let f=1;f<nf;f++){const r=P.rm[s.r+f*nx*nz],x=clamp(s.x-s.sd*1.5,r.x0+.5,r.x1-.5),z=clamp((s.z0+s.z1)/2+s.dn*1.1,r.z0+.5,r.z1-.5);P.post.push({x,z,nx:s.sd*.5,nz:-s.dn*.87,f,r:r.id,e:-1})}
 // ---- 屋里待命的人：靠着里墙，离窗、门都远一点 ----
 for(const r of P.rm){let g=0;const w=r.x1-r.x0,d=r.z1-r.z0,m=hall||hull?min(6,2+floor(w*d/40)):2;for(let q=0;q<26&&g<m;q++){const x=r.x0+.55+R()*(w-1.1),z=r.z0+.55+R()*(d-1.1);if(P.post.some(o=>o.r===r.id&&hypot(o.x-x,o.z-z)<1.1)||P.win.some(o=>o.r===r.id&&hypot(o.x-x,o.z-z)<.95)||r.nb.some(o=>o.p.some(p=>hypot(p[0]-x,p[1]-z)<.95))||P.st.some(s=>{const o=P.rm[s.r];return o.i===r.i&&o.j===r.j&&abs(s.x-x)<.9&&z>min(s.z0,s.z1)-.6&&z<max(s.z0,s.z1)+.6})||P.ext.some(e=>e.r===r.id&&hypot(e.ix-x,e.iz-z)<1.2))continue;const n=r.nb[0]?.p[0]||[0,0],dx=n[0]-x,dz=n[1]-z,l=hypot(dx,dz)||1;P.post.push({x,z,nx:dx/l,nz:dz/l,f:r.f,r:r.id,e:-2});g++}}
 // ---- 家具：靠墙、靠中间放几样，不挡门、窗、楼梯 ----
 P.fu=[];if(!hull)for(const r of P.rm){const w=r.x1-r.x0,d=r.z1-r.z0,n=hall?ceil(w*d/60):w*d>14?2:1;for(let q=0,g=0;q<n&&g<14;g++){const kd=hall?(k==='plant'?'mach':k==='barn'||k==='granary'?'sack':'bench'):['table','bed','cup','table','stove'][R()*5|0],a=R()<.5?0:PI/2,S={table:[1.3,.8],bed:[1.9,1.0],cup:[1.2,.5],stove:[.7,.6],mach:[2.2,1.0],sack:[1.6,1.1],bench:[2.2,.5]}[kd],sx=a?S[1]:S[0],sz=a?S[0]:S[1];let x=r.x0+.6+sx/2+R()*max(0,w-1.2-sx),z=r.z0+.6+sz/2+R()*max(0,d-1.2-sz);if(kd==='cup'||kd==='stove'||kd==='bed')z=r.z0+sz/2+.12;const hit=(X,Z,m)=>abs(X-x)<sx/2+m&&abs(Z-z)<sz/2+m;if(P.win.some(o=>o.r===r.id&&hit(o.x,o.z,.35))||P.post.some(o=>o.r===r.id&&hit(o.x,o.z,.45))||r.nb.some(o=>o.p.some(p=>hit(p[0],p[1],.55)))||P.ext.some(o=>o.r===r.id&&hit(o.ix,o.iz,1.1))||P.st.some(s=>{const o=P.rm[s.r];return o.i===r.i&&o.j===r.j&&abs(s.x-x)<sx/2+1.3&&z+sz/2>min(s.z0,s.z1)-.8&&z-sz/2<max(s.z0,s.z1)+.8})||P.fu.some(o=>o.r===r.id&&abs(o.x-x)<(o.sx+sx)/2+.7&&abs(o.z-z)<(o.sz+sz)/2+.7))continue;P.fu.push({k:kd,x,z,a,sx,sz,r:r.id,v:R()});q++}}
 return h.pn=P}
// 从外头进来的口子：里外两个站点。k：d 门、h 炮轰开的洞、w 窗户（要翻进去）
export function door(P,e){const n=[0,1,0,-1][e.s],m=[1,0,-1,0][e.s],i=P.E(e.s,e.u,P.t+.62),o=P.E(e.s,e.u,-.85-(e.s%2?P.sx_:P.sz_)),q=P.E(e.s,e.u,P.t*.5);e.nx=n;e.nz=m;e.ix=clamp(i[0],-P.ix+.5,P.ix-.5);e.iz=clamp(i[1],-P.iz+.5,P.iz-.5);e.ox=o[0];e.oz=o[1];e.mx=q[0];e.mz=q[1];e.f??=0;e.r=P.at(e.f,e.ix,e.iz);return e}
export const toW=(h,X,Z)=>{const c=h.co??=cos(h.a),s=h.si??=sin(h.a);return[h.x+c*X+s*Z,h.z-s*X+c*Z]};
export const toL=(h,x,z)=>{const c=h.co??=cos(h.a),s=h.si??=sin(h.a),a=x-h.x,b=z-h.z;return[c*a-s*b,s*a+c*b]};
export const nW=(h,X,Z)=>{const c=h.co??=cos(h.a),s=h.si??=sin(h.a);return[c*X+s*Z,-s*X+c*Z]};
// 从一间到另一间怎么走：一路上的门。bad(房号) 返回额外的路程，1e9 是不能走
export function way(P,a,b,bad){if(a===b)return[];const n=P.rm.length,D=new Float32Array(n).fill(1e9),F=new Int32Array(n).fill(-1),G=Array(n),Q=[a];D[a]=0;const mid=r=>[(r.x0+r.x1)/2,(r.z0+r.z1)/2];while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(D[Q[i]]<D[Q[m]])m=i;const q=Q.splice(m,1)[0];if(q===b)break;const r=P.rm[q],A=mid(r);for(const e of r.nb){const o=P.rm[e.r],B=mid(o),d=D[q]+hypot(A[0]-B[0],A[1]-B[1])+(e.s?5:.5)+(bad&&e.r!==b?bad(e.r):0);if(d<D[e.r]&&d<1e8){D[e.r]=d;F[e.r]=q;G[e.r]=e;Q.push(e.r)}}}if(!(D[b]<1e8))return null;const O=[];for(let q=b;q!==a;q=F[q])O.push(G[q]);O.len=D[b];return O.reverse()}
