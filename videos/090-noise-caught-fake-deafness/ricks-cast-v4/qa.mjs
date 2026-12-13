import fs from 'node:fs'
globalThis.Path2D=class {}
const ctx=new Proxy({},{get:()=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const mod=fs.readFileSync('video.js','utf8').replace("from 'three'","from '../../../engine/node_modules/three/build/three.module.js'").replace("three/addons/","../../../engine/node_modules/three/examples/jsm/").replace("gl.render(S,C)","C.updateMatrixWorld();audit(man,grip,push)").replace("export default {fps", "const video={fps")
const check=`
const hits={},record=(k,v)=>{let r=hits[k]||={worst:0,time:0,frames:new Set()};if(v>r.worst){r.worst=v;r.time=t};r.frames.add(Math.round(t*30))}
let presses=0,holds=0,error=0
function audit(man,grip,push){
 let box=new T.Box3(vec(-.47,1.10,.06),vec(.47,1.62,.64))
 let table=new T.Box3(vec(-.625,.987,-.03),vec(.625,1.093,.73))
 let crateBox=new T.Box3().setFromCenterAndSize(crate.position,vec(1.14,.67,.78))
 const validate=(id,p,r)=>{
   for(const [tag,o] of [['unit',box],['table',table],['crate',crateBox]]){
    if(tag==='crate'&&!crate.visible)continue
    const diff=r-o.distanceToPoint(p)
    if(diff>.005)record(id+tag,diff)
   }
 }
 for(let [id,p] of [['D',doc],['M',man]]){
  for(let i=0;i<2;i++){
    let tip=p.hands[i].getWorldPosition(vec(0,0,0))
    const head=p.neck.getWorldPosition(vec(0,0,0))
    const facecheck=(point,r,name)=>{
      const q=p.neck.worldToLocal(point.clone())
      q.x/=.555;q.y/=.504;q.z/=.478
      const e=(1-q.length())*.504+r
      if(e>.015)record(id+i+name+'head',e)
    }
    facecheck(tip,.072,'palm')
    validate(id+i+'hand',tip,.072)
    const m=p.arms[i]
    m.updateWorldMatrix(true,false)
    for(let j=0;j<25;j++){let pt=m.geometry.parameters.path.getPoint(j/24).applyMatrix4(m.matrixWorld);validate(id+i+'arm',pt,.0315);facecheck(pt,.0315,'arm')}
    if(i===1&&p===doc&&push===1){
      presses++
      error=Math.max(error,tip.distanceTo(button.localToWorld(vec(0,.1435,0))))
    }
    if(i===0&&p===man&&grip===1){
      holds++
      error=Math.max(error,tip.distanceTo(handle.getWorldPosition(vec(0,0,0))))
    }
  }
 }
}
for(let j=0;j<900;j++)draw(j/30)
console.log({presses,holds,error})
for(let [k,v] of Object.entries(hits))console.log(k,v.worst.toFixed(3),v.time.toFixed(3),v.frames.size,[...v.frames].slice(0,20).join(','))
`
const tmp='qa-model.mjs'
fs.writeFileSync(tmp,mod+check)
await import('./qa-model.mjs')
