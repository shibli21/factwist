import * as THREE from 'three';
import { paint, matte, glow } from '@kit/toy/mat.js';
import { M, G, at, rbox, pipe } from '@kit/toy/parts.js';

const ball = new THREE.SphereGeometry(1, 24, 16);
const oval = (mat, x, y, z, a, b, c) => M(ball, mat, {at:[x,y,z],scale:[a,b,c]});

// Geronimo. Local +Z is forward, soles are the origin.
export function beaver() {
  const fur = matte('#b95720',.54), dark = matte('#5a251b',.52);
  const cream = matte('#ffbf70'), ink = paint('#21131c'), white = matte('#fffbea');
  const rim = paint('#ffaf21'), lens = paint('#11709d'), shine = glow('#fffdf1',1.1);
  const root = G(), body = G(), head = at(G(),0,.675,0);
  const tail = at(G(),0,.085,-.15);
  tail.add(oval(dark,0,0,-.285,.176,.056,.36));
  for (const s of [-1,1]) for(let i=-2;i<=2;i++) {
    const pts=[];
    for(let j=-30;j<=30;j++){
      const x=j*.006, z=i*.108+s*x;
      const f=1-(x/.176)**2-(z/.36)**2;
      if(f>.045) pts.push([x,.055*Math.sqrt(f),z-.285]);
    }
    tail.add(M(pipe(pts,.005,5,12),matte('#39181a')));
  }
  root.add(body,tail);
  body.add(oval(fur,0,.298,-.034,.274,.272,.235),
    oval(cream,0,.264,.107,.188,.194,.114),head);
  head.add(oval(fur,0,0,0,.343,.282,.274),
    oval(dark,0,.164,0,.311,.062,.233),
    oval(ink,0,-.115,.267,.104,.074,.038),
    oval(ink,0,-.021,.340,.066,.043,.042));
  const teeth = at(G(),0,-.126,.312);
  head.add(teeth);
  const sides = [-1,1].map(s=>{
    const foot=oval(dark,s*.157,.057,.086,.105,.057,.143);
    root.add(foot);
    const arm=at(G(),s*.218,.402,.054);
    arm.add(oval(fur,0,-.055,.054,.076,.116,.083),
      oval(dark,0,-.109,.121,.076,.072,.065));
    body.add(arm);
    const eye=at(G(),s*.132,.027,.246,s*.25);
    eye.add(oval(white,0,0,0,.075,.092,.036),
      oval(ink,-s*.009,-.004,.028,.046,.061,.021),
      oval(shine,-.021,.019,.047,.013,.016,.006));
    const brow=oval(dark,s*.14,.119,.221,.063,.015,.022);
    const goggle=at(G(),s*.128,.218,.163,s*.36);
    goggle.rotation.order='YXZ';
    goggle.rotation.x=-.64;
    goggle.add(oval(dark,0,0,0,.131,.103,.047),
      oval(rim,0,0,.023,.117,.094,.046),
      oval(lens,0,0,.044,.099,.077,.037),
      M(pipe([[-.065,.01,.07],[-.045,.04,.071],[-.01,.052,.071]],.007,6,8),shine));
    head.add(oval(fur,s*.269,.181,-.025,.087,.097,.058),
      oval(dark,s*.275,.19,.016,.057,.062,.024),
      oval(cream,s*.071,-.074,.277,.105,.074,.075),
      eye,brow,goggle);
    teeth.add(M(rbox(.055,.085,.031,.011),white,{at:[s*.03,-.022,0]}));
    return {s,arm,foot,eye,brow};
  });
  head.add(oval(rim,0,.222,.21,.043,.019,.019));
  root.animate=(t,mode='idle')=>{
    const walk=mode==='walk', gnaw=mode==='gnaw', shock=mode==='shock';
    const step=Math.sin(t*15), chomp=gnaw?Math.sin(t*27):0;
    const blink=mode==='blink'?.05:Math.min(1,.05+Math.abs(Math.sin(t*1.37+.8))*14);
    body.position.y=walk?.033*Math.abs(step):.006*Math.sin(t*4);
    body.rotation.z=walk?.085*step:0;
    head.rotation.set(shock?-.17:gnaw?.13+chomp*.095:.04*Math.sin(4*t),gnaw?0:.118*Math.sin(2.6*t),shock?.09:.052*Math.cos(3*t));
    teeth.position.y=-.126+chomp*.022;
    tail.rotation.y=(walk?.32:.09)*Math.sin(t*(walk?15:3));
    for(const {s,arm,foot,eye,brow} of sides) {
      foot.position.y=.057+(walk?.075*Math.max(0,step*s):0);
      foot.position.z=.086+(walk?.093*s*Math.cos(15*t):0);
      arm.rotation.x=shock?-1.52:gnaw?-.85+chomp*.12:walk?.48*s*Math.cos(15*t):-.2+.064*Math.sin(t*4);
      arm.rotation.z=s*(shock?1.16:gnaw?-.78:-.26);
      eye.scale.y=shock?1.18:blink;
      brow.rotation.z=s*(shock?-.24:gnaw?.31:-.12);
      brow.position.y=shock?.14:gnaw?.096:.119;
    }
  };
  root.animate(0);
  return root;
}
