import * as T from 'three';
import { paint, matte, glow, brass, steel, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, cyl, rbox, lathe, rng } from '@kit/toy/parts.js';
import { MOOD } from '@kit/toy/env.js';
import { makeCast, makeRicksActor } from '@kit/actor';
import timing from './timing.json';
export {T,G,M,at,paint,matte,glow,brass,steel,mapped,canvasTex,cyl,lathe,rng,MOOD,makeCast,makeRicksActor};
export const {W,CUT:C}=timing, pi=Math.PI;
export const mix=(x,y,u)=>x+(y-x)*u, sat=x=>Math.min(1,Math.max(0,x)), ease=x=>(x=sat(x),x*x*(3-2*x)), ramp=(t,a,b)=>ease((t-a)/(b-a));
export const gold=brass(.32), enamel=paint('#075964'), ink=matte('#192235'), ivory=matte('#fff0c8'), cherry=paint('#ce3125'), oak=matte('#934328'), lamp=glow('#ffe4a5',2);
export const material=m=>typeof m==='string'?matte(m):m;
export function put(g,obj,x=0,y=0,z=0){g.add(obj);obj.position.set(x,y,z);return obj}
export function mesh(g,geo,m,x,y,z){return put(g,M(geo,material(m)),x,y,z)}
export function box(g,x,y,z,w,h,d,m,r=0){return mesh(g,r?rbox(w,h,d,r,1):new T.BoxGeometry(w,h,d),m,x,y,z)}
export function rod(g,x,y,z,r,h,m,rt=r,n=24){return mesh(g,cyl(r,h,n,rt),m,x,y,z)}
export function disc(g,x,y,z,r,h,m,n=48){const o=rod(g,x,y,z,r,h,m,r,n);o.rotation.x=pi/2;return o}
export function ball(g,x,y,z,w,h,d,m){const o=mesh(g,new T.SphereGeometry(1,24,16),m,x,y,z);o.scale.set(w,h,d);return o}
export function ring(g,x,y,z,r,t,m){return mesh(g,new T.TorusGeometry(r,t,8,60),m,x,y,z)}
export function group(g,...xyz){return put(g,G(),...xyz)}
export function actor(cast,name,role,x,z,yaw=0){return cast.add(name,makeRicksActor({role}),{at:[x,0,z],yaw})}
export function plate(g,x,y,z,w,h,txt,bg='#143448',fg='#ffecac',border=true,fit=.86){
 const tex=canvasTex(1024,Math.max(100,Math.round(1024*h/w)),(c,a,b)=>{
   c.fillStyle=bg;c.fillRect(0,0,a,b);c.strokeStyle=fg;c.lineWidth=6;
   if(border)c.strokeRect(13,13,a-26,b-26);
   const lines=txt.split('|'),row=b*.82/lines.length;
   c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
   lines.forEach((s,i)=>{c.font='900 '+Math.floor(.81*row)+'px Arial, sans-serif';c.fillText(s,a/2,b*.09+(i+.53)*row,a*fit)});
 });
 const label=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);
 label.castShadow=false;return label;
}
export const room={...MOOD.R_ROOM,sun:'#ffe7c0',sunI:2.12,hor:'#ffe6c3',top:'#80a2c6',gnd:'#755552',haze:'#f1d4b5',hazeD:.0025,sat:1.23,outline:.79,bloom:.83,vig:.24,charTint:'#fff6e8',charShadow:[.52,.48,.62]};
export function shot(name,key,end,keys,mood=room,extra={}){
 const from=C[key],to=C[end];
 return {name,from,to,in:from?'dissolve':'cut',w:({doors:.19,pawn:.16,reply:.18,doubt:.18,watch:.16,slide:.18,magnet:.17,lever:.14,mate:.14,truth:.21})[key]??.18,
 pace:'flow',mood,shadow:12,
 T:keys.map(k=>k[0]),pos:keys.map(k=>k[1]),look:keys.map(k=>k[2]),fov:keys.map(k=>k[3]??45),
 focus:keys.map(k=>Math.hypot(...k[1].map((v,i)=>v-k[2][i]))),K:24,band:.06,...extra};
}
export function floor(g,w,d,a,b,s=1){
 const tex=canvasTex(512,512,(ctx)=>{
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   ctx.fillStyle=(i+j)%2?a:b;ctx.fillRect(i*256,j*256,256,256);
   ctx.strokeStyle='rgba(23,27,52,.16)';ctx.lineWidth=3;ctx.strokeRect(i*256,j*256,256,256);
   ctx.fillStyle='rgba(255,249,229,.15)';ctx.fillRect(i*256+2,j*256+3,252,3)
 }},{repeat:[w/2/s,d/2/s]});
 const base=mesh(g,new T.PlaneGeometry(w,d),mapped(tex,.54),0,0,0);base.rotation.x=-pi/2;base.castShadow=false;
}

export const red=paint('#a11a37'), peacock=paint('#006661'), onyx=paint('#182240'), trim=matte('#f3b644'),night=matte('#14213a');
export const walnut=mapped(canvasTex(512,256,(ctx,w,h)=>{
 const rand=rng(106);ctx.fillStyle='#8b3e22';ctx.fillRect(0,0,w,h);
 for(let i=0;i<175;i++){
   const y=rand()*h,x=rand()*w;
   ctx.strokeStyle=i%2?'#68271460':'#f4904b41';ctx.lineWidth=rand()*3+.5;
   ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(x,y-9,x,y+8,w,y);ctx.stroke();
 }
}),.39);
export const stem=(g,x,y,z,path,mat,n=32)=>mesh(g,lathe(path,n),mat,x,y,z);
export function link(g,r,m,end=r){
 const a=rod(g,0,0,0,r,1,m,end);
 return (p,q)=>{
   const d=q.clone().sub(p);a.position.copy(p).lerp(q,.5);
   a.scale.y=d.length();a.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
 }
}
export function scroll(g,p,q,r,mat,rad=.02){
 const curve=new T.QuadraticBezierCurve3(...[p,q,r].map(x=>new T.Vector3(...x)));
 return mesh(g,new T.TubeGeometry(curve,18,rad,7,false),mat,0,0,0)
}
export function gear(g,x,y,z,r,n=14,mat=gold){
 const hub=group(g,x,y,z);hub.scale.setScalar(r);
 ring(hub,0,0,0,.79,.116,mat);
 disc(hub,0,0,0,.278,.23,mat);disc(hub,0,0,.141,.136,.084,onyx,8);
 disc(hub,0,0,.192,.067,.04,trim);
 for(let i=0;i<n;i++){
   const part=group(hub);part.rotation.z=2*pi*i/n;
   box(part,0,.916,0,.29*14/n,.197,.172,mat);
   if(i%2===0)box(part,0,.475,0,.134,.56,.106,mat)
 }
 return hub
}
export function candle(g,x,y,z,k=1){
 const c=group(g,x,y,z);c.scale.setScalar(k);
 stem(c,0,0,0,[[0,0],[.165,0],[.16,.042],[.055,.073],[.032,.19],[.129,.239],[.128,.266],[.08,.258]],gold);
 rod(c,0,.444,0,.064,.39,ivory);
 rod(c,0,.652,0,.009,.048,ink);
 const flame=ball(c,0,.733,0,.048,.102,.048,glow('#ff9c17',3.75));
 ball(c,0,.707,.026,.029,.059,.029,glow('#fffbd3',4));
 return t=>{flame.scale.y=.101+.014*Math.sin(t*18+x);flame.rotation.z=.15*Math.cos(t*9+z)}
}
