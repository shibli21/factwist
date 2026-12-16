import {T,G,group,mesh,paint,matte,glow,steel,box,rod,disc,ring,ball,plate,actor,makeCast,room,shot,wheel,rack,pendant,floor,ivory,gold,ink,enamel,oak,cherry,lamp,mix,ramp,pi,W,C,lathe,rng,MOOD,repeat} from '../art.js';

const cool={...MOOD.R_COLD,sun:'#ffedc9',sunI:2.18,sat:1.26,outline:.77,vig:.23,hazeD:.0019,haze:'#89b1cb',bloom:.81};
function rotor(g,x,y,z){
 const a=group(g,x,y,z);
 ring(a,0,0,0,.53,.065,steel());disc(a,0,0,-.06,.51,.04,ink);
 const blades=group(a);
 for(let i=0;i<6;i++){
  const spoke=group(blades);spoke.rotation.z=i*pi/3;
  box(spoke,0,.25,0,.124,.44,.039,'#799fb4',.018).rotation.z=.29
 }
 disc(a,0,0,.052,.103,.09,gold);return blades;
}
function hall(s){
 floor(s,65,86,'#6a8394','#859cac',1.48);
 box(s,0,6.7,-25,46,13.4,.25,'#233e51');
 for(let i=-3;i<=3;i++){
   let x=i*5.45;
   for(let d of [-1,1]){
      rack(s,x+d*2.14,-13.62,21,14,true);
      box(s,x+d*1.49,.008,-13.6,.088,.012,21,'#ffca34');
   }
   for(let j=0;j<4;j++){
     const z=-5-j*5;
     box(s,x,8.89,z,5.46,.18,.19,ink);
     box(s,x,8.73,z,2.2,.12,.31,lamp);
   }
   box(s,x,4.1,-24.77,3.24,8.2,.17,'#2d576c');
   plate(s,x,4.79,-24.67,2.97,1.4,'0'+(i+4),'#142f40','#ffedbc');
 }
 for(let i=-3;i<=3;i++)rack(s,i*5.46,-24.12,6,5);
}
function vaultDoor(s){
 const blue=paint('#324d70');
 for(const d of [-1,1]){
   box(s,d*6,4,0,8.1,8,.44,blue);
   box(s,d*2.076,2,0,.29,4,.58,steel(.38));
   box(s,d*2.46,2,.34,.29,4,.27,gold);
   for(let j=0;j<4;j++)box(s,d*2.46,1.96+j*.47,.493,.14,.206,.06,lamp,.025)
 }
 box(s,0,6.01,0,4,4,.44,blue);box(s,0,4.12,.24,4.34,.23,.16,steel());
 box(s,0,4.7,.294,3.05,.65,.11,ink,.031);plate(s,0,4.7,.36,2.93,.55,'V A U L T','#163146','#ffc74f');
 const hinge=group(s,-1.95,2.014,.023),door=group(hinge,1.95,0,0);
 rod(hinge,0,0,0,.11,3.8,gold);
 for(const d of [-1,1])box(door,-1.538,d*.853,0,.96,.26,.34,steel(),.04);
 disc(door,0,0,0,1.948,.35,steel(.44),80);disc(door,0,0,.185,1.78,.1,blue,80);
 disc(door,0,0,.235,1.28,.107,steel(.3),72);
 ring(door,0,0,.261,1.59,.045,gold);ring(door,0,0,.285,1.26,.053,ink);
 const handle=group(door,0,0,.42);
 ring(handle,0,0,.18,.79,.077,cherry);disc(handle,0,0,.12,.278,.48,gold);
 for(let i=0;i<20;i++){
   let a=i*pi/10;
   disc(door,1.85*Math.cos(a),1.85*Math.sin(a),.196,.049,.069,ink,6);
   if(i%4===0){
     const b=group(handle);b.rotation.z=a;box(b,0,.494,.18,.104,.549,.109,gold,.022);
   }
 }
 const lights=[0,1,2].map(i=>disc(door,(i-1)*.29,1.421,.272,.087,.067,cherry));
 return t=>{handle.rotation.z=3.25*ramp(t,30.64,31.97);
 hinge.rotation.y=1.64*ramp(t,31.99,33.53);
 lights.forEach((l,i)=>l.material=t>31.25+i*.26?glow('#36ff96',1.7):cherry)};
}
export function buildVault(){
 const g=G(),s=group(g),cast=makeCast(g);hall(s);const open=vaultDoor(s);
 const clerk=actor(cast,'vault manager','senior',1.29,1.12,-.27);
 clerk.at(29.39).face('worried').strokeChin(1.37);clerk.at(30.97).face('shock').point([-.2,2,1.12],{hold:1.15});
 clerk.at(32.25).face('happy').nod();
 const fan=rotor(s,.57,2.24,-20.63);
 box(s,0,2.21,-21.01,2.93,1.71,.56,enamel,.083);
 plate(s,-.639,2.31,-20.71,1.14,.73,'CLIMATE|CONTROL','#0a3042','#70ffc9');
 for(let i=0;i<7;i++)box(s,-1.08+i*.148,1.744,-20.71,.087,.141,.05,i<5?glow('#30ffb6',1.34):ink);
 const shots=[
 shot('Doubt, lock, then through the vault','vault','paid',[
 [C.vault,[2.84,1.09,5.78],[1.18,1.12,1.13],43],
 [30.95,[1.14,1.64,5.41],[1.16,1.22,1.19],43],
 [32.08,[-.18,2.68,8.57],[0,2.17,.35],53],
 [33.46,[-.48,2.03,5.53],[-.04,1.89,-.78],49],
 [35.14,[.12,1.12,-5.86],[.48,1.39,-12.62],54],
 [C.paid,[.53,1.49,-7.76],[.82,1.63,-13.7],52]],cool,{carry:[.92,.105,.17,.18,.22,.62],shadow:22}),
 shot('Past the stacked wheels to the spinning fan','aisle','check',[
 [C.aisle,[.345,2.67,-10.37],[-.91,2.24,-15.12],54],
 [38.94,[.12,2.26,-11.81],[-.77,2,-16.72],52],
 [39.8,[-.33,2.47,-14.79],[-.13,2.14,-20.57],51],
 [C.check,[.075,2.3,-15.44],[-.02,2.16,-20.57],50]],cool,{carry:[.85,.25,.19,.75]})];
  return {g,shots,cast,update(t){cast.update(t);open(t);fan.rotation.z=t*4.12}};
}
export function buildTotal(){
 const g=G(),s=group(g);hall(s);
 // The inspection number on a single wheel becomes a long view down the centre aisle.
 const board=group(s,0,6.33,-3.315);
 // High roof and cross beams appear as the lens clears the central row.
 box(s,0,10.5,-8,46,.19,40,'#264054');
 for(let i=-3;i<=3;i++)box(s,i*5.46,9.83,-10,.22,.58,30,'#193044');
 for(const z of [-20,-14,-8,-2,4])box(s,0,9.31,z,44,.22,.22,ink);
 box(board,0,0,0,4.12,1.74,.26,gold,.11);
 box(board,0,0,.131,4,1.6,.076,enamel,.037);
 for(const d of [-1,1])rod(board,d*1.44,1.79,0,.03,2,ink);
 const title=plate(board,0,.49,.179,3.77,.41,'SUMMER  2026','#104556','#ffeab0',false);
 const total=plate(board,0,-.165,.18,3.85,.81,'500,000','#142939','#ffdd76');
 const dollars=plate(board,0,-.165,.181,3.85,.81,'$350 MILLION','#142939','#ffdd76');
 const coin=wheel(s,0,1.42,-16.77,.64);coin.rotation.x=pi/2;
 box(s,0,.638,-16.77,1.518,.285,.932,oak,.062);
 for(const d of [-1,1])for(let z of [-17.05,-16.49])disc(s,.55*d,.258,z,.258,.138,ink);
 const shots=[shot('One wheel becomes the warehouse total','total','end',[
 [C.total,[.19,1.49,-13.72],[.018,1.396,-16.31],47],
 [50.38,[-.51,1.76,-12.81],[-.036,1.38,-16.3],47],
 [51.62,[-.33,2.64,-6.73],[-.09,2.04,-13.56],52],
 [53.46,[-1.97,5.48,8.38],[.58,4.31,-3.16],47],
 [55.13,[.11,6.81,6.66],[.01,5.22,-3.15],48],
 [C.end,[3.83,8.91,8.91],[-.31,5.32,-3.13],45]],room,{carry:[.84,.215,.37,.17,.33,.88],shadow:32})];
  return {g,shots,update(t){
 total.visible=t<54.34;dollars.visible=!total.visible;
 dollars.scale.setScalar(1+.041*Math.exp(-(((t-54.57)/.105)**2)));
 }};
}
