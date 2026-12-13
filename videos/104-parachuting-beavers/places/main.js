import * as T from 'three';
import {G,M,rbox,pipe,signTex} from '@kit/toy/parts.js';
import {paint,matte,brass,mapped} from '@kit/toy/mat.js';
import {MOOD} from '@kit/toy/env.js';
import {makeCast,makeRicksActor} from '@kit/actor';
import {beaver} from './beaver.js';

const pi=Math.PI,S=Math.sin,F=Math.cos;
function add(g,o,x=0,y=0,z=0){g.add(o);o.position.set(x,y,z);return o}
const box=(g,x,y,z,w,h,d,c,r=.024)=>add(g,M(rbox(w,h,d,r,2),typeof c==='string'?matte(c):c),x,y,z);
const ball=(g,x,y,z,a,b,c,m)=>add(g,M(new T.SphereGeometry(1,18,12),matte(m),{scale:[a,b,c]}),x,y,z);
const line=(g,p,c,r=.016)=>add(g,M(pipe(p,r,6,8),matte(c)));
function ease(t,a,b){let u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
function stencil(g,label,x,y,z,w,h,bg='#293444',fg='#ffedb3'){
 const map=signTex([label],{w:768,h:180,bg,fg,border:null,pad:.065});
 return add(g,M(new T.PlaneGeometry(w,h),mapped(map)),x,y,z);
}
function chest(g){
 const lid=add(g,G(),0,.59,-.58);
 for(const top of [false,true]){
  const p=top?add(lid,G(),0,-.59,.58):g;
  box(p,0,top?1.145:.035,0,1.44,.07,1.2,'#9e481e');
  for(const i of [-1,1]){
   for(let j=0;j<3;j++){
    let y=(top?.6:.07)+.085+j*.173;
    box(p,0,y,i*.574,1.44,.17,.055,['#ee983c','#ffb954','#e78531'][j],.009);
    box(p,i*.69,y,0,.055,.17,1.1,'#da7829',.009);
   }
   for(const k of [-1,1]){
    box(p,i*.56,top?.89:.287,k*.61,.091,.56,.035,'#293549');
    for(const dy of [-.19,.19])ball(p,i*.56,(top?.89:.287)+dy,k*.635,.023,.023,.01,'#ffc94e');
   }
   if(top)for(let j=-2;j<=2;j++)ball(p,j*.18,.865,i*.606,.047,.047,.009,'#392121')
  }
 }
 box(g,0,.49,.618,.24,.161,.044,brass());
 return lid
}
function chute(g,working=false){
 const cap=add(g,G(),0,4.45,0);
 for(let i=0;i<16;i++){
  let a=i*pi/8;
  add(cap,M(new T.SphereGeometry(2.08,6,14,a,pi/8,0,pi/2),matte(i%4<2?'#ff4c21':'#ffefbd',.8,{side:T.DoubleSide}),{scale:[1,.78,1]}));
  line(cap,Array.from({length:10},(_,k)=>{let u=k*pi/18;return [-2.09*F(a)*S(u),1.63*F(u),2.09*S(a)*S(u)]}),'#992e24',.012);
  if(!working)line(g,[[F(a)>0?.56:-.56,1.19,S(a)>0?.57:-.57],[2.07*F(a),4.45,2.07*S(a)]],'#453336',.012)
 }
 if(working)return cap;
 for(let i of [-1,1])line(g,[[i*.56,.17,.65],[i*.56,1.19,.65],[i*.56,1.21,-.65],[i*.56,.17,-.65]],'#ffda45',.032)
}
// Keep the suspension lines attached as the canopy billows and spills behind the chest.
function harness(g,C){
 const cap=chute(g,true),up=new T.Vector3(0,1,0);
 const segment=(radius,material)=>{
  const o=add(g,M(new T.CylinderGeometry(radius,radius,1,8),material));
  return (a,b)=>{
   const delta=b.clone().sub(a);
   o.position.copy(a).lerp(b,.5);o.scale.y=delta.length()+radius;
   o.quaternion.setFromUnitVectors(up,delta.normalize());
  }
 };
 const V=(...v)=>new T.Vector3(...v);
 const cord=matte('#422617'),gold=paint('#ffcd21',{emissive:0x5b3800});
 const lines=Array.from({length:16},(_,i)=>({a:(i+.5)*pi/8,top:segment(.012,cord),bottom:segment(.012,cord)}));
 const bands=[-1,1].map(s=>({s,links:Array.from({length:5},()=>segment(.038,gold)),ring:ball(g,0,0,0,.071,.071,.054,'#ffed89')}));
 return t=>{
  const drop=ease(t,C.ground,C.ground+1.19), slack=ease(t,C.loose-.08,C.slack+.33);
  const pull=ease(t,C.tension,C.tension+.31)*(1-ease(t,C.touch-.42,C.touch));
  gold.emissive.setRGB(.32+.44*pull,.12+.26*pull,.008);
  cap.scale.set(1-.24*drop,1-.91*drop,1-.41*drop);
  cap.position.set(-.5*drop,4.45-4.41*drop,-3.86*drop);
  const corner=(s,r)=>V(s*(.56+.67*slack),1.22-1.16*slack,r*.66-.18*slack);
  for(const {s,links,ring} of bands){
   const a=corner(s,1),b=corner(s,-1);
   const points=[V(s*.56,.17,.66),V(s*(.56+.32*slack),.73-.68*slack,.675+.22*slack),a,b,V(s*(.56+.38*slack),.72-.66*slack,-.72-.41*slack),V(s*.56,.17,-.66)];
   links.forEach((draw,i)=>draw(points[i],points[i+1]));ring.position.copy(a)
  }
  for(const {a,top,bottom} of lines){
   const s=Math.sign(F(a)),start=corner(s,Math.sign(S(a)));
   const end=V(2.07*F(a)*cap.scale.x,0,2.07*S(a)*cap.scale.z).add(cap.position);
   const bend=start.clone().lerp(end,.54);
   bend.x+=s*(.72+.17*S(a*5))*drop;bend.y=Math.max(.035,bend.y-.32*drop);
   bottom(start,bend);top(bend,end)
  }
 }
}
function landscape(g,sky){
 const clouds=add(g,G());
 for(let i=0;i<25;i++){
  const x=17*S(i*42),y=sky?i*1.8-21:6+4*S(i),z=-11-i%6*2;
  for(let j=-1;j<2;j++)ball(clouds,x+j*1.45,y-.55*j*j,z,1.9,1.32-.5*j*j,1.54,'#fffdf7')
 }
 if(!sky){
  box(g,0,-.21,0,90,.42,90,'#92bf52');
  box(g,0,.004,-3.87,48,.012,1.85,paint('#43aed1'));
  for(let j=0;j<52;j++){
   let x=j*.42-11;
   ball(g,x,.032,-3+.19*S(j),.21,.10+.09*F(j*5),.24,j%2?'#727c76':'#8d966e');
   box(g,x,.014,-3.7+.52*S(j*6),.15+.082*S(j),.01,.027,'#cefaff')
  }
  for(let i=0;i<17;i++){
   const h=7+4*S(i*71);
   add(g,M(new T.ConeGeometry(7,h,7),matte(i%2?'#5e94a0':'#47728d')),-38+5*i,h/2,-24+i%3);
   add(g,M(new T.ConeGeometry(2.15,h*.31,7),matte('#e8f8ff')),-38+5*i,h*.855,-24+i%3)
  }
  for(let i=0;i<44;i++){
   let x=15*S(i*35),z=-4-i%8,h=2.3+1.1*S(i*72);
   box(g,x,.52,z,.21,1,.21,'#743524');
   for(let k=0;k<3;k++)add(g,M(new T.ConeGeometry(h*(.36-k*.06),h*.65,8),matte(['#086552','#128050','#43a039'][k])),x,.65+h*(.33+k*.20),z)
  }
  for(let i=0;i<95;i++){
   let x=6*S(i*47),z=4*F(i*78);
   if(Math.abs(x)<2&&z>-2)continue;
   const h=.09+.09*(1+S(i*23));
   box(g,x,h/2,z,.021,h,.021,'#438a2a');
   ball(g,x,h,z,.065,.051,.062,i%3?'#ffd233':'#fff8da');
   for(let k=-1;k<2;k++)box(g,x+.06*k,.065,z,.035,.18,.026,'#4c9629').rotation.z=-k*.58
  }
 }
 return clouds
}
function plane(g){
 box(g,0,-.12,-2,3.9,.24,5,'#536675');
 for(let i of [-1,1]){
  box(g,i*1.9,1.49,-2,.2,3.1,5,'#354e55');
  box(g,i*3.25,1.83,-2,3,.17,1.8,'#80909e');
  for(let k=0;k<6;k++){
   box(g,i*1.76,1.5,-k*.72,.14,3,.12,'#97a9a5');
   box(g,i*1.77,1.91,-k*.72-.36,.08,.58,.49,'#69d5ff',.04)
  }
  box(g,i*1.84,1.52,.54,.31,3.15,.14,'#ffb829');
  for(let k=0;k<8;k++)box(g,i*1.84,.14+k*.39,.616,.32,.16,.02,'#253143').rotation.z=.33;
  box(g,i*.92,.012,-2,.09,.02,5,'#ffba13')
 }
 box(g,0,3.1,-2,4,.25,5,'#4b6476');box(g,0,1.5,-4.52,4,3,.16,'#293847');
 for(let j=0;j<5;j++)box(g,0,2.93,-j*.87,.84,.1,.22,paint('#ffe6ac',{emissive:0xffd080}))
}
function shot(name,from,to,a,b,c,d,join='cut'){
 return {name,from,to,in:join,w:.18,mood:['air cargo','strap in','overboard','safer','falling','tension'].includes(name)?{...MOOD.R_DAY,gnd:"#acd9fc"}:MOOD.R_DAY,shadow:15,T:[from,to],pos:[a,b],look:[c,d],focus:[new T.Vector3(...a).distanceTo(new T.Vector3(...c)),new T.Vector3(...b).distanceTo(new T.Vector3(...d))],band:.075,K:24,fov:[42,37],pace:'push'}
}
export function buildMain(C,kind){
 const g=G(),cast=makeCast(g),shots=[],air=kind==='air',intro=kind==='intro',end=kind==='end';
 const ground=add(g,G()),clouds=landscape(ground,air||intro),rig=add(g,G()),lid=chest(rig),animal=add(rig,beaver(),0,.075,.12),silk=add(rig,G());
 if(air)chute(silk);
 if(intro){
  plane(g);
  stencil(g,'IDAHO   1948',0,2.49,-4.43,2.21,.435,'#20282e','#fff2b5');
  for(const s of [-1,1]){
   box(g,s*1.49,.016,-1.9,.125,.018,4.76,'#2b3d50');
   for(let j=0;j<15;j++)ball(g,s*1.49,.029,.38-j*.3,.037,.011,.037,'#c2d6d8')
  }
  const man=cast.add('Elmo',makeRicksActor({role:'specs',shirt:'#4b963b'}),{at:[-1.027,0,.14],yaw:1.035});
  man.at(0).face('smug').lookAt([-.18,1.26,.58],{dur:2});
  man.at(C.shove-.54).reach([-.526,1.185,.481],{hold:.71,in:.39});
  man.at(C.shove+.15).face('happy').gag('alert');
  man.at(C.attach).face('smug').point([0,.9,.3]);man.at(C.throw-.46).reach([-.726,.874,.28],{hold:.65,in:.3});man.at(C.throw).face('shock').gag('sweat');
  const pack=box(rig,0,1.32,0,1,.29,.74,'#49633b',.12);
  for(let i of [-1,1])box(pack,i*.3,0,0,.1,.303,.76,'#afad69');
  shots.push(shot('air cargo',0,C.attach,[.37,1.41,5.94],[.48,1.48,4.12],[-.42,.94,0],[0,.74,0]),
   shot('strap in',C.attach,C.throw,[-.16,2.28,6.55],[.88,1.76,6.08],[-.38,.91,0],[-.42,.93,0],'dissolve'),
   shot('overboard',C.throw,C.safe,[-.44,1.56,6.72],[1.81,-1.64,9.35],[0,1,0],[0,-2.31,4.1]));
  return {g,cast,shots,update(t){
   cast.update(t);let u=ease(t,C.throw,C.safe);
   rig.position.set(0,-3.15*u*u,3.4*u);rig.rotation.x=.6*u;
   const hop=ease(t,C.shove-.08,C.landInBox);
   animal.position.set(-.18*(1-hop),.075+.513*(1-hop)+.38*S(pi*hop),.11+.459*(1-hop));
   animal.rotation.z=-.18*S(pi*hop);animal.animate(t,t<C.shove-.1?'idle':'shock');
   lid.rotation.x=-2.1*(1-ease(t,C.attach-.55,C.attach+.04));pack.visible=t>=C.attach;
   pack.scale.setScalar(.03+.97*ease(t,C.attach,C.attach+.29));
   pack.position.y=1.33+.51*(1-ease(t,C.attach,C.attach+.34));clouds.position.y=2*S(t)
  }}
 }
 if(air){
  shots.push(shot('safer',C.safe,C.yard,[-4.2,1.26,13.1],[2.9,2.5,12.2],[0,2.8,0],[0,2.9,0]),
   shot('falling',C.fall,C.tension,[4,.3,12],[-1,3.2,10.8],[0,2.7,0],[0,2.48,0]),
   shot('tension',C.tension,C.touch,[-1.45,2.21,5.43],[1.1,1.42,4.35],[0,1.63,0],[0,.83,0],'fly'));
  return {g,shots,update(t){const open=ease(t,C.safe-.05,C.safe+.34);
   silk.scale.set(.19+.81*open,.43+.57*open,.19+.81*open);
   silk.position.y=1.19*(1-silk.scale.y);
   rig.rotation.z=.079*S(t*2.4);rig.rotation.y=.36*S(t*1.7);clouds.position.y=(t<C.yard?t-C.safe:t-C.fall)*3-6}}
 }
 if(end){
  stencil(rig,'GERONIMO',0,.247,.609,.935,.23);
  const man=cast.add('handler',makeRicksActor({role:'specs',shirt:'#4b963b'}),{at:[-1.27,0,-3],yaw:.33});
  man.at(C.test).walkTo([-1.21,0,-.49],{dur:2.45}).face('happy');
  man.at(C.used).face('worried').strokeChin(1.4);man.at(C.climb).face('shock').gag('alert').gag('sweat').shrug();
  shots.push(shot('test pilot',C.test,C.used,[3.65,1.45,4.9],[2.06,.74,2.9],[1.03,.78,0],[1.36,.56,.33],'dissolve'),
    shot('the crew returns',C.used,C.climb,[-2.2,2.6,9.54],[1.55,1.52,9.75],[.05,.88,0],[.13,.77,0],'dissolve'),
    shot('again',C.climb,C.end,[3.14,2.36,5.9],[-.47,1.38,2.95],[.75,.82,0],[0,.68,.1]));
  return {g,cast,shots,update(t){
   cast.update(t);lid.rotation.x=-pi;
   let u=ease(t,C.jump-.08,C.returnBox);
   animal.position.set(1.4*(1-u),.075*u+.943*S(pi*u),.12+.18*(1-u));
   animal.rotation.z=.103*S(5*pi*u)*S(pi*u);
   animal.rotation.y=-.17-1.29*ease(t,C.used,C.climb)+1.52*ease(u,.54,1);
   animal.animate(t,t>C.blink&&t<C.blink+.11?'blink':u>0&&u<1?'walk':'idle')
  }}
 }
 if(kind==='case'){
  shots.push(shot('suitcase',C.instead,C.fall,[-2.64,3.12,5.11],[1.83,1.79,4.28],[0,.54,-.42],[0,.71,0],'dissolve'));
  return {g,shots,update(t){silk.visible=false;animal.animate(t,'idle');lid.rotation.x=-pi*(1-ease(t,C.fall-1.12,C.fall-.15))}}
 }
 const ropes=harness(silk,C);
 const fleet=[];
 for(let i=-2;i<=2;i++){const f=add(g,G(),i*4,5,-5-Math.abs(i));f.scale.setScalar(.61);chest(f);chute(f);fleet.push(f)}
 const dust=Array.from({length:18},(_,i)=>ball(g,0,0,0,.11,.081,.09,i%2?'#dec687':'#edd699'));
 // One continuous approach. The camera moves with the parcel until the last metre.
 shots.push(
   shot('falling',C.fall,C.tension,[3.54,1.36,13.8],[1.48,2.79,11.62],[0,2.86,0],[0,2.79,0],'dissolve'),
   shot('tension',C.tension,C.touch,[1.48,2.79,11.62],[-1.47,1.35,4.99],[0,2.79,0],[-.07,.96,.42],'fly'),
   shot('touchdown',C.touch,C.loose,[-1.47,1.35,4.99],[1.69,1.71,6.1],[-.07,.96,.42],[0,.78,.25],'fly'),
   shot('release',C.loose,C.count,[1.69,1.71,6.1],[.17,1.09,4.47],[0,.78,.25],[0,.67,.21],'fly'),
   shot('the drop',C.count,C.test,[4.68,2.7,20],[-2.38,2.36,13],[0,5.93,-5],[0,3.58,-5],'dissolve'));
 for(const s of shots.slice(0,4)){
  s.fov=[39,39];s.subject=rig;s.w=.24;
  s.mood={...MOOD.R_DAY,gnd:'#a7d4fe'};
 }
 shots[0].fov=[43,39];
 const sky=landscape(add(g,G()),true);
 return {g,shots,update(t){
  // The reference frame tracks the parcel until touchdown.
  const left=Math.max(0,C.ground-t);
  ground.position.y=-left*2.41;
  sky.visible=t<C.ground;sky.position.y=-left*2.41+14;
  const sway=ease(t,C.touch,C.ground);
  rig.rotation.z=.06*S(t*2.45)*(1-sway);rig.rotation.y=.16*S(t*1.47)*(1-sway);
  ropes(t);
  const impact=ease(t,C.ground,C.ground+.39);
  dust.forEach((p,i)=>{
   p.userData.floats=true;p.visible=impact>0&&impact<1;
   p.position.set(F(i*2.4)*(.94+.49*impact),.18*S(pi*impact),S(i*2.4)*(.82+.48*impact));
   p.scale.setScalar(.101*S(pi*impact))
  });
  lid.rotation.x=-pi*ease(t,C.pop-.08,C.pop+.34);
  animal.animate(t,'idle');animal.position.y=.075+.13*S(pi*ease(t,C.pop,C.pop+.6));
  fleet.forEach((f,i)=>{f.visible=t>=C.count-.15;f.position.y=6.37+1.12*S(i*5)-(t-C.count)*1.22;f.rotation.z=.1*S(t*3+i)})
 }}
}
