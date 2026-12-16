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
export const room={...MOOD.R_ROOM,sun:'#fff1d8',sunI:1.85,hor:'#e7fbff',top:'#4999dd',gnd:'#657f9e',haze:'#c9edff',hazeD:.0025,sat:1.14,outline:.79,bloom:.83,vig:.24,charTint:'#fff6e8',charShadow:[.8,.79,.87]};
export function shot(name,key,end,keys,mood=room,extra={}){
 const from=C[key],to=C[end];
 return {name,from,to,in:from?'dissolve':'cut',w:.17,
 pace:'flow',carry:keys.map((k,i)=>i===0?.77:i===keys.length-1?.54:.09),mood,shadow:12,
 T:keys.map(k=>k[0]),pos:keys.map(k=>k[1]),look:keys.map(k=>k[2]),fov:keys.map(k=>k[3]??45),
 focus:keys.map(k=>Math.hypot(...k[1].map((v,i)=>v-k[2][i]))),K:13,band:.06,...extra};
}

