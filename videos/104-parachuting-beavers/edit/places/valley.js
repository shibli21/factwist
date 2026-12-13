import * as T from 'three';
import { G,M,at,rbox,cyl,pipe,scatter,rng,signTex,tree } from '@kit/toy/parts.js';
import { matte,paint,mapped } from '@kit/toy/mat.js';
import { MOOD } from '@kit/toy/env.js';
import { makeCast,makeRicksActor } from '@kit/actor';
import { beaver } from './beaver.js';

const box=(p,c,x,y,z,w,h,d,r=.03)=>{const m=M(rbox(w,h,d,r,1),matte(c),{at:[x,y,z]});p.add(m);return m};
const ball=(p,c,x,y,z,a,b,d)=>{const m=M(new T.SphereGeometry(1,20,14),paint(c),{at:[x,y,z],scale:[a,b,d]});p.add(m);return m};
const stroke=(p,c,points,r)=>p.add(M(pipe(points,r),matte(c)));
const dark='#311c25', white='#fff4da', tan='#f0ad63', chestnut='#ae4d21';
const sides=[-1,1];
function packhorse(){
  const horse=G(), torso=G(), head=at(G(),.88,2.05,0), legs=[];
  horse.add(torso);torso.add(head);
  ball(torso,chestnut,0,1.32,0,1,.53,.5);
  ball(torso,chestnut,.74,1.7,0,.37,.72,.35).rotation.z=-.4;
  for(let i=0;i<6;i++)ball(torso,dark,.33+i*.063,1.68+i*.118,0,.16,.19,.16);
  stroke(torso,dark,[[-.78,1.55,0],[-1.16,1.46,0],[-1.32,.76,0]],.105);
  ball(torso,dark,-1.31,.8,0,.14,.34,.14).rotation.z=-.22;
  for(const i of sides)for(const j of sides){
    const leg=at(G(),i*.61,1.16,j*.265);horse.add(leg);legs.push({leg,i,j});
    ball(leg,chestnut,0,-.26,0,.165,.46,.157);
    leg.add(M(cyl(.095,.56),matte(chestnut),{at:[0,-.7,0]}));
    leg.add(M(cyl(.103,.19),matte(white),{at:[0,-.9,0]}));
    box(leg,dark,.024,-1.055,0,.285,.21,.248,.075);
  }
  ball(head,chestnut,.22,.12,0,.445,.41,.36);
  ball(head,chestnut,.49,0,0,.49,.31,.3).rotation.z=-.41;
  ball(head,white,.59,.183,0,.25,.045,.092).rotation.z=-.65;
  ball(head,tan,.783,-.16,0,.296,.255,.31);
  for(const i of sides){
    ball(head,chestnut,.055,.532,.19*i,.104,.252,.096).rotation.z=.33;
    ball(head,'#f78c6d',.121,.544,.19*i,.052,.161,.059).rotation.z=.33;
    ball(head,white,.34,.155,.314*i,.155,.16,.064);
    ball(head,dark,.392,.15,.366*i,.056,.077,.031);
    ball(head,'white',.408,.182,.394*i,.016,.017,.012);
    box(head,dark,.34,.298,.359*i,.34,.063,.072,.028).rotation.z=-.38;
    ball(head,dark,.94,-.12,i*.211,.078,.041,.035).rotation.y=-i*.52;
    stroke(head,dark,[[1.05,-.266,0],[.92,-.245,.238*i],[.75,-.286,.264*i]],.015);
    stroke(head,'#283248',[[.023,.39,i*.231],[.055,.03,i*.355],[.617,-.17,i*.281]],.035);
    ball(head,'#ffc629',.59,-.144,.287*i,.067,.067,.03);
  }
  for(let j=0;j<3;j++)ball(head,dark,.285,.487,(j-1)*.107,.23,.103,.109).rotation.z=-.48;
  box(torso,'#0d6674',-.12,1.624,0,1.04,.384,1.12,.13);
  for(const i of sides){
    box(torso,'#573037',-.1,1.31,i*.521,.21,.715,.07);
    box(torso,'#ffc425',-.1,1.118,i*.562,.148,.133,.035);
  }
  const rider=at(beaver(),-.146,1.825,.055,.55);torso.add(rider);
  box(torso,'#7a381e',-.135,1.835,0,1.08,.069,1.01);
  for(const i of sides){
    for(const j of sides)box(torso,'#994323',-.135+i*.479,2,j*.476,.08,.42,.08);
    for(const h of [1.912,2.083]){
      box(torso,tan,-.135,h,i*.493,1.09,.127,.069);
      box(torso,tan,-.135+i*.502,h,0,.067,.127,.92);
    }
  }
  return {horse,step(t,upset){
    const a=t*7;
    torso.position.y=.058*Math.abs(Math.sin(a));
    head.rotation.z=.104*Math.sin(a)+upset*.23;
    rider.rotation.z=.14*Math.sin(a);
    rider.animate(t,upset?'shock':'idle');
    for(const {leg,i,j} of legs){
      const b=a+(i===j?0:Math.PI);
      leg.rotation.z=.216*Math.sin(b);
      leg.position.y=1.16*Math.cos(leg.rotation.z)+.15*Math.max(0,Math.cos(b));
    }
  }};
}
export function buildValley(C){
  const g=G(),cast=makeCast(g),random=rng(652);
  const yard=G(), trail=at(G(),0,0,-36);
  g.add(yard,trail);
  const man=cast.add('homeowner',makeRicksActor({role:'blue'}),{at:[-.65,0,0],yaw:.31});
  man.at(C.yard).face('worried').shrug();
  man.at(C.yard+.92).face('angry').gag('anger').handsOnHips({dur:2});
  man.at(C.dams+.51).face('shock').gag('sweat');
  const water=G();yard.add(water);
  box(yard,'#518c77',0,-.101,0,36,.2,28);
  water.add(M(new T.PlaneGeometry(36,28),paint('#18b7d4',{transparent:true,opacity:.8,roughness:.17}),{rot:[-Math.PI/2,0,0],cast:false}));
  for(let j=0;j<90;j++)ball(water,'#98f0f8',random()*12-6,0,random()*9-4,.06+.29*random(),.011,.032);
  for(let j=0;j<3;j++){
    const ring=M(new T.TorusGeometry(.59+j*.22,.013,5,44),matte('#bdfbff'),{at:[-.65,.015,0],rot:[Math.PI/2,0,0]});water.add(ring);
  }
  box(yard,'#fdbe46',0,1.65,-5,6,3.4,3.4);
  const gable=new T.Shape();
  gable.moveTo(-3,3.29);gable.lineTo(0,4.87);gable.lineTo(3,3.29);gable.closePath();
  yard.add(M(new T.ExtrudeGeometry(gable,{depth:3.4,bevelEnabled:false}),matte('#fdbe46'),{at:[0,0,-6.7]}));
  yard.add(M(cyl(.356,.095,24),matte(white),{at:[0,3.917,-3.278],rot:[Math.PI/2,0,0]}),
    M(cyl(.281,.102,24),paint('#3887a8'),{at:[0,3.917,-3.248],rot:[Math.PI/2,0,0]}));
  for(let j=1;j<14;j++)box(yard,'#dc863b',0,j*.245,-3.297,6,.023,.024);
  for(const i of sides){
    box(yard,'#b62e28',i*1.61,4.12,-5,3.8,.224,4).rotation.z=-i*.467;
    box(yard,white,i*1.955,1.788,-3.221,1.266,1.566,.125);
    for(const a of sides)for(const b of sides)box(yard,'#3887a8',i*1.955+a*.277,1.788+b*.351,-3.144,.498,.633,.05);
    yard.add(at(tree(6,i+4),4.54*i,0,-3));
    for(let j=0;j<10;j++)box(yard,white,i*3.17, .535,-2.896+j*.512,.113,1.21,.367);
    box(yard,white,i*3.15,.828,-.52,.138,.127,5.59);
  }
  box(yard,white,0,1.13,-3.19,1.338,2.33,.185);
  box(yard,'#008983',0,1.06,-3.076,1.166,2.18,.125);
  ball(yard,'#ffd542',.421,1.03,-2.994,.08,.08,.08);
  const dam=at(G(),1.165,0,1.14);yard.add(dam);
  for(let j=0;j<10;j++){
    const log=at(G(),random()*.44-.2,.17+Math.floor(j/3)*.19,(j%3)*.205);dam.add(log);
    const len=1.54+random()*.444;
    log.rotation.set(0,random()-.5,1.33+random()*.46);
    log.add(M(cyl(.125,len,12),matte(j%2?'#964427':'#784027')));
    for(const i of sides)log.add(M(cyl(.104,.014,12),matte(tan),{at:[0,i*len*.5,0]}));
  }
  const builder=at(beaver(),1.163,.858,1.305,-.41);yard.add(builder);
  box(trail,'#8cb346',0,-.124,0,80,.221,72);
  box(trail,'#dfab62',0,-.036,0,54,.072,2.8);
  for(let j=0;j<9;j++){
    const h=8+random()*14,x=(j-4)*7,z=-25+random()*6;
    trail.add(M(new T.ConeGeometry(9,h,7),matte(j%2?'#4974a3':'#526092'),{at:[x,h/2,z]}));
    trail.add(M(new T.ConeGeometry(2.78,h*.30,7),matte('#ebfaff'),{at:[x,h*.85+.06,z]}));
  }
  trail.add(scatter(new T.ConeGeometry(1,1,9),matte('white'),245,(j,o)=>{
    const h=1.32+random()*2.45;
    o.position.set(random()*42-21,h/2,-4-random()*15);o.scale.set(h*.24,h,h*.24);
  },{colors:['#127560','#398742','#166865','#519842'],cast:true}));
  trail.add(scatter(new T.DodecahedronGeometry(1),matte('white'),300,(j,o)=>{
    const s=.025+random()*.15;o.position.set(random()*24-12,0,(random()>.5?1:-1)*(1.2+random()*.7));o.scale.set(s*1.33,s,s);
  },{colors:['#91655a','#efc374','#795548']}));
  const sign=at(G(),4,0,-1.77);trail.add(sign);
  box(sign,'#674029',0,.989,-.098,.16,1.99,.16);
  box(sign,'#673d28',0,1.745,0,1.56,.911,.143);
  sign.add(M(new T.PlaneGeometry(1.52,.868),mapped(signTex(['ROAD','ENDS'],{bg:'#ffbd19',fg:'#17152a',border:'#151420',pad:.079})),{at:[0,1.745,.076]}));
  const {horse,step}=packhorse();trail.add(horse);
  const x=t=>-.759+(t-C.horse)*.487;
  const shots=[];
  function shot(name,from,to,positions,aims,fov,join='cut',ride=false){
    const z=from>=C.move?-36:0;
    const offset=([a,b,c])=>[a,b,c+z];
    const pos=positions.map(offset),look=aims.map(offset);
    const item={name:'valley: '+name,from,to,pos,look,fov,in:join,w:.32,mood:MOOD.R_DAY,shadow:22,K:38,band:.047,pace:'push',focusOn:look.at(-1)};
    if(ride){
      item.ride=true;item.adjust=(t,p,l)=>{p.x+=x(t);l.x+=x(t)};
      item.focus=Math.hypot(...pos[1].map((n,i)=>n-look[1][i]));delete item.focusOn;
    }
    shots.push(item);
  }
  shot('flooded yard',C.yard,C.dams,[[2,3.21,6.8],[-1.18,1.71,3.5]],[[-.51,1.15,0],[-.65,1.22,0]],[45,36],'dissolve');
  shot('culprit',C.dams,C.move,[[2.46,1.87,3.94],[.78,2.93,5.28]],[[1.16,1.32,1.32],[.696,.908,.895]],[37,45],'fly');
  shot('backcountry',C.move,C.problem,[[-6,6.8,2],[3,5.1,-3]],[[0,5,-20],[3,6.9,-20]],[53,42],'dissolve');
  shot('the trail',C.problem,C.roads,[[3,5.1,-3],[6,2.554,3.75]],[[3,6.9,-20],[4,1.41,-1.77]],[42,43],'fly');
  shot('end of road',C.roads,C.horse,[[6,2.554,3.75],[3.833,1.46,1.945]],[[4,1.41,-1.77],[4,1.634,-1.77]],[43,44]);
  shot('pack horse',C.horse,C.hate,[[4.3,2.189,9.52],[1.26,1.787,7.13]],[[.24,1.31,0],[.19,1.465,0]],[46,44],'cut',true);
  shot('grumpy',C.hate,C.beavers,[[3.223,2.398,2.684],[2.228,2.079,2.326]],[[1.248,2.09,0],[1.248,2.133,0]],[38,36],'cut',true);
  shot('bumpy ride',C.beavers,C.loss,[[.173,2.986,2.869],[-.825,2.374,2.295]],[[-.14,2.368,.06],[-.14,2.377,.06]],[38,36],'fly',true);
  shot('long trek',C.loss,C.elmo,[[-3,2.043,6.64],[-8,5.34,10]],[[.24,1.4,0],[.51,2.149,0]],[46,52],'cut',true);
  return {g,cast,shots,update(t){
    cast.update(t);water.position.y=.12+.414*T.MathUtils.smoothstep(t,C.yard,C.move)+.022*Math.sin(5*t);
    builder.animate(t,'idle');builder.rotation.y=-.47+.36*Math.sin(4*t);
    horse.position.x=x(t);step(t, T.MathUtils.smoothstep(t,C.hate-.1,C.hate+.2));
  }};
}

