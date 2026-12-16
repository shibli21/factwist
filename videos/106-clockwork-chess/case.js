import {T,group,box,rod,disc,ring,ball,plate,candle,gear,stem,walnut,onyx,gold,trim,red,ivory,paint,ink,pi,ramp,W} from './art.js';
import {board} from './chess.js';
import {automaton} from './automaton.js';
export function cabinet(s){
 const g=group(s);
 for(const d of [-1,1])for(const z of [-.66,.66]){
   rod(g,d*1.125,.15,z,.093,.191,walnut);rod(g,d*1.125,.19,z,.117,.038,gold);
   ball(g,d*1.125,.083,z,.094,.088,.089,gold);
 }
 box(g,0,.238,0,2.62,.141,1.654,walnut,.047);
 box(g,0,.297,0,2.58,.035,1.65,gold,.013);
 box(g,0,1.318,0,2.73,.152,1.737,walnut,.045);
 box(g,0,1.385,0,2.718,.025,1.72,gold,.009);
 box(g,0,1.234,0,2.59,.027,1.65,gold);
 box(g,0,.77,-.753,2.455,.962,.056,onyx);
 const doors=[],wheels=[];
 for(const d of [-1,1]){
    box(g,d*1.202,.762,0,.105,.96,1.567,walnut);
    box(g,d*1.268,.761,0,.041,.769,1.37,onyx);
    for(let end of [-1,1])rod(g,d*1.208,.765,.702*end,.076,.95,gold);
    const hinge=group(g,d*1.16,.758,.792);
    const door=group(hinge,-d*.567,0,0);
    doors.push(hinge);
    box(door,0,0,0,1.136,.889,.071,walnut,.019);
    box(door,0,0,.041,1.046,.802,.037,gold,.018);
    box(door,0,0,.066,1.012,.764,.043,paint('#571e1b'),.021);
    box(door,0,0,.087,.907,.645,.026,walnut,.021);
    for(const a of [-1,1])for(const b of [-1,1])disc(door,.427*a,.297*b,.107,.032,.019,gold);
    const x=-d*.424;
    disc(door,x,0,.111,.097,.047,gold);ball(door,x,0,.166,.05,.05,.067,gold);
    ring(door,x,-.074,.18,.066,.014,gold);
    for(let j=0;j<2;j++){
      const y=j?.271:-.271;
      box(door,d*.497,y,.104,.152,.097,.032,gold);rod(door,d*.557,y,.113,.021,.154,ink)
    }
    ring(door,0,0,.107,.203,.011,gold);
    const star=group(door,0,0,.117);
    for(let i=0;i<8;i++){
      const l=group(star);l.rotation.z=i*pi/4;
      ball(l,0,.091,0,.028,.082,.014,gold)
    }
    disc(door,0,0,.14,.043,.026,red);
    box(g,d*.574,.773,.245,1.108,.856,.045,ink);
    for(let j=0;j<7;j++)rod(g,d*(.098+.155*j),.757,.295,.023,.881,paint('#994833'));
    for(let [u,v,r,n,a] of [[.417,.742,.296,18,1],[.821,.972,.195,12,-1],[.891,.566,.218,14,-1],[.197,1.077,.122,8,-1],[.157,.461,.11,8,-1]]){
      const k=gear(g,d*u,v,.438+(a>0?.031:0),r,n,a>0?gold:trim);wheels.push([k,d*a*18/n]);
    }
 }
 box(g,0,.777,.49,.049,.919,.553,walnut);
 plate(g,0,1.318,.873,.697,.12,'1 7 7 0','#16243a','#ffda81');
 const dish=group(g);const light=candle(dish,0,0,0,.71);box(dish,.411,.043,0,.791,.033,.062,gold);
 const chess=board(g),doll=automaton(g);
 return {g,door:doors,update(t){
   for(const [k,f] of wheels)k.rotation.z=f*(.4*t+.095*Math.sin(t*5.6));
   const cycle=(a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
   const left=cycle(6.69,7.23,7.58,7.99)+cycle(23.07,23.68,24.68,25.14)+cycle(25.51,26.17,28.04,28.48);
   const right=cycle(7.94,8.48,11.77,12.19)+cycle(28.54,29.11,30.24,30.64);
   doors[0].rotation.y=-1.594*left;doors[1].rotation.y=1.594*right;
   dish.visible=t>8.56&&t<11.52;
   dish.position.set(.5+2.5*(1-cycle(8.6,9.5,10.23,11.43)),.391+.034*Math.sin(t*7),1.23);
   light(t);doll.update(t);chess.update(t)
 }}
}

