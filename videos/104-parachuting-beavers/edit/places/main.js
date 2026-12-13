import * as T from 'three';
import {G,M,rbox,pipe} from '@kit/toy/parts.js';
import {paint,matte,brass} from '@kit/toy/mat.js';
import {MOOD} from '@kit/toy/env.js';
import {makeCast,makeRicksActor} from '@kit/actor';
import {beaver} from './beaver.js';

const pi=Math.PI,S=Math.sin,F=Math.cos;
function add(g,o,x=0,y=0,z=0){g.add(o);o.position.set(x,y,z);return o}
const box=(g,x,y,z,w,h,d,c,r=.024)=>add(g,M(rbox(w,h,d,r,2),typeof c==='string'?matte(c):c),x,y,z);
const ball=(g,x,y,z,a,b,c,m)=>add(g,M(new T.SphereGeometry(1,18,12),matte(m),{scale:[a,b,c]}),x,y,z);
const line=(g,p,c,r=.016)=>add(g,M(pipe(p,r,6,8),matte(c)));
function ease(t,a,b){let u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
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
function chute(g){
 const cap=add(g,G(),0,4.45,0);
 for(let i=0;i<16;i++){
  let a=i*pi/8;
  add(cap,M(new T.SphereGeometry(2.08,6,14,a,pi/8,0,pi/2),matte(i%4<2?'#ff4c21':'#ffefbd',.8,{side:T.DoubleSide}),{scale:[1,.78,1]}));
  line(cap,Array.from({length:10},(_,k)=>{let u=k*pi/18;return [-2.09*F(a)*S(u),1.63*F(u),2.09*S(a)*S(u)]}),'#992e24',.012);
  line(g,[[F(a)>0?.56:-.56,1.19,S(a)>0?.57:-.57],[2.07*F(a),4.45,2.07*S(a)]],'#453336',.012)
 }
 for(let i of [-1,1])line(g,[[i*.56,.17,.65],[i*.56,1.19,.65],[i*.56,1.21,-.65],[i*.56,.17,-.65]],'#ffda45',.032)
}
function landscape(g,sky){
 const clouds=add(g,G());
 for(let i=0;i<25;i++){
  const x=17*S(i*42),y=sky?i*1.8-21:6+4*S(i),z=-11-i%6*2;
  for(let j=-1;j<2;j++)ball(clouds,x+j*1.45,y-.55*j*j,z,1.9,1.32-.5*j*j,1.54,'#fffdf7')
 }
 if(!sky){
  box(g,0,-.21,0,90,.42,90,'#98c645');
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
   ball(g,x,.058,z,.09,.08,.09,i%3?'#ffd233':'#fff8da')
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
 return {name,from,to,in:join,w:.18,mood:from<8.85||name==="falling"||name==="tension"?{...MOOD.R_DAY,gnd:"#acd9fc"}:MOOD.R_DAY,shadow:15,T:[from,to],pos:[a,b],look:[c,d],focus:[new T.Vector3(...a).distanceTo(new T.Vector3(...c)),new T.Vector3(...b).distanceTo(new T.Vector3(...d))],band:.075,K:24,fov:[42,37],pace:'push'}
}
export function buildMain(C,kind){
 const g=G(),cast=makeCast(g),shots=[],air=kind==='air',intro=kind==='intro',end=kind==='end';
 const clouds=landscape(g,air||intro),rig=add(g,G()),lid=chest(rig),animal=add(rig,beaver(),0,.075,.12),silk=add(rig,G());
 if(air||kind==='land')chute(silk);
 if(intro){
  plane(g);
  const man=cast.add('Elmo',makeRicksActor({role:'specs',shirt:'#4b963b'}),{at:[-1.22,0,-.62],yaw:.41});
  man.at(0).face('happy').handsOnHips({dur:1.6});
  man.at(C.attach).face('smug').point([0,.9,.3]);man.at(C.throw).face('shock').gag('sweat');
  const pack=box(rig,0,1.32,0,1,.29,.74,'#49633b',.12);
  for(let i of [-1,1])box(pack,i*.3,0,0,.1,.303,.76,'#afad69');
  shots.push(shot('air cargo',0,C.attach,[-1.75,1.86,6.52],[-.48,1.43,3.32],[-.49,1.12,0],[0,.74,0]),
   shot('strap in',C.attach,C.throw,[-1.52,2.22,5.88],[-.88,1.76,4.75],[-.45,.95,0],[-.32,.95,0]),
   shot('overboard',C.throw,C.safe,[-.81,1.56,5.85],[2.4,-1.54,8],[0,1,0],[0,-2.2,4.1]));
  return {g,cast,shots,update(t){
   cast.update(t);let u=ease(t,C.throw,C.safe);
   rig.position.set(0,-3.15*u*u,3.4*u);rig.rotation.x=.6*u;
   animal.position.y=.075+.85*(1-ease(t,0,1.69))+.33*S(pi*ease(t,0,1.69));animal.animate(t,'shock');
   lid.rotation.x=-2.1*(1-ease(t,C.attach-.55,C.attach+.04));pack.visible=t>=C.attach;
   pack.position.y=1.33+1.8*(1-ease(t,C.attach,C.attach+.34));clouds.position.y=2*S(t)
  }}
 }
 if(air){
  shots.push(shot('safer',C.safe,C.yard,[-4.2,1.26,13.1],[2.9,2.5,10.6],[0,2.8,0],[0,2.9,0]),
   shot('falling',C.fall,C.tension,[4,.3,12],[-1,3.2,10.8],[0,2.7,0],[0,2.48,0]),
   shot('tension',C.tension,C.touch,[-1.45,2.21,5.43],[1.1,1.42,4.35],[0,1.63,0],[0,.83,0],'fly'));
  return {g,shots,update(t){rig.rotation.z=.079*S(t*2.4);rig.rotation.y=.36*S(t*1.7);clouds.position.y=(t<C.yard?t-C.safe:t-C.fall)*3-6}}
 }
 if(end){
  const man=cast.add('handler',makeRicksActor({role:'specs',shirt:'#4b963b'}),{at:[-1.27,0,-3],yaw:.33});
  man.at(C.test).walkTo([-1.21,0,-.49],{dur:2.45}).face('happy');
  man.at(C.climb).face('shock').gag('alert').shrug();
  shots.push(shot('test pilot',C.test,C.used,[3.65,1.45,4.9],[2.06,.74,2.9],[1.03,.78,0],[1.36,.56,.33]),
    shot('the crew returns',C.used,C.climb,[-2.2,2.6,9.54],[1.55,1.52,9.75],[.05,.88,0],[.13,.77,0]),
    shot('again',C.climb,C.end,[3.14,2.36,5.9],[-.47,1.38,2.95],[.75,.82,0],[0,.68,.1]));
  return {g,cast,shots,update(t){
   cast.update(t);lid.rotation.x=-pi;
   let u=ease(t,C.climb,C.end-.67);
   animal.position.set(1.4*(1-u),.075*u+1.04*S(pi*u),.12+.18*(1-u));
   animal.rotation.y=-.17-1.29*ease(t,C.used,C.climb)+1.52*ease(u,.54,1);
   animal.animate(t,u>0&&u<1?'walk':'idle')
  }}
 }
 if(kind==='case'){
  shots.push(shot('suitcase',C.instead,C.fall,[-2.64,3.12,5.11],[1.83,1.79,4.28],[0,.54,-.42],[0,.71,0],'flash'));
  return {g,shots,update(t){silk.visible=false;animal.animate(t,'idle');lid.rotation.x=-pi*(1-ease(t,C.fall-1.12,C.fall-.15))}}
 }
 const fleet=[];
 for(let i=-2;i<=2;i++){const f=add(g,G(),i*5,5,-6-Math.abs(i));f.scale.setScalar(.64);chest(f);chute(f);fleet.push(f)}
 shots.push(shot('touchdown',C.touch,C.loose,[2.46,1.36,8.92],[-1,1.16,5.1],[0,2.87,0],[0,.91,0]),
 shot('release',C.loose,C.count,[2.8,2.19,5.4],[.1,1.02,3.7],[0,.78,0],[0,.59,0]),
 shot('the drop',C.count,C.test,[5,2.5,22],[-3.1,2.3,14],[0,6,-6],[0,3.6,-6]));
 return {g,shots,update(t){
  rig.position.y=3*(1-ease(t,C.touch,C.ground));
  silk.scale.x=1-.97*ease(t,C.ground,C.loose-.04);silk.position.z=-2.4*ease(t,C.ground,C.loose-.04);silk.scale.y=1-.97*ease(t,C.ground,C.loose-.04);silk.visible=t<C.loose-.04;
  lid.rotation.x=-pi*ease(t,C.pop-.2,C.pop+.31);
  animal.animate(t,'idle');animal.position.y=.075+.13*S(pi*ease(t,C.pop,C.pop+.6));
  fleet.forEach((f,i)=>{f.visible=t>=C.count;f.position.y=6.37+1.12*S(i*5)-(t-C.count)*1.22;f.rotation.z=.1*S(t*3+i)})
 }}
}



