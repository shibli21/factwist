import {G,group,box,rod,ball,disc,ring,mesh,plate,shot,room,paint,matte,glow,gold,ink,ivory,oak,enamel,C,pi,ramp,mix,rng} from '../art.js';
import {machine,human,jockey,arc,bar,trim,wood,red} from '../props.js';
import {horse} from '../horse.js';
import {course} from './turf.js';
export function cellar(){
 const g=G(),floor=group(g),outside=group(g,0,0,-2.495);
 course(outside);
 // Trim the racetrack at the section plane so the ground does not hide the cellar.
 outside.children[0].position.z=-15.35;outside.children[1].position.z=-1.359;
 for(let j=-7;j<=7;j++){
  const x=j*.332-.38;
  if(j===0){
   box(floor,x,-.089,-.957,.328,.178,1.594,wood,.006);
  }else box(floor,x,-.089,-.564,.328,.178,2.404,j%2?wood:'#b46b36',.006);
 }
 for(const x of [-2.782,2.781])box(floor,x,1.673,-1.44,.461,3.349,.31,wood);
 box(g,0,-1.175,-1.691,11,2.269,.14,'#503044');
 for(let i=-5;i<=5;i++){
  box(g,i*.83,-1.17,-1.53,.146,2.086,.159,'#64332c',.01);
  box(g,i*.83,-.262,-.571,.165,.188,2.261,wood);
 }
 box(g,0,-2.249,0,14,.314,7,'#9e573d');
 const rand=rng(108);
 for(let i=0;i<78;i++){
  const x=rand()*4-2,z=rand()*2-1.35;
  ball(g,x,-2.084,z,.021+rand()*.032,.027,.036,i%2?'#623532':'#e89759');
 }
 const light=group(g,.989,-1.799,-.273);
 rod(light,0,0,0,.118,.344,glow('#ffb425',2.14));
 for(const s of [-1,1]){
  rod(light,0,s*.188,0,.171,.061,enamel);rod(light,s*.13,0,0,.015,.393,gold);
 }
 
 const dial=machine(g),cast=group(g),rider=jockey(cast,'red'),kid=human(g,'boy');
 const wire=group(g,-.377,0,.202);
 rod(wire,0,-.417,0,.016,1.047,gold);
 for(let i=0;i<4;i++)rod(wire,0,-.883-i*.017,0,.028,.01,ink);
 arc(wire,[[0,-.935,0],[0,-1.032,0],[.069,-1.061,0],[.119,-1.025,0],[.126,-.984,0]],.018,gold);
 ring(wire,0,.154,0,.067,.017,gold);rod(wire,0,.062,0,.022,.131,gold);
 const load=group(g),metal=paint('#515469');
 box(load,0,0,0,.467,.344,.323,metal,.052);
 for(const x of [-.165,.165]){
  box(load,x,0,0,.031,.356,.332,ink,.01);
  bar(load,[x,.161,0],[0,.415,0],.016,ink)
 }
 ring(load,0,.417,0,.062,.016,gold).rotation.y=pi/2;
 const label=plate(load,0,0,.167,.401,.197,'29 LB','#ffca47','#201427');
 const snack=group(g,-.886,-2.067,.33);
 box(snack,0,0,0,.876,.025,.397,'#f6cf94',.011).rotation.y=-.24;
 for(let i=0;i<3;i++){
  const x=-.274+i*.135;
  ball(snack,x,.112,-.02+.055*(i%2),.112,.111,.104,[red,'#9abd24','#ff8714'][i]);
  bar(snack,[x,.203,0],[x+.024,.258,0],.011,wood);
  ball(snack,x+.04,.228,0,.047,.015,.034,'#48b43e').rotation.z=.45;
 }
 for(let i=0;i<4;i++){
  const x=.139+i*.031,y=.045+i*.042;
  rod(snack,x,y,.088,.127,.043,'#df8836',.127,12);
  for(let j=0;j<6;j++)rod(snack,x+.076*Math.sin(j*pi/3),y+.022,.088+.076*Math.cos(j*pi/3),.009,.005,wood);
 }
 const jim=horse(g);jim.root.scale.setScalar(1.07);
 const mood={...room,sun:'#ffdfb4',sunI:2.15,hor:'#ffd7a5',gnd:'#915a5a',top:'#79cafa',vig:.27};
 const opts={tight:true,foreground:true};
 const shots=[
 shot('Trace the wire','trace','plan',[
 [30.86,[-1.074,.806,1.38],[-.38,.228,.152],45],
 [31.61,[-.666,.638,1.022],[-.365,.153,.207],47],
 [32.59,[-.472,.13,1.046],[-.37,.051,.233],44],
 [33.74,[-.238,-.554,1.118],[-.39,-.151,.202],46],
 [34.72,[-.027,-.895,1.363],[-.372,-.738,.189],47],
 [35.55,[-.42,-1.254,2.03],[-.697,-1.605,.234],46],
 [36.48,[-1.244,-1.701,1.227],[-1.032,-1.986,.363],47],
 [37.19,[-.544,-1.718,1.264],[-.726,-1.972,.393],46],
 [38.04,[.081,-.963,2.051],[.139,-1.149,.032],47],
 [38.66,[.534,-.806,2.082],[.263,-.883,.086],47],
 [39.41,[.468,-1.206,2.318],[.066,-1.696,.194],45],
 [40.57,[-.317,-1.573,1.869],[.001,-1.919,.31],47]],mood,opts),
 shot('How the weight counted','plan','verdict',[
 [40.57,[.94,-1.182,2.642],[.117,-1.183,.09],48],
 [41.53,[.34,-.852,2.279],[.126,-1.071,.093],46],
 [42.16,[-.082,-.627,1.913],[.15,-1.124,.104],47],
 [42.84,[-.499,-1.383,2.558],[-.042,-1.531,.193],47],
 [43.88,[-.698,-1.225,2.291],[-.212,-1.546,.179],46],
 [44.47,[-.603,-.671,3.846],[-.208,-.656,.192],47],
 [45.19,[-.516,.094,5.848],[-.219,-.074,.171],48],
 [46.12,[.073,.061,5.551],[-.211,-.068,.154],48],
 [47.09,[.61,.053,5.987],[.034,-.054,.052],48],
 [48.16,[1.013,.31,6.504],[.344,-.029,-.119],48],
 [49.02,[1.323,.523,6.619],[.565,.069,-.258],48]],mood,opts)];
 return {g,shots,update(t){
  const r=(a,b)=>ramp(t,a,b),demo=t>=40.57,up=r(42.47,43.51),hang=r(43.51,43.918),weight=r(44.648,45.12);
  rider(t,-.38,.214,-.051,.15,'calm',0,.244);
  cast.visible=demo;dial(weight,demo?0:1);
  wire.position.y=-.053*weight;wire.rotation.z=.086*(1-r(43.22,43.93))*Math.sin(8*t)+.036*Math.sin(19*t)*Math.exp(-Math.abs(t-32.63)*3);
  load.position.set(.036-.342*up+.036*Math.sin((t-43.51)*10)*hang*Math.exp(-Math.max(0,t-43.53)*2),-1.917+.55*up-.106*hang-.053*weight,.259-.057*up);
  load.rotation.z=.091*Math.sin(pi*up)-.055*Math.sin((t-43.5)*9)*hang*(1-weight);
  label.visible=true;
  const cue=r(41.89,42.2)-r(42.35,42.61),hold=r(42.07,42.45)-r(43.87,44.35);
  const x=.343-.129*up;
  kid.rig.spec.armLo=kid.rig.spec.armUp=.361;
  kid.pose(t,x,-2.092,-.028,0,t<38.7?'calm':t<40.58?'shock':t<42.09?'worried':'smug',{
    head:[-.235,.18-.71*cue+.17*(1-up),.114*Math.sin(4*t)],hip:-.193+.182*up-.229*hold*(1-up),pitch:.198*(1-up),
    handR:[mix(-.255,load.position.x-x+.029,hold),mix(.386,load.position.y+2.432,hold),mix(.121,load.position.z+.045,hold)],
    handL:[.326,.524+.333*cue,.241],footR:[-.136,0,.035],footL:[.146,0,.144]});
  jim.root.position.set(-4.696+6.02*r(45.74,49.43),.003,-2.668);jim.animate(t,1);
 }};
}
