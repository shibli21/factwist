import {T,G,group,box,rod,disc,ball,ring,gear,candle,plate,link,actor,makeCast,gold,trim,onyx,walnut,peacock,red,ivory,ink,cherry,room,paint,glow,shot,ramp,mix,pi,W,C} from '../art.js';
import {chessman} from '../chess.js';

const insideLight={...room,charShadow:[.94,.918,.885]};
function works(s){
 const wheels=[];
 box(s,0,.73,-1.4,18,12,.18,ink);
 for(let j=-9;j<=9;j++){
   box(s,j*.29,.8,-1.21,.265,2.01,.075,peacock);
   rod(s,j*.29,.8,-1.07,.016,2,walnut)
 }
 for(const d of [-1,1]){
  const y=.84+d*1.04;
  box(s,0,y,0,5,.199,2.2,walnut,.036);
  box(s,0,y+.074*d,1.11,5.05,.039,.037,gold);
  box(s,0,y-.069*d,1.11,5,.031,.035,gold);
  box(s,2.39*d,.84,0,.167,2,2.2,walnut);
  rod(s,2.32*d,.84,1.05,.066,2,gold);
  for(const [x,b,r,n] of [[1.75,.99,.682,22],[.68,.55,.498,16],[.97,1.28,.31,10],[2.18,.167,.29,10]]){
   wheels.push([gear(s,d*x,b,-.82,r,n,n===16?trim:gold),d*(n===22?1:-22/n)])
  }
 }
 for(const y of [-.62,-1.22,2.3,3.12])for(let j=-6;j<=6;j++){
   const d=group(s,j*.8,y,-.5);
   box(d,0,0,0,.792,.78,1.82,walnut);
   box(d,0,0,.914,.717,.716,.021,onyx);
   ring(d,0,0,.957,.245,.018,gold);
   disc(d,0,0,.934,.073,.061,trim);
 }
 for(const z of [-.29,.331]){
   box(s,0,-.057,z,4.7,.09,.101,gold);
   box(s,0,-.014,z,4.7,.025,.088,onyx);
 }
 return t=>wheels.forEach(([k,v])=>k.rotation.z=v*t*.195)
}
function replica(h){
 const b=group(h,-.108,.598,.601);
 box(b,0,0,0,.627,.05,.582,walnut,.012);
 box(b,0,-.009,0,.634,.023,.592,gold);
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=(j-3.5)*.069,z=(i-3.5)*.069;
   box(b,x,.029,z,.069,.013,.069,(j+i)%2?peacock:ivory);
   if(i<2||i>5){
    const p=chessman(b,i===1||i===6?'P':'RNBQKBNR'[j],i<2);
    p.position.set(x,.036,z);p.scale.setScalar(.38);
    if(j===2&&i===1)p.position.z+=.069;
    if(j===3&&i===6)p.position.z-=.138;
    if(j===1&&i===1)p.position.z+=.138;
    if(j===4&&i===7)b.userData.queen=p
   }
 }
 return b.userData.queen
}
export function buildInside(){
 const g=G(),s=group(g),spin=works(s),sled=group(s),cast=makeCast(sled);
 const man=actor(cast,'player in the cabinet','specs',0,0);
 const wheels=[];
 box(sled,0,.14,.115,1.048,.077,.929,walnut,.025);
 box(sled,0,.136,.119,1.057,.028,.939,gold);
 for(const d of [-1,1]){
   for(const z of [-.29,.331]){
    const k=group(sled,.409*d,.088,z);wheels.push(k);
    disc(k,0,0,0,.088,.111,onyx);ring(k,0,0,.059,.067,.011,gold);
    box(k,0,0,.067,.107,.022,.017,trim)
   }
   rod(sled,.257*d,.272,-.049,.035,.212,gold);
   rod(sled,-.111+.28*d,.376,.524,.024,.431,gold);
 }
 box(sled,0,.346,-.023,.675,.053,.448,walnut,.019);
 box(sled,0,.405,-.023,.653,.09,.427,red,.04);
 box(sled,0,.659,-.262,.657,.551,.102,walnut,.033);
 box(sled,0,.665,-.203,.598,.483,.042,red,.021);
 const q=replica(sled);
 const fire=candle(sled,-.472,.169,.248,.57);
 const pivot=new T.Vector3(.389,.519,.39);
 rod(sled,.389,.344,.39,.07,.34,onyx);
 disc(sled,...pivot.toArray(),.082,.083,gold);
 const lever=link(sled,.03,gold),knob=ball(sled,0,0,0,.076,.076,.076,cherry);
 const handle=t=>{const a=-.53+1.23*ramp(t,46.03,46.59);
   return [.389+.3*Math.sin(a),.519+.3*Math.cos(a),.39]};
 man.at(0).sit({seat:.45,feetY:.182,blend:.1});
 man.at(30).face('think').lookAt([-.33,1.15,1.49],{dur:2.26});
 man.at(32.44).face('shock').lookAt([.45,1.19,1.47],{dur:1.44});
 man.at(34.03).face('worried').lookAt([-.39,1.14,1.5],{dur:1.53});
 man.at(35.62).face('wide').lookAt([.46,1.21,1.59],{dur:1.29});
 man.at(36.85).face('smug').nod();
 man.at(45.27).face('think').lookAt([.38,.81,1.22],{dur:1.72});
 man.at(45.31).reach(t=>{const [x,y,z]=handle(t);return [x,y+.04,z-.086]},{hand:'L',hold:1.9});
 man.at(50.16).face('think').strokeChin(1.64);
 man.at(51.91).face('smug').nod(2);
 man.at(53.69).face('happy').wave({hand:'R',dur:1.86});
 const shots=[
 shot('The player rides his bench out of the light and back again','slide','magnet',[
 [C.slide,[.18,.89,7.04],[.37,.83,.25],49],
 [31.91,[1.63,1.18,4.13],[.959,.91,.04],44],
 [33.4,[-.16,.562,5.25],[-.713,.631,.201],46],
 [34.72,[-1.719,1.088,4.94],[-.933,.883,.099],46],
 [36.66,[.643,1.22,4.92],[.921,.869,.132],45],
 [C.magnet,[1.44,1.027,3.98],[.999,.916,.169],43]],insideLight,{subject:sled,carry:[.74,.18,.2,.17,.22,.76]}),
 shot('His hand sweeps the control','lever','mate',[
 [C.lever,[1.761,.844,3.85],[1.208,.772,.328],43],
 [46.35,[2.03,1.143,3.16],[1.366,.732,.324],42],
 [C.mate,[1.883,1.227,3.71],[1.372,.805,.28],43]],insideLight,{subject:sled,carry:[.84,.22,.78]}),
 shot('Pull back from the clockwork. Let the intelligence take a bow','truth','end',[
 [C.truth,[-1.31,.388,4.67],[-.32,.778,.203],46],
 [51.98,[-.74,.762,5.83],[-.07,.848,.128],47],
 [53.84,[.519,1.257,4.06],[.026,.936,.123],44],
 [C.end,[.081,1.056,3.46],[-.076,.991,.112],44]],insideLight,{subject:sled,carry:[.79,.21,.25,.88]})];
 return {g,cast,shots,update(t){
   sled.position.x=.985-1.97*(ramp(t,32.03,33.63)-ramp(t,34.99,36.56))-.985*ramp(t,47.3,50.1);
   wheels.forEach(o=>o.rotation.z=-sled.position.x/.088);
   knob.position.set(...handle(t));lever(pivot,knob.position);
   const u=ramp(t,46.02,46.65);q.position.set(.0345-.276*u,.036+.099*Math.sin(pi*u),.2415-.276*u);
   spin(t);fire(t);cast.update(t)
 }}
}
