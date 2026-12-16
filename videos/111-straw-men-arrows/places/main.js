import {T,G,group,box,ball,disc,rod,line,ring,mesh,bake,landscape,lantern,banner,plate,ink,ivory,oak,silk,jade,honey,tile,dark,lit,glow,pi,rng,ramp,sat,mix} from '../art.js'
import {person,puppet,stride,barrel,shaft} from '../cast.js'
import {shots} from './shots.js'
import {pipe} from '@kit/toy/parts.js'
import {puffs} from '@kit/toy/fx.js'
const {sin,cos,abs,max}=Math
function rampart(g){
 const lord=person(g,'lord'),chief=person(g,'chief'),brush=group(lord.rig.g,.28,.966,.3)
 rod(brush,0,.04,0,.024,.49,oak);rod(brush,0,.337,0,.049,.115,ivory,.002)
 brush.rotation.z=-.39
 const barrels=[ .34,1.43,2.4,-1.91].map(x=>barrel(g,x,7,-1.04))
 const board=group(g,1.13,8.06,-1.83)
 box(board,0,0,0,1.72,1.03,.08,oak,.032)
 plate(board,0,.32,.046,1.58,.26,'ARROWS RECOVERED')
 box(board,0,-.145,.052,1.58,.616,.025,dark)
 const marks=Array.from({length:60},(_,i)=>{
  const k=i%5
  const o=box(board,-.693+Math.floor(i%20/5)*.37+(k===4?.092:k*.061),.046-.193*Math.floor(i/20),.075,.016,k===4?.31:.14,.012,ivory)
  o.rotation.z=k===4?-1.18:-.06;return o
 })
 const last=shaft(g,.432,7,-1.074)
 const rope=group(g,0,7,-.22)
 line(rope,[0,.9,-.82],[0,.16,.76],.026,honey)
 for(let j=0;j<6;j++)ring(g,-.85,7.04+j*.03,-.73,.229,.02,'#c88537').rotation.x=pi/2
 const loaders=[-2,3].map(i=>[i*1.45,person(g,'crew',i)])
 return t=>{
  const night=t<3.34||t>=25.65,haul=t>34&&t<38
  const show=night&&t<37.61
  rope.visible=show
  const q=.5+.5*sin(t*10),empty=ramp(t,20.47,21.36)-ramp(t,34,35),pull=haul?.26*q:0
  lord.act(t,-.29,7,-1.22,.28,t<3?'worried':t<19?'smug':t<23?'worried':t<35?'stern':'happy',{
   head:[-.34+.74*empty,.19*(night||empty?1:0)+.07*sin(t*6),.07*cos(4*t)],
   pitch:show?.19-pull:.03+.13*empty,
   handL:show?[.17,.86+pull,.45-pull]:[.28,.966+.17*sin(4*t)*sat(t-39),.3],
   handR:show?[-.074,.794+pull,.436-pull]:[-.28,.615,.17]
  })
  brush.visible=t>16&&t<20.9
  for(const [x,a] of loaders){
   a.rig.g.visible=show
   if(show)a.act(t,x,7,-.49,0,'worried',{pitch:.22-pull,handL:[.13,.84+pull,.47],handR:[-.12,.89+pull,.42]})
  }
  barrels.forEach(({fill},i)=>{fill.visible=t>=39.35;fill.position.y=-.47*(1-ramp(t,39.56+i*.09,40.52+i*.09))})
  board.visible=t>=37.61&&t<39.62
  marks.forEach((o,i)=>o.visible=t>37.68+i*.024)
  last.visible=t>40.4;last.position.y=7.48+.86*(1-ramp(t,40.59,41.13))
  chief.rig.g.visible=t>3.28&&t<16.32
  const walk=ramp(t,8.12,10.88),wave=ramp(t,10.21,10.94)-ramp(t,12.36,13.03),shrug=ramp(t,14.37,15.58)
  if(chief.rig.g.visible)chief.act(t,-5.82,0,5.71-2.42*walk,pi+.17, t<12.75?'laugh':'smug',{
   ...(walk<1?stride(2.42*walk*6.48,.62):{}),
   head:[-.15+.25*sin(2*t),-.29-.076*sin(7*t),.09*sin(t*4)+shrug*.16],
   talk:t>=13&&t<16&&sin(t*24)>.05?1:0,
   handL:[.28+.22*shrug,.64+.47*shrug,.17+.11*shrug],
   handR:[-.31-.16*shrug+wave*.15*sin(15*t),.66+.72*wave+.46*shrug,.2+.14*wave]
  })
 }
}
function workshop(g){
 const p=group(g,-10,7,-2),dummy=puppet(p),worker=person(p,'crew',4)
 worker.rig.g.scale.setScalar(1.03)
 dummy.update(0)
 const twine=group(p)
 for(let j=0;j<4;j++)ring(twine,0,.69+j*.027,0,.204,.014,honey).rotation.x=pi/2
 for(let s of [-1,1]){
  lantern(p,s*1.1,1.87,-.56)
  rod(p,s*1.38,1.2,-.57,.062,2.4,silk)
  box(p,s*1.14,2.24,-.57,.61,.054,.056,oak)
  const b=group(p,s*1.44,0,-.31)
  for(let j=0;j<23;j++)rod(b,.17*sin(j*3),.45,.17*cos(j*3),.041,.89+.12*cos(j),j%2?honey:'#c98136',.036,6)
  rod(b,0,.54,0,.22,.071,oak)
 }
 return t=>{
  p.visible=t>22&&t<26
  const tie=ramp(t,22.79,23.46),dress=ramp(t,24.23,25.27)
  twine.scale.setScalar(1.6-.6*tie);twine.position.y=.73*(1-twine.scale.y)
  dummy.coat.position.y=(1-dress)*1.89
  dummy.hood.visible=dummy.coat.visible=t>24.02
  dummy.hood.position.y=1.344+dummy.coat.position.y
  worker.act(t,-.57,0,-.164,.73,'think',{pitch:.21*(1-dress),head:[-.28,.34-.58*sin(pi*dress),0],handL:[.23,.75+.59*sin(pi*dress),.505],handR:[-.21,.77+.62*sin(pi*dress),.49]})
 }
}
function wall(g){
 const ropes=[]
 for(let i=-10;i<=12;i++){
  if(i<-2&&i>-6)continue
  const x=i*1.45,d=puppet(g,i),rope=rod(g,x,4,.54,.019,1,'#dc9a4b',.019,7)
  const lip=group(g,x,7,.54)
  line(lip,[0,.16,0],[0,.26,-.76],.02,'#dc9a4b')
  rod(lip,0,.16,-.16,.067,.26,oak).rotation.z=pi/2
  for(let k of [-1,1])rod(lip,k*.126,.16,-.16,.08,.034,honey).rotation.z=pi/2
  const real=abs(i)<=3?person(g,'crew',i):null
  const hood=real?group(real.rig.head):null
  if(hood){
   rod(hood,0,0,0,.339,.569,dark,.316)
   ball(hood,0,.259,0,.32,.143,.319,dark)
   rod(hood,0,-.264,0,.344,.038,tile)
  }
  
  ropes.push(t=>{
   if(t>=56.87&&t<59.21)t=34.12+.11*sin(t*3);else if(t>=59.21)t=53.57+(t-59.22)*.38;const second=t>=43.36,hook=t<3.34
   const show=hook||t>=25.65&&t<37.61||second
   lip.visible=rope.visible=show
   d.p.visible=show&&!second
   if(real)real.rig.g.visible=second
   if(!show)return
   const delay=.115*abs(i)+.06*sin(i*5),u=t-delay,land=u-50.84,run=max(0,land-1.29)
   const y=hook?5.64-1.28*(u+.12):second?max(0,6.30-.777*(u-43.34)-.47*ramp(u,50.1,50.84)):5.94-3.46*ramp(u,25.57,30.15)+4.52*ramp(u,34.52,37.56)
   const base=second?max(.12,y+.8-1.1*ramp(land,0,.43)):y+1.05
   rope.scale.y=max(.01,7.16-base)
   rope.position.y=base+rope.scale.y/2
   if(!second){
    d.p.position.set(x,y,.54);d.p.rotation.set(.076*sin(5*u),.23*sin(3*u),.099*sin(4*u))
    d.update(t)
   }else if(real){
    const crouch=sin(pi*ramp(land,-.03,.48)),reveal=ramp(land,.07,.75)
    hood.visible=reveal<1
    hood.position.set(0,.11*sin(pi*reveal),-.42*reveal)
    hood.rotation.x=-reveal*1.82
    hood.scale.setScalar(1-.81*reveal)
    const z=.57+run*4.21
    real.act(t,x+.19*sin(3*run+i)*sat(run),y,z,.08*sin(i+t),land<.38?'think':land<1.21?'smug':run>2.1?'happy':'resolve',run?stride(run*17.1):{
     head:[0,.22*(1-reveal),0],pitch:.21+.19*crouch,hip:-.026-.212*crouch,
     handL:[.076+.23*reveal,1.31-.57*reveal,.308],handR:[-.071-.24*reveal,.94-.21*reveal,.32],
     footL:[.15,0,.061],footR:[-.17,max(0,-land)*.017,-.056]
    })

   }
  })
 }
 return t=>ropes.forEach(f=>f(t))
}

