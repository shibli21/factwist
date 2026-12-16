import {G,group,box,rod,disc,ball,plate,ink,paint,makeCast,actor,shot,room,ramp,mix,C,W,pi} from '../art.js';
import {pigeon,card} from '../winston.js';
import {roomSet,monitor,windowWall,skyline} from '../office.js';
export function buildMain(){
 const g=G(),s=group(g),clock=roomSet(s),cast=makeCast(g),screen=monitor(s,-.902,.12);
 const man=actor(cast,'sender','blue',-.16,-.359,-.17),pal=actor(cast,'handler','copper',1.004,-.208,-.35);
 const mouse=group(s,-.328,.795,.072);
 box(mouse,0,-.002,.015,.324,.009,.355,ink,.003);
 ball(mouse,0,.042,0,.085,.052,.133,'#223957');
 const key=ball(mouse,0,.068,.045,.077,.037,.083,'#fe5338');
 box(mouse,0,.1,.038,.019,.017,.049,ink,.004);
 plate(mouse,0,.044,.147,.145,.057,'SEND','#de2634','#ffffff',false);
 const win=pigeon(s),chip=card(s);
 man.at(0).face('happy').reach([-.328,.937,.068],{in:.16,hold:1.26});
 man.at(1.46).face('smug').lookAt([.52,1.32,.15],{dur:3.61});
 pal.at(0).face('calm').point([.52,1.15,.76],{hold:2.28});
 pal.at(2.33).face('happy').wave({dur:1.61});
 man.at(6).face('worried').lookAt([-.561,1.22,.893],{dur:4.8}).foldArms({dur:4.3});
 man.at(9.46).face('shock');
 pal.at(6).face('sad').handsOnHips({dur:4.75});
 pal.at(11.22).face('smug').says(2.99).point([.47,1.19,.16],{hold:2.41});
 man.at(11.45).face('shock').lookAt([.87,1.43,.3],{dur:2.4});
 man.at(14.27).face('happy');
 pal.at(15.13).face('happy').point([.47,1.22,.19],{hold:1.96});
 pal.at(18.23).reach(t=>[.788,.948,.184+.094*(1-ramp(t,18.36,19.38))],{hold:1.79,hand:'L'});
 man.at(18).face('calm').reach([-.328,.937,.068],{hold:3.27});
 man.at(20.68).face('happy');
 pal.at(20.31).face('happy').wave({dur:2.54});
 man.at(27).face('sad').foldArms({dur:3.82});pal.at(27).face('worried').shrug({dur:2.71});
 const frame=group(s);windowWall(frame,1.38);skyline(s);
 // In the macro takes Winston crosses in front of the staff.
 const opts={foreground:true,tight:true,subject:[win.root,chip,mouse]};
 const shots=[
   shot('Click to cargo','hook','joke',[
    [0,[-.54,1.152,.776],[-.327,.821,.094],43],
    [.62,[-.334,1.343,1.126],[-.315,.849,.118],42],
    [1.47,[-.294,1.679,3.228],[-.393,1.103,.202],47],
    [2.38,[.168,1.421,2.391],[.322,1.104,.209],48],
    [3.28,[1.038,1.424,2.193],[.476,1.363,.41],49],
    [4.27,[.801,1.211,2.557],[.517,1.382,.59],49],
    [5.27,[.66,1.031,1.583],[.593,1.208,.766],43],
    [C.joke,[.582,1.041,1.593],[.595,1.23,.863],41]
   ],room,opts),
   shot('The office joke','joke','choose',[
    [C.joke,[-.541,1.971,4.442],[-.338,1.427,0],49],
    [7.74,[.217,1.462,4.122],[-.333,1.353,0],46],
    [9.46,[-.802,1.163,2.779],[-.903,1.167,.193],47],
    [10.91,[-.013,1.48,3.32],[-.184,1.208,0],47],
    [12.34,[.254,1.506,3.978],[.418,1.214,.024],46],
    [14.05,[1.363,1.343,2.87],[.622,1.19,.055],46],
    [C.choose,[1.438,1.39,2.54],[.495,1.063,.124],46]
   ],room,{tight:true}),
   shot('Meet Winston','choose','launch',[
    [C.choose,[1.083,1.27,2.029],[.58,1.103,.212],43],
    [16.23,[.421,1.056,1.875],[.465,1.114,.224],42],
    [17.51,[-.095,1.526,1.546],[.402,1.315,.288],40],
    [C.launch,[-.19,1.58,1.399],[.398,1.306,.286],41]
   ],room,opts),
   shot('Through the window','launch','storm',[
    [C.launch,[.799,1.116,1.281],[.565,.916,.303],41],
    [19.46,[.478,.982,.831],[.554,.897,.261],44],
    [20.08,[.311,1.01,.986],[.529,.912,.253],43],
    [21.04,[-.351,1.416,3.155],[-.582,1.099,.158],51],
    [21.8,[-.524,1.477,3.16],[-.165,1.149,.157],51],
    [22.37,[.202,1.445,3.03],[.406,1.149,.227],48],
    [22.84,[.531,1.505,3.414],[.361,1.343,.741],52],
    [C.storm,[.344,1.923,5.915],[.025,1.751,3.018],52]
   ],room,opts),
   shot('Home advantage','office','land',[
    [C.office,[1.639,1.909,4.094],[-.195,1.312,0],46],
    [28.28,[.004,1.546,3.645],[-.539,1.227,.063],44],
    [29.38,[-1.239,1.257,2.674],[-.879,1.144,.211],44],
    [C.land,[-1.359,1.091,1.865],[-.986,1.059,.208],42]
   ],room,{tight:true})
 ];
 return {g,cast,shots,update(t,camPos,camera,c){
    clock(t);frame.visible=t>18.09&&t<24;
    const release=ramp(t,2.31,3.27), jump=ramp(t,22.38,23.8),fly=t<6.2?release:ramp(t,22.31,22.77);
    win.root.visible=c?.shot===0||t>13.44&&t<24;
    const yaw=-.47+.39*fly;
    const pos=[.465-.548*jump+(t>6.2?1.49*(1-ramp(t,13.47,14.67)):0),.79+(t>6.2?.71*Math.sin(pi*ramp(t,13.44,14.67)):0)+(t<6.2?release*(.32+.04*(t-2.8)):jump*.98),.164+(t<6.2?release*(.203+.141*(t-3)):jump*3.52)];
    win.root.position.set(...pos);win.root.rotation.y=yaw;
    win.act(t,{fly:fly+(t>13.4&&t<14.7?.95*Math.sin(pi*ramp(t,13.44,14.67)):0),turn:.26*Math.sin(t*3.1),nod:Math.sin(6*t),smug:ramp(t,16.99,17.47)-ramp(t,18.21,18.48),coo:Math.max(0,Math.sin(12*t))});
    chip.visible=c?.shot===0||c?.shot===3;
    chip.position.set(pos[0]+.099+.046*fly+(t>18?.125*(1-ramp(t,18.43,19.37)):0),pos[1]+.107-.026*fly,pos[2]+.087-.048*fly+.113*(t>18?1-ramp(t,18.36,19.38):0));
    chip.rotation.y=-.13;
    key.position.y=.068-.025*(Math.exp(-((t-.19)**2)*250)+Math.exp(-((t-20.68)**2)*220));
    const send=t<.19||t>15&&t<20.68;
    cast.update(t);screen(send?'send':'slow',send?1:.009+.018*ramp(t,6,30));
 }};
}

