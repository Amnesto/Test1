// 时刻的名字、钟点，和夜里能看多远。画面那一半在 tod.js
export const TOD={dawn:'清晨',noon:'中午',dusk:'黄昏',night:'夜晚'};
export const clock={dawn:6,noon:12,dusk:18.6,night:22.5};
// 陆战：夜里看得见一群人的距离（米），分晴、多云遮月、阴、雾。开了枪炮、被照明弹照着的另算
export const nightSee=wx=>({sun:190,clear:165,dull:120,mist:85})[wx]||150,FLASH=430,LITR=130;
// 海战：夜里看得见一条船的距离。第二次世界大战有雷达和夜用望远镜，第一次世界大战有探照灯和照明弹
export const nightVis=(era,wx)=>(era==='w2'||era==='c6'||era==='c8'?11000:era==='ww'?5200:era==='bx'?2700:1700)*({sun:1,clear:.95,dull:.8,mist:.5}[wx]||1);
// 「照当年」：天没亮、天刚黑、夜里打的那几仗
const AT={night:['赤壁','萨沃岛','苏里高海峡','东山外海'],dawn:['露梁','罗格维克','马尼拉湾','普雷穆达岛','拉普拉塔河口','萨马岛','萨拉米斯'],dusk:['阿布基尔湾','科罗内尔']};
export const when=n=>{for(const k in AT)if(AT[k].includes(n))return k;return'noon'};
