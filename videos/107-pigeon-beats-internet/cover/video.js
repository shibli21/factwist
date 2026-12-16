import {makeWorld} from '@kit/stage/world.js';
import {G,group,box,plate,ball,actor,makeCast,room,ink,paint,pi} from '../art.js';
import {pigeon} from '../winston.js';
import {monitor} from '../office.js';
function tableau(){
 const g=G(),s=group(g),cast=makeCast(g);
 box(s,0,-.065,0,12,.13,11,'#1b4568');
 box(s,0,1,-2,12,7,.15,'#00afc4');
 for(let j=-4;j<=4;j++)box(s,0,1.26+.61*j,-1.893,10,.045,.03,'#58d6d5').rotation.z=.33;
 const worker=actor(cast,'receiver','teal',-.345,-.13,.09);
 worker.at(0).face('worried').handsOnHips({dur:3});
 box(s,0,.823,.482,3,.099,.58,'#d8874d',.023);
 const w=pigeon(s);w.root.position.set(.335,.872,.24);w.root.rotation.y=-.251;
 w.root.scale.setScalar(1.15);
 const display=group(s,0,-.848,.884);display.scale.setScalar(1.073);
 const pc=monitor(display,0,0);
 return {g,cast,shots:[{name:'Cover',from:0,to:1,in:'cut',mood:room,shadow:9,
 T:[0,1],pos:[[0,1.14,3.575],[.025,1.14,3.52]],look:[[0,.981,.07],[0,.981,.07]],fov:45,focus:3.21,K:9,band:.06,tight:true,subject:[w.root,display]}],
 update(t){cast.update(t);w.act(2.15,{smug:1,turn:.14});pc('four',.04)}};
}
export default {look:'toy',fps:30,frames:30,buildWorld:()=>makeWorld({look:'toy',places:[tableau()]})};
