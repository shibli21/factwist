import {T,G,group,box,rod,makeCast,makeRicksActor,actor,room,gold,red,ivory,ink,walnut,shot,pi,W,C} from '../art.js';
import {theatre} from '../hall.js';
import {cabinet} from '../case.js';
import {opening} from '../chess.js';
export function buildMain(){
 const g=G(),s=group(g),cast=makeCast(g),lit=theatre(s),casework=cabinet(s);
 const host=actor(cast,'showman','senior',1.715,.336,-.51);
 const guest=actor(cast,'challenger','copper',-1.716,.373,.52);
 host.at(0).face('happy').nod();host.at(4.01).point([.465,.84,.91],{hold:3.33});
 host.at(7.8).face('calm').nod();host.at(9.03).point([.834,.72,1.22],{hold:1.6});
 host.at(19.1).face('think').strokeChin(2.66);host.at(23.47).face('happy').nod(2);
 host.at(24.16).shrug();host.at(26.26).point([.57,.81,1.12],{hold:1.53});
 guest.at(0).face('shock').lookAt([0,2.17,-.79],{dur:4.2});
 guest.at(4.29).face('think').strokeChin(1.34);
 guest.at(19.03).face('think').strokeChin(.86);
 guest.at(20.07).face('angry').gag('purple').gag('steam').gag('tremble');
 guest.at(20.48).point([-.42,.85,1.15],{hold:2.64});
 guest.at(23.3).face('wide').shakeHead(1);
 guest.at(26.46).face('think').lookAt([.58,.77,.97],{dur:3.57});
 // The same opponent from across the board, sitting down on a high stool.
 const seat=group(s);box(seat,.044,1.272,1.296,.664,.125,.238,red,.012);
 for(let d of [-1,1])rod(seat,.044+.29*d,.642,1.236,.034,1.264,gold);rod(seat,.044,.041,1.236,.34,.06,walnut);
 box(seat,.044,.85,1.184,.606,.057,.215,walnut);
 seat.position.z=-.046;
 const player=cast.add('seated challenger',makeRicksActor({role:'copper'}),{at:[.032,.886,1.176],yaw:pi-.21});
 player.actor.spec.armUp=player.actor.spec.armLo=.404;
 player.at(11.7).sit({seat:.45,blend:.15,lean:.353,feet:.236});
 player.at(12.27).face('calm').lookAt([.645,2.278,.135],{dur:1.86});
 player.at(12.93).reach(t=>{const p=opening(t);return [p.x,p.y+.196,p.z+.016]},{hand:'R',hold:1.15,in:.33});
 player.at(14.12).face('think').lookAt([0,2.31,-.98],{dur:.81});
 const stage={subject:casework.g};
 const shots=[
 shot('Rise from the ivory army to the wooden face and dive to the locked case','open','doors',[
 [C.open,[-1.48,1.64,2.58],[-.13,1.669,.11],48],
 [1.61,[-.44,2.38,1.94],[.012,2.174,-.528],43],
 [3.1,[.71,2.69,2.81],[.046,2.006,-.398],46],
 [4.45,[1.58,1.84,5.04],[.13,1.43,.026],50],
 [C.doors,[-.22,1.06,5.85],[0,.979,.802],48]],room,{...stage,carry:[.71,.17,.22,.19,.68]}),
 shot('Show both doors, follow the flame into the running gears','doors','pawn',[
 [C.doors,[.46,1.27,6.49],[.03,.911,.824],49],
 [7.29,[-.64,.969,5.69],[-.37,.858,.752],46],
 [8.53,[.494,1.02,5.43],[.395,.833,.676],47],
 [9.66,[.746,.797,3.45],[.552,.734,.6],45],
 [10.58,[.388,.846,3.21],[.535,.742,.61],43],
 [11.55,[.227,.855,2.23],[.445,.736,.53],42],
 [C.pawn,[.428,.821,2.38],[.54,.74,.544],45]],room,{...stage,carry:[.75,.21,.15,.17,.14,.16,.62]}),
 shot('Reverse over the pawns as the guest sits and plays f3','pawn','reply',[
 [C.pawn,[3.14,2.43,-.66],[.024,1.967,1.026],45],
 [12.97,[2.66,2.621,-.689],[.092,1.812,.969],46],
 [13.91,[2.162,3.457,-.462],[.265,1.566,.481],46],
 [C.reply,[1.757,3.54,-.69],[.244,1.575,.365],45]],room,{...stage,carry:[.78,.19,.18,.67]}),
 shot('From the eyes along the articulated arm to e5','reply','doubt',[
 [C.reply,[-1.29,2.26,2.64],[.035,2.146,-.498],43],
 [15.85,[.059,2.27,2.56],[.113,1.938,-.317],43],
 [16.96,[1.58,2.72,1.65],[.212,1.628,-.302],43],
 [18.29,[.943,2.94,1.37],[.097,1.577,-.041],41],
 [C.doubt,[.511,2.97,1.56],[.058,1.599,-.045],42]],room,{...stage,carry:[.88,.16,.18,.18,.72]}),
 shot('Accusation travels from the challenger to the showman','doubt','watch',[
 [C.doubt,[-3.35,1.66,4.69],[-1.32,1.11,.402],44],
 [20.28,[-2.01,1.4,3.99],[-1.65,1.17,.46],42],
 [21.61,[-.98,1.39,4.13],[-1.459,1.115,.449],44],
 [22.84,[.13,1.24,5.87],[0,.894,.809],49],
 [24.32,[1.758,1.55,4.57],[1.64,1.144,.43],43],
 [C.watch,[2.49,1.466,4.03],[1.601,1.117,.437],44]],room,{...stage,carry:[.82,.2,.14,.17,.165,.69]}),
 shot('Stay on the shut side while the two doors trade places','watch','slide',[
 [C.watch,[-.135,1.44,6.29],[-.142,.949,.863],49],
 [26.61,[-.498,1.141,5.69],[-.007,.783,.773],48],
 [27.69,[.74,.899,3.6],[.612,.748,.873],44],
 [28.95,[.127,1.07,5.67],[.082,.833,.837],49],
 [C.slide,[-.639,.994,5.33],[-.123,.765,.799],48]],room,{...stage,carry:[.78,.13,.17,.18,.74]}),
 shot('Queen to h4, the open diagonal and the tipping king','mate','truth',[
 [C.mate,[-.811,2.634,2.42],[.096,1.791,-.223],43],
 [47.79,[-.548,3.51,1.328],[.068,1.636,-.31],44],
 [48.99,[.27,4.63,.611],[.22,1.542,.144],47],
 [C.truth,[.844,4.174,.988],[.273,1.52,.255],47]],room,{...stage,carry:[.83,.215,.22,.7]})
 ];
 return {g,cast,shots,update(t){
   const reverse=t>C.pawn-.12&&t<C.reply+.12;
   seat.visible=player.actor.g.visible=reverse;
   guest.actor.g.visible=!reverse;host.actor.g.visible=!reverse;
   cast.update(t);casework.update(t);lit(t)
 }};
}
