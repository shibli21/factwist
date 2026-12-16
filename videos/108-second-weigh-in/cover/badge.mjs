// Match the Factwist channel cover treatment.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url)),ROOT=path.resolve(dir,'../..');
const require=createRequire(path.join(ROOT,'.claude/skills/directing-stickman-videos/package.json'));
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
GlobalFonts.registerFromPath(path.join(ROOT,'engine/public/fonts/Poppins-ExtraBold.ttf'),'Poppins XB');
const c=createCanvas(1080,1920),g=c.getContext('2d');
g.drawImage(await loadImage(path.join(dir,'out/.build/cover.f12.png')),0,0);
const v=g.createRadialGradient(540,850,600,540,884,1260);
v.addColorStop(0,'rgba(14,20,40,0)');v.addColorStop(1,'rgba(14,20,40,.41)');
g.fillStyle=v;g.fillRect(0,0,1080,1920);
const ink='#130c10',avatar=await loadImage(path.join(ROOT,'brand/avatar-800.png'));
g.save();g.beginPath();g.arc(92,120,58,0,Math.PI*2);g.clip();
g.drawImage(avatar,34,62,116,116);g.restore();
g.lineJoin='round';g.lineWidth=7;g.strokeStyle=ink;g.stroke();
g.font='50px "Poppins XB"';g.lineWidth=12;g.strokeText('FACTWIST',168,138);
g.fillStyle='#faf8f5';g.fillText('FACTWIST',168,138);
g.textAlign='center';g.lineWidth=28;g.font='154px "Poppins XB"';
for(const [text,y,color] of [['RIGGED',1470,'#ffffff'],['SCALES?',1624,'#ffcb27']]){
 g.strokeText(text,545,y+10);g.strokeText(text,540,y);g.fillStyle=color;g.fillText(text,540,y)
}
fs.writeFileSync(path.join(dir,'out/thumbnail.jpg'),c.toBuffer('image/jpeg',94));
