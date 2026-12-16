import {T,G,box,ball,disc,rod,ring,group,plate,paint,glow,ivory,ink,gold,pi,sat,mix,ramp,C,W} from '../art.js';
import {castle,player,terrain,navy,line,cream,sky,shotAt,puff,golden,stride} from '../world.js';
function bust(g,x,second){
 const a=player(g,second?'teal':'blue',navy,navy),b=a.rig.body;
 const color=second?'#346270':'#224587';
 rod(b,0,.048,0,.271,.761,color,.191,28).scale.z=.78;
 ball(b,0,.371,0,.241,.121,.178,color);
 rod(b,0,.45,.035,.172,.11,ink,.185).scale.z=.86;
 for(let i=0;i<4;i++)disc(b,.037,.294-.155*i,.172+i*.009,.02,.021,gold);
 for(let s of [-1,1]){
  box(b,s*.101,.36,.144,.079,.205,.046,'#718999',.012).rotation.z=-s*.55;
  box(b,s*.201,.432,.021,.094,.033,.118,golden,.012);
  line(b,[s*.192,.363,0],[s*.252,-.168,.088],.063,color)
 }
 const h=a.rig.head;
 rod(h,0,-.28,0,.098,.144,ivory);
 disc(h,.104,-.128,.208,.018,.006,'#c8a589');
 const chip=group(h);
 for(let [p,q] of [[[.113,-.243,.082],[.174,-.174,.12]],[[.174,-.174,.12],[.153,-.138,.168]],[[.153,-.138,.168],[.228,-.079,.129]]])line(chip,p,q,.007,'#987755');
 const burst=puff(g,x,1.19,.22,second?43:92,7);
 const arrow=group(g,x,2.08,.12);
 rod(arrow,0,0,0,.162,.183,'#f83624',.001,4).rotation.z=pi;
 box(arrow,0,.154,0,.109,.2,.089,'#f83624',.012);
 const mark=group(h);
 for(let i=0;i<7;i++){
  let a=i*.41+.37;
  line(mark,[.39*Math.cos(a),.39*Math.sin(a),0],[.51*Math.cos(a),.51*Math.sin(a),0],.015,golden)
 }
 return t=>{
  const seized=t>=C.catch,reveal=t>28&&!seized,at=second?39.4:31.37;
  const u=t-at,up=reveal?ramp(u,0,.37):0,off=!second&&reveal?ramp(t,29.39,29.83):0;
  const spin=second?0:ramp(u,.44,1.94);
  const lift=.646*up+.105*Math.sin(up*pi)+.026*up*Math.sin(u*6);
  a.act(t,x,0,0,0,'calm',{hip:-.012,blink:false,handR:[-.245,.427,.075],handL:[.245,.427,.075]});
  for(const child of a.rig.g.children)if(child!==b)child.visible=!seized;
  for(const child of b.children)if(child!==h)child.visible=!seized;
  h.position.set(0,seized?.444:.726+lift,seized?.62:.114);
  h.rotation.set(-.36*up,-2*pi*spin,up*(second?-.19:.21));
  a.hat.visible=!seized;a.hat.position.set(.63*off,2*off,0);a.hat.rotation.z=-1.2*off;
  arrow.userData.floats=true;arrow.visible=second?t>38.55&&t<39.34:t>3.56&&t<5.13||t>28.48&&t<29.29;
  arrow.position.y=2.02+.054*Math.sin(t*16);arrow.scale.setScalar(.94+.12*Math.sin(14*t));
  mark.visible=u>.29&&u<.72;mark.scale.setScalar(.61+.52*ramp(u,.29,.7));
  chip.visible=up>.1||seized;burst(u/.61)
 }
}
export function yard(){
 const g=G();terrain(g,false);const sign=castle(g,-8.1);
 const dummy=bust(g,0,false),other=bust(g,.873,true);
 const row=[-3,-2,-1,2,3,4].map((i,j)=>({x:i*.873,a:player(g,['black','teal','copper','blue','teal','black'][j],j===2?'#347651':'#24568e',navy)}));
 const back=Array.from({length:7},(_,i)=>player(g,i%3?'teal':'blue',i%2?'#355874':'#46725f',navy));
 const officer=player(g,'senior','#445249','#384841');
 for(let j=0;j<3;j++)disc(officer.rig.body,-.091+j*.047,.303,.168,.021,.017,j===1?gold:'#d5352c');
 const board=group(officer.rig.g,.221,.734,.412);
 box(board,0,0,0,.452,.57,.044,'#78382b',.018);
 box(board,0,0,.027,.395,.506,.008,'#ffe9bf');
 for(let j=0;j<5;j++){
  const y=.16-j*.077;
  box(board,.043,y,.034,.21,.012,.005,navy);
  box(board,-.124,y,.034,.044,.044,.006,'#376947');
 }
 box(board,0,.267,.041,.206,.084,.023,ink);
 const ok=group(officer.rig.g,.245,1.79,.16);
 disc(ok,0,0,0,.176,.045,'#2ab957');line(ok,[-.111,0,.036],[-.026,-.08,.036],.024,ivory);line(ok,[-.026,-.08,.036],[.1,.095,.036],.024,ivory);
 const bangs=group(officer.rig.head);
 for(let s of [-1,0,1])line(bangs,[.18*s,.432,0],[.29*s,.621-.066*Math.abs(s),0],.027,golden);
 const table=group(g,.432,0,.61);
 box(table,0,.626,0,2.6,.105,.88,'#86442c',.025);
 for(let s of [-1,1])box(table,s*1.04,.29,0,.13,.58,.54,'#663321');
 for(let j=0;j<3;j++)box(table,0,.678,.289*(j-1),2.59,.012,.28,'#b56736');
 const shots=[
 shotAt('The man in the middle','portrait','field',[
 [C.portrait,[-.73,1.73,5.49],[0,1.1,.08],51],[W.max,[.04,1.32,3.62],[0,1.18,.1],42],[C.field,[.61,1,2.83],[0,1.21,.11],43]]),
 shotAt('Counting the line','parade','judge',[
 [C.parade,[-3.66,2.67,5.74],[-1.93,1.03,1.5],48],[24.81,[-1.13,1.12,4.31],[-.68,1.01,1.51],48],[C.judge,[2.16,1.76,4.84],[.58,1.04,1.64],45]]),
 shotAt('The count checks out','judge','trick',[
 [C.judge,[2.2,1.43,4.62],[.9,1.08,1.4],43],[27.58,[.69,1.18,4.09],[.9,1.11,1.49],43],[C.trick,[.29,1.44,3.97],[.85,1.21,1.47],45]]),
 shotAt('Max comes apart','trick','double',[
 [C.trick,[-.73,1.28,3.76],[0,1.16,.16],42],[29.53,[-.28,1.41,2.58],[0,1.27,.09],41],
 [30.64,[.35,1.45,1.94],[.01,1.27,.13],40],[31.74,[.72,1.19,3.13],[0,1.51,.11],44],[C.double,[-.49,1.1,2.7],[0,1.58,.13],45]]),
 shotAt('One missing prisoner too many','double','catch',[
 [C.double,[-1.7,1.7,3.5],[-.52,1.32,.1],46],[35.46,[-1.23,1.35,3.61],[-.46,1.36,.15],48],[36.83,[.49,1.68,4.21],[.39,1.16,0],47],[37.68,[1.43,.54,2.27],[.86,.72,.17],43],[38.79,[1.09,1.41,2.51],[.87,1.27,.12],43],[C.catch,[.25,1.24,3.8],[.66,1.49,.11],45]]),
 shotAt('The discovery','catch','route',[
 [C.catch,[1.29,1.54,3.61],[.44,1.1,.69],43],[41.28,[.43,1.53,3.97],[.43,1.11,.66],45],[C.route,[-.47,1.33,4.57],[.39,1.12,.64],45]],{in:'cut'})];
 return {g,shots,update(t,pos,camera,c){
   dummy(t);other(t);sign.visible=(c?.path?.from??t)<C.trick;
   const catching=t>=C.catch;table.visible=catching;
   row.forEach(({a,x},i)=>{
    a.rig.g.visible=!catching;const s=x<0?1:-1,k=ramp(t,3.1+i*.038,3.46+i*.038)-ramp(t,4.81,5.17)+ramp(t,29,29.37);
    const wow=ramp(t,31.35,31.64)-ramp(t,35.79,36.32);
    const point=ramp(t,34.49,34.89)-ramp(t,36.24,36.7);
    const raise=.12*k+.55*point;
    a.act(t,x,0,0,.14*s,wow>.1?'shock':k>.2?'smug':'worried',{head:[s*(.13+.51*k),-.38*wow+.046*Math.sin(t*3+i),s*.09*k],
     pitch:-.145*wow,roll:-s*.11*wow,handL:[.28+.34*raise,.51+.9*raise,.21+.11*raise],
     handR:[-.27,.52+.41*wow,.18+.18*wow]});
   });
   back.forEach((a,i)=>{a.rig.g.visible=!catching&&(c?.path?.from??t)<C.trick;a.act(t,(i-3)*.89-.44,0,-1.25,0,'calm',{head:[.19*Math.sin(i+t*3),.05,.04]})});
   const walk=sat((t-23.58)/2.96),check=ramp(t,27.65,27.99),reaction=ramp(t,40.95,41.23);
   officer.rig.g.visible=(t>23&&(c?.path?.from??t)<C.trick)||catching;
   const p=stride(10.4*t,.58*(1-ramp(t,26.09,26.56)));
   const reach=Math.sin(12*t);
   officer.act(t,catching?.421:mix(-2.23,.87,walk),0,catching?-.09:1.41,catching?-.35+.61*reaction:1.17*(1-ramp(t,25.61,26.66))-.12,
    catching?(reaction>.25?'shock':'worried'):check>.3?'happy':'calm',
    {...p,head:catching?[.57-.92*reaction,.41-.47*reaction,.16]:[-.31*(1-walk),.26-.39*check,.039*reach],pitch:catching?.16-.31*reaction:.125*(1-check),
    handL:catching?[.46,.81+.55*reaction,.22]:[.38,.661,.428],handR:catching?[-.46,.81+.53*reaction,.18]:[-.18-.09*check,.824+.041*reach+.51*check,.43-.06*check]});
   board.visible=!catching;ok.visible=!catching&&check>.03;ok.scale.setScalar(check+.28*Math.sin(pi*check));bangs.visible=catching&&reaction>.29;
 }};
}
