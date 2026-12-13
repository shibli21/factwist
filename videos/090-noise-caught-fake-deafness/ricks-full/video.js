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

function box(p,x,y,z,w,h,d,c,r=.025,b=0){
 let o=mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z,b)
 if(!b&&w<3.3&&w>.12&&h>.065){
  const trim=new T.Mesh(new T.BoxGeometry(w+.021,h+.021,d+.021),new T.MeshBasicMaterial({color:0x262033,side:T.BackSide}))
  o.add(trim)
 }
 return o
}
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
// The facial drawing uses 300 by 276 design units. The coordinates stay fixed
// on the head surface as it turns. No footage or stills are used as textures.
const line='#211925'
function artwork(c){
 c.lineCap='round';c.lineJoin='round'
 return {
  path(d,color=line,w=0){const p=new Path2D(d);c.fillStyle=c.strokeStyle=color;c.lineWidth=w;if(w)c.stroke(p);else c.fill(p)},
  dot(x,y,w,h,color=line){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=color;c.fill()},
  rect(x,y,w,h,r,color=line){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},
  grad(x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 }
}
function portrait(role,expression){
 const senior=role==='senior',brown=role==='teal',blue=role==='blue',black=role==='black'
 return paint(896,824,c=>{
 c.scale(896/300,824/276)
 const {path,dot,rect,grad}=artwork(c)
 c.fillStyle=senior?'#fff6e5':brown?'#fff2dc':'#fffefe';c.fillRect(0,0,300,276)
 let fringe
 if(senior){
  fringe='M-5 126 L16 105 Q52 73 91 60 L112 42 L128 49 C205 44 251 77 286 120 L310 124'
 }else if(brown){
  fringe='M-5 139 L12 128 Q74 74 155 85 Q234 92 287 146 L309 147'
 }else if(blue||black){
  fringe='M-5 123 L12 114 Q77 67 162 74 L199 76 L210 83 Q249 97 291 127 L308 129'
 }else{
  fringe='M-5 114 L35 100 L78 61 Q97 80 152 75 C206 70 212 154 265 156 L310 154'
 }
 let hair=senior?['#b9a594','#9a9699','#625d67','#42465b']:brown?['#40251b','#532819','#351b18','#23151b']:role==='copper'?['#925438','#783827','#562026','#311b21']:['#241e28','#292832','#161520','#090816']
 path(fringe+'V-15H-5Z',grad(55,25,256,119,hair))
 path(fringe,line,senior?8:5)
 c.save();c.clip(new Path2D(fringe+'V-15H-5Z'))
 if(senior){
  path('M20 68 Q137 -17 261 50 M25 72 Q107 21 211 42','#ffeed593',8)
  path('M104 1 L112 42',line,6)
  path('M224 45 Q270 67 282 132','#c7d7ffbb',2.4)
 }else{
  for(let j=0;j<3;j++)path('M'+(36+j*3)+' '+(39+j*16)+' Q129 '+(-6+j*16)+' 210 '+(26+j*16),brown?'#bc8a5b55':'#b1bed04a',5.6)
  path('M178 2 Q201 30 204 77',brown?'#311819':'#1c1723',6)
  path('M254 48 Q287 79 287 139',brown?'#ffe7a9b0':'#dce7f883',2)
 }
 c.restore()
 const joy=expression==='grid'||expression==='delight'
 const sly=expression==='sly',nervous=expression==='nervous',oops=expression==='oops'
 const grin=expression==='smile', shout=expression==='shout',sing=expression==='say'
 let x=senior?148:146,y=senior?139:brown?147:134
 c.save();c.translate(x,y)
 for(let k of [-1,1]){
  c.save();c.translate(k*(senior?38:34),0)
  if(senior||sly||nervous||oops){
   c.save()
   if(nervous)c.rotate(.3*k)
   if(sly)c.rotate(-.035*k)
   if(oops)c.translate(0,k===1?-8:8)
   c.translate(0,senior?-56:brown?-35:-36)
   path('M-23 -3 Q-2 -20 23 -5 L21 -1 Q-3 -6 -21 2 Z')
   c.restore()
  }
  if(joy)path('M-20 3 Q-1 -19 19 3',line,8.4)
  else if(expression==='blink')path('M-15 0H15',line,6.8)
  else if(sly){dot(0,3,12,16);rect(-22,-13,44,6,3)}
  else if(oops||shout||role==='specs'){
   dot(0,0,26,26);dot(0,0,21,21,'#fff9ee');dot(0,0,7,8)
  }else dot(0,0,blue?13:brown?12:11,blue?17:brown?16:15)
  c.restore()
 }
 if(expression==='grid'){
  rect(-34,31,68,46,12)
  rect(-27,38,54,32,6,'#fff8ee')
  path('M-14 37V71 M0 37V71 M14 37V71 M-28 54H28',line,4)
 }else if(grin){
  path('M-57 37 Q-3 48 57 39 Q-2 88 -57 37Z',line,7)
  path('M-57 37 Q-3 48 57 39 Q-2 88 -57 37Z')
  path('M-40 45 Q-2 51 39 46 Q5 66 -40 45Z','#fffcfa')
  path('M-21 46v13 M0 46v14 M22 46v12',line,4)
 }else if(sing||expression==='delight'||shout){
  let scale=shout?1.44:sing?.82:1
  c.translate(0,42);c.scale(scale,scale)
  path('M-34 -3 Q-1 -10 34 -3 C34 39 -30 42 -34 -3Z')
  path('M-17 18 Q0 5 16 18 Q2 30 -17 18Z','#e9637c')
 }else if(oops)dot(0,47,8,8)
 else if(nervous)path('M-18 54 Q0 36 19 54',line,5.5)
 else if(sly)path('M-19 42 Q1 48 21 40 Q6 60 -14 48Z')
 else path('M-20 37 Q0 46 20 37 C10 56 -11 56 -20 37Z')
 c.restore()
 })
}
function wardrobe(role,fill){
 return paint(640,896,c=>{
 c.scale(640/200,896/280)
 const {path,dot,rect,grad}=artwork(c)
 let suit=role==='senior',shirt=role==='blue'||role==='specs'
 c.fillStyle=fill;c.fillRect(0,0,200,280)
 if(suit||shirt){
  c.translate(0,10)
  if(suit){
   path('M32 49 L100 137 L177 53 M18 70 H47 L35 56 Z',line,3)
   path('M23 68 L35 59 L44 68Z','#fff7d8')
   dot(100,196,7,7)
  }
  path('M66 21 L100 92 L134 21Z','#fff9ef')
  path('M66 21 L100 92 L134 21',line,5)
  const tie='M86 38 H114 L111 57 L118 155 L101 176 L84 155 L90 57Z'
  path(tie,grad(85,60,119,60,suit?['#9c1b25','#ff3922','#c9212b']:['#152657','#303887','#132349']))
  c.save();c.clip(new Path2D(tie))
  for(let j=0;j<5;j++)path('M80 '+(69+j*21)+' l44 13',suit?'#ff9665bb':'#6387dcbb',4)
  c.restore()
  path(tie,line,4);path('M89 57H111',line,5)
  if(shirt){
   path('M154 18 L134 124',line,4)
   rect(122,115,29,53,6)
   rect(126,119,21,44,4,'#edf0ff');rect(126,119,21,11,2,'#2d65ba')
  }
 }
 })
}

// Cross sections define cheek, crown, shoulder and hip profiles separately.
const headProfile=[[0,-1],[.27,-.974],[.5,-.895],[.69,-.75],[.85,-.51],[.967,-.21],[1,.055],[.953,.302],[.818,.542],[.596,.765],[.31,.933],[.045,1],[0,1]]
const torsoProfile=[[0,-1],[.52,-.987],[.79,-.927],[.951,-.78],[1,-.55],[.99,-.24],[.95,.1],[.87,.465],[.77,.71],[.59,.878],[.34,.961],[0,1]]
function surface(h,role){
 const profile=(h?headProfile:torsoProfile).map(([r,y])=>vec(r,y,0))
 const pts=new T.CatmullRomCurve3(profile).getPoints(44)
 const g=new T.LatheGeometry(pts.map(v=>new T.Vector2(v.x,v.y)),64)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const crown=ease((y-.14)/.68)
  if(h){
   x+=.036*y-.039*y*y
   if(role==='teal'){
    const angle=Math.atan2(x,y)
    const ridge=crown*(.035*Math.cos(7*angle)+.018*Math.sin(13*angle))
    x*=1+ridge;y+=ridge
   }
   x*=1+.027*crown
   z*=.87
  }else z*=.81-.44*ease((y-.52)/.46)
  p.setXYZ(i,x,y,z)
  g.attributes.uv.setXY(i,.5+x*.495,.5+y*.49)
 }
 g.computeVertexNormals()
 return g
}
const uniformTime={value:0}
function cel(map,h,role){
 return new T.ShaderMaterial({
  uniforms:{art:{value:map},now:uniformTime},
  vertexShader:`
    varying vec2 tex;
    varying vec3 n,world,local;
    void main(){
      tex=uv;
      n=normalize(normalMatrix*normal);
      local=position;
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
  fragmentShader:`
    uniform sampler2D art;
    uniform float now;
    varying vec2 tex;
    varying vec3 n,world,local;
    void main(){
     vec3 N=normalize(n);
     vec3 a=texture2D(art,tex).rgb;
     float sun=1.-smoothstep(.38,.6,abs(world.y-.45*world.x-2.54));
     float edge=pow(1.-clamp(N.z,0.,1.),2.);
     float light=dot(N,normalize(vec3(.66,.51,.62)));
     float warm=smoothstep(-.4,.8,light);
     vec3 col=a*mix(vec3(.505,.539,.785),vec3(.986,.975,.964),warm);
     ${h?`
     col=mix(col,vec3(.018,.014,.024),smoothstep(.21,.27,-local.z));
     col+=vec3(.017,.014,.034)*(1.-warm);
     col=mix(col,col*vec3(1.09,.91,.71)+vec3(.048,.021,.003),sun*(.54-.47*N.x));
     float graze=1.-smoothstep(.245,.278,N.z);
     col=mix(col,vec3(.017,.010,.021),graze*smoothstep(.77,.90,-local.y));
     ${role==='teal'?`
     float lamp=smoothstep(24.0,25.8,now);
     col=mix(col,col*vec3(1.20,.77,.387)+vec3(.056,.022,.001),lamp*.91);
     `:role==='blue'?`
     float glow=1.-smoothstep(.04,.24,length((local.xy-vec2(-.74,.164))*vec2(.63,1.)));
     col+=glow*vec3(.35,.072,0.)*smoothstep(.2,.6,a.r);
     `:''}
     col+=.027*pow(clamp(1.-distance(N.xy,vec2(.38,.4)),0.,1.),4.);
     `:`
     col*=1.-.49*smoothstep(.37,.93,local.y);
     col+=vec3(.008,.011,.039)*exp(-55.*pow(abs(N.x+.56),2.));
     float shine=smoothstep(.68,.77,N.x)*(1.-smoothstep(.78,.85,N.x));
     col+=vec3(.33,.43,.58)*shine*(1.-smoothstep(.48,.84,abs(local.y-.08)));
     col+=vec3(.05,.08,.16)*edge;
     `}
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`
 })
}
const cache=new Map()
function faceTex(role,expr){
 const id=role+expr
 if(!cache.has(id))cache.set(id,portrait(role,expr))
 return cache.get(id)
}
const stroke=new T.MeshBasicMaterial({color:0x191322})
function puppet(x,z,role,color,size=1){
 const senior=role==='senior',base=group(S,x,0,z)
 base.scale.setScalar(size)
 const hip=group(base,0,.986,0),trunk=group(hip,0,.475,0)
 const neck=group(hip,0,1.354,.244),faceMat=cel(faceTex(role,'rest'),true,role)
 const outline=new T.MeshBasicMaterial({color:0x211a29,side:T.BackSide})
 function solid(parent,isHead,mat,w,h){
  const shape=surface(isHead,role)
  const model=mesh(parent,shape,mat,0,0,0);model.scale.set(w,h,w)
  const shell=mesh(parent,shape,outline,-.018,-.017,-.006)
  shell.scale.set(w+.031,h+.031,w+.031)
 }
 solid(neck,true,faceMat,senior?.547:.534,senior?.506:.482)
 solid(trunk,false,cel(wardrobe(role,color),false),senior?.392:.347,.501)
 // Targets contain the hand centre and a point on the bend, in base space.
 // Resolve them after the body moves so a hand can follow a prop or the chin.
 const hands=[],arms=[]
 const limbs=[-1,1].map(k=>{
  const hand=ball(base,0,0,0,.072,.072,.072,stroke)
  hands.push(hand)
  const glint=ball(hand,.45,.44,.74,.079,.248,.087,new T.MeshBasicMaterial({color:0x888195}))
  glint.rotation.z=.48
  const foot=ball(base,0,0,0,.079,.027,.066,stroke)
  const shoulderCap=ball(base,0,0,0,.033,.033,.033,stroke)
  const arm=new T.Mesh(undefined,stroke),leg=new T.Mesh(undefined,stroke)
  base.add(arm,leg);arms.push(arm)
  function bend(m,path,r){
   m.geometry.dispose()
   m.geometry=new T.TubeGeometry(path,24,r,10)
  }
  return (target,stride,lift)=>{
   const fromBody=(a,b,c)=>base.worldToLocal(trunk.localToWorld(vec(a,b,c)))
   // Seat the shoulder on the side seam, above the chest and behind its front plane.
   const shoulder=fromBody(k*(senior?.321:.285),.29,.077)
   shoulderCap.position.copy(shoulder)
   const [x,y,z,ex,ey,ez]=typeof target==='function'?target():target
   hand.position.set(x,y,z)
   const elbow=vec(ex,ey,ez)
   const a=shoulder.clone().lerp(elbow,.62),b=hand.position.clone().lerp(elbow,.62)
   const path=new T.CurvePath()
   path.add(new T.LineCurve3(shoulder,a))
   path.add(new T.QuadraticBezierCurve3(a,elbow,b))
   path.add(new T.LineCurve3(b,hand.position.clone()))
   bend(arm,path,.0315)
   const thigh=fromBody(k*.169,-.353,0)
   foot.position.set(k*.174+stride,.033+lift,.034+stride*.24)
   const knee=thigh.clone().lerp(foot.position,.53).add(vec(-.018-lift*.75,-.012,.012+lift*.65))
   bend(leg,new T.CatmullRomCurve3([thigh,knee,foot.position]),.031)
  }
 })
 let shade=paint(128,128,c=>{let g=c.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'#19163195');g.addColorStop(1,'#19163100');c.fillStyle=g;c.fillRect(0,0,128,128)})
 mesh(base,new T.PlaneGeometry(1.8,.84),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),-.08,.019,0).rotation.x=-PI/2
 function pose({face='rest',yaw=0,pitch=0,tilt=0,lean=0,turn=0,dy=0,swing=0,lift=0,left,right}){
  hip.rotation.z=lean;hip.rotation.y=turn
  hip.position.y=.986+dy
  neck.rotation.set(pitch,yaw-turn,tilt-lean*.47,'YXZ')
  faceMat.uniforms.art.value=faceTex(role,face)
  for(let j=0;j<2;j++){
   const k=2*j-1
   limbs[j]((j?right:left)||loose(k),k*swing,Math.max(0,k*lift))
  }
 }
 return {base,hip,neck,pose,hands,arms}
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
const floor=mesh(S,new T.PlaneGeometry(38,26),tile(38,18,'#8ba5d0','#7089b6',0),0,0,0);floor.rotation.x=-PI/2
S.background=new T.Color(0x98d6ff)
S.add(new T.HemisphereLight(0xfff8ec,0xb5bfff,1.79))
put(S,new T.DirectionalLight(0xfff2d5,1.72),-3,6,4)
put(S,new T.DirectionalLight(0xbddaff,1.6),4,4,-5)
const red=0xe83749,blue=0x6288bf,white=0xfffcf2,wood=0xb15e37
box(S,0,3,-3.4,27,6,.1,tile(27,6,'#96e0b5','#79b59c',32),0)
for(let y of [.14,3.99])box(S,0,y,-3.25,27,.16,.15,0x488b8f)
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
 ball(S,x,3.44,-3.1,.48,.48,.07,red,.04)
 ball(S,x,3.44,-3.03,.423,.423,.045,white)
 for(let i=0;i<12;i++)box(S,x+.355*sin(i*PI/6),3.44+.355*cos(i*PI/6),-2.98,.022,.07,.02,ink).rotation.z=-i*PI/6
 for(let [a,b] of [[.16,.28],[-.22,.06]])rod(S,[x,3.44,-2.96],[x+a,3.44+b,-2.96],.021)
}
clock(3.59);clock(-4.18)
for(let x of [-4,0,4,8]){
 box(S,x,4.94,-1.39,2.45,.14,.68,0x7495aa)
 box(S,x,4.85,-1.39,2.28,.06,.55,new T.MeshBasicMaterial({color:0xfffeef}))
}
box(S,0,5.16,0,28,.15,16,tile(28,12,'#e9f0fc','#c4d6db',0))
const sun=mesh(S,new T.PlaneGeometry(13,1.34),new T.MeshBasicMaterial({color:0xffdb23,transparent:true,opacity:.62,depthWrite:false}),-.8,2.1,-3.29)
sun.rotation.z=.37
for(let x of [-5.5,-1.9,2.04,5.7]){
 const shade=ball(S,x,.013,-1.69,1.4,.007,.57,new T.MeshBasicMaterial({color:0x403667,transparent:true,opacity:.11}))
 shade.rotation.y=-.3
}
for(let x of [-1,2.9,-5]){
 box(S,x,.64,-2.26,2,1.28,.86,blue,.05,.02)
 box(S,x,1.32,-2.26,2.13,.11,1,white)
 for(let i=0;i<3;i++){
 box(S,x,.25+i*.4,-1.81,1.91,.35,.05,0x95b1dc)
 box(S,x,.31+i*.4,-1.765,.45,.055,.085,ink)
 let a=x-.72+i*.32,h=.3+i*.067
 ball(S,a,1.38+h*.44,-2.16,.127,h*.55,.127,[red,0x16b9a8,0xf69224][i],.038)
 box(S,a,1.38+h,-2.16,.16,.12,.16,white)
 box(S,a,1.39+h*.4,-2.04,.17,.14,.02,white)
 }}
const doc=puppet(-1.01,0,'senior','#12264d'),demo=puppet(1.04,0,'blue','#409afa'),patient=puppet(1.04,0,'teal','#03ad99')
const others=[puppet(3.34,-.54,'specs','#ffe343',.98),puppet(4.92,-.65,'copper','#ba63d6',.93),puppet(6.48,-.44,'black','#66c177',1.03)]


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
ball(machine,.209,.303,.375,.029,.013,.003,new T.MeshBasicMaterial({color:0xfff9d3,transparent:true,opacity:.76})).rotation.z=.41
for(let d of [-1,1])for(let k of [-1,1]){
 const x=.428*d,y=.261+.202*k
 ball(machine,x,y,.284,.019,.019,.011,0x815127)
 box(machine,x,y,.296,.023,.005,.003,0x351f24,0).rotation.z=.56*k
}
box(machine,-.25,.535,0,.28,.06,.27,ink)
const button=box(machine,-.25,.62,0,.231,.145,.223,red,.046,.035)
// The elbow and hand travel together, with extra clearance at the middle
// of a reach. This keeps a hooked elbow on short moves without a knee flip.
const mixPose=(a,b,u,arc=0)=>a.map((v,i)=>v+(b[i]-v)*u+(i===1?4*u*(1-u)*arc:0))
const loose=k=>[k*.524,.966,.179,k*.502,1.34,.23]
const akimbo=k=>[k*.312,1.264,.307,k*.644,1.334,.308]
const oath=k=>[k*.648,2.108,.34,k*.632,1.634,.295]
function animateSwitch(){
 // A momentary push button. Each press has its own downstroke and return.
 let reach=0,depth=0
 for(const [hit,release] of [[.68,1.06],[14.06,14.43],[18.8,19.16],[20.86,21.12],[35.84,36.18],[38.62,38.79],[63.18,63.43]]){
  reach+=ramp(hit-.52,hit-.047)-ramp(release+.102,release+.50)
  depth+=ramp(hit-.047,hit+.048)-ramp(release,release+.102)
 }
 button.position.y=.62-.054*depth
 pressure.material.opacity=.57*ease((reach-.87)/.13)
 return {reach,depth}
}
function pressPose(idle,u){
 const pos=doc.base.worldToLocal(button.localToWorld(vec(0,.0725+.071,0)))
 const landing=[...pos.toArray(),.492,pos.y-.052,.326]
 const out=mixPose(idle,landing,u,.236)
 // Lift over the front corner before moving across the switch.
 out[0]=idle[0]+(landing[0]-idle[0])*ease((u-.20)/.78)
 out[4]+=.16*4*u*(1-u)
 return out
}
// The receiver sits in a saddle at the right edge until the patient lifts it.
const saddle=group(cart,.378,1.635,.088)
box(saddle,0,0,0,.211,.055,.205,ink,.021)
for(let d of [-1,1])box(saddle,0,.045,d*.092,.164,.104,.026,0x3f475f,.012)
const receiver=group(cart,0,0,0)
ball(receiver,0,0,0,.13,.202,.169,0xfbb137,.055)
ball(receiver,-.062,0,.077,.081,.157,.127,0xffcd53,.047)
rod(receiver,[-.066,-.019,.086],[-.116,-.27,.117],.042,0x263458)
ball(receiver,-.116,-.27,.117,.046,.054,.046,0xdf9630,.13)
const handle=group(receiver,-.108,-.184,.143)
// Narrow contact shadows stay with the button and the handset.
const pressure=ball(button,0,.073,0,.061,.002,.059,new T.MeshBasicMaterial({color:0x6a0c27,transparent:true,opacity:.52,depthWrite:false}))
const cord=curve(cart,[[.44,1.29,.1],[.56,1.19,.09],[.58,1.52,.07]],.017,0x79433a)
function holdReceiver(person,rest,fit,grip){
 // Receiver follows the head while held, then returns to the side of the box.
 const contact=cart.worldToLocal(person.neck.localToWorld(vec(-.55,-.008,.103)))
 const dock=vec(.438,1.834,.135)
 receiver.position.copy(dock).lerp(contact,fit)
 receiver.position.x+=.019*4*fit*(1-fit)
 receiver.position.z+=.075*4*fit*(1-fit)
 receiver.rotation.z=1.21-1.39*ease((fit-.17)/.82)
 const anchor=cart.worldToLocal(receiver.localToWorld(vec(-.115,-.27,.117)))
 const plug=vec(.47,1.32,.097)
 // Keep the return loop behind the hand and to the left of the arm.
 cord.geometry.dispose()
 cord.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([
   plug, vec(.54,1.22,-.035), vec(.594,1.36,-.072),
   vec(anchor.x+.015-.154*fit,anchor.y-.185,anchor.z-.056),anchor]),32,.016,9)
 saddle.visible=receiver.visible
 const p=person.base.worldToLocal(handle.getWorldPosition(new T.Vector3()))
 const target=[...p.toArray(),-.375-.203*fit,1.362+.336*fit,.414+.11*fit]
 return mixPose(rest,target,grip,.10)
}
const rings=[0,1,2].map(i=>mesh(S,new T.TorusGeometry(1,.065,8,40,1.5),new T.MeshBasicMaterial({color:0xffe458}),1,2,.5))
const exclaim=group(S,-.42,2.85,.42)
box(exclaim,0,.16,0,.09,.27,.07,0xffcf21,.035,.15);ball(exclaim,0,-.046,0,.057,.057,.045,0xffcf21,.1)
exclaim.rotation.z=-.47
const crate=group(S,0,0,.35)
box(crate,0,0,0,1.14,.67,.78,0xb97342,.04,.03)
for(let x of [-.45,.45])box(crate,x,0,0,.096,.694,.82,0x79412c)
sign(crate,0,0,.401,.72,.19,'VIENNA')
// Time, subject x/y, working distance, lateral offset, elevation, roll.
const shots=[
[[0,-.8,2.13,3.64,-.87,.35,-.05],[.72,-.21,1.73,2.58,.23,.76,.035],[1.36,.02,1.53,3.4,.69,.44,0],[2.16,1.04,2.03,4.68,.44,.34,0],[2.85,1.04,2.16,3.98,.05,-.12,-.06],[3.26,1.1,2.27,3.25,-.2,0,0]],
[[3.26,-2.9,2.36,-.41,0,.16,0],[4.15,-2.9,2.24,1.28,0,.12,0],[4.93,-.966,2.04,4.38,-.37,.13,.02],[6.45,-.924,1.88,5.43,.68,.48,0],[7.56,-.22,1.59,7.55,1,1.06,0],[8.05,3.52,1.85,6,.73,.33,-.04],[8.66,5.086,1.74,9.57,.12,.41,0],[9.057,5.184,1.703,9.29,-.116,.545,0],[9.69,6.51,2.03,4.35,-.3,.08,.035],[10.18,6.4,2.22,3.44,-.6,.02,0]],
[[10.18,-1,2.15,4.04,.51,.35,0],[11.02,-1,1.96,4.87,-.08,.23,0],[11.66,0,1.47,3.62,-.39,.43,-.04],[12.54,0,1.48,2.57,.05,.18,0],[13.26,.27,1.57,3.71,.42,.59,0],[14.42,.48,1.87,5.32,.76,.38,0],[15.16,.705,2.23,3.06,.13,.32,-.06],[16.54,.95,2.09,4.16,-.51,.12,0],[16.88,-1,2.19,3.71,.08,.02,0],[17.86,-.96,2.19,3.65,.19,-.23,.03],[18.73,-.23,1.73,2.57,.35,.92,0],[19.31,.64,1.89,5.87,-.13,.2,0],[20.13,1.04,2.12,4.31,-.37,-.2,-.04],[20.63,1.02,2.14,4.03,-.13,.15,0],[21.19,.43,1.86,5.82,.31,.58,0],[22.49,.81,1.79,5.02,.58,.65,0],[23.58,0,1.65,7.75,.52,.73,0]],
[[23.58,-.965,2.06,4.37,-.75,.22,0],[24.31,-.22,1.8,7.86,.46,.4,0],[25.48,1,1.65,6.64,.7,.35,0],[26.32,1.03,2.14,4.54,.37,.05,0],[26.87,1.05,2.21,3.27,-.16,-.12,-.035],[27.49,.949,1.936,4.92,-.44,.23,0],[28.62,1.03,1.94,4.73,-.79,.19,0],[29.52,1.03,2.18,3.22,.03,-.25,.047],[30,1.03,2.2,3.61,.2,-.19,0]]]
function camera(){
 let keys=shots.filter(q=>q[0][0]<=t).at(-1),i=keys.findIndex(k=>k[0]>t),a=keys[i-1],b=keys[i],u=(t-a[0])/(b[0]-a[0])
 let [,x,y,d,side,up,roll]=a.map((v,j)=>v+(b[j]-v)*(.22*u+.78*ease(u)))
 y+=.033;let shake=pulse(2.48,3,.08)+pulse(19.88,20.57,.08)
 C.position.set(x+side+.017*shake*sin(t*94),y+up+.014*shake*sin(t*66),d)
 C.lookAt(x,y,t>=3.26&&t<4.94?-2.82*(1-ramp(4.15,4.94)):0)
 C.rotateZ(roll)
}

import timing from './timing.json'
function storyTime(realTime){
 let i=timing.real.findIndex(n=>n>realTime)
 if(i===0)return 0
 if(i<0)return 63.999
 return timing.keys[i-1]+(timing.keys[i]-timing.keys[i-1])*(realTime-timing.real[i-1])/(timing.real[i]-timing.real[i-1])
}
const paper=group(S,0,0,0)
const journal=paint(840,660,c=>{
 c.fillStyle='#fff4d1';c.fillRect(0,0,840,660);c.fillStyle='#161b30'
 c.font='bold 106px Georgia';c.textAlign='center';c.fillText('LE JOURNAL',420,108)
 c.fillRect(25,128,790,7);c.font='bold 26px Arial';c.fillText('PARIS     •     1909     •     CINQ CENTIMES',420,170)
 c.fillRect(25,186,790,3)
 for(let i=0;i<4;i++)for(let j=0;j<21;j++){
 if((i===1||i===2)&&j<14)continue
 c.fillRect(26+i*200,212+20*j,178-(j%5===4?63:0),8)}
 c.fillStyle='#b8cadf';c.fillRect(223,210,383,266);c.fillStyle='#434054'
 for(let i=0;i<15;i++)c.fillRect(224+i*25,412+28*sin(i*43),25,36)
 c.beginPath();c.moveTo(409,219);c.lineTo(368,399);c.lineTo(323,467);c.lineTo(376,467);c.quadraticCurveTo(410,379,452,467);c.lineTo(496,467);c.lineTo(448,399);c.closePath();c.fill()
 c.fillRect(370,337,76,11);c.fillRect(346,400,122,14)
})
box(paper,0,0,0,.838,.658,.022,0xffefca,.008,.02)
mesh(paper,new T.PlaneGeometry(.831,.653),new T.MeshBasicMaterial({map:journal}),0,0,.015)
const meter=group(S,1.04,3.27,.14)
box(meter,0,0,0,1.29,.29,.08,ink,.059)
const cells=Array.from({length:12},(_,i)=>box(meter,(i-5.5)*.098,0,.05,.075,.165,.034,new T.MeshBasicMaterial({color:i<6?0x61f2bf:i<9?0xffda42:0xff5039}),.012))
const board=group(S,30,0,0)
const deep=paint(768,1024,c=>{
 const g=c.createRadialGradient(384,450,0,384,512,493);g.addColorStop(0,'#3b6189');g.addColorStop(1,'#112143');c.fillStyle=g;c.fillRect(0,0,768,1024)
 c.fillStyle='#ffffff10';for(let i=0;i<1024;i+=32){c.fillRect(i,0,1,1024);c.fillRect(0,i,768,1)}
})
mesh(board,new T.PlaneGeometry(16,16),new T.MeshBasicMaterial({map:deep}),0,2,-2)
const model=group(board,0,2.91,0)
ball(model,0,0,0,1.01,.944,.27,0xffdaad,.045)
ball(model,-.36,-.12,.25,.075,.1,.034,ink)
curve(model,[[-.73,-.34,.19],[-.545,-.42,.25],[-.39,-.36,.27]],.036)
ball(model,.68,-.175,.261,.193,.24,.12,0xf7ae8f,.11)
curve(model,[[.59,-.17,.38],[.67,-.08,.38],[.77,-.14,.38],[.685,-.26,.38]],.022)
const brain=group(model,-.05,.375,.204)
for(let i=0;i<9;i++){
 const a=i*2*PI/9
 ball(brain,.465*cos(a),.18*sin(a),.025*sin(i),.236,.196,.154,0xff7493,.079)
}
ball(brain,0,0,.067,.45,.195,.13,0xff94a1,.041)
for(let i=-1;i<=1;i++)curve(brain,[[i*.24-.06,.088,.203],[i*.24+.04,.03,.204],[i*.24-.02,-.073,.204]],.017,0xb5456d)
const loop=new T.CatmullRomCurve3([[-.55,-.36,.38],[-.97,-.57,.4],[.14,-.73,.4],[.685,-.18,.48],[.48,.29,.47],[.04,.4,.49],[-.25,.07,.46],[-.55,-.36,.38]].map(p=>vec(...p)))
const lights=Array.from({length:26},()=>ball(model,0,0,0,.038,.038,.038,new T.MeshBasicMaterial({color:0xffe542})))
const gauges=group(board,0,1.22,0)
const bars=['NOISE','VOICE'].map((name,i)=>{
 const x=i?.52:-.52
 sign(gauges,x,-.063,.12,.89,.223,name,i?'#49edc0':'#ffc44b')
 return Array.from({length:9},(_,j)=>box(gauges,x,.16+j*.089,0,.761,.065,.09,new T.MeshBasicMaterial({color:i?0x49edc0:0xffc44b}),.012))
})
const sound=[0,1,2].map(i=>mesh(board,new T.TorusGeometry(.28,.024,7,48,1.85),new T.MeshBasicMaterial({color:0xffcb4a}),1.32,2.77,.33))
const mute=group(board,.68,2.745,.43)
mesh(mute,new T.TorusGeometry(.232,.037,12,40),new T.MeshBasicMaterial({color:0xf13245}),0,0,0)
rod(mute,[-.16,-.16,0],[.16,.16,0],.033,red)
function explain(){
 const blocked=pulse(51.45,54.8,.19),up=pulse(49.05,51.22,.51)+pulse(55.14,58.85,.56)
 gauges.visible=t>=47.85;mute.visible=blocked>.2
 model.position.y=2.647+.352*ramp(47.55,48.24)
 brain.scale.setScalar(.77+.23*ramp(44.23,44.81)+.042*sin(12*t))
 lights.forEach((b,i)=>{b.visible=t>45.11&&i/26<ramp(45.11,46.6);b.position.copy(loop.getPointAt((i/26+t*.31)%1));b.scale.setScalar(.035+.009*sin(23*t+i*.6))})
 sound.forEach((b,i)=>{b.visible=t>48.74; b.rotation.z=PI-.925; b.position.x=1.52-((t*1.89+i/3)%1)*.49;b.position.y=model.position.y-.19})
 bars.forEach((a,i)=>a.forEach((b,j)=>{b.visible=j<Math.round((i?3:1)+.5*sin(t*13)+5*(i?up:up+blocked))}))
 C.position.set(30+.31*cos(t*1.7),2.47+.14*sin(t*1.4),5.72+1.23*ramp(47,48)-.52*ramp(56.45,58.97))
 C.lookAt(30,2.61-.29*ramp(47.3,48),0)
}
shots.push(
 [[30,-.76,1.92,4.31,-.57,.47,0],[30.87,-.04,1.78,5.89,.45,.74,0],[31.56,.82,1.71,4.62,.28,.76,-.04]],
 [[31.56,-1.03,2.11,3.99,.21,.03,0],[32.63,-.78,1.95,4.81,.51,.29,.01],[33.13,1.01,2,5.06,.12,.33,0],[34.78,1.03,2.31,4.87,-.29,.08,-.035],[35.67,-.24,1.74,2.48,.31,.81,.03],[36.1,-.23,1.71,2.72,.29,.69,0],[36.79,1.02,2.36,5.02,.31,.24,0],[37.93,1.04,2.49,4.13,-.19,.11,-.03],[38.68,.02,1.75,3.72,.54,.83,0],[39.23,1,2.16,5.94,-.18,.16,0],[40.32,1.05,2.22,3.93,.26,.13,.03],[41.34,1.04,2.23,3.44,-.18,.04,0],[42,1,2.14,4.43,.17,.16,0],[42.68,1.07,2.45,4.64,0,.04,.04],[43.6,1.04,2.39,3.34,.16,.06,0]],
 [[59.1,0,1.86,8.09,-.98,.55,.015],[60.12,-.97,2.11,4.31,-.11,.29,0],[61.62,-1,2.27,3.94,.44,.14,0],[62.22,-.9,2.16,4.33,.05,.1,0],[63.17,-.22,1.74,2.67,.27,.73,.02],[64,-.8,2.13,3.64,-.87,.35,-.05]])
function finale(){
 board.visible=t>=43.6&&t<59.1
 paper.visible=t<43.6;meter.visible=t>=32.87&&t<43.6
 if(board.visible){explain();return}
 demo.base.visible=false; patient.base.visible=true;patient.base.position.x=1.04
 const on=pulse(35.84,38.62,.06)+ramp(63.18,63.24),high=pulse(36.32,38.91,.42)
 const press=animateSwitch().reach
 machine.rotation.z=.018*on*sin(66*t);light.color.set(on>.4?0x50ff90:0xff493e)
 rings.forEach((o,i)=>{o.visible=on>.35;o.position.set(.1,1.57,.71);o.rotation.z=.22;o.scale.setScalar(.12+((t*2.3+i/3)%1)*.36)})
 const pass=ramp(30.16,31.52),drop=ramp(39.78,40.25)
 paper.position.set(-.61+1.65*pass,1.58+.28*sin(pass*PI)-.32*drop+.026*high*sin(29*t),.833)
 paper.rotation.set(-.245,.17-.38*pass,.031*sin(6*t)-.156*drop)
 const corner=(who,k)=>who.base.worldToLocal(paper.localToWorld(vec(k*.405,.017,.028)))
 const release=ramp(30.83,31.08)
 const hand=corner(doc,-1)
 const elbow=[.388+.24*pass,1.416+.278*pass,.712]
 const idle=[.224,1.32,.369,.427,1.34,.357]
 const prompt=pulse(31.56,32.62,.23)
 const offer=mixPose([...hand.toArray(),...elbow],idle,release,.1)
 const pose=mixPose(offer,[.66,2.04,.498,.512,1.74,.46],prompt,.17)
 doc.pose({face:prompt>.15?'delight':t>59?'grid':high>.3?'oops':'rest',turn:.13,yaw:.34-.36*ramp(59.1,60),left:akimbo(-1),right:pressPose(pose,press),lean:-.086*(1-release)-.051*press})
 const hold=ramp(30.40,30.83)
 const page=mixPose(akimbo(1),[...corner(patient,1).toArray(),.53*pass,1.37,.619],hold,.124)
 const stressed=t>42.39
 const speak=t>33&&t<39.9||t>40.04&&t<41.26
 receiver.visible=cord.visible=true
 patient.pose({face:stressed?'oops':high>.19?(sin(27*t)>-.35?'shout':'say'):speak?(sin(22*t)>.12?'say':'rest'):t>39?'sly':'rest',
  yaw:-.26+.263*hold-.26*drop,pitch:.263*hold-.27*drop-.207*high,tilt:.063*sin(4*t)*high-.11*drop,dy:.07*high,
  left:()=>holdReceiver(patient,akimbo(-1),ramp(31.66,32.68),ramp(31.6,31.96)),right:t>59?loose(1):page})
 cells.forEach((o,i)=>o.visible=i<Math.round(3+8*high+8*pulse(42.05,43.39,.18)+.66*sin(18*t)))
 camera()
}

function draw(time){
 t=storyTime(time)
 uniformTime.value=t
 if(t>=30){finale();gl.render(S,C);return}
 paper.visible=meter.visible=board.visible=false
 const man=t<3.26||t>=23.58?patient:demo;demo.base.visible=man===demo;patient.base.visible=man===patient
 let on=pulse(.68,3.04,.06)+pulse(14.06,16.33,.07)+pulse(18.8,20.86,.07)
 const {reach:push,depth}=animateSwitch()
 machine.rotation.z=.017*on*sin(t*67)
 const surprise=pulse(16.77,17.90,.238)
 const shrug=pulse(10.17,10.88,.235)+pulse(22.48,23.16,.224)
 const show=pulse(4.51,6.75,.417)
 const inspect=pulse(11.24,16.48,.3),home=pulse(23.5,25.15,.43)
 const doctorFace=surprise>.37?'oops':shrug>.28?'nervous':inspect||push>.06?'rest':t>5.76&&t<6.12?'delight':'grid'
 const beckon=pulse(23.51,24.7,.32)
 const present=[.796,2.049+.064*show*sin(8.7*t),.486,.564,1.802,.404]
 let near=mixPose([.268,1.264,.332,.431,1.35,.377],present,show,.202)
 near=mixPose(near,[.711,2.031,.474,.501,1.572,.405],shrug,.135)
 near=mixPose(near,[.733,2.128,.425,.525,1.75,.39],beckon,.194)
 near[4]+=.108*(4*show*(1-show)+4*beckon*(1-beckon))
 const other=mixPose(akimbo(-1),[-.74,1.951,.359,-.68,1.482,.293],shrug,.097)
 doc.pose({face:doctorFace,lean:-.046*inspect+.043*shrug+.042*show-.068*push,
  yaw:.26-.258*show-.26*shrug-.26*surprise-.16*home,pitch:.248*push+.108*inspect-.041*show,
  tilt:-.14*surprise-.06*show+.07*shrug,turn:.115-.109*show-.107*shrug-.10*surprise,
  left:other,right:()=>{
    const chin=doc.base.worldToLocal(doc.neck.localToWorld(vec(.119,-.464,.281)))
    const thinking=[...chin.toArray(),.504,1.384,.458]
    return pressPose(mixPose(near,thinking,surprise,.041),push)
  },dy:.058*surprise+.022*show-.028*depth})
 const yell=pulse(2.27,3.02,.17)+pulse(19.38,20.78,.24)
 const enter=t>=23.58&&t<25.35
 man.base.position.x=1.04+(enter?1.73*(1-ramp(23.78,25.25)):0)
 const step=(t-23.78)/1.47*4*PI,weight=pulse(23.78,25.06,.19)
 const brag=pulse(27.21,28.11,.25),point=pulse(28.57,29.4,.22),smirk=ramp(26.43,26.65)
 const carry=pulse(25.28,27.13,.24),listen=pulse(14.2,16.03,.21)
 const look=pulse(1.82,3.17,.22)+pulse(19.23,20.88,.22)+pulse(26.25,27.15,.25)
 const speaking=(t>.96&&t<3.04)||(t>18.47&&t<22.07)||(t>27.32&&t<29.49)
 const syllable=[1.05,1.32,1.72,2.03,2.45,2.75,18.58,19.02,19.35,19.72,19.94,20.43,20.81,21.39,21.72,27.35,27.68,27.94,28.26,28.67,28.88,29.2].some(a=>t>=a&&t<a+.16)
 const expression=t>16.21&&t<16.76?'smile':yell>.35?(t>20.34?'shout':'delight'):t>=29.40?'smile':smirk>.2?(t<27.3?'smile':brag>.38?'delight':syllable?'say':'sly'):t>25.22?'sly':listen>.5?(t>15.78?'rest':'oops'):speaking&&syllable?'say':t>20.9&&t<23.57?'nervous':t>15.47&&t<15.58?'blink':'rest'
 const fit=t<3.26?1:pulse(13.29,22.12,.67)
 const grip=t<3.26?1:pulse(12.99,22.81,.295)
 receiver.visible=cord.visible=t<3.26||t>=12.89&&t<23.58
 const stride=weight*cos(step)
 const settle=pulse(25.1,27.17,.315)
 const strut=k=>[k*.49-k*.166*stride, .952+.087*Math.abs(stride),.207-k*.147*stride,k*.475-k*.057*stride,1.323,.251-k*.094*stride]
 const restingLeft=[-.302,1.275,.302,-.464,1.401,.35]
 let left=mixPose(restingLeft,strut(-1),weight)
 const clearCart=ramp(24.45,24.86)*(1-ramp(25.12,25.4))
 left[1]+=.286*clearCart; left[2]+=.166*clearCart; left[4]+=.094*clearCart
 left=mixPose(left,[-.307,1.31,.303,-.516,1.393,.32],settle)
 left=mixPose(left,[-.735,2.152,.442,-.484,1.728,.434],brag,.215)
 const assert=pulse(26.24,29.98,.29)
 let right=mixPose(loose(1),strut(1),weight)
 right=mixPose(right,akimbo(1),assert,.025)
 right=mixPose(right,[.179,1.602,.369,.57,1.333,.325],point,.038)
 // The blue shirt reaches toward the sound. His free hand drops on "stopped".
 right=mixPose(right,[.18,1.489,.37,.561,1.274,.302],listen,.05)
 right=mixPose(right,[.731,2.052,.326,.708,1.596,.294],yell,.13)
 man.pose({face:expression,
  yaw:-.333+.34*look+.237*smirk+.238*carry*(1-look)-.24*smirk*look-.17*brag-.21*weight,turn:-.138-.28*weight+.12*smirk+.13*look,
  pitch:-.09*yell+.042*carry-.03*smirk,tilt:.037-.07*smirk+.096*brag+.027*yell*sin(32*t),
  lean:.062*weight-.048*brag+.02*carry-.048*yell,
  dy:.068*yell+.009*on*sin(t*38)+.045*weight*Math.abs(sin(step)),
  swing:.225*stride,lift:.18*weight*sin(step),
  left:()=>holdReceiver(man,left,fit,grip),right})
 others.forEach((o,i)=>{
   const h=pulse(7.61+i*.372,9.16+i*.236,.241)
   // Stagger the oaths with one hand held to the chest.
   const k=1
   const swear=mixPose(loose(k),oath(k),h,.106)
   const chest=mixPose(loose(-k),[-k*.151,1.56,.356,-k*.54,1.332,.36],h)
   o.pose({yaw:-.34+.31*h,turn:-.165+.14*h,tilt:(i===1?-.06:.08)*h,lean:.042*h,face:t>9.54?'smile':h>.5?'nervous':'rest',
    left:k===1?chest:swear,right:k===1?swear:chest,dy:.037*h})
 })
 light.color.set(on>.2?0x55ff88:0xff5140)
 crate.visible=t>10.98&&t<13.42
 crate.position.y=1.44+3.8*(1-ramp(10.98,11.54)+ramp(12.62,13.42))
 machine.visible=true
 exclaim.scale.setScalar(surprise)
 rings.forEach((o,i)=>{let f=(t*2.3+i/3)%1;o.visible=on>.3;o.scale.setScalar(.12+f*.36);o.position.set(.1,1.57,.71);o.rotation.z=.22})
 camera();gl.render(S,C)
}
function caption(c,time){
 const rim=c.createRadialGradient(540,920,240,540,920,1180)
 rim.addColorStop(0,'#1a134000');rim.addColorStop(1,'#19144c32')
 c.fillStyle=rim;c.fillRect(0,0,1080,1920)
 let i=words.findLastIndex(w=>w[0]<=time+.022)
 if(i<0)return
 let w=words[i][1]
 time=storyTime(time)
 if(time>43.61&&time<59.1){
   c.textAlign='center';c.font='900 57px Arial';c.fillStyle='#eaf9ff'
   c.fillText(time<48?'YOUR OWN VOICE':time<51.4?'SPEAKING OVER NOISE':time<54.9?'NO SOUND GETS THROUGH':'HIS VOICE GOES UP',540,288,945)
 }
 c.font='1000 79px "Arial Black", Arial';c.textAlign='center';c.lineJoin='round';c.lineWidth=18
 let y=time>=43.6&&time<59.1?1515:time>=30?1450:(time>1.768&&time<3.26||time>5.03&&time<6.53||time>19.6&&time<20.9||time>3.26&&time<4.55||time>11.25&&time<16.6||time>16.76&&time<18.36||time>27.25&&time<29.56?1378:1244)+5*clamp(1-(time-words[i][0])*18)
 c.strokeStyle='#181423';c.fillStyle='white'
 c.strokeText(w,540,y+4,924);c.fillText(w,540,y,924)
}
export default {fps:30,frames:timing.frames,setup(renderer){gl=renderer;return caption},draw}