function camp(g){
 const soldiers=[0,1,-1,2,-2].map((i,j)=>[person(g,'red',j),i,j])
 const fires=[],embers=[],r=rng(32)
 for(let [x,z] of [[-1.64,10.45],[1.63,12.33],[-5.73,8],[6,8],[-1.97,17],[-8,14]]){
  for(let i=0;i<11;i++)embers.push([box(g,0,0,0,.015,.044,.014,lit),x,z,r(),1+r()])
  for(let i=0;i<9;i++)ball(g,x+.44*sin(i*.7),.071,z+.44*cos(i*.7),.19,.122,.156,'#69535a')
  for(let i=0;i<6;i++)rod(g,x,.136,z,.066,.723,oak).rotation.set(1.43,i,0,'YXZ')
  for(let i=0;i<8;i++)fires.push([rod(g,x+.21*sin(i),.36,z+.21*cos(i),.171,.62,i%2?lit:glow('#ff5913',2),.001,7),i+z])
 }
 const stand=group(g,-.68,0,10.45);stand.rotation.y=pi
 const bin=barrel(stand,0,0,0,false);bin.p.scale.setScalar(.73)
 const bow=mesh(stand,pipe([[-.36,.04,.17],[-.53,.38,.18],[-.51,.83,.18],[-.33,1.12,.18]],.031,8,28),oak,0,0,0)
 line(stand,[-.36,.04,.17],[-.33,1.12,.18],.006,ivory)
 const signal=group(g,0,1.87,11)
 for(let i=-1;i<2;i++)box(signal,i*.149,-abs(i)*.05,0,.051,.18,.046,lit).rotation.z=-i*.52
 const tears=[-1,1].map(s=>ball(g,s*.216,1.29,10.68,.037,.067,.043,'#58d6ff'))

 return t=>{
  embers.forEach(([o,x,z,k,v])=>{
   const a=(t*.61*v+k)%1
   o.position.set(x+.27*sin(8*k+4*a)+a*a*.28,.42+1.13*a*v,z+.24*cos(5*a+31*k))
   o.rotation.z=sin(8*a+3*k);o.scale.setScalar(sin(pi*a))
  })
  fires.forEach(([o,a])=>{o.scale.y=.95+.3*sin(t*17+a*4)+.13*sin(t*31+a);o.rotation.z=.18*cos(t*11+a)})
  const laugh=t>=46.24&&t<49.96,panic=t>53.84,alert=t>27.51&&t<30
  bin.fill.visible=t<30||t>=43.36
  stand.visible=t>26
  signal.visible=alert||panic&&t<54.52
  signal.scale.setScalar(1+.14*sin(t*23))
  for(let [s,i,j] of soldiers){
   let u=t-.084*j,flee=max(0,u-54.34),bounce=laugh?.5+.5*sin(u*19):0
   const turn=ramp(u,54.03,54.49)*(i>0?-1:1),run=flee*4.12
   s.rig.g.visible=t<8.4||t>26
   if(!s.rig.g.visible)continue
   const x=1.04*i+(i?Math.sign(i):1)*(.071+.01*j)*run+.16*sin(flee*4+i)*sat(run)
   s.act(t,x,0,11+.6*abs(i)+run,pi+.12*i+turn*2.84,panic||alert?'shock':laugh?(t>47.35&&t<48.05&&sin(25*t)>0?'talk':'laugh'):t>31&&t<43.36?'worried':'smug',
   flee?{...stride(17*flee+j),handR:[-.46,1.36+.11*sin(u*17),.14],handL:[.43,1.33+.15*cos(u*17),.13]}:{
    pitch:panic?-.29:laugh?-.17+.36*bounce:.06*sin(u*4),
    hip:-.015-.068*bounce,head:[.085*sin(u*3+i),-.17-.15*bounce,.081*sin(u*5)],
    handL:laugh?[.077,.835,.243]:alert?[.34,1.251,.47]:[.27,.721,.161],
    handR:laugh?[-.35,1.12+.18*bounce,.25]:[-.31,.73,.07]
   })

  }
  tears.forEach((o,i)=>{o.visible=laugh;o.position.y=1.34-.31*((t*3+i*.55)%1)})
 }
}
// Receding ranks use a lighter articulated silhouette behind the speaking cast.
function ranks(g){
 const r=rng(43),actors=[]
 for(let j=0;j<72;j++){
  const red=j<40,p=group(g),body=group(p),legs=[],arms=[]
  rod(body,0,.81,0,.21,.56,red?silk:tile,.156,9)
  rod(body,0,.679,0,.216,.077,ink,.214,9)
  ball(body,0,1.31,0,.28,.266,.243,ivory)
  ball(body,0,1.319,-.124,.26,.222,.172,dark)
  ball(body,0,1.592,-.06,.079,.068,.079,dark)
  box(body,0,1.24,.238,.056,.013,.009,ink)
  box(body,0,.872,.193,.052,.358,.024,red?'#e78838':jade).rotation.z=.71
  ball(body,0,1.403,-.078,.288,.212,.265,dark)
  rod(body,0,1.439,0,.29,.077,red?silk:jade,.273,10)
  for(let s of [-1,1]){
   ball(body,s*.067,1.31,.237,.024,.031,.014,ink)
   const leg=group(p,s*.105,.57,0),arm=group(p,s*.184,.975,0)
   rod(leg,0,-.279,0,.025,.56,ink,.024,6)
   rod(arm,0,-.221,0,.025,.45,ink,.025,6)
   legs.push(leg);arms.push(arm)
  }
  bake(body)
  const dropLine=!red&&j<48?rod(g,(j%8-3.5)*.79+.09,3.6,.42,.015,7.2,'#bc803f',.015,6):null
  const x=(j%8-3.5)*.79+.17*r(),z=red?13.2+Math.floor(j/8)*1.24+r()*.26:.28,delay=red?.54*r()+.075*(z-13):.52+Math.floor((j-40)/8)*.57+r()*.073
  actors.push(t=>{
   p.visible=red?t<8.4||t>=26.9:t>=52.09&&t<56.87
   if(dropLine)dropLine.visible=p.visible
   if(!p.visible)return
   const u=max(0,t-(red?54.15:52.14)-delay),phase=u*17+j,run=u*4.15
   p.position.set(x+(red?.14*sin(j)*u:.09*sin(j)),u?.046*abs(sin(phase)):red?0:max(0,(52.14+delay-t)*3.4),z+run)
   p.rotation.y=red?pi*ramp(u,.49,0):0
   body.rotation.x=u?.13:.046*sin(5*t+j)
   legs.forEach((l,i)=>{l.rotation.x=u?.49*sin(phase+i*pi):0;arms[i].rotation.x=u?-1.3*l.rotation.x:red?.18*sin(6*t+j):-2.74+.17*sin(9*t+j)})
  })
 }
 return t=>actors.forEach(a=>a(t))
}
export function buildMain(){
 const g=G()
 landscape(g)
 const animate=[rampart,workshop,wall,camp,ranks,particles].map(build=>build(group(g)))
 return {g,shots,update(t,camPos,camera,c){
  const s=shots[c?.shot]
  // Hold each side of an edit in its own time while the images overlap.
  if(s)t=max(s.from+.0001,Math.min(s.to-.0001,t))
  for(const act of animate)act(t)
 }}
}


