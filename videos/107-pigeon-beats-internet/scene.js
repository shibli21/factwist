import { makeWorld } from '@kit/stage/world.js';
import { buildMain } from './places/main.js';
import { buildStorm } from './places/storm.js';
import { buildLanding,buildFinish,buildResult } from './places/finish.js';
export const buildWorld=()=>makeWorld({look:'toy',places:[buildMain(),buildStorm(),buildLanding(),buildFinish(),buildResult()]});
