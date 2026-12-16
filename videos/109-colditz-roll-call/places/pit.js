import {T,G,MOOD,box,ball,group,rod,glow,rng,ivory,ink,gold,pi,sat,mix,ramp,C,W} from '../art.js';
import {castle,player,stride,red,cream,sky,shotAt,puff} from '../world.js';
import {football} from './main.js';
export function pit(){
 const g=G(),r=rng(89);
 castle(g,-12,true);
 box(g,0,-.24,-4.45,39,.47,7.3,'#779a3a');
 for(let s of [-1,1]){
  box(g,s*5.66,-2.27,0,9.72,4.42,1.57,'#bd6333');
  box(g,s*5.66,-.042,0,9.72,.08,1.59,'#809d3a');
  for(let i=0;i<11;i++)box(g,s*.873,-.17-.236*i,.11,.15,.222,1.38,i%2?'#905441':'#9a6447');
  for(let i=0;i<37;i++){
   let x=s*(1+r()*3.3);
   ball(g,x,-.2-r()*3.92,.79,.037+r()*.15,.03+r()*.083,.027,i%2?'#8c492f':'#f09145')
  }
  for(let i=0;i<44;i++)box(g,s*(.83+i*.103),.019,.745,.052,r()*.148,.03,'#9fbe37').rotation.z=.41*Math.sin(i)
 }
 box(g,0,-3.43,0,11,1.84,1.62,'#c36530');
 box(g,0,-1.32,-.784,1.63,2.74,.12,'#553331');
 for(let i=0;i<10;i++)box(g,0,-.19-.25*i,-.711,1.6,.218,.071,i%2?'#743d2e':'#9e5b42');
 const lid=rod(g,0,.04,0,.86,.082,ink,.858,48);
 const lantern=group(g,0,-2.49,.35);
 rod(lantern,0,.16,0,.094,.26,glow('#ffad46',3));for(let y of [.03,.31])rod(lantern,0,y,0,.14,.064,ink);
 const light=new T.PointLight(0xff9a36,1.7,3.7,1.6);light.position.set(0,.36,.09);lantern.add(light);
 const men=[player(g,'teal','#0c83cc'),player(g,'copper','#f88b1a')],runners=[player(g,'black',red),player(g,'blue',cream),player(g,'teal',red)];
 const f=football(g),puffs=[puff(g,-.34,-2.48,0,42),puff(g,.34,-2.48,0,7)];
 for(const a of [...men,...runners])a.rig.g.userData.floats=true;
 const shots=[
 shotAt('Where did they go?','open','portrait',[
 [0,[.74,1.45,2.78],[.03,1.01,-.46],46],[.79,[.25,.45,5.07],[0,-.62,.21],48],[1.72,[-.51,.15,5.71],[0,-.77,.63],48],[2.82,[-1.17,.54,5.38],[.4,-.59,.34],48]]),
 shotAt('Stay until dark','pit','night',[
 [C.pit,[.44,.38,5.17],[0,.28,0],49],[21.34,[.18,-.49,5.62],[0,-.66,.09],47],[22.18,[-.24,-1.34,4.38],[0,-1.39,.12],46],[C.night,[-.32,-1.21,3.91],[.014,-1.44,.2],45]]),
 shotAt('Nightfall','night','parade',[[C.night,[-.32,-1.21,3.91],[.014,-1.44,.2],45],[C.parade,[-.46,-1.04,3.68],[.035,-1.44,.25],45]],{mood:MOOD.R_NIGHT,w:.42})];
 return {g,shots,update(t){
  const u=t<10?t:t-C.pit;
  const close=ramp(u,1.12,1.45);
  lid.position.x=-1.7*(1-close);
  men.forEach((m,i)=>{
   const b=u-i*.38-.13,x=(i?.385:-.385)*(1+.16*(1-ramp(b,-.13,.11))),d=sat(b/.724),drop=2.51*d*d;
   const land=ramp(b,.68,.78)-ramp(b,.78,.98);
   const turn=ramp(u,1.4,1.7)-ramp(u,2.18,2.44);
   const reach=Math.sin(d*pi),y=.57+.85*reach+.34*turn;
   m.act(t,x,-drop,-.83*(1-ramp(b,-.14,.16)),(i?-1:1)*(.09+.25*turn),d<.17?'worried':d<1?'shock':u<2.07?'smug':'worried',
   {hip:-.032-.22*land,head:[(i?-1:1)*turn*.26,.23-.45*d-.27*land,.12*(i?-1:1)],handL:[.29,y,.12],handR:[-.29,y,.12],footL:[.13,.21*reach,.14*reach],footR:[-.12,.12*reach,-.2*reach]});
   puffs[i]((b-.7)/.51)
  });
  runners.forEach((a,i)=>a.act(t,(u-1.95)*3.08-i*1.11,0,-1.43-i*.51,1.23,'smug',stride(16.3*u+2*i)));
  const x=(u-1.8)*3.72;
  f.position.set(x,.193+.24*Math.abs(Math.sin(x*2.45)),-1.03);f.rotation.z=-5*x;
  light.intensity=1.7+.21*Math.sin(u*22)+ramp(u,1.61,2.55)*1.9;
 }}
}
