import {T,G,group,mesh,paint,matte,glow,steel,box,rod,disc,ring,ball,plate,actor,makeCast,room,shot,wheel,plant,pendant,floor,ivory,gold,ink,enamel,oak,cherry,lamp,mix,ramp,pi,W,C} from '../art.js';

function lobby(s){
 floor(s,36,28,'#eadbbf','#9fc2b5',.92);
 box(s,0,3.65,-4.55,25,7.3,.25,'#116067');
 for(let i=-4;i<=4;i++){
   const x=i*2.64;
   box(s,x,1.1,-4.34,2.47,2.18,.17,'#143749');
   box(s,x,1.1,-4.236,2.22,1.86,.047,'#275365');
   box(s,x,3.62,-4.34,2.2,2.5,.15,'#93cfcb');
   disc(s,x,4.83,-4.34,1.1,.15,'#93cfcb');
   ring(s,x,4.83,-4.237,1.11,.065,gold);
   for(let j=-1;j<=1;j++)box(s,x+j*.57,4.1,-4.215,.046,3.22,.03,enamel);
   for(let j=0;j<4;j++)box(s,x,2.74+j*.63,-4.183,2.17,.054,.04,enamel);
   const p=x+1.31;
   rod(s,p,3.18,-3.94,.17,6.36,ivory);
   for(const y of [.2,.47,2.19,5.81,6.05])rod(s,p,y,-3.94,.235,.128,gold);
   pendant(s,x,4.08,-.95);
 }
 for(const y of [.12,2.2,6.13])box(s,0,y,-4.1,25,.12,.2,gold);
 for(const sign of [-1,1]){
   box(s,sign*10.6,3,0,.2,6,14,'#a2d5c1');
   plant(s,sign*2.24,-1.35);
   for(let j=0;j<3;j++){
    const x=sign*(2.85+j*1.5);
    rod(s,x,.49,-.08,.043,.98,gold);rod(s,x,.045,-.08,.19,.09,gold);
    ball(s,x,1,-.08,.085,.085,.085,gold);
    if(j<2){
      const path=new T.QuadraticBezierCurve3(new T.Vector3(x,.9,-.08),new T.Vector3(x+sign*.75,.46,-.08),new T.Vector3(x+sign*1.5,.9,-.08));
      mesh(s,new T.TubeGeometry(path,16,.036,8,false),cherry,0,0,0)
    }
   }
 }
 box(s,.32,2.59,-3.05,3.6,.91,.16,gold,.085);
 box(s,.32,2.59,-2.948,3.46,.8,.08,enamel,.046);
 plate(s,.32,2.59,-2.9,3.36,.735,'B A N K','#075158','#ffdf86',false);
 for(let i=0;i<3;i++)box(s,.32+(i-1)*.34,2.135,-2.91,.34,.064,.065,['#068f62',ivory,cherry][i]);
 const x=.5;
 box(s,x,.46,-1.15,2.63,.91,.66,enamel,.045);
 for(let i=-1;i<=1;i++){
   box(s,x+i*.82,.45,-.814,.74,.66,.033,gold,.016);
   box(s,x+i*.82,.45,-.79,.685,.595,.03,'#184958',.015);
 }
 box(s,x,.858,-1.15,2.8,.055,.77,gold,.02);
 box(s,x,.916,-1.15,2.88,.103,.85,oak,.038);
 box(s,x,.96,-1.15,2.92,.04,.84,'#f6d4a0',.018);
 // A shaded green desk lamp, brass service bell, pen pot and ledgers.
 rod(s,1.52,1.01,-1.29,.14,.06,gold);rod(s,1.52,1.21,-1.29,.025,.39,gold);
 ball(s,1.52,1.42,-1.29,.245,.115,.132,paint('#008b59'));
 box(s,1.52,1.372,-1.29,.45,.028,.19,lamp,.01);
 rod(s,-.56,1.008,-1.14,.126,.056,ink);ball(s,-.56,1.045,-1.14,.105,.083,.105,gold);rod(s,-.56,1.146,-1.14,.025,.038,gold);
 for(let i=0;i<3;i++)box(s,1.13,1.004+i*.053,-1.16,.32,.047,.32,[ink,ivory,cherry][i],.012).rotation.y=i*.1;
}