// Soft billboards spread at ground level. Keep the gap between the two boots clear.
function particles(g){
 // Airborne chaff and dust are deliberately unsupported.
 g.userData.floats=true
 const dust=puffs()
 g.add(dust.g)
 function step(time,x,z,size=.23,opacity=.27){
  dust.burst(time,[x,.042,z],{count:5,size,color:['#ead1aa','#bc9376'],life:.52,spread:size*1.1,rise:.133,opacity,drift:[x<0?-.052:.052,0,-.09]})
 }
 for(let i=-2;i<=3;i++){
  const delay=.115*abs(i)+.06*sin(i*5)
  for(let s of [-1,1])step(50.84+delay,1.45*i+s*.211,.572,.226,.33)
  for(let k=0;k<22;k++){
   const u=.093+k*pi/17.1
   step(52.13+delay+u,i*1.45+.19*sin(3*u+i)+.104*(-1)**k,.57+4.21*u,.21,.22)
  }
 }
 for(let i=-2;i<=2;i++)step(54.34+.137*abs(i),1.04*i,11+.6*abs(i),.43,.28)
 for(let k=0;k<5;k++)step(8.6+k*.419,-5.82+.1*(-1)**k,5.71-2.42*ramp(8.6+k*.419,8.12,10.88),.152,.14)
 const r=rng(514),bits=Array.from({length:48},(_,j)=>[
  box(g,0,0,0,.009,.04+.059*r(),.009,j%2?honey:ivory),30.38+.193*(j%14),r()*2-1,r(),r()
 ])
 return t=>{
  dust.update(t)
  for(const [o,time,x,v,d] of bits){
   const age=t-time
   o.visible=age>=0&&age<.32
   if(!o.visible)continue
   o.position.set(.062*x+age*x*1.44,3.25+.41*d+age*(1.3*v-4.9*age),.77+age*(.11+.3*d))
   o.rotation.set(13*age,2*x,3*d+age*(11+x))
   o.scale.setScalar(1-ramp(age,.14,.32))
  }
 }
}
