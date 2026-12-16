import {T,G,group,box,rod,ball,disc,mesh,paint,matte,gold,ivory,ink,pi,rng,put,plate,makeRicksActor,MOOD,shot,ramp,mix} from './art.js';
import {tree} from '@kit/toy/parts.js';
export const sky={...MOOD.R_DAY,top:'#238fe9',hor:'#fff1bb',sun:'#ffebc4',sunI:2.15,haze:'#d3e7f0',hazeD:.016,sat:1.12,outline:.8,vig:.22,bloom:.67};
export const green='#739b42',sand='#d7a468',navy='#193662',red='#d62931',rust='#943b29',golden='#ffd02f',cream='#fbe8c1';
export function line(g,a,b,r,col){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);
 let o=rod(g,...p.lerp(q,.5).toArray(),r,d.length(),col,r,8);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o
}
export function shotAt(name,key,end,frames,extra={}){
 return shot(name,key,end,frames,sky,{shadow:16,w:.18,...extra})
}
export function castle(g,z,field=false){
 const h=group(g,0,0,z),r=rng(74);
 box(h,0,2.6,-2,42,5.2,4,'#ffe4b8');
 box(h,0,.45,.02,42,.9,.13,'#bc8860');
 box(h,0,5.25,0,42,.25,.49,'#763429');
 for(let s of [-1,1]) box(h,0,6.38,-2+s*1.19,42,.22,3.52,rust).rotation.x=s*.752;
 for(let j=-11;j<=11;j++){
  const x=j*1.72;
  for(let y of [1.73,3.91]){
   if(y<2&&Math.abs(j)<=1)continue;
   box(h,x,y,.07,.83,1.46,.18,'#bd7951');
   box(h,x,y,.17,.67,1.31,.034,'#254056');
   box(h,x,y,.2,.055,1.32,.03,cream);
   box(h,x,y+.21,.203,.68,.06,.037,cream);
   box(h,x,y-.705,.21,.98,.11,.28,cream);
  }
  if(j%3===0)box(h,x,7,-2,.5,2.74,.62,'#b56546')
 }
 for(let s of [-1,1]){
  const tower=group(h,s*5.72,0,.86);
  rod(tower,3*s,4,-1.45,1.62,8.05,cream,1.62,12);
  rod(tower,3*s,8,-1.45,1.86,.37,'#703423');
  rod(tower,3*s,10.5,-1.45,2,5,rust,.07,12);
  ball(tower,3*s,13,-1.45,.21,.21,.21,gold);
  for(let i=-1;i<=1;i++)box(tower,3*s+.71*i,6.5,.16-.14*i*i,.32,1,.12,navy).rotation.y=.42*i;
 }
 disc(h,0,1.48,.19,1.39,.26,'#805039');
 box(h,0,.79,.25,2.78,1.6,.21,'#805039');
 for(let i=-5;i<=5;i++)box(h,i*.236,1.03,.4,.224,2.05,.092,i%2?'#6a3626':'#7e422d');
 const sign=plate(h,0,2.68,.47,2.64,.61,'COLDITZ','#43291e','#ffe2a2');
 for(let i=-6;i<=6;i++){
   if(Math.abs(i)<2)continue;
   put(h,tree(3.1+r()*2,i+16,i%3?['#236446','#418745','#80ad3c']:['#c55e19','#f3a51a','#ffcb32']),i*2.7,0,2+r());
 }
 if(field)for(let i=-17;i<=17;i++){
   box(h,i*.85,.8,4,.084,1.6,.102,'#81503b');
   if(i%8===0&&i!==0)box(h,i*.85,1.92,4,.18,3.84,.18,'#643d34')
 }
 if(field)for(let y of [.53,1.31])box(h,0,y,4.08,32,.13,.083,'#a56e3e');
 return sign;
}
export function terrain(g,field){
 const r=rng(4);
 box(g,0,-.18,0,55,.36,45,field?green:sand);
 for(let i=0;i<210;i++){
  const x=r()*20-10,z=r()*11-8;
  if(field&&x*x+z*z<1.6)continue;
  if(field&&i%4===0)for(let j=-1;j<=1;j++)box(g,x+j*.03,.03,z,.022,.105,.018,'#acc951').rotation.z=-j*.43;
  else ball(g,x,.001,z,.023+r()*.12,.009,.036,field?(i%2?'#638735':'#94ac52'):(i%2?'#ad7549':'#edbe83'));
 }
}
export function cap(g,col=navy){
 const h=group(g);
 rod(h,0,.197,-.016,.269,.118,col,.325,36);
 rod(h,0,.175,-.016,.293,.052,ink,.304);
 ball(h,0,.15,.181,.246,.021,.178,ink);
 ball(h,0,.255,-.013,.327,.044,.325,col);
 disc(h,0,.219,.294,.042,.024,gold);disc(h,0,.222,.31,.019,.019,red);
 return h;
}
export function player(g,role,shirt,hat=false){
 const rig=makeRicksActor({role,shirt});g.add(rig.g);
 const hatObj=hat?cap(rig.head,hat):null;
 return {rig,hat:hatObj,act(t,x,y,z,a,face='calm',p={}){
   rig.g.position.set(x,y,z);rig.g.rotation.y=a;
   rig.setPose({...rig.rest(),time:t,hip:-.012+.009*Math.sin(5*t+x),face,blink:(t+20+x*.85)%3.48<.094,...p})
 }};
}
export function stride(u,k=1){
 const a=Math.sin(u),b=Math.cos(u);
 return {pitch:.14*k,hip:-.05+.048*Math.abs(a)*k,twist:.19*k*a,roll:.06*b,
 footR:[-.105,Math.max(0,b)*.236*k,.235*k*a],footL:[.105,Math.max(0,-b)*.236*k,-.235*k*a],
 handL:[.25,.76+.15*k*a,.13+.38*k*a],handR:[-.25,.76-.15*k*a,.13-.38*k*a]}
}
export function puff(g,x,y,z,seed,n=9){
 const r=rng(seed),a=Array.from({length:n},(_,i)=>[ball(g,0,0,0,1,1,1,i%2?'#fbe0ad':'#dbac77'),r()*pi*2,.2+.6*r(),.034+.063*r()]);
 return u=>a.forEach(([b,d,l,s])=>{
   b.userData.floats=true;b.visible=u>0&&u<1;
   if(!b.visible)return;
   b.position.set(x+Math.cos(d)*(.2+l*u),y+.05+l*u*.57,z+Math.sin(d)*(.2+l*u));
   b.scale.setScalar(s*Math.sin(u*pi)**.6)
 })
}