export function buildMain(){
 const g=G(),s=group(g),cast=makeCast(g);lobby(s);
 const banker=actor(cast,'banker','senior',.46,-1.93,-.14);
 const maker=actor(cast,'maker','teal',-5.18,1.01,1.4);
 maker.at(0).walkTo([-.89,0,1.01],{speed:1.54,yaw:.48});
 // Keep the palm on the moving rim until the wheel comes to rest.
 const wheelX=t=>maker.rootAt(t).x+.89;
 maker.at(0).reach(t=>[wheelX(t)-.493,.974,1.196],{hand:'R',in:.04,hold:2.69});
 maker.at(2.86).face('worried').shrug();
 banker.at(0).face('shock');
 banker.at(1.8).lookAt([.04,.7,1.12],{dur:2.53});
 banker.at(3.33).face('think').strokeChin(1.66);
 banker.at(W.yes-.24).face('happy').nod(2);
 maker.at(W.yes).face('laugh').nod(1);
 banker.at(C.loan).face('calm').nod(1);
 banker.at(W.lend-.35).point([.25,1.2,.7],{hold:1.3});
 banker.at(W.eighty+.18).face('happy').nod(1);
 maker.at(C.loan).face('worried');maker.at(W.eighty).face('shock').gag('sweat');maker.at(W.worth).face('happy').handsOnHips({dur:2.5});
 const roller=group(s,0,.607,1.15),cheese=wheel(roller,0,0,0,.607);cheese.rotation.x=pi/2;
 const panel=group(s,.45,.455,-.759);
 plate(panel,0,0,0,.64,.46,'LOANS','#173b4c','#ffe0a3',false);
 const title=plate(s,.32,2.59,-2.89,3.36,.735,'CREDEM','#075158','#ffdf86',false);
 const yes=plate(s,.32,2.59,-2.88,3.36,.735,'APPROVED','#0a714b','#fff6c8',false,.60);
 const offer=group(s,.4,.49,-.752);
 box(offer,0,0,0,1.62,.67,.05,ink,.032);
 plate(offer,0,.196,.03,1.52,.2,'LOAN UP TO','#183a4d','#fff6cd',false);
 const amount=plate(offer,0,-.097,.031,1.48,.37,'80%','#e8b547','#16273e',false);
 const notes=group(s,.22,.99,-1.1);
 for(let i=0;i<6;i++){
   const b=group(notes,0,i*.045,0);b.rotation.y=.06*Math.sin(i*2);
   box(b,0,.021,0,.53,.041,.26,'#88c590',.006);box(b,0,.022,0,.103,.044,.267,ivory);
   rod(b,0,.047,0,.061,.004,enamel)
 }
 const shots=[
 shot('Roll along the marble and rise to the banker','roll','dairy',[
 [0,[-3.32,.49,4.42],[-4.40,.72,1.25],52],
 [1.53,[-2.08,.98,5.28],[-2.25,.86,1.22],51],
 [3.17,[.14,1.51,5.48],[-.17,1.03,.39],51],
 [4.73,[.67,1.63,2.93],[.425,1.43,-1.48],48],
 [C.dairy,[.04,1.49,2.42],[.32,1.51,-1.61],47]],room,{carry:[.88,.55,.17,.16,.67],subject:roller}),
 shot('Read the bank name, slide along the notes and fall back to the rind','loan','vault',[
 [C.loan,[1.33,2.76,4.08],[.33,1.69,-2.15],47],
 [23.62,[.04,2.12,3.39],[.32,1.61,-2.46],45],
 [24.87,[.44,1.87,2.81],[.34,1.08,-1.15],45],
 [25.81,[1.03,1.77,2.78],[.41,.628,-.69],48],
 [27.34,[1.74,1.91,2.98],[.29,.66,-.66],46],
 [28.76,[1.02,1.25,4.65],[-.03,.7,1.18],48],
 [C.vault,[.37,.92,4.49],[.02,.66,1.24],45]],room,{subject:roller,carry:[.77,.17,.21,.21,.19,.29,.71]})];
  return {g,cast,shots,update(t){
   const x=wheelX(t);
   roller.position.x=x;roller.rotation.z=-x/.607;
   title.visible=t>15;offer.visible=t>15;panel.visible=t<5.42;
   yes.visible=t>=5.42&&t<15;amount.visible=t>=25.48;
   notes.visible=t>24.7;
   notes.position.z=mix(-1.35,-.91,ramp(t,24.72,25.36));
   notes.position.x=.32-.39*ramp(t,24.78,25.58);
   notes.scale.y=.01+.99*ramp(t,24.71,25.35);
   cast.update(t)
 }};
}
