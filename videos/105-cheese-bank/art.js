import * as T from 'three';
import { paint, matte, glow, brass, steel, mapped, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, cyl, rbox, lathe, rng } from '@kit/toy/parts.js';
import { MOOD } from '@kit/toy/env.js';
import { makeCast, makeRicksActor } from '@kit/actor';
import timing from './timing.json';
export {T,G,M,at,paint,matte,glow,brass,steel,mapped,canvasTex,cyl,lathe,rng,MOOD,makeCast};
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
export const room={...MOOD.R_ROOM,sun:'#ffe7c0',sunI:2.04,hor:'#ffe6c3',top:'#80a2c6',gnd:'#755552',haze:'#f1d4b5',hazeD:.0025,sat:1.23,outline:.79,bloom:.83,vig:.24,charTint:'#fff6e8',charShadow:[.52,.48,.62]};
export function shot(name,key,end,keys,mood=room,extra={}){
 const from=C[key],to=C[end];
 return {name,from,to,in:from?'dissolve':'cut',w:({dairy:.16,cow:.2,wallet:.14,loan:.18,vault:.22,paid:.14,aisle:.16,check:.18,inside:.13,total:.19})[key]??.18,
 pace:'flow',mood,shadow:16,
 T:keys.map(k=>k[0]),pos:keys.map(k=>k[1]),look:keys.map(k=>k[2]),fov:keys.map(k=>k[3]??45),
 focus:keys.map(k=>Math.hypot(...k[1].map((v,i)=>v-k[2][i]))),K:22,band:.055,...extra};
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
export function pendant(g,x,y,z){
 rod(g,x,y+2,z,.028,4,ink);rod(g,x,y+.15,z,.12,.24,gold);
 rod(g,x,y,z,.39,.23,enamel,.12);rod(g,x,y-.11,z,.4,.038,gold);ball(g,x,y-.12,z,.19,.16,.19,lamp)
}
export function plant(g,x,z){
 rod(g,x,.29,z,.23,.58,paint('#bb4931'),.36);rod(g,x,.54,z,.38,.12,paint('#eb6741'));
 rod(g,x,.602,z,.31,.013,'#533b31');
 for(let j=0;j<11;j++){let u=j*2.4,h=.45+.18*Math.sin(j*4);
 let a=ball(g,x+.22*Math.sin(u),.78+h*.42,z+.22*Math.cos(u),.104,h,.102,['#197349','#4ba83f','#81bf41'][j%3]);
 a.rotation.set(.52*Math.cos(u),0,-.52*Math.sin(u))}
}
const rind=mapped(canvasTex(1024,256,(c,w,h)=>{
 const rand=rng(105);c.fillStyle='#f7ac36';c.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){c.fillStyle=i%2?'#eda12d':'#ffbf4a';c.fillRect(rand()*w,rand()*h,rand()*5+1,rand()*3+1)}
 c.fillStyle='#bb651d';c.textAlign='center';c.font='900 40px Arial';
 for(let j=0;j<3;j++)for(let i=0;i<2;i++)c.fillText(j===1?'• 105 • ITALIA •':'P A R M I G I A N O',256+i*512,78+j*57);
 for(let i=0;i<64;i++)c.clearRect(i*16,0,1,1);
}),.52);
const top=mapped(canvasTex(768,768,(c,w,h)=>{
 const random=rng(120);c.fillStyle='#ffcb57';c.fillRect(0,0,w,h);
 for(let i=0;i<4200;i++){c.fillStyle=i%2?'#ffdc74':'#f4b948';c.fillRect(random()*w,random()*h,random()*7,random()*4)}
 c.translate(w/2,h/2);c.lineWidth=7;c.strokeStyle='#b9621e';c.fillStyle='#9a4214';
 for(const r of [262,276,340]){c.beginPath();c.arc(0,0,r,0,pi*2);c.stroke()}
 c.font='bold 46px Georgia';c.textAlign='center';
 const s='PARMIGIANO • REGGIANO • '; for(let i=0;i<s.length;i++){c.save();c.rotate((i-5)*2*pi/s.length);c.fillText(s[i],0,-290);c.restore()}
 c.font='bold 49px Georgia';c.fillText('ITALIA',0,-112);c.fillText('★  ★  ★',0,148);
 c.font='900 172px Arial';c.fillText('105',0,62);
}),.55);
export function wheel(g,x,y,z,r=.52){
 const o=group(g,x,y,z);o.scale.setScalar(r);
 mesh(o,lathe([[0,-.51],[.91,-.51],[.98,-.465],[1,-.32],[1,.32],[.98,.465],[.91,.51],[0,.51]],64),rind,0,0,0);
 for(const side of [-1,1]){
 const face=mesh(o,new T.CircleGeometry(.91,64),top,0,side*.514,0);face.rotation.x=-side*pi/2;
 const rim=ring(o,0,side*.474,0,.952,.023,paint('#e58b20'));rim.rotation.x=pi/2;
 }return o;
}
export function repeat(g,geo,m,points){
 const obj=new T.InstancedMesh(geo,material(m),points.length), mat=new T.Matrix4();
 points.forEach(([x,y,z],i)=>obj.setMatrixAt(i,mat.makeTranslation(x,y,z)));
 obj.castShadow=true;obj.receiveShadow=true;g.add(obj);return obj;
}
export function rack(g,x,z,n,levels,alongZ=false){
 const r=group(g,x,0,z);if(alongZ)r.rotation.y=pi/2;
 const pitch=.91,w=n*pitch,step=.59;
 const pts=[],shelves=[],supports=[],tags=[];
 for(let j=0;j<levels;j++){
   shelves.push([0,.23+j*step,0]);tags.push([0,.23+j*step,.48]);
   for(let i=0;i<n;i++)pts.push([pitch*(i-(n-1)/2),.484+j*step,0])
 }
 for(let i=0;i<=n;i+=3)for(let side of [-1,1])supports.push([i*pitch-w/2,(levels*step+.1)/2,side*.46]);
 repeat(r,lathe([[0,-.211],[.378,-.211],[.415,-.176],[.42,.13],[.4,.192],[.36,.211],[0,.211]],20),rind,pts);
 repeat(r,new T.BoxGeometry(w,.086,.98),'#bb6f35',shelves);
 repeat(r,new T.BoxGeometry(.07,levels*step+.1,.07),'#214259',supports);
 repeat(r,new T.BoxGeometry(w,.022,.04),'#f8b957',tags);
 return r;
}
