import {T,G,group,ball,box,plate,rod,ring,disc,mesh,paint,ink,gold,C,W,pi,shot,sat,ramp,mix} from '../art.js';
import {course,sky,navy,red,green,blue,yellow,cream,line,golfer,bush,golf,sign} from '../course.js';
function take(name,k,l,...keys){
 const a=C[k],b=C[l];
 return shot(name,k,l,keys.map(([u,...p])=>[u===1?b:mix(a,b,u),...p]),sky,{w:.17,shadow:15,K:9})
}
function glove(g){
 const h=group(g);h.userData.floats=true;
 const white=paint('#fff8de');
 ball(h,0,0,0,.125,.128,.124,white);
 ball(h,-.083,-.03,.069,.073,.059,.062,white);
 rod(h,0,.15,0,.089,.09,red);rod(h,0,.76,0,.045,1.15,ink);return h
}
function lost(){
 const g=G();course(g);const a=golfer(g),part=bush(g,0,0),o=golf(g),h=glove(g);
 o.position.set(0,.124,0);sign(g,-1.8,-3.5);
 const shots=[
 take('Stop the search','open','tee',[0,[-.23,.66,1.99],[0,.51,-.09],47],[.58,[.16,.66,2.38],[0,.57,-.48],39],[1,[.26,.88,3.25],[.16,.73,-1],38]),
 take('The hook lands','briar','walk',[0,[-1.48,.91,2.6],[0,.53,0],48],[1,[.22,.41,1.32],[0,.21,0],39]),
 take('Red dot in the leaves','find','lose',[0,[.62,.76,1.58],[0,.21,0],43],[.48,[.02,.45,1.31],[0,.2,0],38],[1,[-.61,.69,2.06],[0,.42,-.32],40]),
 take('Back to the original','back','four',[0,[-1.37,1.28,4.44],[.11,.63,-.31],38],[1,[.43,.68,2.83],[.18,.58,-.52],45])];
 return {g,shots,update(t){
 const start=t<C.tee+.2,hit=t<C.walk+.3&&!start,found=t>C.find-.2&&t<C.lose+.2;
 const u=start?ramp(t,0,1.07):hit?1-ramp(t,C.briar+.3,C.walk):found?ramp(t,C.find,C.find+.65):1;
 part(u);h.visible=start||found;h.position.set(.44-.25*u,.68-.49*u,.16);h.rotation.z=-1.04;
 const k=sat((W.bush-t)/.48);o.position.set(hit?-.8*k:0,.12+(hit?1.52*k:0),hit?-.22*k:0);
 a(t,.13,-1.83,.05,start?'shock':found?'worried':'sad',{handL:start?[.49,1.27,.31]:[.28,.54,.17],handR:start?[-.47,1.12,.31]:[-.34,.51,.17],pitch:start?.02:.15,head:[-.11,.27,.04]})
 }}
}
function tee(){
 const g=G();course(g);const a=golfer(g),stick=group(g),one=golf(g),two=golf(g,false);
 sign(g,-1.26,-2.15);rod(g,.08,.064,.48,.037,.127,cream,.075);
 for(let x of [-1.38,1.44])ball(g,x,.09,.62,.115,.099,.115,red);
 stick.userData.floats=true;rod(stick,0,-.34,0,.021,.78,'#b6cbd8');rod(stick,0,0,0,.034,.26,navy);
 box(stick,.041,-.715,0,.225,.112,.112,ink,.027);
 const shots=[
 take('Kenya Open • the hook','tee','briar',[0,[-1.84,1.42,5.84],[-1.04,1.12,-1.22],43],[.49,[-.96,.78,4.51],[-.14,.85,0],43],[1,[1.46,.42,4.31],[.36,.73,.21],42]),
 take('A new mark on the tee','second','flight',[0,[.74,.42,1.94],[.08,.24,.48],42],[.56,[1.23,.79,3.96],[.11,.73,.02],43],[1,[-.53,1.27,4.51],[.31,.83,.13],42])];
 return {g,shots,update(t){
 const first=t<C.walk,d=t-(first?W.hook:W.strike),s=ramp(d,-.48,-.15),f=ramp(d,-.15,.15),theta=-1.38*s+2.76*f;
 const y=.935+.15*Math.abs(Math.sin(theta*.8)),x=.04+.42*Math.sin(theta);
 stick.position.set(x-.16*(1-s),y,.48);stick.rotation.z=theta;
 a(t,.04,0,0,d<0?'think':first?'shock':'happy',{pitch:.13,twist:.18*theta,head:[d>0?.58:0,d<0?.28:-.09,0],handL:[x+.054-.16*(1-s),y,.48],handR:[x-.054-.16*(1-s),y-.055,.48],footL:[.2,0,0],footR:[-.2,0,0]});
 for(let b of [one,two]){
 b.visible=b===(first?one:two)&&d<.53;const u=sat(d/.52);
 b.position.set(.08+u*3.74,.233+u*2.13-u*u*.84,.48+.72*u)}
 }}
}
function walk(){
 const g=G();course(g);const a=golfer(g),part=bush(g,1.82,0);sign(g,-3.76,-1);
 const shots=[take('Imagine the round trip','walk','second',[0,[-4.4,1.41,5.26],[-2.21,.83,0],48],[.38,[.34,2.28,4.64],[1.16,.63,0],46],[.6,[2.05,1.01,3.78],[1.36,.55,0],47],[1,[-.56,4.87,6.3],[-2.22,.67,0],46])];
 return {g,shots,update(t){
 const u=sat((t-C.walk)/(C.second-C.walk)),v=ramp(u,0,.38)-ramp(u,.61,1),bend=ramp(u,.36,.43)-ramp(u,.53,.61),x=-2.48+3.65*v;
 const k=Math.sin(v*7*pi),j=Math.cos(v*7*pi),q=1-bend;
 part(bend*(.8+.2*Math.sin(15*t)));
 a(t,x,0,1.43-2.86*ramp(u,.52,.63),u<.45?'calm':'worried',{pitch:.14+.64*bend,hip:-.08+.035*Math.abs(k)-bend*.33,
 footR:[-.12,Math.max(0,j)*.19*q,.26*k],footL:[.12,Math.max(0,-j)*.19*q,-.26*k],
 handL:[.26,.65+.17*k-.37*bend,.14+.34*k+.44*bend],handR:[-.26,.65-.17*k-.36*bend,.14-.34*k+.45*bend]})
 }}
}
function cup(){
 const g=G();course(g);
 // Raised putting surface with a real aperture and recessed liner.
 const turf=new T.Shape();turf.absarc(0,0,3.7,0,pi*2,false);
 const hole=new T.Path();hole.absarc(0,0,.225,0,pi*2,true);turf.holes.push(hole);
 const surface=mesh(g,new T.ExtrudeGeometry(turf,{depth:.27,bevelEnabled:false,curveSegments:48}),'#8acb42',0,.01,0);
 surface.rotation.x=-pi/2;
 rod(g,0,.016,0,.224,.02,ink);const rim=ring(g,0,.277,0,.222,.011,cream);rim.rotation.x=pi/2;rim.userData.floats=true;
 rod(g,-.71,1.56,-.82,.024,2.57,cream);
 for(let i=0;i<4;i++)rod(g,-.71,.46+i*.6,-.82,.025,.29,navy).userData.floats=true;
 plate(g,-.35,2.61,-.82,.72,.44,'2',red,cream,false);
 const b=golf(g,false),r=golf(g),h=glove(g),a=golfer(g);
 const keep=group(g);
 keep.userData.floats=true;const shots=[
 take('Follow the backup','flight','count',[0,[2.4,2.92,5.41],[-.12,1.15,1.38],46],[.54,[.71,2.13,2.01],[0,.43,.06],42],[1,[-.24,1.53,.86],[0,.24,.03],37]),
 take('Still inside','cup','lift',[0,[-1.4,2.76,2.28],[0,.37,0],41],[.59,[-.28,1.51,.77],[0,.24,.03],40],[1,[.5,1.13,.48],[0,.21,0],40]),
 take('The hypothetical pickup','lift','race',[0,[.55,1.71,.92],[0,.32,0],44],[.45,[-.32,1.78,1.35],[0,.56,.04],45],[1,[-.54,1.16,2.53],[0,.69,0],43]),
 take('Still waiting','race','find',[0,[-1.21,2.29,1.68],[0,.3,0],43],[1,[-.31,1.34,.47],[0,.23,0],41]),
 take('The fourth stroke','four','cut',[0,[.72,1.4,1.72],[0,.36,.18],44],[1,[-.26,1.6,.88],[0,.26,0],39])];
 return {g,shots,update(t){
 const lifting=t>C.lift-.18&&t<C.race-.01,end=t>C.four-.2;
 a(t,3.9,-4.23,0,t<C.cup?'happy':'worried',{handL:[.4,1.18,.28],handR:[-.35,1.1,.33]});
 h.visible=keep.visible=lifting;r.visible=end;b.visible=!end;
 const v=lifting?ramp(t,W.lift-.22,W.lift+.63):0;
 const d=t-(end?W.four:W.sink),s=Math.max(0,-d);
 const o=end?r:b;
 o.position.set(-.17*s,.401-.252*ramp(d,-.045,.13)+.75*v+(end?0:Math.max(0,s-.56)**2*.47),s*(end?.95:.84));
 o.rotation.x=-(s*10);
 h.position.set(.04,.37+.75*v+.98*(1-ramp(t,C.lift,W.lift-.21)),0);
 }}
}
function tally(){
 const g=G();course(g);
 const stand=group(g,0,0,0);
 for(let s of [-1,1])rod(stand,s*.91,.49,0,.07,.98,navy);
 box(stand,0,1.65,0,2.59,2.22,.15,navy,.081);
 box(stand,0,1.65,.082,2.47,2.08,.035,cream,.024);
 plate(stand,0,2.38,.108,2.37,.44,'HOLE  2    •    PAR  3',green,cream,false);
 const items=['TEE SHOT','PENALTY','BACKUP'].map((txt,i)=>{
 const row=group(stand,0,1.94-i*.36,.11);
 plate(row,-.02,0,.001,1.31,.31,txt,cream,navy,false);
 plate(row,.91,0,.007,.37,.305,'1',navy,cream,false);
 if(i!==1){let o=golf(row,!i);o.position.set(-.88,0,.06)}
 else disc(row,-.88,0,.042,.113,.062,yellow);
 return row});
 const par=plate(stand,0,.848,.12,2.32,.39,'PAR     3',green,cream,false);
 const only=plate(stand,0,.848,.128,2.32,.39,'1  SHOT',red,cream,false);
 const shots=[
 take('Three on the card','count','cup',[0,[-1.24,2.14,5.41],[0,1.85,.13],47],[.49,[.36,1.73,5.69],[0,1.49,.13],45],[1,[1.09,1.12,5.29],[0,1.31,.13],49]),
 take('Cancel the backup','lose','back',[0,[1.27,1.96,5.33],[0,1.42,.13],47],[1,[-.78,1.36,5.21],[0,1.57,.13],49])];
 return {g,shots,update(t){
 items.forEach((o,i)=>{
 const u=ramp(t,[W.first,W.penalty,W.beauty][i]-.18,[W.first,W.penalty,W.beauty][i]+.06)*(i===0?1:1-ramp(t,C.lose+.53-.18*i,C.lose+1.01-.18*i));
 o.scale.setScalar(Math.max(.001,u));o.visible=u>.01});
 par.visible=t>=W.three&&t<C.lose+.43;only.visible=t>=C.lose+.88
 }}
}
function finish(){
 const g=G();course(g);const a=golfer(g);
 const board=group(g);for(let s of [-1,1])rod(board,s*.95,.84,-.52,.058,1.68,navy);
 box(board,0,1.88,-.52,2.53,1.28,.17,green,.067);
 plate(board,0,2.27,-.42,2.31,.39,'KENYA OPEN',green,cream,false);
 plate(board,0,1.91,-.42,2.32,.295,'QUALIFYING CUT',yellow,navy,false);
 const miss=plate(board,0,1.55,-.42,2.32,.352,'BROWN     +1',red,cream,false);
 const shots=[take('One short','cut','end',[0,[1.76,1.7,6.3],[.11,1.28,-.25],43],[.54,[-.26,1.74,5.84],[0,1.32,-.32],45],[1,[-1.11,1.46,5.13],[0,1.33,-.34],49])];
 return {g,shots,update(t){
 miss.visible=t>W.missed;
 const u=ramp(t,W.missed,W.missed+.59);
 a(t,-.1,.52,.14,u>.21?'sad':'shock',{hip:-.34-.06*u,pitch:.09+.15*u,head:[-.13,.02*u,-.09],footR:[-.19,0,.4],footL:[.19,0,.4],handL:[.31,.36,.28],handR:[-.32,.42+.59*u,.36]})
 }}
}
export const buildMain=()=>[lost(),tee(),walk(),cup(),tally(),finish()];

