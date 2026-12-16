import {makeWorld} from '@kit/stage/world.js';
import {buildMain} from './places/main.js';
export const buildWorld=()=>makeWorld({look:'toy',places:buildMain()});
