import * as THREE from 'three';
import { G, M, at, pipe, cyl, rbox, crate, plankTex } from '@kit/toy/parts.js';
import { matte, paint, mapped, glow, brass, canvasTex } from '@kit/toy/mat.js';
import { MOOD } from '@kit/toy/env.js';
import { makeCast, makeRicksActor } from '@kit/actor';
import { beaver } from './beaver.js';

const tau = Math.PI*2;
const block=(g,x,y,z,w,h,d,mat,r=.02)=> {
  const obj=M(rbox(w,h,d,r,2),mat,{at:[x,y,z]});
  g.add(obj);
  return obj;
};
const ball=(g,x,y,z,w,h,d,mat)=> {
  const obj=M(new THREE.SphereGeometry(1,20,12),mat,{at:[x,y,z],scale:[w,h,d]});
  g.add(obj);
  return obj;
};
const rope=(g,points,r,mat)=>g.add(M(pipe(points,r,6,points.length*2),mat));
function pack(){
  const g=G();
  block(g,0,.27,0,1.06,.54,.74,matte('#557048'),.14);
  block(g,0,.32,.32,.95,.34,.18,matte('#77874a'),.08);
  for(const x of [-.32,.32]){
    block(g,x,.28,0,.104,.568,.86,matte('#e4bc71'),.043);
    block(g,x,.23,.435,.125,.106,.03,brass());
    block(g,x,.23,.455,.078,.053,.012,matte('#4a3622'));
  }
  const badge=canvasTex(256,256,c=>{
    c.fillStyle='#263d3a';c.fillRect(0,0,256,256);
    c.fillStyle=c.strokeStyle='#fff4d5';c.lineWidth=8;
    c.beginPath(); c.arc(128,115,94,Math.PI,tau);c.fill();
    for(const x of [38,95,161,218]){c.beginPath();c.moveTo(x,110);c.lineTo(128,211);c.stroke();}
    c.fillRect(99,201,58,38);
  });
  g.add(M(new THREE.PlaneGeometry(.245,.245),mapped(badge),{at:[0,.317,.414]}));
  rope(g,[[-.195,.51,0],[-.165,.675,0],[.165,.675,0],[.195,.51,0]],.029,matte('#362821'));
  return g;
}

