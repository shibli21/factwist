import {G,T,group,mesh,box,ball,plate,rod,ring,disc,paint,ivory,ink,gold,W,C,mix,ramp,sat,pi} from '../art.js';
import {castle,player,terrain,sky,stride,line,navy,red,cream,golden,shotAt,puff} from '../world.js';
export function football(g){
 const f=group(g);f.userData.floats=true;
 ball(f,0,0,0,.184,.184,.184,'#fff4d4');
 const pts=new T.IcosahedronGeometry(1,0).attributes.position,seen=new Set();
 for(let i=0;i<pts.count;i++){
  const d=new T.Vector3().fromBufferAttribute(pts,i);
  if(seen.has(d.toArray().join()))continue;
  seen.add(d.toArray().join());
  const p=rod(f,...d.clone().multiplyScalar(.18).toArray(),.069,.019,ink,.056,5);
  p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d)
 }
 return f
}
function cover(g){
 const pivot=group(g);
 rod(pivot,0,0,0,.632,.081,'#343947',.631,48);
 rod(pivot,0,.048,0,.58,.02,'#525968',.58,48);
 for(let j=-4;j<=4;j++)box(pivot,0,.068,j*.112,Math.sqrt(.29-(j*.112)**2)*2,.03,.045,'#8997a5',.008);
 for(let i=0;i<12;i++)rod(pivot,.602*Math.cos(i*pi/6),.051,.602*Math.sin(i*pi/6),.022,.019,gold,.022,6);
 for(let s of [-1,1]){
   for(let k of [-1,1])rod(pivot,.42*s,.117,k*.114,.024,.14,ink);
   box(pivot,.42*s,.19,0,.056,.054,.28,ink,.018)
 }
 return pivot
}
function watch(g){
 const w=group(g);
 disc(w,0,0,0,.465,.112,gold);disc(w,0,0,.068,.414,.042,ivory);
 ring(w,0,.56,0,.086,.021,gold);rod(w,0,.475,0,.07,.087,ink);
 for(let i=0;i<60;i++){
   const a=i*pi/30;box(w,.37*Math.sin(a),.37*Math.cos(a),.094,.014,i%5?.029:.069,.008,ink).rotation.z=-a
 }
 const hand=group(w);
 box(hand,0,.146,.11,.026,.39,.02,red);disc(w,0,0,.133,.035,.025,ink);
 plate(w,0,-.156,.099,.485,.155,'10 MIN','#fff1cb','#25223a',false);
 return {w,hand}
}
export function buildMain(){
 const g=G();castle(g,-13,true);terrain(g,true);
 for(let x of [-5,5]){
   box(g,x,.004,0,.056,.012,16,cream);box(g,0,.004,x,10,.012,.055,cream);
   rod(g,x,1,-5,.03,2,ivory);box(g,x+.23,1.83,-5,.457,.334,.04,red)
 }
 const circle=ring(g,0,.008,-2.7,2.38,.022,ivory);circle.rotation.x=pi/2;
 box(g,0,.011,-2.7,10,.01,.037,cream);
 const board=group(g,0,0,-6.5);
 for(let s of [-1,1])rod(board,s*1.28,1.24,0,.066,2.48,'#572821');
 box(board,0,2.35,0,3.29,1.4,.155,'#783220',.051);
 plate(board,0,2.7,.088,3,.48,'SEP  •  1941',navy,cream,false);
 plate(board,0,2.11,.091,2.12,.544,'NED   v   POL','#124342','#fff4d6',false);
 for(let i=0;i<2;i++)for(let j=0;j<(i?2:3);j++)box(board,(i?1:-1)*1.238,2.11+.13-(i?.26:.13)*j,.11,.33,i?.25:.13,.018,(i?[cream,red]:[red,cream,navy])[j]);
 const team=Array.from({length:6},(_,i)=>player(g,['black','teal','copper','blue','teal','black'][i],i%2?red:ivory.color.getStyle()));
 const drops=Array.from({length:2},()=>ball(g,0,0,0,.042,.072,.044,paint('#38cfff')));
 const f=football(g),lid=cover(g),h=group(g);
 rod(h,0,.016,0,.688,.027,ink,.688,56);
 const hole=rod(h,0,.035,0,.618,.019,'#160e18',.618,56);
 const pair=[player(g,'teal','#0c83cc'),player(g,'copper','#f88b1a')];
 const {w,hand}=watch(g),dust=puff(g,0,.07,0,14,16);
 for(const a of team)a.rig.g.userData.floats=true;
 lid.userData.floats=true;w.userData.floats=true;
 const shots=[
 shotAt('Over the rooftops to the pitch','field','match',[
 [C.field,[-5.9,7,5],[0,3.9,-9.4],52],[6.56,[-1.26,3.18,.7],[0,2.21,-6.42],46],
 [7.53,[.38,2.17,.81],[0,1.85,-6.44],45],[C.match,[1.3,1.22,1.4],[-.67,1.16,-3.22],49]]),
 shotAt('The pass','match','hurry',[
 [C.match,[-3,.5,.16],[-1.84,.85,-2.54],49],[9.29,[-1.42,.53,.99],[-.99,.72,-2.39],48],[10.19,[1.85,.59,1.19],[2.13,.78,-2.32],48],[C.hurry,[2.85,1.06,1.67],[1.6,.95,-1.86],51]]),
 shotAt('Two anxious spectators','hurry','iron',[
 [C.hurry,[-1.29,1.72,4.66],[0,1,-.16],45],[11.89,[-.24,1.14,4.54],[0,.94,0],51],
 [12.73,[.91,1.48,2.78],[.78,1.12,.14],45],[C.iron,[1.32,2.41,2.88],[.24,.59,0],47]]),
 shotAt('Three pulls and a release','iron','clock',[
 [C.iron,[1.32,2.41,2.88],[.24,.59,0],47],[W.strain,[.52,1.31,4.17],[0,.57,.04],48],
 [W.lid,[-.24,.71,2.85],[.04,.39,.31],54],[17.28,[1.16,2.41,3.46],[0,.54,0],48],[C.clock,[.5,3.99,3.22],[-.46,.42,0],46]],{in:'fly',w:.25}),
 shotAt('Ten minutes left','clock','pit',[
 [C.clock,[-.69,1.29,3.47],[0,1.02,.72],43],[19.31,[.15,1.56,3.38],[0,1.115,.74],44],[C.pit,[.62,1.98,3.72],[.01,.76,.4],45]])];
 return {g,shots,update(t){
  const run=t-9.3,pass=sat(run/.93),q=ramp(t,10.18,10.54);
  const x=-.92+Math.min(0,run)*2.45+2.96*pass-q*1.7;
  f.position.set(x,.19+.58*4*pass*(1-pass)+.62*q,-2.27+1.67*q);
  f.rotation.z=-x*5;f.visible=t<10.77;
  if(t>10.8){
    const dx=(t-14.8)*2.45;
    f.visible=true;f.position.set(dx,.19+.225*Math.abs(Math.sin(dx*2.5)),-3.27);f.rotation.z=-dx*5;
  }
  team.forEach((a,i)=>{
    const k=i%2?-1:1,dt=t-9.3;
    const X=i===0?-1.26+Math.min(.06,dt)*2.43+Math.max(0,dt-.08)*.23:i===1?2.45-Math.min(.93,dt)*1.21+1.12-Math.max(0,dt-.93)*.32:k*(t-[0,0,14.99,15.94,12.57,11.43][i])*[0,0,2.45,1.98,1.56,2.23][i];
    const z=i<2?-2.45:-3.52-.74*(i-2);
    const steps=[14.4,10.8,14.4,13,11,14];
    const pose=stride(steps[i]*t+i,i<2?.86-.73*ramp(dt,i*.93,i*.93+.19):.9);
    const retreat=ramp(t,10.48,11.05);
    const runOut=i<2?k*(retreat*retreat*.57+Math.max(0,t-11.05)*2.2):0;
    if(i<2&&t>10.64)Object.assign(pose,stride(14*t+i,.13+.75*retreat));
    if(i<2){
     const kick=ramp(t,9.1+i*.89,9.33+i*.89)-ramp(t,9.36+i*.89,9.6+i*.89);
     if(kick>0)pose.footL=[.115,0,0],pose.footR=[i?-.037:-.098,.17*kick,.312*kick];
    }
    a.act(t,X-runOut,0,z,i<2?k*(1.13-2.28*retreat):k*1.26,i<2?'smug':'calm',{...pose,head:[-k*.43,.15,.08*k]});
  });
  const strain=ramp(t,13.38,14.28),lift=ramp(t,17.87,18.32),drag=ramp(t,18.11,18.78);
  const tug=Math.pow(.5+.5*Math.sin(6.5*(t-14.52)),3)*strain*(1-lift);
  lid.position.set(-1.62*drag,.075+.042*tug+.54*lift-.54*drag,0);
  lid.rotation.z=.025*tug-.57*lift+.57*drag;
  dust((t-18.11)/.64);
  pair.forEach((a,i)=>{
   a.rig.g.visible=t>10.655;const s=2*i-1,bend=strain*(1-lift),shift=drag*(i?.18:1.62);
   const drop=drops[i],u=(t-11.7-i*.55)/.75;
   drop.visible=u>0&&u<1;drop.userData.floats=true;
   drop.position.set(s*1.088,1.43-.47*u*u,.287);drop.scale.set(.052,.078,.043).multiplyScalar(Math.max(.01,Math.sin(pi*u)));
   const focus=ramp(t,11.42+i*.17,11.64+i*.17)-ramp(t,12.46,12.7);
   const pull=lift*(1-drag);
   const pose={hip:-.026-bend*.34+.043*tug,pitch:(.69-.26*tug)*bend-.22*pull,head:[s*(.58-.44*focus),.29-.29*focus-.22*bend+.16*tug,s*(.08+.09*tug)],
    footL:[.14,0,.18* bend],footR:[-.14,0,-.19*bend]};
   for(let j of [-1,1])pose[j>0?'handL':'handR']=[j*(.27-.16*bend),.45-.18*bend+.04*tug+pull*.29,.11+.33*bend+.33*pull];
   if(t>=14.28&&t<18.76){
    const hold=i?1-ramp(t,18.02,18.24):1-ramp(t,18.45,18.66);
    const theta=lid.rotation.z,dx=s*.42*Math.cos(theta)-.19*Math.sin(theta);
    const contactY=lid.position.y+s*.42*Math.sin(theta)+.19*Math.cos(theta);
    const dz=.86+shift-s*(lid.position.x+dx);
    for(const j of [-1,1]){
     const hand=pose[j>0?'handL':'handR'];
     pose[j>0?'handL':'handR']=[mix(hand[0],.096*j,hold),mix(hand[1],contactY,hold),mix(hand[2],dz,hold)];
    }
    pose.footR[1]=.18*Math.max(0,Math.sin(2*drag*pi));
    pose.footL[1]=.17*Math.max(0,-Math.sin(2*drag*pi));
    pose.pitch-=.12*drag;
   }
   if(t<13.39&&i===1)pose.handR=[-.31,.64+.58*focus,.24+.17*focus];
   a.act(t,s*(.86+shift),0,0,-s*(.46+1.1*strain),lift>.26?'shock':tug>.27?'happy':focus>.36?'talk':'worried',pose);
  });
  w.visible=t>18.575;w.scale.setScalar(.01+.99*ramp(t,18.574,18.86));w.position.set(0,1.2-.15*ramp(t,19.58,20.48),.83);w.rotation.y=.22*Math.sin(t*3);hand.rotation.z=mix(-4*pi,pi/3,ramp(t,18.46,19.19));
 }};
}
