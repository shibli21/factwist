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
function rangerTruck(){
  const truck=G(), chassis=G(), wheels=[], gold='#ffc024', pine='#114645';
  truck.add(chassis);
  box(chassis,pine,0,.48,0,3.81,.24,1.51,.08);
  box(chassis,gold,.97,.806,0,1.94,.703,1.54,.17);
  box(chassis,gold,.554,1.136,0,1.199,.738,1.56,.081);
  box(chassis,'#205771',.552,1.556,0,1.151,.715,1.476,.12);
  for(const i of sides){
    for(const k of sides){
      const wheel=at(G(),k*1.221,.405,i*.801);
      const rim=(r,z,c)=>wheel.add(M(cyl(r,.24,22),paint(c),{at:[0,0,i*z],rot:[1.571,0,0]}));
      rim(.405,0,'#222136');rim(.254,.013,white);rim(.187,.026,pine);
      for(const j of sides)ball(wheel,'#ffd548',.111*j,0,.15*i,.032,.032,.016);
      wheels.push(wheel);truck.add(wheel);
      box(chassis,gold,1.232*k,.823,.797*i,.971,.133,.28,.064);
      box(chassis,gold,.552+k*.511,1.648,i*.706,.102,.598,.12);
      box(chassis,'#89561e',-.972+k*.766,1.178,i*.688,.085,.821,.096);
    }
    box(chassis,gold,-.978,.747,.681*i,1.875,.313,.133);
    for(const y of [1.003,1.238,1.482])box(chassis,tan,-.979,y,.749*i,1.866,.123,.065);
    box(chassis,pine,.09,1.307,.781*i,.16,.045,.045);
    ball(chassis,white,1.925,.943,i*.536,.088,.128,.13);
  }
  box(chassis,gold,.569,1.941,0,1.339,.143,1.644,.065);
  box(chassis,pine,1.932,.871,0,.068,.49,.712);
  for(let i=-2;i<=2;i++)box(chassis,white,1.971,.867,i*.12,.048,.397,.046);
  box(chassis,'#abbac6',1.968,.528,0,.19,.169,1.683);
  box(chassis,pine,-.99,.779,0,1.901,.141,1.323);
  chassis.add(M(new T.PlaneGeometry(.911,.318),mapped(signTex(['RANGER'],{bg:pine,fg:white,border:null,pad:.05})),{at:[.591,1.099,.787]}));
  const passenger=at(beaver(),-.972,.854,.128,.21);passenger.scale.setScalar(1.36);chassis.add(passenger);
  return {truck,drive(x,t,brake){
    truck.position.x=x;
    for(const w of wheels)w.rotation.z=-x/.405;
    chassis.rotation.z=-brake*.07;
    chassis.position.y=.021*Math.sin(x*5);
    passenger.animate(t,brake>.23?'shock':'idle');
    passenger.rotation.z=-brake*.241;
  }};
}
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
  const snorts=[],stars=G();torso.add(stars);
  for(const side of sides)for(let i=0;i<4;i++)snorts.push({side,i,b:ball(head,'#ffffff',0,0,0,.01,.01,.01)});
  const shape=new T.Shape();
  for(let i=0;i<10;i++){const r=i%2?.051:.119;shape[i?'lineTo':'moveTo'](Math.sin(i*.6283)*r,Math.cos(i*.6283)*r);}
  shape.closePath();
  for(let j=0;j<4;j++)stars.add(M(new T.ExtrudeGeometry(shape,{depth:.044,bevelThickness:.007,bevelSize:.007,bevelSegments:1}),paint('#ffbf0d')));
  return {horse,step(t,upset,dizzy){
    const a=t*7;
    torso.position.y=.058*Math.abs(Math.sin(a));
    head.rotation.z=.104*Math.sin(a)+upset*(.25+.084*Math.sin(t*26));
    for(const {side,i,b} of snorts){
      const f=(t*2.67+i*.25)%1;
      b.visible=upset>.1;
      b.position.set(.94+.376*f,-.12-f*.32,side*(.226+f*.129));
      b.scale.setScalar((.04+.134*f)*Math.sin(f*Math.PI)*upset);
    }
    rider.rotation.y=.495-dizzy*.6;
    rider.rotation.z=.14*Math.sin(a)+dizzy*.18*Math.cos(23*t);
    rider.animate(t,dizzy>.25?'shock':'idle');
    stars.visible=dizzy>.05;
    stars.children.forEach((s,j)=>{
      const phase=t*9+j*1.571;
      s.position.set(-.146+Math.sin(phase)*.395,2.982+.057*Math.sin(phase*2),.08+Math.cos(phase)*.38);
      s.rotation.z=t*8;s.scale.setScalar(dizzy);
    });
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
  man.at(C.yard+.92).face('angry').gag('anger').gag('red').gag('steam').handsOnHips({dur:2});
  man.at(C.flood).face('shock').gag('sweat');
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
  const stick=at(G(),0,.425,.364);builder.add(stick);
  stick.add(M(cyl(.067,.884,10),matte('#7c3917'),{rot:[0,0,1.57]}));
  for(const side of sides)stick.add(M(cyl(.058,.014,10),matte(tan),{at:[side*.442,0,0],rot:[0,0,1.57]}));
  const chips=Array.from({length:9},()=>box(builder,tan,0,0,0,.034,.048,.016));
  const splashes=Array.from({length:22},()=>ball(water,'#71edff',0,0,0,.039,.096,.046));
  const {truck,drive}=rangerTruck();trail.add(truck);
  const path=t=>1.52-3.73*Math.max(0,C.problem+.69-t);
  box(trail,'#8cb346',0,-.124,0,80,.221,72);
  box(trail,'#dfab62',-11.5,-.036,0,31,.072,2.8);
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
  for(let i=0;i<11;i++){
    ball(trail,i%2?'#258f68':'#478e58',i*4-26,-.48,-13-random()*4,5.8,3+random()*5.6,4.7);
    for(let j=0;j<4;j++)ball(trail,'#fff7db',i*5-25+j*1.25,7+i%3+Math.sin(j),-13,1.85,.794,1.428);
  }
  for(let j=0;j<11;j++){
    box(trail,'#ab602c',j*2-18,.492,-2.47,.136,.967,.155);
    if(j)for(const y of [.352,.759])box(trail,'#ebac5f',j*2-19,y,-2.578,2.008,.131,.074);
  }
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
  shot('backcountry',C.move,C.problem,[[3.4,2.34,8.49],[-1.75,1.373,9.84]],[[.14,1.12,0],[.03,1.98,0]],[48,51],'dissolve',true);
  shots.at(-1).adjust=(t,p,l)=>{p.x+=path(t);l.x+=path(t)};
  shot('the trail',C.problem,C.roads,[[1.68,2.15,9.6],[6,2.554,3.75]],[[1.34,1.25,0],[4,1.41,-1.77]],[44,43],'fly');
  shot('end of road',C.roads,C.horse,[[6,2.554,3.75],[3.833,1.46,1.945]],[[4,1.41,-1.77],[4,1.634,-1.77]],[43,44]);
  shot('pack horse',C.horse,C.hate,[[4.3,2.189,9.52],[1.26,1.787,7.13]],[[.24,1.31,0],[.19,1.465,0]],[46,44],'cut',true);
  shot('grumpy',C.hate,C.beavers,[[3.223,2.398,2.684],[2.228,2.079,2.326]],[[1.248,2.09,0],[1.248,2.133,0]],[38,36],'cut',true);
  shot('bumpy ride',C.beavers,C.loss,[[.173,2.986,2.869],[-.825,2.374,2.295]],[[-.14,2.368,.06],[-.14,2.377,.06]],[38,36],'fly',true);
  shot('long trek',C.loss,C.elmo,[[-3,2.043,6.64],[-8,5.34,10]],[[.24,1.4,0],[.51,2.149,0]],[46,52],'cut',true);
  return {g,cast,shots,update(t){
    const smooth=T.MathUtils.smoothstep;
    cast.update(t);water.position.y=.124+.553*smooth(t,C.flood-.12,C.move-.25)+.022*Math.sin(5*t);
    builder.animate(t,'gnaw');builder.rotation.y=-.178+.173*Math.sin(4*t);
    stick.rotation.z=.112*Math.sin(t*27);
    chips.forEach((b,i)=>{
      const u=(t*3+i/9)%1;
      b.position.set((i%2?1:-1)*u*.44,.442+.125*Math.sin(u*4.5),.436+u*.08);
      b.rotation.z=u*11;b.scale.setScalar(1-u);
    });
    splashes.forEach((b,i)=>{
      const u=(t*1.76+i/22)%1;
      b.position.set(-.65+Math.sin(i*2.4)*(.28+u*.693),Math.sin(u*3.142)*(.265+.207*Math.sin(i)),Math.cos(i*2.4)*(.39+u*.45));
      b.visible=t>C.flood-.05;b.rotation.z=-Math.sin(i*2.4)*u;
    });
    truck.visible=t<C.horse;horse.visible=t>=C.horse;
    drive(path(t),t,Math.exp(-60*(t-C.problem-.71)**2));
    horse.position.x=x(t);step(t,smooth(t,C.hate,C.hate+.19)*(1-smooth(t,C.beavers,C.beavers+.26)),smooth(t,C.beavers,C.beavers+.29)*(1-smooth(t,C.loss,C.loss+.45)));
  }};
}

