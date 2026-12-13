import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import words from './words.json'
const ink=0x19162b, S=new T.Scene(), C=new T.PerspectiveCamera(47,9/16,.025,45)
const {sin,cos,PI}=Math, vec=(...v)=>new T.Vector3(...v), clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>clamp(x)**2*(3-2*clamp(x))
let t,gl
const ramp=(a,b)=>ease((t-a)/(b-a)), pulse=(a,b,w=.16)=>ramp(a,a+w)-ramp(b,b+w)
function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...v)=>put(p,new T.Group(),...v)
function mesh(p,g,c,x,y,z,b=0){
 const m=put(p,new T.Mesh(g,c.isMaterial?c:new T.MeshPhongMaterial({color:c,specular:0x262333,shininess:32})),x,y,z)
 if(b){const edge=new T.Mesh(g,new T.MeshBasicMaterial({color:ink,side:T.BackSide}));edge.scale.setScalar(1+b);m.add(edge)}
 return m
}
function box(p,x,y,z,w,h,d,c,r=.025,b=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z,b)}
const sphere=new T.SphereGeometry(1,48,32)
function ball(p,x,y,z,w,h,d,c,b=0){let o=mesh(p,sphere,c,x,y,z,b);o.scale.set(w,h,d);return o}
function rod(p,a,b,r,c=ink){
 const v=vec(...a),u=vec(...b),o=mesh(p,new T.CylinderGeometry(r,r,v.distanceTo(u),14),c,...v.clone().lerp(u,.5).toArray())
 o.quaternion.setFromUnitVectors(vec(0,1,0),u.sub(v).normalize());return o
}
function curve(p,pts,r,c=ink){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>vec(...a))),20,r,10),c,0,0,0)}
function paint(w,h,fn){
 let a=document.createElement('canvas');a.width=w;a.height=h;let ctx=a.getContext('2d');fn(ctx)
 let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
function sign(p,x,y,z,w,h,txt,bg='#ffefbe',fg='#23213b'){
 let map=paint(768,192,c=>{c.fillStyle=bg;c.fillRect(0,0,768,192);c.fillStyle=fg;c.font='900 112px Arial';c.textAlign='center';c.fillText(txt,384,135,722)})
 return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
}
const dark='#1b172c'
function face(doc,hair,mood,open,blink,brow){
 return paint(512,512,c=>{
 function path(d,color=dark,l=0){let p=new Path2D(d);c.fillStyle=c.strokeStyle=color;c.lineWidth=l;if(l)c.stroke(p);else c.fill(p)}
 function oval(x,y,w,h,col=dark){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 c.fillStyle='#fffdf6';c.fillRect(0,0,512,512);c.lineCap=c.lineJoin='round'
 const fringe=doc?'M-5 290 Q45 190 115 135 Q182 162 282 85 Q360 167 446 148 L520 267':'M-5 288 Q80 205 118 111 Q282 210 440 149 Q480 210 520 260'
 path(fringe+' L520 -10 H-5Z',hair);path(fringe,dark,10)
 path(doc?'M93 111 Q185 99 247 56 M308 62 Q369 110 416 108':'M99 71 Q245 135 414 112 M159 55 Q321 112 368 91','#ffffff33',12)
 for(let k of [-1,1]){
 let x=256+k*86,y=263
 if(doc){c.strokeStyle=dark;c.lineWidth=9;c.beginPath();c.arc(x,y,63,0,7);c.stroke();path('M233 258 Q256 244 279 258 M0 235L106 255 M406 255L512 235',dark,8)}
 if(blink||mood==='grin')path('M'+(x-24)+' 268 q24 -40 48 0',dark,12)
 else oval(x,y,15,mood==='shock'?29:21)
 let a=(doc?179:204)-(brow&&k===1?29:0)
 path('M'+(x-30)+' '+(a+(mood==='smug'?-k*14:0))+' q30 -13 60 '+(mood==='smug'?k*24:0),dark,9)
 }
 if(open>0){let h=open;oval(256,358,44+h*.4,h);oval(256,358+h*.59,23+h*.25,h*.24,'#ec5877');if(h>27)path('M220 '+(365-h)+' q36 -9 72 0 v12 h-72Z','white')}
 else if(mood==='shock')oval(256,354,23,31)
 else if(mood==='worry')path('M204 370 Q247 322 308 365',dark,12)
 else if(mood==='grin'){path('M173 330 Q256 346 339 330 Q313 450 199 389Z',dark);path('M190 345 Q256 357 320 345 Q294 394 215 376Z','white');path('M230 348v34 M264 350v35 M295 348v32',dark,5)}
 else path(mood==='smug'?'M208 359 Q270 384 333 323':'M217 343 Q256 390 295 343',dark,12)
 })
}
const faces=new Map()
function actor(x,z,col,hair,doc=false){
 const base=group(S,x,0,z),body=group(base,0,0,0),head=group(body,0,2.24,0),mat=new T.MeshPhongMaterial({specular:0x171522})
 const geo=sphere.clone(),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)geo.attributes.uv.setXY(i,.5+pos.getX(i)*.5,.5+pos.getY(i)*.5)
 const skull=mesh(head,geo,mat,0,0,0,.045);skull.scale.set(.63,.61,.60)
 ball(head,0,.065,-.16,.62,.594,.50,hair,.022)
 ball(body,0,1.32,0,.324,.55,.25,col,.055)
 if(doc){
 for(let k of [-1,1])box(body,k*.107,1.46,.23,.085,.37,.03,0xb6dbef).rotation.z=-k*.38
 box(body,0,1.35,.255,.065,.43,.026,0xcd283f)
 curve(body,[[-.21,1.62,.14],[-.23,1.24,.218],[-.134,1.15,.25],[-.047,1.5,.24]],.019)
 ball(body,-.14,1.14,.264,.062,.062,.019,0x7998b9,.15)
 box(body,.16,1.26,.225,.16,.094,.02,0x137eb0)
 }else for(let y of [1.23,1.39,1.55])ball(body,0,y,.249,.019,.019,.019,ink)
 const limbs=[-1,1].map(k=>{
 let hand=ball(body,0,0,0,.069,.083,.064,ink),arm=group(body,0,0,0)
 let foot=ball(base,k*.18,.056,0,.094,.055,.132,ink),leg=group(base,0,0,0)
 return (h,dy,walk)=>{
 const bend=(o,pts,r)=>{if(o.children.length){o.children[0].geometry.dispose();o.children[0].material.dispose();o.clear()}curve(o,pts,r)}
 hand.position.set(...h)
 bend(arm,[[k*.25,1.54,0],[(k*.26+h[0])/2+k*.15,(1.54+h[1])/2-.14,h[2]*.56],h],.033)
 let s=k*walk;foot.position.set(k*.18+s*.2,.056+Math.max(0,s)*.14,s*.19)
 bend(leg,[[k*.134,.94+dy,0],[k*.158+s*.14,.49+dy,.065+s*.13],foot.position.toArray()],.036)
 }})
 ball(base,0,.008,0,.48,.007,.245,new T.MeshBasicMaterial({color:0x312652,transparent:true,opacity:.19}))
 return {base,body,head,act(yaw,tilt,mood,talk,brow,l=[-.41,.98,.06],r=[.41,.98,.06],walk=0,jump=0){
 let dy=.024*sin(t*4+x)+jump+.05*Math.abs(walk)
 body.position.y=dy;head.rotation.set(.045*sin(t*6)+jump*.33,yaw,tilt+.028*sin(t*5+x),'YXZ')
 const blink=(t+.34*x+10)%3.17<.103,open=talk?Math.round((.58+.42*sin(t*32))*talk/8)*8:0
 let key=[hair,mood,open,blink,!!brow].join()
 if(!faces.has(key))faces.set(key,face(doc,hair,mood,open,blink,brow))
 mat.map=faces.get(key)
 limbs[0](l,dy,walk);limbs[1](r,dy,walk)
 }}
}
function tile(w,h,a,b,off){
 const map=paint(1024,1024,c=>{c.fillStyle=b;c.fillRect(0,0,1024,1024)
 for(let j=0;j<16;j++)for(let i=-1;i<16;i++){
 c.fillStyle=a;c.fillRect(64*i+(j%2)*off+1,64*j+1,62,62)
 if((i*7+j*3)%5===0){c.fillStyle='#ffffff18';c.fillRect(64*i+(j%2)*off+1,64*j+1,62,62)}
 }})
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/10,h/7)
 return new T.MeshLambertMaterial({map})
}
const floor=mesh(S,new T.PlaneGeometry(38,26),tile(38,18,'#b4cef0','#839dc8',0),0,0,0);floor.rotation.x=-PI/2
S.background=new T.Color(0x98d6ff)
S.add(new T.HemisphereLight(0xfff8ec,0xc3caff,1.96))
put(S,new T.DirectionalLight(0xfff2d5,1.78),-3,6,4)
put(S,new T.DirectionalLight(0xbddaff,1.6),4,4,-5)
const red=0xe83749,blue=0x2579bd,white=0xfffcf2,wood=0xb15e37
box(S,0,3,-3.4,27,6,.1,tile(27,6,'#96e0b5','#79b59c',32),0)
for(let y of [.14,3.99])box(S,0,y,-3.25,27,.16,.15,0x398897)
box(S,0,5.02,-3.25,27,1.9,.16,0xf1f5ee)
for(let x of [-5.3,1.85,7.2]){
 box(S,x,2.65,-3.18,2.5,2.26,.12,0x588398)
 box(S,x,2.65,-3.1,2.38,2.15,.07,new T.MeshBasicMaterial({color:0x9edfff}))
 for(let k=0;k<9;k++){let h=.27+.45*(1+sin(k*43));box(S,x-1.05+.26*k,1.59+h/2,-3.03,.25,h,.05,0x8299c5)}
 box(S,x,2.65,-2.96,2.51,.076,.09,white);box(S,x,2.65,-2.96,.08,2.19,.08,white)
 box(S,x,1.55,-2.95,2.65,.13,.31,white)
}
for(let x of [-2.9,5]){
 box(S,x,1.69,-3.08,1.86,3.38,.19,0x174c80)
 box(S,x,1.62,-2.95,1.62,3.22,.1,blue)
 box(S,x,2.21,-2.87,1.26,1.32,.07,0xcdf1f8)
 sign(S,x,2.15,-2.826,1.15,.29,'PARIS • 1909')
 ball(S,x+.63,1.32,-2.78,.09,.09,.09,0xffb835)
 box(S,x,3.76,-3,.64,.64,.1,white)
 for(let k of [0,1])box(S,x,3.76,-2.92,k?.44:.15,k?.15:.44,.05,red)
}
function clock(x){
 ball(S,x,3.17,-3.1,.48,.48,.07,red,.04)
 ball(S,x,3.17,-3.03,.423,.423,.045,white)
 for(let i=0;i<12;i++)box(S,x+.355*sin(i*PI/6),3.17+.355*cos(i*PI/6),-2.98,.022,.07,.02,ink).rotation.z=-i*PI/6
 for(let [a,b] of [[.16,.28],[-.22,.06]])rod(S,[x,3.17,-2.96],[x+a,3.17+b,-2.96],.021)
}
clock(0);clock(3.37)
for(let x of [-4,0,4,8]){
 box(S,x,4.94,-1.39,2.45,.14,.68,0x7495aa)
 box(S,x,4.85,-1.39,2.28,.06,.55,new T.MeshBasicMaterial({color:0xfffeef}))
}
box(S,0,5.16,0,28,.15,16,tile(28,12,'#e9f0fc','#c4d6db',0))
const sun=mesh(S,new T.PlaneGeometry(13,1.8),new T.MeshBasicMaterial({color:0xffea77,transparent:true,opacity:.28,depthWrite:false}),-.8,2.1,-3.29)
sun.rotation.z=.37
for(let x of [-5.5,-1.9,2.04,5.7]){
 const shade=ball(S,x,.013,-1.69,1.4,.007,.57,new T.MeshBasicMaterial({color:0x403667,transparent:true,opacity:.11}))
 shade.rotation.y=-.3
}
for(let x of [-1,2.9,-5]){
 box(S,x,.64,-2.26,2,1.28,.86,blue,.05,.02)
 box(S,x,1.32,-2.26,2.13,.11,1,white)
 for(let i=0;i<3;i++){
 box(S,x,.25+i*.4,-1.81,1.91,.35,.05,0x7dbdeb)
 box(S,x,.31+i*.4,-1.765,.45,.055,.085,ink)
 let a=x-.72+i*.32,h=.3+i*.067
 ball(S,a,1.38+h*.44,-2.16,.127,h*.55,.127,[red,0x16b9a8,0xf69224][i],.038)
 box(S,a,1.38+h,-2.16,.16,.12,.16,white)
 box(S,a,1.39+h*.4,-2.04,.17,.14,.02,white)
 }}
