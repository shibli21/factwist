import {warpFlow} from '@kit/stage/flight.js';
import {G,T,group,mesh,box,ball,plate,rod,MOOD,shot,ramp,pi,C,rng} from '../art.js';
import {pigeon,card} from '../winston.js';
export function buildStorm(){
 const g=G(),s=group(g),win=pigeon(s),chip=card(win.root),rand=rng(312);
 chip.position.set(.148,.083,.039);chip.rotation.y=.46;
 for(let j=0;j<90;j++){
   const x=rand()*54-27,z=rand()*54-23;
   ball(s,x,-6-rand()*4,z,3+rand()*4,3.28,5,['#27856c','#449169','#6eb361','#256673'][j%4]);
   if(Math.abs(x)>3.5){
    const h=group(s,x,-2.94,z);
    box(h,0,0,0,1.47,1.13,1.29,'#fae9c3');
    rod(h,0,.885,0,1.44,.69,'#de5e38',0,4).rotation.y=pi/4;
    box(h,.18,.14,.656,.58,.43,.034,'#174f79');
    ball(h,1.3,.62,.14,.58,1.04,.58,'#268858');
   }
 }
 for(let j=0;j<34;j++){
    const f=group(s,rand()*48-24,rand()*4+2.6,rand()*42-22);
    for(let i=-1;i<=1;i++)ball(f,1.74*i,0,0,2.65,1.23-.37*Math.abs(i),1.96,'#afc3d9');
 }
 const drops=[],geo=new T.CylinderGeometry(.003,.005,.235,4),water=new T.MeshBasicMaterial({color:'#b8e5ff',transparent:true,opacity:.65});
 for(let j=0;j<230;j++){
   const d=mesh(s,geo,water,0,0,0);d.castShadow=false;d.rotation.x=.58;d.rotation.z=-.24;
   drops.push([d,rand()*6-3,rand()*6,rand()*4.3-2.8]);
 }
 const mood={...MOOD.R_COLD,top:'#365480',hor:'#9ec7e1',hazeD:.046,haze:'#acc8d6',sunI:1.45,sat:1.14,outline:.68};
 return {g,shots:[shot('Over the hills','storm','office',[
  [C.storm,[.63,.44,-5.8],[0,.291,-8],54],
  [24.32,[2.96,1.286,-2.57],[0,.19,-4.16],52],
  [25.27,[3.4,2.15,1.5],[0,.04,-.12],49],
  [26.19,[1.69,.934,6.71],[0,.302,3.78],54],
  [C.office,[-.417,.227,10.134],[0,.305,8.02],54]
 ],mood,{carry:[.84,.32,.36,.32,.57],subject:win.root,shadow:17})],update(t){
   const z=-8+16*warpFlow([C.storm,24.32,25.27,26.19,C.office],t,[.84,.32,.36,.32,.57]);
   win.root.position.set(0,.049*Math.sin(t*22)+.09*Math.sin(t*4.2),z-.355*Math.sin(pi*ramp(t,C.storm,C.office))-.145);
   win.act(t,{fly:1,phase:t*22,bank:.32*Math.sin(t*3.38),turn:.33+.19*Math.sin(t*3.24),smug:ramp(t,25.31,26.3)});
   water.opacity=.52*ramp(t,24.65,26.47);
   for(const [d,x,y,k] of drops){const a=(y+t*9)%6;d.position.set(x-.25*a+.7,3.45-a,z+k-.7*a+1.9)}
 }};
}

