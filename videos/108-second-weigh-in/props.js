import {T,group,box,ball,rod,disc,ring,plate,mesh,paint,matte,glow,gold,ink,ivory,oak,enamel,pi,mix,ramp,makeRicksActor} from './art.js';
export const red='#ed2239', blue='#1164f9', mint='#00c781', trim='#ffc54a', wood='#713426';
export function bar(g,a,b,r,m,r2=r){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
 const o=rod(g,...A.lerp(B,.5).toArray(),r,v.length(),m,r2);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
export function arc(g,points,r,m){
 const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 return mesh(g,new T.TubeGeometry(path,22,r,8,false),m,0,0,0);
}
export function saddle(g,x,y,z,k=1){
 const h=group(g,x,y,z);h.scale.setScalar(k);
 const hide=paint('#9d4221'), edge=paint('#482332');
 box(h,0,-.045,0,.55,.245,.17,edge,.055);
 box(h,0,-.079,.08,.495,.224,.065,'#ffc544',.03);
 ball(h,0,-.11,.135,.188,.163,.04,hide);
 arc(h,[[-.277,.077,.02],[-.182,.017,.02],[.032,.005,.02],[.208,.055,.02],[.25,.112,.02]],.064,hide);
 for(const s of [-1,1])disc(h,.19*s,-.044,.128,.018,.024,gold);
 box(h,.035,-.178,.184,.042,.25,.024,edge);
 ring(h,.035,-.318,.185,.068,.014,gold);box(h,.035,-.37,.19,.123,.019,.035,gold);
 return h
}
export function human(g,type){
 const rider=type==='red'||type==='blue',col=type==='red'?red:blue;
 const rig=makeRicksActor({role:({red:'black',blue:'teal',judge:'senior',boy:'copper',owner:'specs'})[type],shirt:rider?col:type==='boy'?'#23c199':undefined,...(rider?{boots:'#2c1d24'}:{})});
 g.add(rig.g);
 if(rider){
  ball(rig.head,0,.169,-.016,.307,.163,.272,paint(col));
  ball(rig.head,0,.141,.169,.289,.024,.181,paint(col));
  ball(rig.head,0,.334,-.02,.042,.029,.043,ivory);
  box(rig.head,0,.241,.222,.074,.076,.029,ivory,.01).rotation.z=.785;
 }else if(type==='judge'||type==='owner'){
  rod(rig.head,0,.182,-.03,.338,.033,ink);
  rod(rig.head,0,.281,-.03,.246,type==='judge'?.201:.32,ink,.225);
  rod(rig.head,0,.231,-.03,.249,.045,type==='judge'?trim:red);
  disc(rig.body,.121,.322,.153,.052,.023,gold)
 }
 return {rig,g:rig.g,pose(t,x,y,z,yaw,face,o={}){
  rig.g.position.set(x,y,z);rig.g.rotation.y=yaw;
  rig.setPose({...rig.rest(),time:t,face,blink:((t+.7*x+10)%4.1)<.085,hip:-.008+.006*Math.sin(4*t+x),...o})
 }}
}
export function jockey(g,type){
 const h=human(g,type),s=saddle(h.g,0,.86,.38,.93);
 // The rider alternates between airborne and planted steps on a raised platform.
 h.g.userData.floats=true;
 return (t,x,y,z,angle,face,walk,look,tilt=0)=>{
  const bounce=.026*Math.sin(2*walk),sway=.13*Math.sin(walk);
  h.pose(t,x,y,z,angle,face,{head:[look,.18+tilt,.09*Math.sin(4*t)],hip:bounce-.017,
   footR:[-.134,Math.max(0,-sway),-sway],footL:[.134,Math.max(0,sway),sway],
   handL:[.201,.908+bounce,.418],handR:[-.208,.887+bounce,.404],gripL:1,gripR:1});
  s.position.y=.86+bounce;s.rotation.z=.043*Math.sin(t*4);
 }
}
export function walls(g){
 box(g,0,2.2,-2.67,20,5,.16,'#248f95');
 for(let i=-15;i<=15;i++){
  box(g,i*.55,.54,-2.54,.54,1.14,.125,i%2?'#713128':'#8c4128');
  if(i%5===0)box(g,i*.55,2.09,-2.48,.14,4.3,.21,wood);
 }
 for(const y of [.12,1.11,3.21])box(g,0,y,-2.4,18,.088,.13,trim);
 for(const x of [-4.2,-1.38,1.38,4.2]){
  box(g,x,2.15,-2.49,1.94,1.75,.14,wood);
  box(g,x,2.15,-2.39,1.77,1.58,.045,glow('#9cdffc',1.27));
  for(let s of [-1,0,1])box(g,x+.455*s,2.15,-2.32,.043,1.58,.07,ivory);
  box(g,x,2.18,-2.32,1.77,.047,.07,ivory);
 }
}
export function machine(g){
 const base=group(g),lid=group(base,-.37,.102,-.47);
 box(base,-.37,.055,0,1.25,.11,1.03,enamel,.034);
 box(lid,0,.041,.47,1.185,.082,.924,ink,.024);
 box(lid,0,.089,.47,1.156,.023,.898,gold,.01);
 for(let i=-4;i<=4;i++)box(lid,i*.12,.105,.47,.104,.016,.833,'#49405a',.007);
 const panel=group(g,0,0,.511);
 for(let x of [-.29,.51]){
  rod(panel,x,.469,0,.056,.889,enamel);
  for(let y of [.169,.26,.8,.86])rod(panel,x,y,0,.072,.037,gold)
  box(panel,x,.098,0,.225,.19,.197,enamel,.024);
 }
 box(panel,.11,.904,0,1.054,.443,.091,enamel,.039);
 box(panel,.11,.911,.054,1.014,.388,.027,'#ffe8b5',.017);
 for(let i=-3;i<=3;i++)box(panel,.565,.912+i*.048,.076,.063,.01,.01,wood);
 const mark=box(panel,.507,.804,.099,.18,.082,.031,paint(mint),.012);
 const beam=group(panel,-.302,.915,.133);
 box(beam,.348,0,0,.873,.052,.049,gold,.016);
 box(beam,.727,0,.012,.146,.068,.063,'#f74321',.014);
 disc(beam,0,0,.027,.093,.05,gold);disc(beam,0,0,.056,.05,.024,ink,8);
 box(panel,.121,.454,.018,.705,.194,.071,enamel,.024);
 const ok=plate(panel,.121,.456,.068,.67,.168,'PASS','#007952','#ffffff');
 return (v,lift=0)=>{
  beam.rotation.z=.179-.321*v;mark.scale.y=1+.33*v;lid.rotation.x=-lift*1.05;
  ok.visible=v>.985;
 }
}
