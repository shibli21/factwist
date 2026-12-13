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
const clamp=x=>Math.min(1,Math.max(0,x));
function surplusStamp(top){
  const paper=matte('#ffdf92');
  const tag=at(G(),0,.292,.48,.055);
  tag.rotation.z=.093;
  top.add(tag);
  block(tag,0,0,0,.993,.311,.022,paper);
  const ink=canvasTex(800,240,c=>{
    c.fillStyle='#ffe7ac';c.fillRect(0,0,800,240);
    c.fillStyle=c.strokeStyle='#a5160e';c.lineWidth=13;
    c.strokeRect(17,17,766,206);
    c.font='900 146px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillText('SURPLUS',400,131,712);
    for(let j=0;j<350;j++){
      c.fillStyle='#ffe7ac';c.fillRect(800*((j*.623)%1),240*((j*.4187)%1),j%5+1,j%4+1);
    }
  });
  const word=M(new THREE.PlaneGeometry(.971,.293),mapped(ink),{at:[0,0,.012]});
  const stamp=G();tag.add(word,stamp);
  block(stamp,0,0,.04,.992,.31,.052,matte('#311721'));
  block(stamp,0,0,.106,1.03,.34,.092,paint('#c12515'));
  block(stamp,0,0,.164,.97,.305,.027,brass());
  stamp.add(M(cyl(.077,.243),paint('#632721'),{at:[0,0,.28],rot:[Math.PI*.5,0,0]}));
  ball(stamp,0,0,.421,.175,.127,.127,paint('#cf3619'));
  return (dt)=>{
    word.visible=dt>=0;
    stamp.visible=dt>=-.24&&dt<.35;
    const d=clamp(Math.max(-dt/.24,(dt-.065)/.285))**2;
    stamp.position.set(1.56*d,-.7*d,1.47*d);
    stamp.rotation.y=d*.62;
    tag.rotation.z=.093+(dt<0?0:.066*Math.sin(37*dt)*Math.exp(-7*dt));
  };
}
function thought(g){
  const cloud=at(G(),-.84,2.31,.17);
  cloud.userData.floats=true;g.add(cloud);
  const fill=glow('#fff6db',1.02), outline=matte('#251924');
  for (const [x,y,r] of [[-.42,-.41,.043],[-.36,-.285,.074],[-.44,0,.182],[-.255,.088,.23],[0,.077,.266],[.26,.071,.215],[.42,-.01,.17],[.215,-.067,.204],[-.121,-.069,.221]]){
    ball(cloud,x,y,-.03,r+.025,r+.025,.061,outline);
    ball(cloud,x,y,.025,r,r,.064,fill);
  }
  const chest=at(G(),-.168,-.154,.103);
  cloud.add(chest);
  block(chest,0,.16,0,.415,.32,.054,paint('#bb5a21'));
  for(const x of [-.14,.14])block(chest,x,.16,.036,.046,.316,.034,matte('#48291a'));
  block(chest,0,.18,.042,.412,.028,.023,matte('#48291a'));
  rope(chest,[[-.046,.18,.077],[-.045,.24,.077],[0,.262,.077],[.045,.24,.077],[.046,.18,.077]],.017,outline);
  block(chest,0,.135,.075,.153,.121,.039,paint('#ffce19'));
  ball(chest,0,.142,.1,.019,.026,.009,outline);
  const q=at(G(),.247,0,.134);
  cloud.add(q);
  rope(q,[[-.117,.13,0],[-.076,.2,0],[.038,.209,0],[.099,.135,0],[.072,.053,0],[-.012,-.009,0],[-.016,-.082,0]],.044,paint('#ff3326'));
  ball(q,-.016,-.166,0,.05,.05,.05,paint('#ff3326'));
  return dt=>{
    cloud.visible=dt>-.59&&dt<1.68;
    const a=clamp((dt+.59)/.22);
    cloud.scale.setScalar(Math.max(.001,a+.14*Math.sin(Math.PI*a))*Math.max(.001,1-clamp((dt-1.45)/.23)));
    cloud.position.y=2.31+.022*Math.sin(dt*5);
    chest.rotation.z=.14*Math.sin(30*dt)*Math.exp(-5*Math.abs(dt+.15));
    q.scale.setScalar(.01+clamp(dt/.14)+(dt>0?.39*Math.sin(dt*17)*Math.exp(-3*dt):0));
    q.rotation.z=.19*Math.sin(8*dt);
  };
}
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
    const shade=M(cyl(.31,.24,24,.11),paint('#ce4023'),{at:[x,2.85,-1]});
    shade.add(M(cyl(.316,.026,28),brass(),{at:[0,-.114,0]}));
    g.add(M(cyl(.012,2),timber,{at:[x,3.91,-1]}),shade);
    ball(g,x,2.73,-1,.14,.115,.14,glow('#ffc449',5));
    const pool=at(new THREE.PointLight('#ffb653',2.5,3.6,1.8),x,2.56,-1);
    g.add(pool);
  }
  const desk=G();g.add(desk);block(desk,.7,.72,.6,1.86,.14,1.54,mapped(plankTex('#c17a43',7,5)));
  for(const x of [-.06,1.46])for (const z of [.02,1.18])block(desk,x,.325,z,.135,.65,.135,timber);
  const top=at(pack(),.08,.57,-.05,-.15);
  const packs=G(pack(),top);
  const impress=surplusStamp(top), think=thought(g);
  g.add(at(packs,.64,.79,.58,-.13));
  const basket=wicker();basket.g.userData.floats=true;
  g.add(at(basket.g,.64,.79,.58));
  const hero=cast.add('Heter',makeRicksActor({role:'specs',shirt:'#4b963b'}),{at:[-.74,0,-.02],yaw:.32});
  hero.at(C.elmo).face('smug').handsOnHips({dur:C.chutes-C.elmo});
  hero.at(C.elmo+.48).lookAt([-.75,1.46,4],{dur:1.03}).nod(1);
  hero.at(C.elmo+1.04).face('happy');
  hero.at(C.chutes).lookAt([.63,1.29,.54],{dur:C.once-C.chutes}).point([.63,1.29,.54]);
  hero.at(C.once).face('think').strokeChin(1.3).lookAt([.5,1.45,.72],{dur:.7});
  hero.at(C.once+.78).face('worried').lookAt([-.85,2.41,1.7],{dur:.84});
  hero.at(C.once+1.5).face('shock').shrug(1.24).gag('sweat');
  hero.at(C.once+2.26).face('worried').shakeHead(1);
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
  const shot=(name,from,to,pos,look,end,join='dissolve',mood=MOOD.R_ROOM)=>({
    name:'Workshop '+name,from,to,in:join,w:.15,shadow:13,mood:mood===MOOD.R_DAY?{...mood,gnd:"#a5d6fe"}:mood,pos,look:[look,end],fov:[42,36],focusOn:end,K:43,band:.065,pace:'push'
  });
  const shots=[
    shot('the inventor',C.elmo,C.chutes,[[-2.1,1.02,5.37],[-.33,1.54,3.92]],[-.45,1.13,0],[-.74,1.36,0],'cut'),
    {...shot('surplus',C.chutes,C.once,[[1.85,2.38,4.52],[.04,1.66,4.21]],[.64,1.36,1.03],[.64,1.37,1.03]),subject:packs},
    shot('who opens it',C.once,C.idea,[[-2.36,1.95,4.94],[-.47,1.54,4.1]],[-.54,1.39,0],[-.79,1.66,0]),
    shot('woven willow',C.idea,C.chew,[[-.93,2.55,4.81],[1.96,2.28,3.72]],[.29,1.24,.47],[.64,1.29,.58]),
    shot('teeth',C.chew,C.until,[[1.32,1.91,3.39],[.45,1.55,2.68]],[.64,1.43,.73],[.64,1.39,.77]),
    shot('realization',C.until,drop,[[-1.08,1.48,4.63],[-.65,1.48,3.85]],[-.74,1.48,0],[-.74,1.48,0],'cut'),
    shot('too soon',drop,bite,[[22.33,1.01,8.33],[24.51,1.2,5.56]],[24,1.52,0],[24,1.1,0],'dissolve',MOOD.R_DAY),
    shot('escape',bite,C.instead,[[24.46,1.04,3.21],[23.17,.01,3.91]],[24,.58,.12],[24,.32,1.18],'dissolve',MOOD.R_DAY),
  ];
  return {g,cast,shots,update(t){
    cast.update(t);
    const impact=t-C.chutes-.7;
    top.visible=impact>-.51;
    const rise=impact<0?2.32*(1-clamp(1+impact/.48)**2):.141*Math.abs(Math.sin(15*impact))*Math.exp(-6*impact);
    top.position.set(.08+rise*.09,.57+rise,-.05);
    top.rotation.z=-.11*rise;
    impress(t-C.stamp);
    think(t-C.once-1.5);
    packs.visible=t<C.idea;
    basket.g.visible=t>=C.idea;
    const flying=t>=drop, dt=t-bite;
    const chew=t>=C.crunch-.18&&t<C.until||flying&&dt<.28;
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


