import {makeWorld} from '@kit/stage/world.js';
import {buildMain} from './places/main.js';
import {buildInside} from './places/inside.js';
import {buildMagnet} from './places/magnet.js';
export const buildWorld=()=>makeWorld({look:'toy',places:[buildMain(),buildInside(),buildMagnet()]});
