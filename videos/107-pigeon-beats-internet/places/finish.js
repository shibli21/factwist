import {G,group,box,ball,disc,plate,ink,paint,makeCast,actor,shot,room,ramp,mix,C,W,pi,rng} from '../art.js';
import {pigeon,card} from '../winston.js';
import {roomSet,monitor,windowWall,skyline} from '../office.js';
const delivery=t=>{
 const u=ramp(t,36.71,38.11);
 return [.565-.648*u,.883+.22*Math.sin(pi*u)-.034*u,.438-.101*u];
};
export function buildLanding(){
 const g=G(),s=group(g),win=pigeon(s),chip=card(win.root);
 chip.position.set(.114,.111,.058);chip.rotation.y=.29;
 box(s,0,-.068,0,12,.136,6,'#467992');skyline(s);windowWall(s,-2.65);
 box(s,0,.716,.319,3.71,.148,1.21,'#e39a54',.033);
 box(s,0,.602,.319,3.65,.086,1.21,ink);
 for(const d of [-1,1]){
   box(s,1.34*d,.315,.31,.153,.63,.88,ink);
   box(s,1.33*d,1.39,-2.489,.16,1.189,.239,'#ffaf27');
 }
 const cast=makeCast(g),woman=actor(cast,'receiver','teal',-.642,-.699,.303);
 woman.at(30).face('wide').wave({dur:2.25});
 woman.at(32.47).face('happy').handsOnHips({dur:1.02});
 woman.at(33.64).face('worried').point([.46,.943,.131],{hold:1.56});
 const pc=monitor(s,-1.274,.387);pc('reader',0);
 plate(s,.439,.703,.934,.935,.117,'HILLCREST','#123351','#ffdc5d',false);
 return {g,cast,shots:[shot('Touchdown','land','copy',[
   [C.land,[-.458,1.61,-.399],[.305,1.467,-3.9],48],
   [31.57,[.845,1.625,1.967],[.345,1.443,-1.79],49],
   [32.51,[1.236,1.157,2.743],[.326,1.046,.175],52],
   [33.43,[.521,1.285,3.24],[-.047,1.146,.063],47],
   [34.08,[-.217,1.528,3.254],[-.071,1.139,.107],47],
   [C.copy,[-.38,1.349,2.253],[.261,1.023,.175],44]
 ],room,{subject:win.root,tight:true})],update(t){
    cast.update(t);
    const u=ramp(t,30.11,32.57),f=1-ramp(t,32.42,32.94);
    win.root.position.set(.31+.098*u,.79+.566*(1-ramp(t,31.82,32.53))-.044*Math.exp(-((t-32.57)**2)*174),-4.27+4.433*u);
    win.root.rotation.y=-.363*u;win.act(t,{fly:f,bank:.17*Math.sin(5*t)*f,nod:Math.sin(6*t),smug:ramp(t,32.81,33.4)-ramp(t,33.64,34.01)});
 }};
}
export function buildFinish(){
 const g=G(),s=group(g),clock=roomSet(s,true),win=pigeon(s),chip=card(s),cast=makeCast(g);
 const pc=monitor(s,-.773,.122);
 const woman=actor(cast,'receiver','teal',.038,-.203,.135);
 woman.at(34.66).face('think').lookAt([.423,.911,.28],{dur:2.4});
 woman.at(36.17).reach(t=>{const [x,y,z]=delivery(t);return [x-.118,y+.025,z-.058]}, {hold:2.19});
 woman.at(38.65).face('worried').lookAt([-.723,1.31,.228],{dur:2.39});
 woman.at(41.17).face('happy').handsOnHips({dur:2.05});
 box(s,-.083,.834,.251,.32,.088,.211,ink,.021);
 box(s,-.083,.881,.328,.18,.009,.053,'#0b0f27');
 disc(s,.032,.837,.359,.013,.007,'#58ff85');
 box(s,-.773,1.718,.121,.842,.214,.094,ink,.015);
 const before=plate(s,-.773,1.718,.174,.786,.171,'01:08:00','#152337','#ffc92d',false);
 const after=plate(s,-.773,1.718,.176,.786,.171,'02:06:57','#152337','#ffc92d',false);
 return {g,cast,shots:[shot('Card to reader','copy','check',[
   [C.copy,[.921,1.467,1.736],[.394,1.077,.247],45],
   [36.23,[.292,.928,1.174],[.543,.913,.353],42],
   [36.84,[.286,.943,1.062],[.565,.922,.37],43],
   [37.49,[.091,1.383,1.588],[.034,1.042,.319],46],
   [38.13,[-.361,1.094,1.166],[-.083,.882,.348],43],
   [39.73,[-1.215,1.488,3.271],[-.698,1.203,.22],46],
   [40.61,[-1.664,1.359,3.345],[-.336,1.212,.141],46],
   [41.39,[-1.32,1.573,2.879],[-.774,1.303,.191],43],
   [C.check,[-.584,1.664,2.38],[-.845,1.401,.203],46]
 ],room,{tight:true,foreground:true,subject:[chip,win.root]})],update(t){
    clock(t);
    win.root.position.set(.648,.79,.334);win.root.rotation.y=-.363;
    win.act(t,{turn:.25*Math.cos(t*2.6),nod:Math.cos(t*5)});
    chip.position.set(...delivery(t));chip.rotation.y=-.14*(1-ramp(t,36.85,38.1));
    pc(t<38.11?'reader':t<41.2?'copy':'done',ramp(t,38.13,41.21));
    cast.update(t);before.visible=t<41.2;after.visible=!before.visible;
 }};
}
export function buildResult(){
 const g=G(),s=group(g),clock=roomSet(s,true),cast=makeCast(g),win=pigeon(s);
 const pc=monitor(s,-.746,.01,true),woman=actor(cast,'receiver','teal',1.68,-.466,-.33);
 woman.at(43).face('smug').shuffleTo([.102,0,-.439],{speed:1.017,yaw:-.25});
 woman.at(44.65).face('think').lookAt([-.471,1.265,.371],{dur:2.85}).foldArms({dur:2.59});
 woman.at(47.52).face('shock');woman.at(49.31).gag('sweat');
 woman.at(49.86).face('worried').handsOnHips({dur:5.2});
 woman.at(51.34).lookAt([.281,1.13,.672],{dur:2.9});
 const seeds=[],rand=rng(211);
 for(let i=0;i<34;i++){
   const x=.287+.28*rand(),z=.546+.231*rand();
   const q=ball(s,x,.801,z,.014,.011,.024,i%2?'#ffcf4b':'#8c4820');q.rotation.y=rand()*pi;seeds.push(q)
 }
 const pecks=[49.97,50.62,51.83,52.32];
 return {g,cast,shots:[shot('The other screen','check','end',[
   [C.check,[2.474,3.323,2.773],[1.141,1.198,-.14],47],
   [44.41,[.334,3.363,2.924],[.218,1.199,-.11],46],
   [45.49,[-.061,1.539,4.157],[-.223,1.222,.028],43],
   [46.65,[-1.122,1.277,3.314],[-.746,1.209,.091],45],
   [47.51,[-.937,1.342,3.065],[-.746,1.223,.095],44],
   [48.39,[-.617,1.304,2.649],[-.746,1.222,.092],44],
   [49.48,[-.081,1.63,4.917],[-.159,1.137,.186],47],
   [50.95,[.163,1.673,4.829],[-.135,1.122,.29],47],
   [52.42,[.304,1.553,2.995],[.396,1.066,.43],46],
   [C.end,[.355,1.228,1.954],[.57,1.242,.413],44]
 ],room,{tight:true,subject:win.root})],update(t){
    clock(t);pc(t<W.four?'check':'four',t<W.four?0:.04);
    const peck=Math.max(...pecks.map(a=>.737*Math.exp(-((t-a)**2)*88)));
    win.root.position.set(.663,.79,.215);win.root.rotation.y=-.429;
    win.act(t,{peck,turn:.206*Math.sin(t*4),smug:1-peck,coo:ramp(t,53.09,53.33)-ramp(t,53.57,53.82)});
    cast.update(t);seeds.forEach((a,i)=>a.visible=i>=4||t<pecks[i]);
 }};
}

