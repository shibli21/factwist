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
export function ball(g,x,y,z,w,h,d,m){const o=mesh(g,new T.SphereGeometry(1,14,10),m,x,y,z);o.scale.set(w,h,d);return o}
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
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pipe,plankTex,grassTex,tufts,tree,pebbles} from '@kit/toy/parts.js'
export const silk='#b92331',jade='#007f8f',tile='#173355',honey='#ffbd42',dark='#171829',lit=glow('#ff9e32',3)
export function line(g,a,b,r,m){return mesh(g,pipe([a,b],r,7,1),m,0,0,0)}
// Bake fixed architectural details per material in local coordinates.
export function bake(g){
 g.updateMatrixWorld(true)
 const inv=g.matrixWorld.clone().invert(),parts=new Map()
 g.traverse(o=>{
  if(!o.isMesh)return
  const geo=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  if(!parts.has(o.material))parts.set(o.material,[])
  parts.get(o.material).push(geo.index?geo.toNonIndexed():geo)
 })
 g.clear()
 for(const [m,list] of parts)mesh(g,mergeGeometries(list),m,0,0,0)
 return g
}
function roof(g,x,y,z,w,d){
 const p=group(g,x,y,z)
 box(p,0,-.16,0,w*.83,.32,d*.8,silk)
 box(p,0,-.05,0,w*.9,.09,d*.9,honey)
 for(let i=0;i<7;i++){
  const f=1-i/8,h=.09*i+.011*i*i
  box(p,0,h,0,w*f,.18,d*f,tile)
  box(p,0,h+.07,0,w*f+.04,.046,d*f+.04,'#396587')
 }
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   const a=[]
   for(let i=0;i<=10;i++){
    const t=i/10
    a.push([s*w*(.55-.5*t),.12+.96*t*t+.36*Math.pow(1-t,9),d*k*(.54-.5*t)])
   }
   mesh(p,pipe(a,.082,7,20),'#32627a',0,0,0)
   ball(p,...a[0],.11,.11,.11,honey)
  }
 }
 rod(p,0,1.3,0,.17,.52,honey,.01)
}
export function lantern(g,x,y,z){
 const p=group(g,x,y,z)
 rod(p,0,.19,0,.012,.45,ink)
 ball(p,0,0,0,.155,.21,.155,lit)
 for(let s of [-1,1])rod(p,0,s*.18,0,.103,.058,silk)
 rod(p,0,-.29,0,.021,.18,honey,.044)
}
function pavilion(g,x,y,z,w){
 const p=group(g,x,y,z)
 box(p,0,.12,0,w,.24,3,'#a79884')
 for(let a of [-1,1])for(let s of [-1,1]){
  rod(p,s*w*.4,1.42,a*1.19,.112,2.6,silk)
  for(let h of [.27,2.36])rod(p,s*w*.4,h,a*1.19,.15,.15,honey)
  lantern(p,s*w*.33,2.04,a*1.4)
 }
 box(p,0,1.33,0,w*.76,2.23,1.59,'#862f26')
 box(p,0,1.38,.81,w*.73,1.16,.07,glow('#ffbb54',1.1))
 for(let i=-7;i<=7;i++)box(p,i*.05*w,1.38,.87,.061,1.21,.08,'#63232a')
 roof(p,0,2.76,0,w*1.12,4)
}
export function banner(g,x,y,z,rebel=false){
 const p=group(g,x,y,z)
 rod(p,0,0,0,.034,4,oak)
 rod(p,0,2.11,0,.089,.23,honey,.002)
 box(p,0,1.76,0,1.13,.058,.056,honey)
 for(let side of [0,pi]){
  const q=group(p);q.rotation.y=side
  box(q,0,.87,.021,.89,1.72,.035,rebel?silk:jade)
  for(let s of [-1,1])box(q,s*.389,.87,.042,.025,1.7,.01,honey)
  box(q,0,1,.05,.425,.425,.019,honey).rotation.z=.785
  box(q,0,1,.061,.258,.258,.02,rebel?silk:jade).rotation.z=.785
  for(let i=0;i<3;i++)box(q,0,.22+.079*i,.05,.63,.034,.023,honey)
 }
}
export function landscape(g){
 const p=group(g),r=rng(756)
 box(p,0,-.13,0,180,.24,180,mapped(grassTex(75,'#819748',[24,24])))
 for(let i=0;i<44;i++){
  const a=2*pi*i/44,R=40+20*r()
  mesh(p,new T.DodecahedronGeometry(1,1),i%2?'#376560':'#456f83',R*Math.sin(a),-3,R*Math.cos(a)).scale.set(14,10+r()*18,12)
 }
 const wall=mapped(canvasTex(1024,1024,c=>{
  c.fillStyle='#394259';c.fillRect(0,0,1024,1024)
  for(let j=0;j<10;j++)for(let i=-1;i<5;i++){
   const x=i*204.8+(j%2)*102.4,y=j*102.4
   c.fillStyle='hsl(215,18%,'+(54+r()*9)+'%)';c.fillRect(x+2,y+2,201,99)
   c.fillStyle='#ffffff4a';c.fillRect(x+3,y+3,199,4)
   for(let k=0;k<55;k++){c.fillStyle='#2b234317';c.fillRect(x+r()*194,y+r()*97,3+r()*6,3)}
  }
 },{repeat:[9,1.5]}))
 box(p,0,3.49,-3,46,7,6,wall)
 box(p,0,6.9,-3,46,.2,6.1,'#898ea3')
 for(let y of [6.81,.24])box(p,0,y,.03,46,.16,.2,'#545870')
 for(let i=-15;i<=15;i++){
  let x=i*1.45+.725
  if(i===0)continue
  box(p,x,7.3,-.25,.637,.6,.56,'#737f99')
  box(p,x,7.62,-.25,.713,.09,.65,'#a7b3ba')
  if(i%4===2||i===-2)banner(p,x,8.46,-.63)
 }
 for(let x of [-16,-6,7,17])pavilion(p,x,7,-3.27,5)
 const gate=group(p,-6,0,0)
 box(gate,0,2.47,.13,5.1,5,.41,'#49242b')
 for(let s of [-1,1]){
  box(gate,s*1.1,2.26,.36,2.14,4.54,.13,mapped(plankTex('#b03c27',5,7)))
  for(let j=0;j<6;j++)for(let i=0;i<4;i++)disc(gate,s*(.32+i*.51),.41+.71*j,.449,.056,.056,honey,10)
  ring(gate,s*.33,2.18,.51,.15,.032,gold)
  lantern(gate,s*2.25,4.72,.68)
  banner(gate,3.24*s,3.2,.36)
 }
 box(gate,0,5.19,.34,4.09,1.08,.35,'#632926')
 plate(gate,0,5.21,.53,3.78,.89,'YONGQIU','#112647','#ffdf73')
 roof(gate,0,5.96,.02,5.62,2.31)
 for(let i=0;i<18;i++)pavilion(p,(i%9-4)*5.6,1+5*r(),-10-5*Math.floor(i/9),4.8)
 for(let k of [-1,1])for(let i=0;i<19;i++){
  const x=k*(3.75+(i%4)*3.7),z=10+Math.floor(i/4)*4.8+r()
  const tent=group(p,x,0,z);tent.rotation.y=.785
  rod(tent,0,.61,0,2.16,1.22,'#e9ad66',1.43,4)
  rod(tent,0,1.8,0,1.57,1.24,'#df5c35',.038,4)
  rod(tent,0,1.24,0,1.57,.09,'#8b2631',1.53,4)
  box(tent,-.045,.48,k*1.22,.76,1.13,.09,dark).rotation.x=-k*.39
  if(i%3===0)banner(p,x-k*1.61,1.88,z-1.33,true)
  lantern(p,x,1.28,z-1.61)
 }
 bake(p)
 g.add(tufts([-19,.32,19,25],6500,9,(x,z)=>Math.abs(x)>.97&&Math.abs(x+6)>1.3),pebbles([-16,.2,16,21],510,8))
 for(let i=0;i<10;i++)put(g,tree(4+r()*5,i+41),Math.sign(i-4.5)*(14+r()*7),0,4+i*2)
}
