import {makeWorld} from '@kit/stage/world.js';
import {buildMain} from './places/main.js';
import {buildDairy,buildFarm} from './places/dairy.js';
import {buildVault,buildTotal} from './places/vault.js';
import {buildCheck,buildDetail} from './places/check.js';
export const buildWorld=()=>makeWorld({look:'toy',places:[buildMain(),buildDairy(),buildFarm(),buildVault(),buildCheck(),buildDetail(),buildTotal()]});
