import {T,G,group,box,rod,disc,ball,ring,scroll,link,stem,gold,paint,matte,glow,steel,onyx,trim,ink,red,walnut,ivory,peacock,pi,ramp,mix,W} from './art.js';
import {deck,response,finish} from './chess.js';
const V=(...xyz)=>new T.Vector3(...xyz);
const wood=paint('#dc8b4a'),lacquer=paint('#075967'),rope=paint('#f3be48'),ruby=paint('#e2213c');
function face(s){
 const head=group(s,0,2.294,-.805);
 ball(head,0,0,0,.332,.361,.315,wood);
 for(const d of [-1,1]){
   ball(head,d*.318,-.028,0,.063,.091,.055,wood);
   ring(head,d*.33,-.106,.032,.049,.009,gold);
   ball(head,d*.287,.105,.051,.057,.147,.154,ink);
 }
 ball(head,0,-.175,.239,.129,.104,.053,ink);
 ball(head,0,-.209,.27,.076,.02,.025,ivory);
 const eyes=[];
 for(const d of [-1,1]){
   const eye=group(head,d*.125,.014,.278);eye.rotation.y=d*.27;
   ball(eye,0,0,0,.098,.11,.041,ink);ball(eye,0,0,.008,.089,.098,.042,ivory);
   const pupil=group(eye,0,0,.046);
   ball(pupil,0,0,0,.045,.055,.019,onyx);ball(pupil,-.016,.022,.017,.012,.014,.006,ivory);
   const brow=ball(head,d*.123,.127,.278,.112,.026,.024,ink);brow.rotation.z=d*.27;
   const mustache=ball(head,d*.087,-.112,.308,.112,.036,.029,ink);mustache.rotation.z=-d*.18;
   scroll(head,[d*.11,-.123,.314],[d*.256,-.162,.28],[d*.249,-.074,.267],ink,.019);
   eyes.push({eye,pupil,brow,d});
 }
 ball(head,0,-.046,.334,.046,.065,.061,wood);
 const h=group(head,0,.275,0);
 ball(h,0,.063,-.047,.414,.265,.408,ivory);
 for(const d of [-1,1]){
   const fold=ball(h,.066*d,.004,.047,.359,.126,.369,paint(d===1?'#fff1c8':'#fff6de'));fold.rotation.z=d*.29;
   scroll(h,[d*.392,.098,.129],[d*.239,-.089,.428],[0,-.12,.407],rope,.018);
 }
 disc(h,0,-.029,.426,.094,.044,gold);ball(h,0,-.028,.457,.063,.077,.029,ruby);
 ball(h,-.021,.008,.48,.014,.016,.009,ivory);
 const feather=group(h,.06,.146,.032);feather.rotation.z=-.41;
 ball(feather,0,.228,0,.083,.214,.032,peacock);ball(feather,0,.301,.023,.058,.085,.025,rope);
 ball(feather,0,.313,.043,.036,.049,.017,onyx);
 return t=>{
   head.rotation.y=-.22+.23*ramp(t,.36,1.84)+.21*ramp(t,2.22,2.81)-.34*ramp(t,13.57,14.9)+.46*ramp(t,47.44,49.16);
   head.rotation.x=.09+.28*ramp(t,1.72,2.7)-.22*ramp(t,4.03,4.58)+.19*ramp(t,15.2,15.82)-.22*ramp(t,18.31,18.59)-.11*ramp(t,49.28,49.81);
   for(const {eye,pupil,brow,d} of eyes){
     pupil.position.y=-.019-.012*Math.sin(t*1.7);
     pupil.position.x=.022*Math.sin(t*1.9);
     brow.rotation.z=d*(.27-.27*ramp(t,18.31,18.65)+.24*ramp(t,47.14,48.6));
     eye.scale.y=1-.92*[1.68,5.65,15.38,18.91,48.12,51.7].reduce((a,x)=>a+Math.exp(-(((t-x)/.065)**2)),0)
   }
 }
}
function limb(g,d){
 const shoulder=V(d*.397,1.914,-.81);
 const casing=ball(g,...shoulder.toArray(),.151,.156,.154,lacquer);
 disc(g,d*.439,1.932,-.672,.071,.059,gold);
 const upper=link(g,.109,lacquer,.083),fore=link(g,.067,wood,.054),cuff=link(g,.094,gold);
 const elbow=ball(g,0,0,0,.108,.108,.108,gold),axle=disc(g,0,0,0,.051,.24,onyx);
 const wrist=group(g);
 ball(wrist,0,.069,0,.078,.074,.084,wood);rod(wrist,0,.137,0,.069,.046,gold);
 const fingers=[-1,1].map(k=>{
  const side=group(wrist,k*.049,.054,0);ball(side,0,-.018,0,.022,.059,.034,wood);
  ball(side,-k*.008,-.061,.002,.022,.024,.026,wood);return side
 });
 return (tip,close)=>{
   wrist.position.copy(tip);
   fingers.forEach((o,i)=>o.position.x=(i?1:-1)*mix(.079,.052,close));
   const hand=tip.clone().add(V(0,.135,0)),line=hand.clone().sub(shoulder);
   const mid=shoulder.clone().lerp(hand,.5);
   const along=line.clone().normalize(),out=V(d,.45,-.19);
   out.addScaledVector(along,-out.dot(along)).normalize();
   mid.addScaledVector(out,Math.sqrt(Math.max(.012,.629**2-line.lengthSq()*.25)));
   elbow.position.copy(mid);axle.position.copy(mid);
   upper(shoulder,mid);fore(mid,hand);cuff(mid.clone().lerp(hand,.14),mid.clone().lerp(hand,.27))
 }
}
export function automaton(s){
 const g=group(s);
 stem(g,0,1.31,-.862,[[0,0],[.437,0],[.44,.2],[.501,.509],[.286,.705],[0,.705]],lacquer);
 for(let d of [-1,1]){
   for(let i=0;i<4;i++)scroll(g,[.04*d,1.58+.089*i,-.397],[.179*d,1.547+.085*i,-.361],[.278*d,1.62+.089*i,-.448],rope,.012);
   ball(g,.289*d,1.491,-.635,.122,.159,.109,red);
 }
 for(let i=0;i<5;i++)disc(g,0,1.55+i*.089,-.37,.032,.043,gold);
 rod(g,0,1.995,-.817,.205,.106,red);rod(g,0,2.019,-.817,.223,.041,gold);
 const head=face(g),moving=limb(g,1),idle=limb(g,-1);
 return {g,update(t){
   head(t);idle(V(-.762,1.481,-.305),.44);
   const isQueen=t>30;
   const pickup=isQueen?47.58:16.89,drop=isQueen?49.02:18.33;
   const target=(isQueen?finish(t):response(t)).add(V(0,isQueen?.213:.13,0));
   const home=V(.757,1.489,-.286);
   const arrive=ramp(t,isQueen?46.93:15.4,pickup),leave=ramp(t,drop+.038,drop+.61);
   const k=arrive*(1-leave),tip=home.clone().lerp(target,k);
   tip.y+=.35*Math.sin(pi*k)+.24*Math.sin(pi*ramp(t,.1,2.61));
   moving(tip,ramp(t,pickup-.13,pickup+.045)*(1-ramp(t,drop,drop+.093)))
 }}
}