const doc=actor(-1.01,0,0xf9ffff,'#50423f',true),demo=actor(1.04,0,0x5299fa,'#342539'),patient=actor(1.04,0,0x16bba5,'#382133'),others=[actor(3.4,-.48,0xffb521,'#261d23'),actor(4.95,-.62,0xa868da,'#8c4420'),actor(6.44,-.37,0x45a7ef,'#23213b')]
box(demo.body,0,1.37,.252,.075,.433,.03,0x313b74)
for(let k of [-1,1])box(demo.body,k*.087,1.54,.224,.095,.194,.024,white).rotation.z=k*.56
const cart=group(S,0,0,.35)
for(let k of [-1,1])for(let z of [-.25,.25]){
 rod(cart,[k*.45,.11,z],[k*.45,1.03,z],.038)
 ball(cart,k*.45,.107,z,.11,.11,.058,ink)
}
box(cart,0,.33,0,1.04,.065,.62,blue)
box(cart,0,1.04,0,1.25,.105,.76,wood,.04,.035)
const machine=group(cart,0,1.1,0)
box(machine,0,.26,0,.94,.52,.58,0xffb633,.066,.038)
box(machine,0,.26,.298,.809,.387,.036,0x373142,.035,.04)
for(let i=0;i<6;i++)box(machine,-.32+i*.074,.265,.326,.033,.26,.036,0x101225)
const light=new T.MeshBasicMaterial({color:0xfa3a35})
ball(machine,.24,.26,.341,.116,.116,.036,light,.15)
box(machine,-.25,.535,0,.28,.06,.27,ink)
const button=box(machine,-.25,.62,0,.216,.145,.21,red,.035,.035)
const hose=curve(cart,[[.4,1.44,0],[.67,1.73,.02],[.35,2.05,-.23],[.44,2.23,-.33]],.034)
const ear=ball(cart,.44,2.23,-.33,.111,.199,.159,0xffb623,.09)
const rings=[0,1,2].map(i=>mesh(S,new T.TorusGeometry(1,.065,8,40,1.5),new T.MeshBasicMaterial({color:0xffe458}),1,2,.5))
const exclaim=group(S,-.45,2.86,.2)
box(exclaim,0,.16,0,.09,.27,.07,0xffcf21,.035,.15);ball(exclaim,0,-.046,0,.057,.057,.045,0xffcf21,.1)
exclaim.rotation.z=-.47
const crate=group(S,0,0,.35)
box(crate,0,0,0,1.14,.67,.78,0xb97342,.04,.03)
for(let x of [-.45,.45])box(crate,x,0,0,.096,.694,.82,0x79412c)
sign(crate,0,0,.401,.72,.19,'VIENNA')
// Time, subject x/y, working distance, lateral offset, elevation, roll.
const shots=[
[[0,-.8,2.13,3.64,-.87,.35,-.05],[.72,-.21,1.73,2.58,.23,.76,.035],[1.36,.02,1.53,3.4,.69,.44,0],[2.16,1.04,2.17,3.99,.78,.23,0],[2.85,1.04,2.25,3.22,.1,-.16,-.06],[3.26,1.1,2.27,3.47,-.2,0,0]],
[[3.26,-2.9,2.36,-.41,0,.16,0],[4.15,-2.9,2.24,1.28,0,.12,0],[4.93,-1.01,2.19,4.5,-.64,.13,.02],[6.45,-1.02,2,5.3,.73,.48,0],[7.56,-.22,1.59,7.55,1,1.06,0],[8.05,3.52,1.85,6,.73,.33,-.04],[8.83,4.9,1.79,7.2,.1,.37,0],[9.69,6.4,2.14,3.6,-.3,.08,.035],[10.18,6.4,2.22,3.44,-.6,.02,0]],
[[10.18,-1,2.22,3.65,.51,.35,0],[11.02,-1,2.14,4.45,-.08,.23,0],[11.66,0,1.47,3.62,-.39,.43,-.04],[12.54,0,1.48,2.57,.05,.18,0],[13.26,0,1.44,3.2,.55,.69,0],[14.42,.29,1.72,4.31,1.06,.57,0],[15.16,.62,2.19,2.48,.06,.34,-.06],[16.54,.91,2.12,3.56,-.51,.12,0],[16.88,-1,2.19,3.71,.08,.02,0],[17.86,-.95,2.3,3.23,.19,-.23,.03],[18.73,-.23,1.73,2.57,.35,.92,0],[19.31,.39,1.86,5.55,-.13,.2,0],[20.13,1.04,2.28,3.35,-.37,-.2,-.04],[20.63,1.02,2.29,3.47,-.13,.15,0],[21.19,.43,1.86,5.82,.31,.58,0],[22.49,1.05,2.1,4.95,.93,.62,0],[23.58,0,1.65,7.75,.52,.73,0]],
[[23.58,-1.03,2.16,3.86,-.75,.22,0],[24.31,-.22,1.8,7.86,.46,.4,0],[25.48,1,1.65,6.64,.7,.35,0],[26.32,1.03,2.14,4.54,.37,.05,0],[26.87,1.05,2.27,3.52,-.16,-.12,-.035],[27.49,1.02,2.15,4.4,-.6,.23,0],[28.62,1.01,2.02,4.91,-.79,.19,0],[29.52,1.03,2.23,3.44,.03,-.25,.047],[30,1.03,2.2,3.61,.2,-.19,0]]]
function camera(){
 let keys=shots.filter(q=>q[0][0]<=t).at(-1),i=keys.findIndex(k=>k[0]>t),a=keys[i-1],b=keys[i],u=(t-a[0])/(b[0]-a[0])
 let [,x,y,d,side,up,roll]=a.map((v,j)=>v+(b[j]-v)*(.22*u+.78*ease(u)))
 let shake=pulse(2.48,3,.08)+pulse(19.88,20.57,.08)
 C.position.set(x+side+.017*shake*sin(t*94),y+up+.014*shake*sin(t*66),d)
 C.lookAt(x,y,t>=3.26&&t<4.94?-2.82*(1-ramp(4.15,4.94)):0)
 C.rotateZ(roll)
}
function draw(time){
 t=time
 const man=t<3.26||t>=23.58?patient:demo;demo.base.visible=man===demo;patient.base.visible=man===patient
 let on=pulse(.76,3.04,.06)+pulse(14.06,16.33,.07)+pulse(18.8,20.86,.07)
 let push=pulse(.09,1.1,.43)+pulse(18.08,19.13,.46)+pulse(20.34,21.06,.34)
 let surprise=pulse(16.88,18.12,.18),shrug=pulse(10.24,10.95,.18)+pulse(22.56,23.34,.26)
 let show=pulse(5.05,7.15,.38),nod=pulse(11.23,13.92,.21)
 let right=[.39+.37*push+.36*show+.25*shrug,1.01+(.79-.065*on)*push+.77*show+.6*shrug+.13*sin(t*9)*show,.08+.29*push+.15*show]
 if(surprise>0)right=[.39-.38*surprise,1.04+.71*surprise,.14+.42*surprise]
 doc.act(.38-.4*show-.44*shrug,.12*shrug-.14*surprise-.1*push,surprise?'shock':shrug?'worry':show?'grin':t>23.5?'smug':'neutral',0,surprise||shrug||t>23,[-.41-.25*shrug,1+.62*shrug,.16],right,0,.085*surprise)
 let yell=pulse(2.26,3.05,.24)+pulse(19.36,20.85,.25)
 let walk=pulse(23.58,25.23,.22)*sin(t*13)
 man.base.position.x=1.04
 if(t>=23.58&&t<25.3)man.base.position.x=1.04+1.75*(1-ramp(23.7,25.28))
 let brag=pulse(27.22,28.14,.2),point=pulse(28.63,29.51,.2),smirk=ramp(26.44,26.72)
 let talking=(t>27.37&&t<28.5)||(t>28.65&&t<29.43)||(t>18.2&&t<22.25)||(t>.97&&t<3)
 man.act(-.25+.29*smirk-.21*brag,.05-.17*smirk+.1*brag+.045*yell*sin(t*30),smirk?(t>29.45?'grin':'smug'):on?'shock':t>21&&t<24?'worry':'neutral',talking?23+47*yell+17*smirk:0,smirk||on,[-.4-.23*brag-.12*yell,1+.96*brag+.42*yell+.19*walk,.14+.18*brag],[.4+.35*yell-.21*point,1+1.18*yell+.55*point-.19*walk,.12+.33*point],walk,.11*yell+.026*on*sin(t*39))
 others.forEach((o,i)=>{let h=pulse(7.94+i*.39,9.56+i*.28,.22);o.act(-.29+.23*h,.09*sin(t*5+i),t>9.45?'grin':'worry',t<9.2?29*h:0,h,[-.4,.95,.15],[.43+.28*h,1+1.22*h,.09],0,.08*h)})
 light.color.set(on>.2?0x55ff88:0xff5140);button.position.y=.62-.075*on
 machine.rotation.z=.024*on*sin(t*67)
 const fit=t<3.26?1:pulse(13.36,22.6,.65)
 hose.visible=ear.visible=fit>.005
 ear.position.set(.42+.02*fit,1.44+.79*fit,-.33*fit)
 hose.position.set(.4*(1-fit),1.44*(1-fit),0)
 hose.scale.setScalar(Math.max(.001,fit))
 crate.visible=t>10.98&&t<13.42
 crate.position.y=1.44+3.8*(1-ramp(10.98,11.54)+ramp(12.62,13.42))
 machine.visible=true
 exclaim.scale.setScalar(surprise)
 rings.forEach((o,i)=>{let f=(t*2.3+i/3)%1;o.visible=on>.3;o.scale.setScalar(.12+f*.36);o.position.set(.1,1.57,.71);o.rotation.z=.22})
 camera();gl.render(S,C)
}
function caption(c,time){
 let i=words.findLastIndex(w=>w[0]<=time+.022)
 if(i<0||time>29.9)return
 let w=words[i][1].replace('it,','it.')
 if(time>16.71&&time<17.16)w='Then Lombard'
 if(w==='but')w='But'
 if(time>=12.96&&time<13.78)w='Robert Bárány’s'
 if(w==='You'||w==='see,')w='You see,'
 if(w==="Bárány's"||w==='Robert')w="Robert Bárány’s"
 c.font='1000 79px "Arial Black", Arial';c.textAlign='center';c.lineJoin='round';c.lineWidth=18
 let y=(time>3.26&&time<4.55||time>11.25&&time<13.15?1362:1228)+5*clamp(1-(time-words[i][0])*18)
 c.strokeStyle='#181423';c.fillStyle='white'
 c.strokeText(w,540,y+4,924);c.fillText(w,540,y,924)
}
export default {fps:30,frames:900,setup(renderer){gl=renderer;return caption},draw}
