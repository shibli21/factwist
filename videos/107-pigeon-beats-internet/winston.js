import {T,group,mesh,box,ball,rod,plate,ink,paint,matte,pi,ramp,mix} from './art.js';

const blue=paint('#445881'), down=paint('#93abca'), pale=matte('#d3e1ed'), jade=paint('#088589'),
      violet=paint('#7048a2'), coral=paint('#fb6040'), beak=paint('#ffa627'), black=matte('#14152c');
export function card(g){
 const c=group(g);
 box(c,0,0,0,.16,.174,.034,ink,.012);
 for(let i=-3;i<=3;i++) box(c,i*.02,.055,.0185,.013,.044,.005,beak);
 plate(c,0,-.017,.019,.144,.091,'4 GB','#e62530','#ffffff',false,.95);
 return c;
}
// Local +Z is the beak. The folded wing swings out from the shoulder,
// then the primaries lag behind the elbow on each power stroke.
export function pigeon(g){
 const root=group(g), pivot=group(root,0,.19,0), torso=group(pivot,0,.162,0);
 const tail=group(torso,0,-.04,-.21);
 for(let i=-2;i<=2;i++){
   const p=group(tail); p.rotation.y=i*.16;
   ball(p,0,0,-.15,.064,.038,.22,i%2?blue:ink);
 }
 ball(torso,0,0,0,.238,.24,.345,down);
 ball(torso,0,-.026,.118,.217,.213,.251,pale);
 ball(torso,0,.117,.116,.204,.194,.221,violet);
 ball(torso,0,.176,.127,.192,.19,.213,jade);
 const head=group(torso,0,.26,.151), eyes=[], wings=[], feet=[];
 ball(head,0,.032,0,.211,.201,.202,blue);
 const bill=group(head,0,-.015,.175);
 const upper=rod(bill,0,0,.055,.076,.169,beak,.009); upper.rotation.x=pi*.53;
 const lower=ball(bill,0,-.035,.048,.057,.03,.078,coral);
 ball(bill,0,.046,.021,.046,.029,.046,pale);
 for(const s of [-1,1]){
   const eye=group(head,s*.107,.049,.142);eye.rotation.y=s*.55;
   ball(eye,0,0,0,.082,.092,.042,black);
   const opened=group(eye);
   ball(opened,0,0,.007,.077,.085,.046,'#fff9ee');
   ball(opened,-s*.008,0,.035,.058,.065,.026,'#ffac28');
   ball(opened,-s*.008,0,.047,.047,.058,.023,black);
   ball(opened,-.016,.029,.07,.015,.018,.007,'#ffffff');
   const lid=ball(eye,0,.109,.039,.088,.048,.044,blue);
   const brow=ball(eye,0,.103,.067,.072,.013,.012,black);
   eyes.push({s,lid,brow,eye});
   const shoulder=group(torso,s*.175,.084,.054), hinge=group(shoulder);
   ball(hinge,s*.158,0,0,.247,.069,.179,down);
   const fan=group(hinge,s*.273,0,0);
   for(let i=0;i<7;i++){
     const feather=group(fan);feather.rotation.y=s*(i*.217-.22);
     const l=.235-.014*i;
     ball(feather,s*l,-.005,0,l+.014,.028,.066,i%2?blue:ink);
   }
   for(let i=0;i<4;i++)ball(hinge,s*(.389-.022*i),.013,.109-.076*i,.131,.048,.059,i%2?down:pale);
   for(let i=0;i<2;i++)ball(hinge,s*(.22+.056*i),.047,0,.025,.023,.154,ink);
   wings.push({s,shoulder,hinge,fan});
   const leg=group(root,s*.107,.204,0);feet.push(leg);
   rod(leg,0,-.091,0,.026,.186,coral);
   rod(leg,0,-.092,0,.042,.063,s===1?beak:jade);
   for(let j=-1;j<=1;j++){
     const toe=group(leg,0,-.183,0);toe.rotation.y=j*.51;
     ball(toe,0,0,.045,.019,.021,.094,coral);
   }
 }
 return {root,act(t,{fly=0,phase=t*18.45,peck=0,smug=0,bank=0,nod=0,turn=0,coo=0}={}){
    const stroke=Math.sin(phase);
    pivot.rotation.set(fly*.47+peck*1.39+nod*.13,0,bank);
    torso.position.y=.162+.009*Math.sin(4*t)-.038*fly*stroke-.065*peck;
    head.rotation.set(-fly*.43+peck*.34+.067*Math.sin(5*t)-.12*coo,turn,.07*Math.sin(3*t)+smug*.16);
    lower.position.y=-.028-.014*coo;
    tail.rotation.x=.26-.42*fly+.18*stroke*fly;
    const blink=ramp(Math.cos(2.96*t+.87),.981,.9998);
    for(const {s,lid,brow,eye} of eyes){
      eye.scale.y=1-.89*blink;
      lid.visible=smug>.01;lid.scale.y=.042*smug;lid.position.y=.094-.051*smug;
      lid.rotation.z=s*.21*smug;
      brow.position.y=.086-.046*smug+s*.013*smug;
      brow.rotation.z=s*(.15+.22*smug);
    }
    for(const {s,shoulder,hinge,fan} of wings){
      shoulder.rotation.order='YZX';
      shoulder.rotation.y=s*mix(1.48,.10-.14*stroke,fly);
      shoulder.rotation.z=s*mix(-.32,stroke*.97+.15,fly);
      hinge.rotation.x=mix(-1.56,-.27+.16*Math.cos(phase),fly);
      fan.rotation.z=s*fly*.46*Math.sin(phase-.95);
      fan.scale.x=.57+.43*fly;
    }
    feet.forEach(f=>f.rotation.x=fly*.91);
 }};
}

