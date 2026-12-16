import {T,G,group,box,rod,ball,disc,mesh,paint,matte,gold,ivory,ink,pi,rng,put,plate,makeRicksActor,MOOD,shot,ramp,mix,ring,mapped,canvasTex} from './art.js';
export const sky={...MOOD.R_DAY,sunDir:new T.Vector3(-.52,1.04,.48).normalize(),top:'#1458d2',hor:'#7ccaff',sun:'#ffe3bd',sunI:3.17,haze:'#b5ddff',hazeD:.014,sat:1.23,outline:.83,vig:.29,bloom:.88,envI:.82,charShadow:[.51,.55,.81],charTint:'#fffbef'};
export const navy='#10254c',red='#ec2c23',blue='#0258d0',cream='#fff1cc',green='#004b40',yellow='#ffb917';
export function line(g,a,b,r,col){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);
 const o=rod(g,...p.lerp(q,.5).toArray(),r,d.length(),col,r,10);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o
}
// Tileable layers of clipped grass, mottling and mower passes.
let lawn,putting,shadowTex,clouds,ballTex=[];
function turf(close){
 const r=rng(close?13:21);
 return canvasTex(1024,1024,(c,w,h)=>{
 c.fillStyle=close?'#6aa53d':'#659338';c.fillRect(0,0,w,h);
 for(let j=0;j<8;j++){
 c.fillStyle=j%2?'#eafa9230':'#27572614';c.fillRect(0,j*128,w,128)}
 for(let j=0;j<5200;j++){
 c.fillStyle=j%2?'#2f67300b':'#fff3a40c';
 c.beginPath();c.arc(w*r(),h*r(),r()*43,0,pi*2);c.fill()}
 for(let j=0;j<98500;j++){
 c.fillStyle=['#d8e87839','#356d283f','#ffe69031','#163d2031'][j%4];
 const x=r()*w,y=r()*h;c.fillRect(x,y,1+r()*2,r()*6+1)}
 },{repeat:close?[.29,.29]:[6,6]})
}
export function shadow(g,x,z,w,d,opacity=.64,y=.006){
 shadowTex??=canvasTex(128,128,c=>{
 const a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#181033');a.addColorStop(.45,'#18103399');a.addColorStop(1,'#18103300');c.fillStyle=a;c.fillRect(0,0,128,128)});
 const o=mesh(g,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowTex,transparent:true,opacity,depthWrite:false}),x,y,z);o.rotation.x=-pi/2;o.castShadow=false;return o
}
export function batch(g,geo,list,receive=true){
 const a=new T.InstancedMesh(geo,matte('#ffffff'),list.length),m=new T.Object3D();
 list.forEach(([x,y,z,w,h,d,c,rz=0,ry=0,rx=0],i)=>{
 m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(w,h,d);m.updateMatrix();a.setMatrixAt(i,m.matrix);a.setColorAt(i,new T.Color(c))});
 a.receiveShadow=receive;a.castShadow=receive;g.add(a);return a
}
export function grass(g,x,z,w,d,n,seed=6,y=0,small=false){
 const r=rng(seed),list=[];
 for(let j=0;j<n;j++){
 const X=x+w*(r()-.5),Z=z+d*(r()-.5),h=(.04+r()*.14)*(small?.17:1);
 for(let k=-1;k<=1;k++)list.push([X+k*h*.15,y+h*.29,Z,h*.083,h,h*.055,['#648a21','#91bb35','#cece51','#4d8427'][j%4],k*.53,r()*pi,.2])}
 batch(g,new T.ConeGeometry(1,1,4),list,false)
}
export function course(g,mode='tee'){
 const r=rng(115),field=group(g);
 lawn??=turf(false);
 const mat=mapped(lawn);
 const floor=mesh(field,new T.PlaneGeometry(88,88),mat,0,0,0);floor.rotation.x=-pi/2;
 clouds??=canvasTex(2048,512,(c,w,h)=>{
 const grd=c.createLinearGradient(0,0,0,512);grd.addColorStop(0,'#214fa8');grd.addColorStop(.5,'#4a9af3');grd.addColorStop(.89,'#bfe8ff');grd.addColorStop(1,'#ffecc2');c.fillStyle=grd;c.fillRect(0,0,w,h);
 const rand=rng(773);
 for(let i=0;i<50;i++){const X=rand()*w,Y=167+rand()*257;
 for(let j=0;j<38;j++){const x=X+rand()*150,y=Y+rand()*24-10*Math.sin((x-X)/40),l=rand()*30+7;
 const b=c.createRadialGradient(x,y,0,x,y,l);b.addColorStop(0,'#fff9e9a9');b.addColorStop(1,'#fff9e900');c.fillStyle=b;c.fillRect(x-l,y-l,l*2,l*2)}}});
 const dome=mesh(field,new T.CylinderGeometry(58,58,72,64,1,true),new T.MeshBasicMaterial({map:clouds,side:T.BackSide,fog:false}),0,28,0);dome.castShadow=dome.receiveShadow=false;
 const leaves=[],trunks=[],pines=[];
 for(let j=0;j<64;j++){
 const a=j*2.4,R=24+10*r(),x=R*Math.cos(a),z=R*Math.sin(a);
 leaves.push([x,-1,z,6+r()*5,2+7*r(),6,['#32676f','#437485','#405e74'][j%3]]);
 for(let i=0;i<6;i++)pines.push([x+r()*7,1.95,z+r()*5,.52+r(),5+r()*4,.7,['#164c41','#175942','#436533'][i%3]])}
 for(let j=0;j<34;j++){
 const x=(j%2?1:-1)*(7.5+r()*13),z=-21+r()*29,H=3+r()*4;
 trunks.push([x,H*.35,z,.155,H*.7,.15,'#6e3927']);
 for(let i=-1;i<=1;i++){
 const y=H*(1-.13*i*i);
 trunks.push([x+i*.18*H,.77*H,z,.082,.5*H,.082,'#6e3824',-i*.89]);
 for(let k=0;k<14;k++)leaves.push([x+H*(i*.34+.42*(r()-.5)),y+r()*.61,z+r()*2-1,.49+r()*.66,.36+r()*.4,.96,['#1a5332','#538121','#88a329','#355925'][k%4]])}
 for(let k=0;k<9;k++)leaves.push([x+3*r()-1.5,r()*.71,z+r(),1,.7,.89,k%2?'#246522':'#599535'])
 }
 if(mode==='walk'){
 for(let k=0;k<98;k++){
 const x=(r()-.5)*34,z=-9-r()*8;
 leaves.push([x,.34,z,.77+r(),.56+r()*.68,.87,['#266029','#32531f','#618832'][k%3]]);
 }
}
batch(field,new T.IcosahedronGeometry(1,1),leaves);batch(field,new T.CylinderGeometry(.74,1,1,7),trunks);batch(field,new T.ConeGeometry(1,1,7),pines,false);
 if(mode!=='green'&&mode!=='walk'){
 const club=group(field,mode==='tee'?2.5:-4,0,-13);club.rotation.y=-.13;
 const beams=[];
 beams.push([0,1.69,0,16,3.38,4,cream],[0,3.53,0,17,.23,5.2,'#652813'],[0,1.74,2.49,16,.18,1.35,'#763921']);
 for(let j=-7;j<=7;j++){
 for(let y of [.85,2.54]){
 beams.push([j,y,2.01,.73,1.33,.09,'#274556'],[j,y,2.08,.045,1.32,.05,cream],[j,y+.24,2.08,.78,.04,.045,cream],[j+.48,y,2.99,.09,1.87,.09,cream]);
 for(let k=0;k<4;k++)beams.push([j+k*.25-.4,y-.52,3.01,.045,.59,.05,cream])}}
 for(let y of [.62,2.31])beams.push([0,y,3,16,.074,.1,'#672213']);
 for(let s of [-1,1])beams.push([0,4.05,s*1.58,17,.16,3.63,'#b4371d',0,0,s*.37]);
 batch(club,new T.BoxGeometry(),beams);
 for(let x of [-6,0,6]){rod(club,x,4.69,0,.88,1.39,cream,.88,4);rod(club,x,6,0,1.34,1.46,'#9c351f',.01,4);ball(club,x,6.74,0,.13,.13,.13,gold)}
 plate(club,0,2.54,3.14,5.7,.85,'MUTHAIGA',green,cream);
 }
 if(mode!=='walk'){
 for(let j=-3;j<=3;j++){
 const z=mode==='green'?-8:-5.7;
 rod(field,j*2,1.32,z,.024,2.64,'#815132');line(field,[j*2,2.62,z],[j*2+2,2.62,z],.012,cream);
 for(let i=0;i<5;i++)rod(field,j*2+.24+.38*i,2.46,z,.008,.31,[red,cream,green,yellow][(j+i+4)%4],.165,4)
 }
 }
 const people=[],L=mode==='green'?-7.8:-5.5;
 if(mode!=='walk')for(let j=0;j<34;j++){
 const x=(j%17)*.74-6+.19*r(),z=L-Math.floor(j/17)*.89-.31*r(),h=1.08+r()*.32;
 people.push([x,h-.36,z,.22,.36,.2,[red,green,navy,cream,yellow,blue][j%6]],[x,h+.09,z,.225,.24,.22,cream],[x,h+.26,z,.25,.103,.26,j%2?navy:'#a95029']);
 for(let k of [-1,1])people.push([x+k*.091,(h-.6)/2,z,.038,(h-.6)/2,.04,navy],[x+k*.21,h-.41,z,.037,.24,.036,navy,-k*.24],[x+k*.079,h+.084,z+.205,.026,.04,.024,navy])
 }
 if(people.length)batch(field,new T.SphereGeometry(1,10,7),people);
 const rail=group(field,0,0,L+.38);
 if(mode!=='walk')for(let i=-4;i<=4;i++){
 rod(rail,i*1.64,.38,0,.034,.76,cream);ball(rail,i*1.64,.78,0,.055,.055,.055,gold);
 if(i<4)line(rail,[i*1.64,.68,0],[i*1.64+1.64,.68,0],.024,red)}
 grass(field,0,-3.7,12,.38,160);
 if(mode!=='green')grass(field,0,0,10,5,520,12,0,true);
}
export function greenSurface(g){
 putting??=turf(true);
 const shape=new T.Shape();shape.absarc(0,0,4.8,0,pi*2,false);
 const hole=new T.Path();hole.absarc(0,0,.225,0,pi*2,true);shape.holes.push(hole);
 const top=mesh(g,new T.ShapeGeometry(shape,56),mapped(putting),0,.28,0);top.rotation.x=-pi/2;
 const lining=mesh(g,new T.CylinderGeometry(.224,.224,.254,64,1,true),matte('#d9d2ab',.9,{side:T.BackSide}),0,.152,0);
 rod(g,0,.016,0,.224,.02,ink);
 const rim=ring(g,0,.279,0,.224,.006,cream);rim.rotation.x=pi/2;rim.userData.floats=true;
 grass(g,0,0,4,4,580,31,.28,true);
}
export function golfer(g,other=false){
 const shirt=other?'#ec3922':'#006ecc';
 const rig=makeRicksActor({role:other?'teal':'black',shirt,shoes:other?navy:'#fffcf0',sleeves:{color:shirt,cuff:cream,short:true}});g.add(rig.g);
 const cap=group(rig.head,0,.175,-.014);
 const col=other?red:blue;
 ball(cap,0,.045,-.01,.335,.161,.335,other?red:'#fffbec');
 ball(cap,0,-.012,.262,.282,.023,.213,col);
 rod(cap,0,.02,-.006,.318,.04,col,.327,48);
 ball(cap,0,.208,0,.035,.023,.035,col);
 disc(cap,0,.085,.319,.057,.019,other?cream:navy);
 disc(cap,0,.085,.331,.039,.01,other?red:yellow);
 for(let k of [-1,1]){
 box(rig.body,.063*k,.432,.145,.083,.104,.033,cream,.009).rotation.z=-.53*k;
 }
 for(let i=0;i<2;i++)disc(rig.body,0,.343-.043*i,.186,.012,.009,cream);
 disc(rig.body,.107,.31,.151,.034,.017,yellow);
 const sweat=group(rig.head,.259,.01,.205);ball(sweat,0,0,0,.045,.055,.04,paint('#26bfff'));rod(sweat,0,.049,0,.044,.115,'#26bfff',.002);ball(sweat,.01,.011,.037,.011,.017,.007,cream);
 const shade=shadow(g,0,0,.84,.34);rig.g.add(shade);shade.position.y=.006;
 const act=(t,x,z,a,face,p={},y=0)=>{
 rig.g.position.set(x,y,z);rig.g.rotation.y=a;shade.position.set(0,.004-y,.04);
 const bob=.012*Math.sin(t*5);
 rig.setPose({...rig.rest(),time:t,hip:-.053+bob,face,blink:(t+(other?.32:.71))%3.63<.096,...p});
 cap.rotation.x=other?0:.53*ramp(t,45,45.9);cap.position.y=.175-(other?0:.087*ramp(t,45,45.9));
 const u=ramp(t,34.54,34.78)-ramp(t,35.42,35.71);
 sweat.visible=!other&&u>0;sweat.scale.setScalar(.01+u);sweat.position.y=.045-.23*ramp(t,34.6,35.55)
 };
 act.rig=rig;return act
}
export function golf(g,first=true){
 const o=group(g);o.userData.floats=true;
 const i=first?0:1;
 ballTex[i]??=canvasTex(1024,512,(c,w,h)=>{
 c.fillStyle='#fffcf5';c.fillRect(0,0,w,h);
 if(first){c.fillStyle='#f32119';for(let j=0;j<4;j++){
 c.beginPath();c.arc(j*256+128,256,73,0,pi*2);c.fill()}
 for(let j of [0,453])c.fillRect(0,j,w,59)
 }else{c.fillStyle='#075ae3';c.fillRect(0,212,w,88);
 for(let j of [191,313]){c.fillStyle=navy;c.fillRect(0,j,w,8)}}
 for(let j=1;j<20;j++){
 const n=Math.round(40*Math.sin(j*pi/20));
 for(let k=0;k<n;k++){
 const x=(k+.5*(j%2))*w/n,y=j*h/20;
 c.save();c.translate(x,y);c.scale(40/n,1);
 const gr=c.createLinearGradient(0,-10,0,10);gr.addColorStop(0,'#09193845');gr.addColorStop(.45,'#21316919');gr.addColorStop(1,'#ffffffb0');
 c.fillStyle=gr;c.beginPath();c.arc(0,0,10.4,0,pi*2);c.fill();c.restore()
 }}});
 const m=mesh(o,new T.SphereGeometry(.118,56,40),mapped(ballTex[i],.33),0,0,0);
 if(first)m.rotation.set(.1,.79,.1);else m.rotation.z=.62;
 return o
}
export function bush(g,x,z){
 const r=rng(723),sides=[];
 for(let s of [-1,1]){
 const b=group(g,x,0,z);sides.push(b);
 const list=[],dots=[],twigs=[];
 for(let j=0;j<23;j++){
 const X=s*(.09+r()*.81),Y=.16+r()*.49,Z=r()*.57-.39;
 twigs.push([X,Y*.46,Z,.009,Y,.01,'#764723',s*.25]);
 for(let i=0;i<8;i++){
 const d=i%2?1:-1,y=i*Y/9;
 list.push([X+d*.065,y+.061,Z+.07*Math.sin(i),.049+r()*.058,.15,.039,['#04652e','#7ba719','#1c7431','#b2c735','#38892a'][i%5],-d*(.69+r()*.73),r()*1.6-.8,.35-r()*.74])
 }
 if(j%4===1){
 for(let k=0;k<5;k++)dots.push([X+.047*Math.cos(k*1.257),Y+.04*Math.sin(k*1.257),Z+.04,.036,.033,.028,j%3?red:cream]);
 dots.push([X,Y,Z+.072,.027,.027,.018,yellow])}
 }
 batch(b,new T.OctahedronGeometry(1,1),list);batch(b,new T.SphereGeometry(1,8,6),dots);batch(b,new T.CylinderGeometry(1,1,1,5),twigs);
 shadow(b,s*.51,0,1.4,.95)
 }
 grass(g,x,z+.16,1.9,.4,60);
 return u=>sides.forEach((o,i)=>{o.position.x=x+(i?1:-1)*(.271*u-.064);o.rotation.z=(i?-1:1)*.246*u})
}
export function bag(g,x,z){
 const b=group(g,x,0,z);b.rotation.z=-.14;
 rod(b,0,.51,0,.18,.978,navy,.21);
 for(let y of [.09,.78,.99])rod(b,0,y,0,.217,.043,cream);
 box(b,0,.46,.164,.323,.54,.16,red,.052);
 plate(b,0,.47,.247,.263,.122,'SB',red,cream,false);
 for(let i=0;i<5;i++){
 const c=group(b,(i-2)*.059,.96,0);c.rotation.z=(2-i)*.192;
 const h=.263+.11*(i%3);
 rod(c,0,h/2,0,.014,h,'#d3e6fc');
 box(c,.031,h,0,.114,.093,.093,i%2?navy:'#d9e0e4',.025)}
 shadow(g,x,z,.75,.45);return b
}
export function sign(g,x,z){
 const b=group(g,x,0,z);
 for(let s of [-1,1]){rod(b,s*.76,.69,0,.053,1.38,navy);ball(b,s*.76,1.86,0,.076,.076,.076,gold)}
 box(b,0,1.33,0,2.28,1,.12,green,.06);
 plate(b,0,1.49,.064,2.12,.53,'KENYA OPEN',green,cream,false);
 plate(b,0,1.08,.065,1.97,.29,'02   •   PAR 3',yellow,navy,false);return b
}
export function fling(g,n=16){
 const r=rng(39),bits=Array.from({length:n},(_,i)=>{
 const o=ball(g,0,0,0,.019,.055,.012,['#73ba1a','#466c1c','#bbcf29'][i%3]);o.userData.floats=true;
 return [o,r()*pi*2,.24+r()*.66,.35+r()*.75]});
 return (t,x,y,z)=>bits.forEach(([o,a,s,h])=>{
 o.visible=t>0&&t<1;
 o.position.set(x+Math.cos(a)*s*t,y+4*h*t*(1-t),z+Math.sin(a)*s*t);
 o.rotation.set(8*t+a,13*t,7*t+a)
 })
}

