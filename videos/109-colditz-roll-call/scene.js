import {makeWorld} from '@kit/stage/world.js';
import {buildMain} from './places/main.js';
import {yard} from './places/yard.js';
import {pit} from './places/pit.js';
import {route} from './places/route.js';
export const buildWorld=()=>makeWorld({look:'toy',places:[pit(),yard(),buildMain(),route()]});
