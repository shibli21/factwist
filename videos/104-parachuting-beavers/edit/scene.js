import {makeWorld} from '@kit/stage/world.js';
import {buildMain} from './places/main.js';
import {buildWorkshop} from './places/workshop.js';
import {buildValley} from './places/valley.js';
import timing from './timing.json';
const C=timing.CUT;
export const buildWorld=()=>{
 const first=buildMain(C,'air'), next=buildMain(C,'air');
 first.shots=first.shots.slice(0,1);next.shots=next.shots.slice(1);
 return makeWorld({look:'toy',places:[buildMain(C,'intro'),first,buildValley(C),buildWorkshop(C),buildMain(C,'case'),next,buildMain(C,'land'),buildMain(C,'end')]})
}
