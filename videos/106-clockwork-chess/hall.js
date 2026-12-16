import {G,T,mesh,group,box,rod,disc,ball,ring,plate,matte,paint,mapped,canvasTex,floor,red,walnut,onyx,gold,trim,lamp,ivory,ink,pi,candle,scroll,gear} from './art.js';
const brocade=mapped(canvasTex(256,256,(c,w,h)=>{
 c.fillStyle='#193558';c.fillRect(0,0,w,h);
 c.strokeStyle='#2d5474';c.lineWidth=4;
 c.beginPath();c.moveTo(128,0);c.lineTo(256,128);c.lineTo(128,256);c.lineTo(0,128);c.closePath();c.stroke();
 c.fillStyle='#4a7180';
 for(let i=0;i<4;i++){c.save();c.translate(128,128);c.rotate(i*pi/2);
 c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(-26,34,0,63);c.quadraticCurveTo(26,34,0,4);c.fill();c.restore()}
}),.8,{});
brocade.map.wrapS=brocade.map.wrapT=T.RepeatWrapping;brocade.map.repeat.set(24,9);
export function theatre(s){
 floor(s,32,34,'#84462d','#633329',.64);
 box(s,0,.004,-.55,6.6,.008,5.22,'#75142c');
 for(const d of [-1,1]){
  for(const off of [0,.096]){
    box(s,d*(3.08+off),.012,-.55,.035,.008,4.9,trim);
    box(s,0,.012,-.55+d*(2.28+off),6.36,.008,.035,trim)
  }
 }
 const fires=[];
 for(let side=0;side<4;side++){
  const bg=group(s,0,0,0);bg.rotation.y=side*pi/2;
  const z=side===0?-4.08:-8.35;
  box(bg,0,3.7,z,18,7.4,.14,brocade);
  box(bg,0,.56,z+.106,17,1.12,.19,walnut);
  for(const h of [.14,1.04,1.17,4.76,5.2])box(bg,0,h,z+.23,17,.046,.08,gold);
  for(let d of [-1,1]){
    const x=d*2.98;
    for(let j=0;j<14;j++){
     const fold=rod(bg,x+d*j*.203,3.32,z+.48,.2,6.63,j%2?red:'#75152d');
     fold.scale.z=1.13+.24*Math.sin(j)
    }
    for(let b of [1.94,2.15])box(bg,d*4.37,b,z+.713,3,.107,.072,gold);
    const pillar=d*2.462;
    rod(bg,pillar,2.5,z+.56,.176,5,ivory);
    for(const h of [.16,.31,1.07,4.42,4.62])rod(bg,pillar,h,z+.56,.218,.111,gold);
    const a=d*1.82;
    box(bg,a,2.29,z+.33,.143,.59,.14,walnut,.03);
    disc(bg,a,2.42,z+.416,.17,.09,gold);box(bg,a,2.26,z+.61,.091,.083,.44,gold);
    fires.push(candle(bg,a,2.28,z+.73,1.17));
    scroll(bg,[0,4.92,z+.59],[d*1.4,3.49,z+.58],[d*2.85,4.91,z+.58],gold,.056);
  }
  for(let i=-4;i<=4;i++)ball(bg,i*1.36,5.64,z+.52,1.02,.91,.375,red);
 }
 const plaque=group(s,0,3.84,-3.59);
 box(plaque,0,0,0,2.1,.6,.12,gold,.06);
 plate(plaque,0,0,.066,2.02,.54,'1 7 7 0','#152a4a','#ffe290');
 for(const d of [-1,1])disc(plaque,d*1.02,0,.004,.1,.095,gold);
 return t=>fires.forEach(f=>f(t));
}