function wicker(){
  const g=G(), hole=G(), honey=matte('#e89b39'), light=matte('#ffcf69'), dark=matte('#904221');
  g.add(hole);
  g.add(M(cyl(.55,.055,36),dark,{at:[0,.028,0]}));
  for(let i=0;i<24;i++){
    const a=(i+.5)*tau/24;
    rope(Math.cos(a)>.8661?hole:g,[[.51*Math.sin(a),.01,.51*Math.cos(a)],[.59*Math.sin(a),.56,.59*Math.cos(a)]],.023,dark);
  }
  for(let j=0;j<10;j++){
    for (const [part,start,n] of [[g,4,40],[hole,-4,8]]){
      const points=[];
      for(let i=start;i<=start+n;i++){
        const a=i*tau/48, r=.52+j*.008+.016*Math.sin(12*a+j*Math.PI);
        points.push([Math.sin(a)*r,.07+j*.05,Math.cos(a)*r]);
      }
      rope(part,points,j===9?.038:.027,j%2?honey:light);
    }
  }
  const animal=at(beaver(),0,.055,.125);
  g.add(animal);
  const chips=Array.from({length:17},(_,i)=>block(g,0,0,0,.043,.077,.028,i%2?honey:light,.006));
  return {g,animal,hole,chips};
}
export function buildWorkshop(C){
  const g=G(), cast=makeCast(g), timber=matte('#69321d'), blue=matte('#175865'), cream=matte('#f5d08b');
  block(g,0,-.09,0,17,.18,12,mapped(plankTex('#94532c',12,24)));
  block(g,0,2.3,-3.15,17,6,.18,blue);
  for(let i=-4;i<=4;i++)block(g,i*1.72,2.25,-3,.14,5,.2,timber);
  for (const x of [-3.45,0,3.45]){
    block(g,x,1.95,-2.88,1.45,1.88,.11,timber);
    block(g,x,1.95,-2.81,1.32,1.74,.042,glow('#94eaff',1.38));
    block(g,x,1.95,-2.76,.06,1.77,.05,timber);
    for(const y of [1.56,2.25])block(g,x,y,-2.76,1.36,.06,.05,timber);
  }
  for (const x of [-1.72,1.72]){
    for(const y of [.28,1.06,1.84,2.62]){
      block(g,x,y,-2.47,1.64,.08,.8,timber);
      for(const side of [-1,1]){
        if(y<1.2)g.add(at(crate(.65,7),x+side*.374,y+.04,-2.47));
        else for(let i=0;i<3;i++)g.add(M(cyl(.105,.31,18),paint(['#c03016','#eab71e','#259080'][i]),{at:[x+side*(.12+.235*i),y+.195,-2.47]}));
      }
    }
    g.add(M(cyl(.012,2),timber,{at:[x,3.91,-1]}),M(cyl(.31,.24,24,.11),paint('#ce4023'),{at:[x,2.85,-1]}));
    ball(g,x,2.73,-1,.14,.115,.14,glow('#ffc449',5));
  }
  const desk=G();g.add(desk);block(desk,.7,.72,.6,1.86,.14,1.54,mapped(plankTex('#c17a43',7,5)));
  for(const x of [-.06,1.46])for (const z of [.02,1.18])block(desk,x,.325,z,.135,.65,.135,timber);
  const packs=G(pack(),at(pack(),.08,.57,-.05,-.15));
  g.add(at(packs,.64,.79,.58,-.13));
  const basket=wicker();basket.g.userData.floats=true;
  g.add(at(basket.g,.64,.79,.58));
  const hero=cast.add('Heter',makeRicksActor({role:'specs',shirt:'#4b963b'}),{at:[-.74,0,-.02],yaw:.32});
  hero.at(C.elmo).face('smug').handsOnHips({dur:C.chutes-C.elmo});
  hero.at(C.chutes).lookAt([.63,1.29,.54],{dur:C.once-C.chutes}).point([.63,1.29,.54]);
  hero.at(C.once).face('worried').strokeChin(1.3);
  hero.at(C.once+.52*(C.idea-C.once)).shrug().gag('sweat');
  hero.at(C.idea).face('happy').gag('alert').point([.63,1.38,.54]);
  hero.at(C.chew).lookAt([.63,1.38,.54],{dur:C.until-C.chew}).nod();
  hero.at(C.until-.1).face('shock').gag('pale').gag('sweat').gasp();

  // The imagined failure travels with the falling basket. Clouds stream up past it.
  const air=G(), canopy=G();
  g.add(at(air,24,0,0));
  air.add(canopy);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    canopy.add(M(new THREE.SphereGeometry(1.56,8,14,a,tau/12,0,1.5),matte(i%2?'#ff5a26':'#fff1ca',.7,{side:THREE.DoubleSide}),{at:[0,2.38,0],scale:[1,.73,1]}));
    if(Math.sin(a)<.6)rope(canopy,[[-.54*Math.cos(a),.43,.54*Math.sin(a)],[-1.55*Math.cos(a),2.46,1.55*Math.sin(a)]],.011,cream);
  }
  const clouds=Array.from({length:16},(_,i)=>{
    const cl=G();
    for(let k=0;k<5;k++)ball(cl,k*.62,Math.sin(k*2+i)*.27,0,1.03,.58,.74,matte('#ffffff'));
    g.add(at(cl,24+(i%2?1:-1)*(1.9+i%4)-1,0,-3-i%5));
    return cl;
  });
  const drop=C.until+.31*(C.instead-C.until), bite=drop+.48*(C.instead-drop);
  const shot=(name,from,to,pos,look,end,join='fly',mood=MOOD.R_ROOM)=>({
    name:'Workshop '+name,from,to,in:join,w:.29,shadow:13,mood:mood===MOOD.R_DAY?{...mood,gnd:"#a5d6fe"}:mood,pos,look:[look,end],fov:[42,36],focusOn:end,K:43,band:.065,pace:'push'
  });
  const shots=[
    shot('the inventor',C.elmo,C.chutes,[[-2.1,1.02,5.37],[-.33,1.54,3.92]],[-.45,1.13,0],[-.74,1.36,0],'cut'),
    shot('surplus',C.chutes,C.once,[[1.95,2.5,4.47],[.1,1.54,3.99]],[.64,1.33,.58],[.64,1.27,.58]),
    shot('who opens it',C.once,C.idea,[[-2.56,1.91,4.66],[-.47,1.43,3.94]],[-.37,1.11,0],[-.74,1.45,0]),
    shot('woven willow',C.idea,C.chew,[[-.93,2.55,4.81],[1.96,2.28,3.72]],[.29,1.24,.47],[.64,1.29,.58]),
    shot('teeth',C.chew,C.until,[[1.32,1.91,3.39],[.45,1.55,2.68]],[.64,1.43,.73],[.64,1.39,.77]),
    shot('realization',C.until,drop,[[-1.08,1.48,4.63],[-.65,1.48,3.85]],[-.74,1.48,0],[-.74,1.48,0],'cut'),
    shot('too soon',drop,bite,[[21.46,1.01,8.33],[24.8,1.2,4.92]],[24,1.52,0],[24,.94,0],'flash',MOOD.R_DAY),
    shot('escape',bite,C.instead,[[24.46,1.04,3.21],[23.17,.01,3.91]],[24,.58,.12],[24,.32,1.18],'fly',MOOD.R_DAY),
  ];
  return {g,cast,shots,update(t){
    cast.update(t);
    packs.visible=t<C.idea;
    basket.g.visible=t>=C.idea;
    const flying=t>=drop, dt=t-bite;
    const chew=t>=C.chew&&t<C.until||flying&&dt<.28;
    basket.animal.animate(t,chew?'gnaw':flying?'shock':'idle');
    basket.g.position.set(flying?24:.64,flying?.07*Math.sin(t*5):.79,flying?0:.58);
    basket.g.rotation.z=air.rotation.z=flying?.084*Math.sin(t*4):0;
    air.position.y=flying?basket.g.position.y:0;
    basket.hole.visible=dt<.18;
    const escape=Math.min(1,Math.max(0,(dt-.22)/.56));
    basket.animal.position.set(0,.055+.09*Math.sin(escape*Math.PI)-.26*escape**2,.125+.64*escape);
    basket.animal.rotation.x=escape*.91;
    basket.chips.forEach((p,i)=>{
      p.visible=chew||dt>=.28&&dt<.58;
      const u=((t*2.2+i*.281)%1);
      p.position.set((i%2?-1:1)*u*(.25+i*.029),.49+u*(.41+i*.032)-u*u*.91,.59+u*.29);
      p.rotation.z=i+u*6;
    });
    clouds.forEach((cl,i)=>{cl.position.y=((t*4.1+i*3.7)%17)-7;});
  }};
}


