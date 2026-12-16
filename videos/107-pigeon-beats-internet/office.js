import {T,group,mesh,box,ball,rod,disc,ring,plate,ink,paint,matte,glow,pi,ramp,mix,rng} from './art.js';
const steel=paint('#435575'), milk=matte('#f1eee1'), red=paint('#e73932'), yellow=paint('#ffbd2c'), teal=paint('#03827d');
export function skyline(g){
 const rand=rng(107);
 for(let i=0;i<28;i++){
   const x=rand()*42-21,z=-7-rand()*14,y=rand()*3.5-2;
   box(g,x,y-3,z,1.8,6,1.9,['#5598b2','#c5daeb','#87bad0'][i%3]);
   for(let j=0;j<3;j++)box(g,x,y-.37-.64*j,z+.96,1.56,.29,.02,'#4278a0');
   ball(g,x,-.62,z+2,1.3,1.65,1.2,i%2?'#29ad79':'#68b961');
 }
}
export function roomSet(g,dest=false){
 const color=dest?'#f3a633':'#169dab', other=dest?'#047d8f':'#fcb936';
 box(g,0,-.08,0,16,.16,12,'#557497');
 box(g,0,1.78,-3.1,16,3.6,.16,color);
 box(g,0,3.71,0,15,.2,11,milk).castShadow=false;
 for(let i=-2;i<=2;i++){
   box(g,i*2.81,3.57,-1.48,1.95,.09,.43,glow('#fffceb',1.3)).castShadow=false;
   box(g,i*2.83,1.31,-2.94,2.71,.04,.051,milk);
 }
 for(const s of [-1,1]){
   const f=group(g,2.6*s,0,-2.39);
   box(f,0,1,0,1.23,2,.55,steel,.03);
   for(let j=0;j<3;j++){
     box(f,0,.42+.617*j,.291,1.18,.562,.032,milk);
     box(f,0,.51+.617*j,.334,.26,.057,.047,ink);
     for(let k=-3;k<=3;k++) box(f,k*.13,2.22,.036,.117,.42,.32,[red,teal,yellow,milk][(k+3)%4]);
   }
   const a=group(g,1.49*s,0,-1.65);
   rod(a,0,.22,0,.197,.44,other,.245);
   for(let i=0;i<12;i++){
     const b=group(a,0,.4,0); b.rotation.y=i*2.4;
     ball(b,.115,.27,0,.09,.29+.14*Math.sin(i),.048,i%2?'#339b47':'#8cc644').rotation.z=-.52;
   }
 }
 box(g,-.48,2.01,-2.97,1.98,.88,.11,ink,.038);
 plate(g,-.48,2.01,-2.906,1.91,.805,dest?'HILLCREST|SOUTH AFRICA':'HOWICK|SOUTH AFRICA','#10415b','#fff7de',false);
 const clock=group(g,1.15,2.1,-2.86);
 disc(clock,0,0,0,.441,.11,ink);disc(clock,0,0,.063,.385,.025,milk);
 for(let i=0;i<12;i++){const h=group(clock);h.rotation.z=i*pi/6;box(h,0,.337,.08,.024,.054,.017,ink)}
 const hands=[0,1,2].map(i=>{const h=group(clock,0,0,.098+.017*i);box(h,0,.089+i*.029,0,.036-i*.009,.18+i*.079,.013,i===2?red:ink);return h});
 disc(clock,0,0,.15,.041,.032,red);
 const table=group(g);
 box(table,0,.727,.31,3.51,.126,1.04,'#da864b',.032);
 box(table,0,.67,.319,3.46,.048,1.044,ink,.014);
 for(const s of [-1,1])box(table,s*1.53,.326,.28,.163,.65,.88,steel);
 for(let i=0;i<5;i++){
   const file=group(table,1.38,.824+i*.072,.28);file.rotation.y=.09*i-.21;
   box(file,0,0,0,.465,.066,.559,i%2?teal:yellow,.014);
   box(file,0,.004,.281,.413,.039,.009,milk);
 }
 for(let i=0;i<3;i++){
   const a=group(table,-1.576,.865+.144*i,.03);
   box(a,0,0,0,.346,.134,.4,steel,.014);box(a,0,0,.207,.244,.048,.021,ink);
   disc(a,.086,0,.231,.011,.014,glow('#39fa89',1.4));
 }
 const mug=group(table,1.05,.793,.61);
 rod(mug,0,.105,0,.102,.21,red,.119);rod(mug,0,.21,0,.105,.005,'#4c2817');
 ring(mug,.117,.111,0,.067,.021,red);
 box(table,-.805,.813,.558,.763,.045,.246,steel,.013);
 for(let i=-5;i<=5;i++)for(let j=0;j<3;j++)box(table,-.805+i*.063,.847,.49+j*.067,.052,.024,.052,milk,.006);
 return t=>{const time=t+134*ramp(t,27,31)+2180*ramp(t,38,41.2);hands[0].rotation.z=1.46-time*.000145;hands[1].rotation.z=-.46-time*.00175;hands[2].rotation.z=-Math.floor(time*2)*pi/60};
}
export function monitor(g,x,z,large=false){
 const pc=group(g,x,.79,z);
 if(large)pc.scale.setScalar(1.12);
 box(pc,0,.024,0,.55,.048,.292,ink,.02);
 box(pc,0,.16,-.027,.118,.29,.098,steel,.011);
 box(pc,0,.48,0,1.057,.698,.115,ink,.039);
 box(pc,0,.485,.056,.996,.617,.012,steel,.013);
 disc(pc,.442,.152,.063,.009,.01,glow('#69ff83',2));
 const displays={};
 for(const [key,title,hero,col] of [
   ['send','4 GB    /    FILES','SEND','#008961'],['slow','INTERNET','Sending…','#19509c'],
   ['reader','MEMORY CARD','4 GB','#036baf'],['copy','MEMORY CARD','Copying…','#045ebb'],
   ['done','4 GB   COPIED','100%','#008859'],['check','INTERNET','Checking…','#235995'],
   ['four','INTERNET','4%','#ef2233']]){
   const a=displays[key]=group(pc,0,.49,.067);
   plate(a,0,.206,0,.959,.167,title,'#132f52','#ffffff',false);
   plate(a,0,-.042,0,.959,.33,hero,'#fff9e9',col,false,.88);
   box(a,0,-.241,0,.96,.091,.002,'#fff9e9');
   box(a,0,-.226,.004,.855,.069,.007,ink,.01);
   box(a,0,-.226,.009,.831,.05,.005,'#d4dfed');
   a.fill=box(a,0,-.226,.014,.831,.05,.003,new T.MeshBasicMaterial({color:col}));
 }
 return (key,p)=>{for(const [name,a] of Object.entries(displays)){a.visible=name===key}
   const bar=displays[key].fill;bar.scale.x=Math.max(.001,p);bar.position.x=.4155*(p-1)};
}
export function windowWall(g,z){
 for(const s of [-1,1]){
   box(g,s*3.7,1.92,z,5,3.84,.17,'#16879c');
   box(g,s*1.18,1.92,z,.113,3.84,.21,milk);
 }
 box(g,0,.338,z,2.4,.676,.185,'#16879c');
 box(g,0,.699,z,2.53,.068,.27,milk);
 box(g,0,3.49,z,2.4,.71,.185,'#16879c');
 box(g,0,3.12,z,2.53,.066,.26,milk);
}

