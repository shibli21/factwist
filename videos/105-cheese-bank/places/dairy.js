import {G,T,group,mesh,paint,matte,glow,steel,box,rod,disc,ring,ball,plate,actor,makeCast,room,shot,wheel,rack,pendant,floor,ivory,gold,ink,enamel,oak,cherry,lamp,mix,ramp,pi,W,C,lathe,rng,MOOD} from '../art.js';

function churn(s,x,z,h=1){
 const a=group(s,x,0,z);a.scale.setScalar(h);
 mesh(a,lathe([[0,0],[.31,0],[.32,.05],[.32,.74],[.22,.88],[.22,.99],[0,1]]),steel(.45),0,0,0);
 for(const y of [.07,.72,.96])rod(a,0,y,0,.332-(y>.8?.09:0),.042,enamel);
 rod(a,0,1,0,.26,.055,steel());rod(a,0,1.06,0,.084,.08,enamel);
 plate(a,0,.47,.322,.43,.24,'MILK','#fffae6','#144c7b');
 for(const d of [-1,1])ring(a,.32*d,.73,0,.091,.018,gold);
}
function cow(s,x,z,n){
 const c=group(s,x,0,z);
 const white=matte('#fff7db'),spot=matte('#302132'),rose=paint('#ff9587');
 ball(c,0,.88,-.53,.65,.64,1.02,white);
 for(const a of [-1,1]){
   ball(c,.46*a,1,-.73,.24,.38,.42,spot);
   for(const b of [-1,1]){rod(c,a*.34,.39,-.48+b*.53,.116,.65,white);rod(c,a*.34,.09,-.48+b*.53,.139,.18,spot)}
 }
 const head=group(c,0,1.28,.42);
 rod(c,0,.97,.25,.46,.21,cherry);rod(c,0,.78,.69,.105,.17,gold,.06);
 ball(head,0,0,0,.532,.56,.422,white);
 ball(head,-.225,.175,.28,.233,.282,.12,spot);
 const lids=[];
 for(const d of [-1,1]){
   const e=group(head,.56*d,.21,0);e.rotation.z=d*.31;
   ball(e,0,0,0,.245,.133,.11,spot);ball(e,0,0,.071,.179,.085,.056,rose);
   rod(head,d*.32,.5,0,.107,.314,ivory,.009).rotation.z=-d*.38;
   const eye=group(head,d*.224,.12,.39);
   ball(eye,0,0,0,.116,.146,.076,white);ball(eye,-.016*d,.005,.06,.067,.094,.036,ink);ball(eye,-.028,.039,.093,.021,.026,.014,white);
   lids.push(eye);
 }
 ball(head,0,-.211,.364,.465,.245,.199,rose);
 for(const d of [-1,1])ball(head,.2*d,-.16,.545,.058,.039,.021,'#852f32');
 const lip=ball(head,0,-.34,.523,.082,.032,.023,spot);
 return t=>{const u=t-15.34+n*.27;head.rotation.z=.08*Math.sin(u*3.3)+.18*ramp(u,.9,1.3);
 head.position.y=1.25+.054*Math.sin(u*4.7);lip.scale.y=.023+.084*Math.sin(8*u)**4;
 for(const eye of lids)eye.scale.y=1-.96*Math.exp(-((u-.66)**2)/.002)};
}
export function buildFarm(){
 const g=G(),s=group(g),r=rng(41);
 box(s,0,-.1,0,100,.2,100,'#87c241');
 for(let i=0;i<8;i++)ball(s,i*7-25,-.6,-16-r()*12,10,3+r()*4,8,i%2?'#6c9d44':'#50834c');
 for(let i=0;i<16;i++){const x=r()*30-15;ball(s,x,1.64,-11-r()*5,.63,2+r()*3,.72,'#215b3a')}
 for(let i=0;i<86;i++){const x=r()*17-8,z=r()*8-4; if(Math.abs(x)<1.55&&z<2)continue;
   rod(s,x,.08,z,.011,.16,'#659628',.01,6);ball(s,x,.17,z,.046,.039,.046,i%2?'#fff4ec':'#ffc31d')}
 const barn=group(s,-2.75,0,-7);barn.rotation.y=.25;
 box(barn,0,1.63,0,5.6,3.26,4,'#d54f37');
 for(let k=-13;k<=13;k++)box(barn,k*.206,1.64,2.01,.028,3.25,.06,'#9f3821');
 for(let d of [-1,1]){
 box(barn,1.46*d,4,0,3.37,.16,4.63,ink).rotation.z=-d*.51;
 box(barn,.667*d,1.27,2.08,1.29,2.54,.12,'#8b3024');
 box(barn,.68*d,1.27,2.18,.087,2.75,.067,ivory).rotation.z=-d*.464;
 box(barn,1.37*d,1.34,2.18,.119,2.68,.06,ivory)}
 box(barn,0,2.72,2.19,3,.15,.07,ivory);
 const tri=mesh(barn,new T.CylinderGeometry(1.9,1.9,4,3),matte('#bb3226'),0,3.08,0);tri.rotation.x=pi/2;tri.scale.x=1.66;
 disc(barn,0,3.72,2.15,.49,.07,ivory);disc(barn,0,3.72,2.2,.374,.06,'#4a3440');
 rod(s,1.23,2,-8,1.03,4,'#c7dada');ball(s,1.23,4,-8,1.04,.71,1.04,cherry);
 for(const z of [-3.5,1.28]){
   for(let x=-9;x<=9;x+=2)box(s,x,.62,z,.125,1.24,.125,ivory,.022);
   for(const y of [.28,.61])box(s,0,y,z+.09,20,.112,.083,ivory);
 }
 const heads=[cow(s,0,0,0),cow(s,-2.1,-.76,2),cow(s,2.15,-.32,3)];
 churn(s,.55,1.92,.94);churn(s,1.24,1.8,.74);churn(s,-1.47,1.86,.72);
 const shots=[shot('Down past the barn to the morning shift','cow','wallet',[
 [C.cow,[-1.98,3.43,6.11],[-.37,1.25,.61],51],
 [15.31,[-.43,1.83,4.91],[0,1.21,.58],46],
 [16.32,[.13,1.72,4.81],[.079,1.13,.66],45],
 [16.99,[.91,1.38,4.71],[.55,.59,2.04],45],
 [C.wallet,[1.1,1.18,4.51],[.59,.55,2.15],44]],MOOD.R_DAY,{carry:[.85,.16,.085,.16,.72]})];
 return {g,shots,update:t=>heads.forEach(u=>u(t))};
}
export function buildDairy(){
 const g=G(),s=group(g),cast=makeCast(g);
 floor(s,30,30,'#b86643','#cc7d57',.6);
 box(s,0,3.77,-4.39,29,7.54,.24,'#fdd391');
 for(let i=-5;i<=5;i++){
   const x=i*2.58;
   box(s,x,3.6,-4.13,.2,7.2,.24,oak);
   box(s,x,5.045,0,.21,.22,13,oak);
   if(i%2===0)pendant(s,x+.6,3.62,-.44);
 }
 for(let i=0;i<4;i++)box(s,0,.24+i*.46,-4.17,27,.412,.116,'#468780');
 rack(s,2.82,-3.34,9,7);rack(s,-5.81,-3.29,6,7);
 const maker=actor(cast,'cheesemaker','teal',-1.12,-.79,.24);
 maker.at(C.dairy).face('happy').wave({dur:.94});maker.at(7.65).face('worried').lookAt([-.08,.89,.36],{dur:1.31});
 maker.at(9.07).point([1.16,1.59,.27],{hold:1.9}).face('think');
 maker.at(17.6).face('worried').shakeHead(2);maker.at(19.68).shrug();
 maker.at(20.8).face('shock').lookAt([2.7,1.58,.18],{dur:1.45});
 maker.at(36.07).face('happy').nod(2);
 churn(s,-1.92,.58,1.04);churn(s,-2.58,.29,.89);
 // Worktop and rear rack.
 box(s,.84,.82,.28,4.41,.142,1.15,'#b36c32',.042);
 box(s,.84,.731,.28,4.18,.055,1,'#704029');
 for(let x of [-1.16,2.83])for(let z of [-.1,.69])box(s,x,.366,z,.147,.732,.14,oak);
 const invoice=group(s,-.24,.895,.45);invoice.rotation.x=-.27;
 box(invoice,0,.301,0,.548,.6,.05,ink,.026);
 plate(invoice,0,.30,.028,.5,.551,'MILK|BILL|DUE','#fff4c8','#b4251c');
 const paid=plate(invoice,0,.146,.034,.5,.211,'PAID','#0c855e','#ffffff');paid.rotation.z=.079;
 const cheese=wheel(s,.877,1.143,.335,.49);
 const cal=group(s,2,.91,.06);
 box(cal,0,.503,0,.957,1.028,.105,'#873320',.05);
 plate(cal,0,.873,.055,.896,.217,'AGE','#be301e','#fff4d8',false);
 for(let i=0;i<4;i++)ring(cal,-.303+i*.202,1,.031,.065,.013,gold);
 const leaves=[];
 for(let i=1;i<=12;i++){
  const a=group(cal,0,.765,.06+(12-i)*.005);
  plate(a,0,-.36,0,.899,.71,i+'|MONTH'+(i>1?'S':''),'#fff4d8','#142c36',false);leaves.push(a);
 }
 const wallet=group(s,-.039,.896,.481);wallet.rotation.y=-.3;
 for(let i=0;i<2;i++){
   const side=group(wallet,0,.182,0);side.rotation.y=i===0?.67:-.67;const x=i===0?-.172:.172;
   box(side,x,0,0,.35,.362,.043,'#562b20',.021);
   box(side,x,-.016,.029,.291,.24,.034,'#a65428',.015);
   for(let j=0;j<3;j++)box(side,x,.078-j*.042,.047,.27,.012,.009,'#f6c478');
 }
 const fly=group(wallet,0,.22,.12);
 ball(fly,0,0,0,.036,.03,.04,ink);
 const wings=[-1,1].map(d=>ball(fly,d*.044,.024,0,.039,.017,.02,ivory));
 const shots=[
 shot('Follow the milk bill across the ageing table','dairy','cow',[
 [C.dairy,[-2.18,1.7,4.12],[-1.08,1.07,-.2],48],
 [7.35,[-1.86,1.6,3.83],[-.92,1.12,-.22],46],
 [8.22,[-.67,1.78,2.91],[-.27,1.13,.46],42],
 [9.34,[-.36,1.81,2.79],[-.145,1.14,.47],42],
 [10.32,[.76,2.04,3.86],[.92,1.138,.37],48],
 [11.38,[2.1,1.91,3.13],[1.97,1.31,.139],44],
 [12.4,[2.28,2.15,3.03],[1.96,1.34,.14],44],
 [13.31,[1.45,3.62,1.87],[.9,1.27,.37],45],
 [C.cow,[1.19,3.82,1.57],[.865,1.29,.37],44]],room,{subject:[cheese,cal],carry:[.73,.125,.15,.075,.17,.11,.095,.14,.65]}),
 shot('Track the fly from the wallet up the stacks to the worried maker','wallet','loan',[
 [C.wallet,[-.245,1.66,2.48],[-.074,1.083,.57],45],
 [19.36,[-.43,1.45,2.18],[-.048,1.076,.602],44],
 [20.45,[-.156,2.21,4.27],[-.01,1.71,-1.51],51],
 [21.57,[.22,1.83,3.86],[-.69,1.18,-.52],45],
 [C.loan,[.41,1.71,3.67],[-.763,1.17,-.55],44]],room,{carry:[.8,.15,.15,.16,.62]}),
 shot('The maker nods as the milk bill is settled','paid','aisle',[
 [C.paid,[-1.18,1.79,3.13],[-.57,1.18,-.15],44],
 [36.96,[-.52,1.84,2.53],[-.25,1.151,.453],41],
 [C.aisle,[-.31,1.89,2.34],[-.224,1.15,.463],40]],room,{carry:[.84,.23,.75]})];
  return {g,cast,shots,update(t){
   cast.update(t);wallet.visible=t>16&&t<28;invoice.visible=!wallet.visible;
   paid.visible=t>=W.pays+.28;
   paid.scale.setScalar(1+.12*Math.exp(-(((t-37.09)/.082)**2)));
   wallet.rotation.y=-.3+.12*ramp(t,17.55,18.5);
   const u=ramp(t,18.47,19.94);fly.position.set(-u*.76,.175+.67*u+.036*Math.sin(t*14),.2+u*.073);fly.visible=t>18.51;
   wings.forEach((w,i)=>w.rotation.z=Math.sin(t*48)*(i?1:-1));
   leaves.forEach((a,i)=>{const v=i===11?0:ramp(t,9.52+i*.166,9.79+i*.166);a.rotation.x=-pi*v;a.visible=v<.55})
 }};
}
