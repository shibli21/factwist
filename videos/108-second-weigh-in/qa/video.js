import video from '../video.js';
const frames=[4,20,52,91,487,512,554,570,646,658,666,682,693,707,720,730,755,781,813,829,837,849,883,892,897,901,905,910,920,1261,1338,1432];
export default {...video,frames:frames.length,buildWorld(){
 const world=video.buildWorld(),time=t=>frames[Math.max(0,Math.min(31,Math.round(t*30)))]/30;
 return {...world,blendAt:()=>null,cameraAt:t=>world.cameraAt(time(t)),update:(t,...a)=>world.update(time(t),...a)}
}}
