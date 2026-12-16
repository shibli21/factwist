import {T,G,group,box,rod,ball,disc,mesh,paint,matte,gold,ivory,ink,pi,rng,put,plate,makeRicksActor,MOOD,shot,ramp,mix,ring} from './art.js';
export const sky={...MOOD.R_DAY,top:'#168def',hor:'#fff6ca',sun:'#fff2d2',sunI:2.05,haze:'#bde5da',hazeD:.017,sat:1.1,outline:.74,vig:.21,bloom:.54};
export const navy='#082f44',red='#eb302a',blue='#0062e9',cream='#fff5d2',green='#005745',yellow='#ffd32f';
export function line(g,a,b,r,col){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);
 const o=rod(g,...p.lerp(q,.5).toArray(),r,d.length(),col,r,10);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o
}
export function course(g){
 const r=rng(111);
 box(g,0,-.12,0,92,.23,90,'#67ad38');
 for(let j=-10;j<=10;j++)box(g,0,-.023,j*1.6,13,.046,1.6,j%2?'#86c947':'#78bc40');
 for(let j=0;j<20;j++){
 const s=j%2?1:-1,x=s*(7+r()*8),z=-18+j*1.24,h=2+r()*3;
 ball(g,x,-.03,z,3,.18,1.6,'#ffdc86');
 const a=group(g,x,0,z);
 rod(a,0,h*.34,0,.115,h*.68,'#714020',.17);
 for(let i=-1;i<=1;i++){
 let y=h*(1-i*i*.14);line(a,[0,h*.57,0],[i*h*.34,y,0],.082,'#6e3923');
 ball(a,i*h*.34,y,0,h*.45,.61,1.45,['#268239','#48972e','#216648'][i+1])}
 }
 for(let j=-5;j<=5;j++) {
 ball(g,6*j,-1,-24,7,4+r()*7,6,j%2?'#508668':'#489880');
 ball(g,6*j,11+r()*3,-18,3,.78,1,'#fff8e1')}
 const house=group(g,0,0,-14);
 box(house,0,1,0,11,2,3,cream);
 box(house,0,2.1,0,12,.32,4,'#b74126');
 for(let j=-4;j<=4;j++) {
 box(house,1.15*j,.91,1.51,.88,1.68,.07,navy);
 box(house,1.15*j+.54,1,1.91,.1,2,.1,cream)}
 for(let s of [-1,1])box(house,0,2.57,s*.99,12,.16,2.34,'#de5329').rotation.x=s*.42;
 for(let j=0;j<140;j++){
 let x=r()*12-6,z=r()*12-7;
 if(Math.abs(x)<1.25)continue;
 ball(g,x,.002,z,r()*.09+.03,.008,.045,j%2?'#96d14e':'#5ca63f')}
}
export function golfer(g){
 const rig=makeRicksActor({role:'black',shirt:'#0086eb'});g.add(rig.g);
 const cap=group(rig.head,0,.17,0);
 ball(cap,0,.062,-.01,.329,.16,.331,'#fff3cf');
 ball(cap,0,.001,.255,.293,.022,.237,blue);
 disc(cap,0,.085,.314,.047,.018,blue);
 return (t,x,z,a,face,p={})=>{
 rig.g.position.set(x,0,z);rig.g.rotation.y=a;
 rig.setPose({...rig.rest(),time:t,hip:-.014+.008*Math.sin(5*t),face,blink:(t+.71)%3.63<.096,...p})
 }
}
export function golf(g,first=true){
 const o=group(g);o.userData.floats=true;
 ball(o,0,0,0,.118,.118,.118,paint('#ffffff'));
 if(first){
 for(let j=0;j<4;j++){let a=pi*j/2;disc(o,.113*Math.sin(a),.008,.113*Math.cos(a),.048,.01,red).rotation.set(pi/2,a,0,'YXZ')}
 rod(o,0,.114,0,.047,.008,red);
 }else{
 rod(o,0,0,0,.119,.055,blue,.119,48);
 for(let s of [-1,1])rod(o,0,s*.039,0,.113,.008,navy,.113,48);
 o.rotation.z=.49}
 for(let j=0;j<24;j++){
 let a=j*2.4,y=(j%2?-1:1)*(.45+.38*(j%5)/5),d=Math.sqrt(1-y*y);
 ball(o,.113*d*Math.sin(a),.113*y,.113*d*Math.cos(a),.008,.008,.008,'#bdcbd7')}
 return o
}
export function bush(g,x,z){
 const r=rng(713),sides=[];
 for(let s of [-1,1]){
 const b=group(g,x,0,z);sides.push(b);
 for(let j=0;j<21;j++){
 let X=s*(.14+r()*.78),y=r()*.48,Z=r()*.65-.43;
 const leaf=ball(b,X,y,Z,.135,.245,.087,['#00774a','#4baf29','#aacc29','#188144'][j%4]);
 leaf.rotation.z=s*(r()*2-1);
 if(j%5===1)ball(b,X,y+.14,Z+.07,.052,.052,.052,'#ff9840')
 }}
 return u=>sides.forEach((o,i)=>{o.position.x=x+(i?1:-1)*(.28*u-.05);o.rotation.z=(i?-1:1)*.17*u})
}
export function sign(g,x,z){
 const b=group(g,x,0,z);
 for(let s of [-1,1])rod(b,s*.76,.69,0,.053,1.38,navy);
 box(b,0,1.33,0,2.28,1,.12,green,.06);
 plate(b,0,1.49,.064,2.12,.53,'KENYA OPEN',green,cream,false);
 plate(b,0,1.08,.065,1.97,.29,'02   •   PAR 3',yellow,navy,false);return b
}

