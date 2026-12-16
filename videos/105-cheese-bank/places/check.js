import {G,T,group,mesh,paint,glow,steel,box,rod,disc,ring,ball,plate,actor,makeCast,room,shot,wheel,rack,pendant,floor,ivory,gold,ink,enamel,oak,cherry,lamp,mix,ramp,pi,W,C} from '../art.js';

export function buildCheck(){
 const g=G(),s=group(g),cast=makeCast(g);
 floor(s,32,24,'#3d7772','#508a82');
 box(s,0,4,-4,23,8,.1,'#164d54');
 rack(s,0,-2.92,15,9);
 for(const x of [-3.53,0,3.53])pendant(s,x,3.13,-1.051);
 box(s,.32,.529,.489,1.04,.157,.878,oak,.043);
 for(const x of [-.08,.72])for(const z of [.201,.778])box(s,x,.23,z,.126,.46,.125,enamel);
 plate(s,.29,.47,.936,.74,.197,'12 MONTHS','#084045','#fff5b7');
 const tested=wheel(s,.32,.817,.489,.41);
 const person=actor(cast,'inspector','specs',-.548,.175,.07);
 person.at(40.65).face('think').lookAt([.26,.91,.51],{dur:3.96});
 person.at(40.71).hammer([-.182,1.046,.367],{hand:'L',lift:.292,times:[41.36,W.taps,W.tap2,W.hammer],after:1});
 person.at(42.44).face('wide');person.at(43.35).face('think');
 const mallet=group(person.actor.g);mallet.rotation.y=-.07;
 box(mallet,.133,0,.04,.48,.051,.052,oak,.02).rotation.y=-.29;
 rod(mallet,.343,0,.101,.045,.215,steel());rod(mallet,.343,-.087,.101,.061,.048,ink);rod(mallet,.343,.087,.101,.061,.048,gold);
 const shots=[shot('Listen to the wheel','check','inside',[
 [C.check,[-.91,1.88,4.87],[-.064,1.012,.43],46],
 [41.89,[-.18,1.69,4.18],[-.015,1.077,.36],45],
 [43.02,[.77,1.54,3.97],[.053,1.03,.54],44],
 [C.inside,[2.02,1.65,3.26],[.172,.95,.54],42]],room,{subject:tested,carry:[.72,.27,.24,.64]})];
 return {g,cast,shots,update(t){
   cast.update(t);
   const a=person.actor;
   mallet.position.copy(a.J.H.L);
   mallet.rotation.z=.08+.35*(mallet.position.y-1.045);
 }};
}
export function buildDetail(){
 const g=G(),s=group(g);
 floor(s,30,32,'#c48443','#cd9155');
 box(s,0,3.5,-3.79,22,7,.22,'#1c4756');
 rack(s,0,-2.53,12,6);
 const food=wheel(s,0,.907,0,.907);food.rotation.x=pi/2;
 const section=group(s,0,.907,.48);
 disc(section,0,0,0,.791,.028,'#ffdb78',80);
 // Open a single irregular internal fissure inside a graphic cutaway.
 const shape=new T.Shape();shape.moveTo(-.542,.187);
 for(const [x,y] of [[-.172,.023],[-.097,.117],[.2,-.076],[.402,.018],[.61,-.02],[.367,-.047],[.197,-.187],[-.089,.01],[-.17,-.078]])shape.lineTo(x,y);
 shape.closePath();
 const crack=mesh(section,new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:'#832d0c',side:T.DoubleSide}),0,0,.021);
 const waves=[0,1,2].map(i=>ring(s,0,.907,.514,.517,.013,glow('#fffce4',1.88)));
 // Track across two distinct samples. The flawed one never receives a pass mark.
 const goodX=2.11, sound=wheel(s,goodX,.907,0,.907);sound.rotation.x=pi/2;
 const mark=group(s,goodX,.907,.485);
 disc(mark,0,0,0,.537,.023,'#f9a432');ring(mark,0,0,.023,.51,.024,'#692415');ring(mark,0,0,.024,.442,.014,'#692415');
 plate(mark,0,0,.034,.799,.37,'PASS','#ffc55d','#742418',false);
 mark.rotation.z=.17;
 const iron=group(s);
 disc(iron,0,0,0,.552,.13,'#462b27');disc(iron,0,0,-.048,.561,.044,glow('#ff651e',1.4));
 disc(iron,0,0,.132,.26,.149,steel());disc(iron,0,0,.577,.086,.84,ink);
 disc(iron,0,0,1.102,.137,.466,oak);
 const shots=[
 shot('Resonance, flaw, then the neighbouring sound wheel','inside','total',[
 [C.inside,[-1.12,1.39,4.93],[-.04,.89,.43],46],
 [45.28,[-.57,1.25,4.65],[0,.84,.47],44],
 [46.67,[.01,1.04,3.91],[.02,.84,.52],41],
 [47.64,[1.08,1.45,5.09],[2.04,.89,.477],49],
 [48.47,[1.52,1.58,4.92],[2.12,.872,.545],47],
 [C.total,[2.24,1.31,4.59],[2.11,.841,.52],46]],room,{subject:[food,sound,iron],carry:[.64,.18,.12,.14,.22,.69]})];
 return {g,shots,update(t){
   section.visible=t>45.17;
   section.scale.setScalar(.01+.99*ramp(t,45.17,45.65));
   crack.scale.y=.01+.99*ramp(t,45.62,46.11);
   waves.forEach((a,i)=>{const u=(t-44.57-i*.194)/.56;a.visible=u>=0&&u<=1;a.scale.setScalar(.3+1.33*u)});
   iron.visible=t>W.seal;
   iron.position.set(goodX+2.41*(1-ramp(t,47.48,48.34))+3.7*ramp(t,48.49,48.85),.907,.548+1.67*(1-ramp(t,47.52,48.39))+1.28*ramp(t,48.47,48.83));
   mark.visible=t>=48.4;
 }};
}
