import {makeWorld} from '@kit/stage/world.js';
import {weighRoom,rule} from './places/main.js';
import {race,verdict} from './places/turf.js';
import {cellar} from './places/cellar.js';
export const buildWorld=()=>makeWorld({look:'toy',places:[weighRoom(),rule(),race(),cellar(),verdict()]});
