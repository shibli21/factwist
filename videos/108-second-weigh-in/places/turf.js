import {G,group,box,rod,plate,disc,ball,paint,ink,ivory,gold,pi,ramp,mix,shot,MOOD,room,C,W,rng} from '../art.js';
import {human,red,blue,trim,wood,walls} from '../props.js';
import {horse} from '../horse.js';
export function course(g){
 box(g,0,-.15,0,80,.3,32,'#8ece4f');
 box(g,0,-.052,0,79,.107,4,'#dc9251');
 const rand=rng(108);
 for(let i=-12;i<=12;i++){
  box(g,1.4*i,.427,-2,.09,.864,.09,ivory);
  const k=rand()*2;
  ball(g,i*1.6,.4,-8,1.91,1.7+k,1.51,i%2?'#359955':'#5faa54');
  ball(g,i*2,3.97+rand()*2,-13,2.04,.39,.84,ivory);
 }
 for(let y of [.35,.79])box(g,0,y,-2,44,.112,.079,ivory);
 for(let i=-4;i<=4;i++){
  const s=group(g,3.8*i,0,-4.2);
  box(s,0,.628,0,3.8,1.25,1.22,'#135455');
  for(const j of [-1,1])rod(s,1.78*j,1.975,0,.064,2.13,wood);
  for(let j=0;j<9;j++)box(s,-1.693+j*.424,3,.016,.423,.149,2.02,j%2?ivory:red).rotation.x=.151;
  for(let j=-6;j<=6;j++){
   const h=rand()*.23;
   ball(s,j*.272,1.385+h,0,.139,.257,.126,[trim,red,ink,blue][Math.floor(rand()*4)]);
   ball(s,j*.272,1.717+h,0,.146,.149,.135,ivory);
   rod(s,j*.272,1.817+h,0,.175,.058,wood);
  }
 }
}
export function race(){
 const g=G();course(g);
 const jim=horse(g,true);
 const post=group(g,1.21,0,-.98);
 rod(post,0,1.594,0,.071,3.188,ivory);
 ball(post,0,3.2,0,.131,.131,.13,gold);
 plate(post,0,2.752,.093,1.34,.464,'FINISH','#bb172f','#ffffff');
 for(let j=0;j<2;j++)for(let i=0;i<15;i++)box(post,j*.101-.05,.12+i*.151,.076,.103,.151,.025,(j+i)%2?ivory:ink);
 box(g,1.21,.009,0,.107,.014,3.94,ivory);
 const judge=human(g,'judge'),tag=group(g,5.106,1.053,1.41);
 box(tag,0,0,0,.649,.33,.07,gold,.035);
 plate(tag,0,0,.037,.602,.278,'FIRST','#ffcb31','#441826');
 const desk=group(g,5.514,0,1.009);
 box(desk,0,.321,.432,1.413,.647,.372,wood,.031);
 plate(desk,0,.379,.621,1.363,.357,'RESULTS');
 return {g,shots:[shot('First past the post','race','test',[
 [8.04,[-4.32,1.956,6.498],[-3.167,1.393,0],46],
 [9.31,[-.816,1.197,5.571],[-.21,1.437,0],49],
 [10.16,[2.374,1.22,6.92],[1.576,1.527,0],49],
 [11.12,[4.898,1.953,5.865],[4.512,1.194,.802],49],
 [11.92,[5.063,1.67,4.539],[5.362,.985,1.298],47],
 [13.19,[5.922,1.071,4.738],[5.418,1.111,1.239],47]],MOOD.R_DAY,{foreground:true,tight:true})],
 update(t){
  jim.root.position.x=(t-9.64)*2.33;jim.animate(t,1);
  const y=1.227-.351*ramp(t,11.33,12.42)+.082*ramp(t,12.42,13.05);
  tag.position.y=y;tag.rotation.z=.045*Math.sin(t*7);
  judge.pose(t,5.522,0,1.039,0,t<11.96?'happy':'worried',{handR:[-.38,y-.147,.374],head:[-.41,.31,.089],handL:[.281,.732,.24]});
 }};
}
export function verdict(){
 const g=G();walls(g);
 box(g,0,-.091,0,18,.182,9,wood);
 box(g,0,1.419,-.415,4.632,2.141,.187,wood,.056);
 box(g,0,1.426,-.31,4.489,2.023,.038,'#163b49',.021);
 plate(g,0,2.216,-.267,3.951,.346,'NEWCASTLE   •   TURF CLUB');
 const stamps=[];
 ['boy','red','owner','horse'].forEach((role,i)=>{
  const x=-1.608+i*1.072;
  const c=group(g,x,1.303,-.194);c.userData.floats=true;
  box(c,0,0,0,1.003,1.361,.054,ivory,.024);
  box(c,0,.093,.033,.926,1.051,.024,['#ffca64','#85c9f1','#ffbc84','#84dba6'][i]);
  if(i===3){
   const h=horse(c);h.root.scale.setScalar(.568);h.root.position.set(-.604,-.803,.08);h.root.rotation.y=-.137;
   // Portrait crop with only the horse's head.
   h.root.children.forEach(o=>{if(o!==h.back)o.visible=false});h.back.children.forEach(o=>{if(o!==h.head)o.visible=false});
  }else{
   const person=human(c,role);person.pose(0,0,-1.065,.194,0,'worried');
   person.rig.g.children.forEach(o=>{if(o!==person.rig.body)o.visible=false});
   person.rig.body.children.forEach(o=>{if(o!==person.rig.head)o.visible=false});
  }
  plate(c,0,-.526,.535,.96,.215,['BOY','JOCKEY','OWNER','GENTLEMAN JIM'][i],'#ffedbf','#362236',false);
  const mark=group(c,0,-.177,.561);mark.rotation.z=.163;
  plate(mark,0,0,.003,.869,.318,'LIFE','#c71224','#fffbe8');
  stamps.push(mark);
 });
 const jim=horse(g);jim.root.scale.setScalar(.957);
 jim.root.rotation.y=-2.41;
 return {g,shots:[shot('A fourth life ban','verdict','end',[
 [49.02,[-1.931,1.81,3.527],[-1.496,1.163,.12],48],
 [49.86,[-1.438,1.55,3.557],[-1.363,1.105,.13],45],
 [50.58,[-.63,1.524,3.711],[-.644,1.112,.14],46],
 [51.27,[.28,1.369,3.752],[.327,1.123,.183],46],
 [51.89,[.696,1.373,3.552],[.511,1.12,.26],46],
 [52.62,[1.86,1.505,3.801],[1.791,1.127,.396],46],
 [53.44,[2.292,1.503,4.268],[2.033,1.204,.49],46],
 [54.1,[2.474,1.345,4.224],[2.102,1.244,.513],47]],room,{tight:true,foreground:true})],update(t){
  stamps.forEach((s,i)=>{const a=[W.boy,W.jockey,W.owner,W.jim][i];s.visible=t>a-.085;s.scale.setScalar(1+.45*(1-ramp(t,a-.085,a))-.102*Math.sin(pi*ramp(t,a,a+.135)))});
  jim.root.position.set(5.035-1.505*ramp(t,52.15,53.21),0,.095);jim.animate(t,0,-.094*ramp(t,53.22,53.94));
 }};
}
