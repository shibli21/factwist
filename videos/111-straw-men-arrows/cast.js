import {T,makeRicksActor,group,mesh,box,ball,disc,rod,line,ring,bake,paint,ink,silk,honey,dark,tile,jade,ivory,pi,rng,ramp,sat,mapped,canvasTex,lathe,plate} from './art.js'
const {sin,cos,abs}=Math
export function person(g,kind,i=0){
 const boss=kind==='lord',foe=kind==='red',official=boss||kind==='chief',red=foe||kind==='chief'
 const color=official?jade:foe?'#c1382d':'#1c2744',trim=red?silk:official?'#0d3464':'#2099a0'
 const rig=makeRicksActor({role:boss?'teal':red?(i%2?'copper':'black'):'black',shirt:color,boots:'#292239'})
 g.add(rig.g)
 const b=group(rig.body),h=group(rig.head)
 rod(b,0,.036,0,.221,.318,color,.184).scale.z=.79
 for(let [y,m,w] of [[-.113,honey,.014],[.113,dark,.091],[.15,honey,.013]])rod(b,0,y,0,y<0?.225:.207,w,m).scale.z=.79
 for(let s of [-1,1]){
  box(b,s*.065,.337,.141,.062,.244,.034,official?ivory:trim,.009).rotation.z=-s*.59
  ball(b,s*.159,.379,.049,.077,.066,.126,trim)
  for(let j=0;j<3;j++)disc(b,s*(.055+.045*j),.115,.17-j*.018,.011,.021,honey,8)
 }
 box(b,0,.114,.173,.083,.068,.021,honey,.007)
 if(official){
  box(b,-.094,.025,.167,.073,.108,.032,silk,.009)
  box(b,-.094,.025,.189,.041,.069,.01,honey)
  rod(h,0,.209,0,.284,.218,dark,.223).scale.z=.91
  rod(h,0,.338,-.031,.182,.084,dark,.151)
  for(let s of [-1,1])box(h,.336*s,.202,-.05,.283,.052,.086,dark,.018).rotation.z=s*.22
  if(red)box(b,0,.274,.179,.083,.473,.032,silk,.01).rotation.z=.79
 }else{
  ball(h,0,.246,-.081,.106,.099,.105,dark)
  rod(h,0,.219,-.081,.104,.029,honey)
  for(let s of [-1,1])box(h,.045*s,.018,-.276,.056,.252,.027,trim).rotation.z=s*.37
 }
 rod(h,0,.127,0,.282,.072,trim,.268).scale.z=.91
 disc(h,0,.131,.253,.042,.018,honey,8)
 bake(h);bake(b)
 return {rig,act(t,x,y,z,yaw,face,p={}){
  rig.g.position.set(x,y,z);rig.g.rotation.y=yaw
  rig.setPose({...rig.rest(),time:t,face,hip:-.016+.012*sin(t*5+i),blink:(t+.7*i+1.2)%3.7<.087,...p})
 }}
}
export function stride(u,k=1){
 const a=sin(u)*k,b=cos(u)*k
 return {pitch:.21*k,hip:-.064+.05*abs(a),twist:.19*a,roll:.063*b,
 footR:[-.117,Math.max(0,b)*.26,.235*a],footL:[.117,Math.max(0,-b)*.26,-.235*a],
 handL:[.234,.8+.21*a,.083+.372*a],handR:[-.234,.8-.21*a,.083-.372*a]}
}
export function shaft(g,x,y,z){
 const a=group(g,x,y,z)
 rod(a,0,.443,0,.012,.894,'#eda44c',.012,6)
 rod(a,0,.77,0,.017,.075,silk,.017,6)
 box(a,0,.833,0,.064,.115,.009,ivory)
 return a
}
export function barrel(g,x,y,z,mark=true){
 const p=group(g,x,y,z),base=group(p),r=rng(97)
 mesh(base,lathe([[.001,0],[.283,0],[.328,.36],[.296,.74],[.256,.74],[.28,.36],[.24,.07],[0,.07]]),'#a85524',0,0,0)
 for(let i=0;i<20;i++){
  const s=group(base);s.rotation.y=i*pi/10
  line(s,[0,0,.284],[0,.36,.329],.005,'#61291c')
  line(s,[0,.36,.329],[0,.74,.297],.005,'#61291c')
  for(let h of [.1,.65])disc(s,0,h,.313,.013,.017,honey,8)
 }
 for(let h of [.1,.65])mesh(base,new T.CylinderGeometry(.314,.314,.063,32,1,true),dark,0,h,0)
 rod(base,0,.09,0,.255,.005,'#321a23')
 bake(base)
 if(mark)plate(p,0,.517,.337,.557,.161,'ARROWS','#592520','#ffefa8')
 const fill=group(p)
 for(let i=0;i<36;i++){
  const a=shaft(fill,.175*Math.sin(i*2.4)*Math.sqrt(i/36),.34+r()*.24,.175*Math.cos(i*2.4)*Math.sqrt(i/36))
  a.rotation.set(a.position.z*.94,i*2.4,-a.position.x*.94)
 }
 bake(fill)
 return {p,fill}
}
let strawTexture
function strawMat(){
 if(!strawTexture)strawTexture=mapped(canvasTex(512,512,c=>{
  const r=rng(926)
  c.fillStyle='#e6a543';c.fillRect(0,0,512,512)
  for(let x=0;x<512;x+=4){
   c.fillStyle=['#d59033','#ffe080','#9f6524','#ffe397'][Math.floor(r()*4)]
   c.fillRect(x,0,1+2*r(),512)
   c.fillStyle='#955224';c.fillRect(x,r()*510,4,3)
  }
 }))
 return strawTexture
}
export function puppet(g,i=0){
 const p=group(g),straw=group(p),coat=group(p),r=rng(i+53),fiber=strawMat()
 ball(straw,0,1.307,0,.255,.244,.211,fiber)
 rod(straw,0,.784,0,.179,.617,fiber,.152)
 for(let s of [-1,1]){
  line(straw,[s*.12,.997,0],[s*.48,.733,0],.063,fiber)
  line(straw,[s*.083,.55,0],[s*.142,.034,0],.069,fiber)
  for(let j=0;j<8;j++)line(straw,[s*.14,.14,.04],[s*(.087+r()*.112),-.04+r()*.09,r()*.1-.05],.009,honey)
  line(coat,[s*.11,.995,0],[s*.415,.78,0],.092,dark)
 }
 for(let j=0;j<36;j++){
  const a=j*2.4
  line(straw,[.2*cos(a),1.32,.18*sin(a)],[.18*cos(a),1.52+r()*.079,.15*sin(a)],.009,j%2?honey:fiber)
 }
 for(let y of [1.2,1.366])rod(straw,0,y,0,y>1.3?.258:.241,.027,'#a45d20').scale.z=.85
 rod(coat,0,.774,0,.258,.64,dark,.171).scale.z=.84
 const hood=group(p,0,1.344,0)
 rod(hood,0,0,0,.299,.566,dark,.252).scale.z=.94
 ball(hood,0,.243,0,.259,.11,.248,dark)
 for(let y of [.48,.744,1.09])rod(coat,0,y,0,y===.48?.261:y>1?.192:.229,.035,y===.744?'#ae773a':'#344460').scale.z=.85
 bake(straw);bake(coat)
 const hits=[]
 for(let j=0;j<(i?7:14);j++){
  const a=shaft(p,(r()-.5)*.32,.56+r()*.69,.09)
  a.rotation.set(1.3+r()*.44,0,(r()-.5)*.93,'ZXY')
  hits.push([a,30.38+j*.193+.042*abs(i)])
 }
 return {p,coat,hood,update(t){
  const slip=ramp(t,33.28,33.91)
  hood.position.set(0,1.344+.13*sin(pi*slip)-.31*slip,-.32*slip)
  hood.rotation.x=-slip*1.78;hood.scale.setScalar(1-.48*slip)
  for(const [a,time] of hits){
   a.visible=t>time-.35
   const d=Math.max(0,time-t)
   a.position.z=.1+28*d
   a.rotation.x=1.61+.18*sin(time*13)+.13*sin(57*d+57*(t-time))*Math.exp(-8*abs(t-time))
  }
 }}
}
