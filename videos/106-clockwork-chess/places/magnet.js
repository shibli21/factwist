import {G,group,box,rod,disc,ball,ring,gear,plate,gold,trim,onyx,walnut,peacock,red,ivory,ink,cherry,room,paint,glow,shot,ramp,pi,C} from '../art.js';
import {chessman} from '../chess.js';
export function buildMagnet(){
 const g=G(),s=group(g),piece=chessman(s,'P',true),mag=group(s);
 const blue=paint('#205bcd'),metal=paint('#bbd1d7'),hot=glow('#ffbe28',1.8);
 piece.scale.setScalar(4.85);
 box(s,0,.013,-2.84,17,16,.37,ink);
 const wheels=[],pointers=[];
 for(let d=-5;d<=5;d++){
  const x=d*.83;
  box(s,x,0,-2.491,.792,6,.037,peacock);
  rod(s,x,0,-2.41,.027,5.08,gold);
  wheels.push(gear(s,x*1.45,-2.37,-1.729,.76,20,d%2?trim:gold));
  for(let j=0;j<3;j++){
   box(s,x,-.039,-j*.83,.828,.078,.83,(d+j)%2?ivory:peacock,.009);
   if(j===2&&Math.abs(d)===2){
    const m=chessman(s,'PRBPN'[d+2],false);m.scale.setScalar(4.38);m.position.set(x,0,-j*.83)
   }
  }
  const name=d>=-1&&d<3?'g'+(d+3):'';
  if(name)plate(s,x,-.137,.422,.283,.113,name,'#16293c','#ffd980',false);
  const a=group(s,x,-.23,.063);
  rod(a,0,-.05,0,.049,.109,gold);rod(a,0,-.106,0,.081,.041,gold);
  const wire=rod(a,0,0,0,.019,1,ivory),button=group(a);
  rod(button,0,.046,0,.077,.109,metal,.054);
  rod(button,0,-.013,0,.153,.067,metal);
  rod(button,0,-.061,0,.136,.034,onyx);
  disc(button,0,-.009,.153,.043,.011,cherry);
  const rim=rod(button,0,-.048,0,.159,.039,hot);
  pointers.push({d,button,wire,rim});
 }
 box(s,0,-.144,-.831,9.144,.134,2.49,walnut);
 for(const h of [-.081,-.214])box(s,0,h,.411,9.16,.017,.017,gold);
 // The base separates briefly in an exploded view, then snaps back together.
 for(const d of [-1,1]){
  box(mag,d*.117,.091,0,.234,.182,.327,d<0?cherry:blue,.022);
  plate(mag,d*.117,.091,.165,.171,.145,d<0?'N':'S',d<0?'#db2920':'#2054ba','#fffdef',false)
 }
 for(let i=0;i<2;i++){const r=ring(mag,0,i*.181,0,.256,.012,gold);r.rotation.x=pi/2}
 const shots=[shot('Explode a pawn, ride with it to g4, dip below to the rising indicator','magnet','lever',[
 [C.magnet,[-1.83,1.24,3.627],[-.733,.155,.021],44],
 [38.89,[-.31,.634,2.579],[-.839,.33,.073],43],
 [40.35,[-.774,.396,2.526],[-.82,.291,.046],42],
 [41.47,[-1.28,.263,2.757],[-.794,.193,.038],45],
 [42.6,[.226,-.11,4.63],[.231,-.115,.105],47],
 [43.67,[1.18,-.945,3.74],[.694,-.54,.068],44],
 [44.54,[.342,-1.112,4.31],[.152,-.58,.083],46],
 [C.lever,[-.798,-1.134,5.32],[.019,-.393,.111],46]],room,{subject:s,carry:[.73,.18,.19,.19,.22,.17,.2,.7]})];
 return {g,shots,update(t){
  const v=ramp(t,41.97,42.87),split=ramp(t,39.09,40.15)-ramp(t,40.89,41.64);
  const x=-.83+1.66*v,y=.381*Math.sin(v*pi);
  piece.position.set(x,y+.53*split,0);mag.position.set(x,y+.161*split,0);mag.scale.y=split;mag.visible=split>.002;
  for(const {d,button,wire,rim} of pointers){
    const a=d===-1?1-ramp(t,42,42.35):d===1?ramp(t,42.57,42.88):0;
    const len=.685-.452*a;
    button.position.y=-len;wire.scale.y=len;wire.position.y=-len*.5;rim.visible=a>.5;
  }
  wheels.forEach((o,i)=>o.rotation.z=t*(i%2?.32:-.32))
 }}
}
