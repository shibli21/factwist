// V4 drawings and profiles from the 090 cast, adapted to the shared WebGPU stage.
import * as T from 'three'
import { canvasTex as paint } from '../../toy/mat.js'
import { makeActor } from '../core.js'
import { stickSkin } from './stick.js'
const PI=Math.PI, vec=(...a)=>new T.Vector3(...a)
function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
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
 return paint(1344,824,c=>{
  drawPortrait(c,role,expression)
  drawNape(c,role)
 })
}
// The second panel runs temple to temple around the back. Keep the sides
// in register with the fringe and let the hair taper above the collar.
function drawNape(c,role){
 c.setTransform(448/300,0,0,824/276,896,0)
 const {path,grad}=artwork(c)
 const senior=role==='senior',brown=role==='teal'
 const [l,r]=senior?[115,122]:brown?[134,146]:role==='blue'||role==='black'?[119,128]:[110,155]
 const hair=senior?['#b9a594','#86828e','#42465b']:brown?['#532819','#40251b','#23151b']:role==='copper'?['#925438','#562026','#311b21']:['#292832','#1b1926','#090816']
 c.fillStyle=senior?'#fff6e5':brown?'#fff2dc':'#fffefe'
 c.fillRect(0,0,300,276)
 const edge=`M0 ${l} Q14 129 24 160 L31 149 Q41 203 78 211 L73 202 Q108 227 163 221 L156 215 Q228 222 258 180 L256 191 Q274 176 280 149 L284 160 Q293 141 300 ${r}`
 path(edge+' V-1 H0 Z',grad(0,0,0,224,hair))
 path(edge,line,5)
 for(let i=0;i<9;i++){
  const x=40+i*27,y=74+9*Math.cos(i*.8)
  path(`M${x-10} ${y} q24 36 5 78 q12 -42 -5 -78`,senior?'#f4eeff52':'#ede3ff20')
 }
}
function drawPortrait(c,role,expression){
 const senior=role==='senior',brown=role==='teal',blue=role==='blue',black=role==='black'
 c.setTransform(896/300,0,0,824/276,0,0)
 c.save()
 c.beginPath();c.rect(0,0,300,276);c.clip()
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
 const resolve=expression==='resolve',grin=expression==='smile', shout=expression==='shout',sing=expression==='say'
 let x=senior?148:146,y=senior?139:brown?147:134
 c.save();c.translate(x,y)
 for(let k of [-1,1]){
  c.save();c.translate(k*(senior?38:34),0)
  if(senior||sly||nervous||oops||resolve){
   if(resolve)c.rotate(-.32*k)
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
 if(resolve){
  path('M-29 50 Q-5 30 32 45 L27 63 Q-9 53 -29 64 Z')
  path('M-23 52 Q-1 37 25 48 L22 56 Q-7 49 -23 58 Z','#fff9ed')
 }else if(expression==='grid'){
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
 c.restore()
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
 const longitude=h?g.attributes.uv.clone():null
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
 // Give the back its own UVs so the eyes and tie only appear on the front.
 const flat=g.toNonIndexed()
 const {position,uv}=flat.attributes
 for(let i=0;i<position.count;i+=3){
   const rear=position.getZ(i)+position.getZ(i+1)+position.getZ(i+2)<0
   for(let j=i;j<i+3;j++){
     if(!h){if(rear)uv.setXY(j,.035,.35);continue}
     const a=longitude.getX(g.index.getX(j))
     uv.setX(j,rear?(2.004+.992*(1.5-2*a))/3:Math.max(.002,Math.min(.998,uv.getX(j)))*2/3)
   }
 }
 g.dispose()
 return flat
}

const expressions={resolve:'resolve',calm:'rest',deadpan:'rest',smug:'sly',stern:'sly',angry:'grid',shock:'oops',
 wide:'oops',happy:'grid',laugh:'delight',worried:'nervous',sad:'nervous',talk:'say',think:'sly',whistle:'smile'}
const colors={senior:'#12264d',blue:'#409afa',teal:'#03ad99',black:'#66c177',copper:'#ba63d6',specs:'#ffe343'}
export const RICKS_ROLES=Object.keys(colors)

export function makeRicksActor({role='blue',shirt=colors[role],...options}={}){
 if(!Object.hasOwn(colors,role))throw new Error('Unknown Ricks role '+role)
 const senior=role==='senior',width=senior?.35:.31
 const style={
   shoulder:[senior?.286:.254,.68,.069],width,
   torso(d){const g=surface(false,role);return g.scale(width*d,.447*d,width*d).translate(0,.426*d,0)},
   costume:()=>wardrobe(role,shirt),
   head(r){return surface(true,role).scale(r,.92*r,r)},
   portrait:()=>portrait(role,'rest'),
   animate(mesh){
     const tex=mesh.material.uniforms.uMap.value
     const ctx=tex.image.getContext('2d')
     let previous='rest'
     return (name,blink,look)=>{
       const expr=blink?'blink':expressions[name]||'rest'
       if(previous!==expr){
         ctx.save()
         drawPortrait(ctx,role,expr)
         ctx.restore()
         tex.needsUpdate=true
         previous=expr
       }
       mesh.rotation.set(Math.max(-.13,Math.min(.13,look[1])),Math.max(-.23,Math.min(.23,look[0])),0)
     }
   }
 }
 return makeActor(stickSkin({shoes:false,sleeves:false,...options},style))
}

