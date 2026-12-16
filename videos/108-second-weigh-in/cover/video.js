import {makeWorld} from '@kit/stage/world.js';
import {G,group,box,room,ink,pi} from '../art.js';
import {jockey,machine} from '../props.js';
import {horse} from '../horse.js';
function buildWorld(){
 const g=G(),r=jockey(g,'red'),scale=machine(g),jim=horse(g);
 box(g,0,1,-2,11,7,.14,'#00a9c0');
 for(let j=-6;j<=6;j++)box(g,0,1+.49*j,-1.91,12,.047,.026,'#32c8c2').rotation.z=-.33;
 box(g,0,-.064,0,9,.128,10,'#c17141');
 jim.root.rotation.y=-2.37;jim.root.position.set(1.235,0,-1.093);
 const pos=[.083,1.327,3.281],look=[.041,1.253,.165];
 return makeWorld({look:'toy',places:[{g,shots:[{name:'Cover',from:0,to:1,in:'cut',mood:room,shadow:7,T:[0,1],pos:[pos,pos],look:[look,look],fov:43,focus:2.64,K:7,band:.06}],
 update(){r(1,-.295,.214,-.047,.025,'shock',0,.125);scale(0);jim.animate(1,0,-.079)}}]})
}
export default {look:'toy',fps:30,frames:30,buildWorld};
