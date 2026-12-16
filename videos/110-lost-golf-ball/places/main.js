import {T,G,group,ball,box,plate,rod,ring,disc,mesh,paint,ink,gold,C,W,pi,shot,sat,ramp,mix} from '../art.js';
import {course,sky,navy,red,green,blue,yellow,cream,line,golfer,bush,golf,sign,greenSurface,shadow,bag,fling,grass,batch} from '../course.js';
function take(name,k,l,...keys){
 const a=C[k],b=C[l];
 return shot(name,k,l,keys.map(([u,...p])=>[u===1?b:mix(a,b,u),...p]),sky,{w:.137,shadow:13,K:42,band:.049,carry:keys.map((_,i)=>i===0?.84:i===keys.length-1?.61:.11)})
}
function lost(){
 const g=G();course(g,'rough');
 const a=golfer(g),c=golfer(g,true),part=bush(g,0,0),o=golf(g),dust=fling(g);
 const mark=shadow(g,0,0,.44,.33,.64,.009);
 const left=bush(g,-2.1,-.91),right=bush(g,2.13,-1.33);
 grass(g,0,-.48,3,.49,172);
 bag(g,-1.39,-1.92);
 const shots=[
 take('Red dot to a desperate stop','open','tee',[0,[-.31,.31,1.21],[0,.118,0],42],[.31,[-.18,.47,1.68],[.06,.26,-.17],46],[.64,[-.51,.95,2.28],[-.23,.81,-.95],42],[1,[.15,1.28,1.88],[-.24,1.02,-1.56],39]),
 take('Punch into the rough','briar','walk',[0,[-1.47,1.29,2.67],[-.52,.91,.02],49],[.65,[-.35,.52,1.79],[.02,.18,0],43],[1,[.21,.32,1.38],[.01,.16,0],41]),
 take('Search wins the race','find','lose',[0,[-.3,.51,1.42],[0,.17,0],48],[.39,[-.085,.52,1.86],[.035,.31,-.17],43],[.76,[.21,1.14,2.27],[-.07,1.02,-1.49],39],[1,[-.23,1.39,2.09],[-.27,1.12,-1.61],36]),
 take('No choice • chip from the rough','back','four',[0,[-1.32,.56,2.6],[0,.4,-.22],44],[.53,[-.36,1.12,3.97],[0,.71,-.38],41],[1,[1.38,.76,3.25],[.12,.97,-.41],48])];
 const club=iron(g);shots[0].subject=[a.rig.g,c.rig.g];shots[2].subject=[a.rig.g,c.rig.g];
 return {g,shots,update(t){
 const start=t<C.tee+.2,hit=t<C.walk+.3&&!start,found=t>C.find-.2&&t<C.lose+.2,chip=t>C.back-.2;
 const u=start?.65+.35*ramp(t,0,.7):hit?1-ramp(t,6.61,7.08):found?ramp(t,33.87,34.38):1;
 part(u);left(.23);right(.27);
 const k=sat((W.bush-t)/.6),d=Math.max(0,t-39.43);
 o.position.set(hit?-1.3*k:d*4.6,.122+(hit?2.1*k-k*k*.7:d*3.86),hit?-.16*k:.02+d*1.26);o.rotation.z=hit?-k*7:d*14;
 mark.visible=k<.084&&d<.07;dust(hit?(t-W.bush)/.62:chip?d/.65:-1,0,.14,0);
 c.rig.g.visible=start||found;a.rig.g.visible=!hit;club.visible=chip;
 const bend=start?ramp(t,.04,.88):ramp(t,33.87,34.35),up=found?ramp(t,34.35,35.24):ramp(t,.96,2.19);
 c(t,.801+.31*up,-.27,-1.32,'happy',{pitch:.26+.29*bend-.32*up,hip:-.28-.11*bend+.3*up,head:[-.14,.14,.03],handL:[.02,.62-.454*bend+.68*up,.72],handR:[-.24,.54-.23*bend+.57*up,.43],footR:[-.18,0,.27],footL:[.16,0,-.09]});
 if(chip){swing(a,club,t,39.43,-.485,true);return}
 const b=start?ramp(t,.21,1.32):ramp(t,34.39,35.26);
 const flail=Math.sin(t*15)*.057*b;
 a(t,-.201,-1.98+.32*b,.15,start?'shock':b<.55?'shock':'worried',{hip:-.07-.08*b,pitch:start?-.11*b:.23*b,head:[.16,.1*b,.14*Math.sin(4*t)*b],handL:[.38+.11*b,.63+b*(start?.73:.63)+flail,.23],handR:[-.38-.12*b,.62+b*(start?.76:.67)-flail,.22],footL:[.15,0,.16],footR:[-.15,0,-.14]})
 }}
}
function iron(g){
 const s=group(g);s.userData.floats=true;
 rod(s,0,-.238,0,.016,.573,'#dae7fa');rod(s,0,0,0,.031,.25,navy);
 for(let y of [.115,-.1])rod(s,0,y,0,.032,.015,yellow);
 box(s,.014,-.519,0,.107,.129,.211,'#364253',.021).rotation.z=-.17;
 box(s,.041,-.539,.106,.062,.043,.009,gold,.004);return s
}
function swing(a,club,t,when,z=0,chip=false){
 const d=t-when,b=ramp(d,-1.05,-.29),s=ramp(d,-.22,.22),u=chip?.72:1;
 const angle=(-2.14*b+4.28*s)*u+.097*Math.sin(10*t)*(1-b);
 const x=.39*Math.sin(angle)-.048*(1-b)+.042*b,y=(chip?.641:.761)+.218*Math.abs(Math.sin(angle));
 const h=.475-.11*Math.abs(Math.sin(angle)),flex=.08*Math.sin(angle);
 a(t,-.125,z,.03,d<-.4?'think':d<.035?'calm':chip?'worried':when<10?'shock':'happy',{hip:-.087+.042*s,shift:[flex,0],pitch:.286-.2*s,roll:-.12*Math.sin(angle),twist:.21*angle,head:[d>0?.6:.08,d<0?.15:-.18,0],handL:[x+.039,y+.035,h],handR:[x-.04,y-.043,h],footL:[.22,0,.04],footR:[-.22,.08*s,-.06]});
 const m=a.rig.J.H;
 club.position.copy(m.R).lerp(m.L,.5).applyAxisAngle(new T.Vector3(0,1,0),.03).add(a.rig.g.position);
 club.rotation.z=angle;
}
function tee(){
 const g=G();course(g);const a=golfer(g),stick=iron(g),one=golf(g),two=golf(g,false),c=golfer(g,true),dust=fling(g,9);
 sign(g,-1.57,-2.04);bag(g,1.39,-1.32);
 rod(g,.08,.064,.48,.031,.127,cream,.062);const dark=shadow(g,.08,.48,.36,.26);
 for(let x of [-1.38,1.44]){
 rod(g,x,.066,.62,.129,.121,cream);ball(g,x,.113,.62,.115,.099,.115,red)}
 const shots=[
 take('From tournament sign to backswing','tee','briar',[0,[-2.49,1.31,2.16],[-1.59,1.21,-1.97],54],[.38,[-1.01,1.02,4.84],[-.46,.77,-.23],46],[.78,[.64,.43,3.87],[-.12,.81,0],47],[1,[1.56,.54,3.97],[.42,.83,.29],46]),
 take('A blue stripe • a second swing','second','flight',[0,[.68,.31,1.36],[.08,.164,.48],41],[.27,[1.23,.45,2.12],[.02,.41,.24],45],[.57,[2.16,.99,3.55],[-.03,.85,.13],46],[1,[-.89,.55,4.16],[.14,.76,.21],47])];
 return {g,shots,update(t){
 const first=t<C.walk,when=first?W.hook:W.strike,d=t-when;
 swing(a,stick,t,when);
 const react=ramp(d,0,.32);
 c(t,1.04,-1.68,-.38,react>.4?'shock':'calm',{head:[.79*react,.12-.48*react,0],handR:[-.27,.65+.55*react,.3],handL:[.33,.85,.17]});
 for(let b of [one,two]){
 b.visible=b===(first?one:two)&&d<.7;const u=sat(d/.55);
 b.position.set(.08+u*3.94,.245+u*2.27-u*u*.75,.48+.99*u);b.rotation.z=-u*12}
 dark.visible=d<.03;dust(d/.53,.065,.015,.47)
 }}
}
function walk(){
 const g=G();course(g,'walk');const a=golfer(g),part=bush(g,2.23,0),bits=fling(g,9);
 const path=group(g);bag(path,-4.26,-.65);
 const reeds=[],stones=[];
 for(let i=0;i<103;i++){
 const theta=i*2.4,xx=5.92*Math.sin(theta),zz=-4.6+3*Math.cos(theta);
 stones.push([xx,.024,zz,.205,.096+.036*Math.sin(i),.163,i%2?'#b89862':'#988460']);
 if(i%5<2)for(let j=-2;j<=2;j++)reeds.push([xx+.046*j,.126,zz,.022,.352+.086*Math.sin(i+j),.025,'#9eb03f',-.18*j])
 }
 batch(path,new T.IcosahedronGeometry(1,0),stones);batch(path,new T.ConeGeometry(1,1,6),reeds);
 ball(path,0,-.112,-4.6,6,.146,3.04,paint('#08799a'));
 for(let j=0;j<12;j++)ball(path,Math.sin(j*6.62)*2,.036,-4.6+Math.cos(j*1.76),.29,.002,.022,'#96d9ea');
 for(let k=-4;k<=4;k++){
 rod(path,k*1.1,.354,-1.11,.042,.72,cream);
 if(k<4)line(path,[k*1.1,.64,-1.11],[k*1.1+1.1,.64,-1.11],.021,red)}
 for(let k of [-3.24,3.55]){bush(path,k,1.53)(.23)}
 grass(path,0,1.53,8,.36,142);
 const shots=[take('Along the pond • through the leaves • back uphill','walk','second',[0,[-5,2.46,5.23],[-2.81,.74,0],47],[.39,[1.31,.55,3.42],[1.78,.62,0],49],[.61,[3.12,1.09,3.53],[1.61,.76,0],46],[1,[-2.52,4.89,5.87],[-3.11,.52,-.25],46])];
 shots[0].subject=a.rig.g;
 shots[0].adjust=(t,pos,look)=>{
 const u=sat((t-C.walk)/(C.second-C.walk)),v=ramp(u,0,.39)-ramp(u,.611,1);
 const dx=g.position.x-3.14+4.74*v+.393*ramp(u,.3,.378)-.393*ramp(u,.51,.596)-look.x;
 pos.x+=dx*.84;look.x+=dx*.94;
 };
 return {g,shots,update(t){
 const u=sat((t-C.walk)/(C.second-C.walk)),v=ramp(u,0,.39)-ramp(u,.611,1),bend=ramp(u,.346,.415)-ramp(u,.507,.59),x=-3.14+4.74*v;
 const k=Math.sin(v*9*pi),j=Math.cos(v*9*pi),q=1-bend,shake=bend*Math.sin(16*t),shrug=ramp(u,.52,.555)-ramp(u,.59,.64);
 part(bend*(.79+.21*Math.sin(15*t)));bits((t-10.17)/.69,2.44,.17,-.21);
 a(t,x,0,1.01-2.02*ramp(u,.51,.636),u<.44?'calm':u<.6?'shock':'worried',{pitch:.15+.62*bend,twist:.12*k,hip:-.125+.06*Math.abs(k)-bend*.29,head:[-.76+1.47*ramp(u,.51,.636)+.07*k,.026+.08*shake,.12*shrug],
 footR:[-.12,Math.max(0,j)*.199*q,.269*k],footL:[.12,Math.max(0,-j)*.199*q,-.269*k],
 handL:[.26+.31*shrug,.65+.17*k-.37*bend+.54*shrug+.11*shake,.14+.34*k+.44*bend],handR:[-.26-.31*shrug,.65-.17*k-.36*bend+.5*shrug-.11*shake,.14-.34*k+.45*bend]})
 }}
}
function cup(){
 const g=G();course(g,'green');greenSurface(g);
 const pole=group(g,-.75,.28,-.94);
 rod(pole,0,1.29,0,.026,2.58,cream);ball(pole,0,2.59,0,.056,.056,.056,gold);
 for(let i=0;i<4;i++)rod(pole,0,.18+i*.6,0,.027,.29,navy);
 const flag=group(pole);plate(flag,.37,2.31,0,.72,.448,'2',red,cream,false);
 const b=golf(g,false),r=golf(g),a=golfer(g),dark=shadow(g,0,0,.42,.32,.63,.288);
 const shots=[
 take('Drop from the sky','flight','land',[0,[1.1,5.62,11.8],[.21,5.19,10.25],49],[1,[.68,2.12,2.93],[0,.7,1.44],51]),
 take('One skip and in','land','count',[0,[-.44,.57,2.99],[0,.33,1.04],43],[.58,[-.49,1.25,1.67],[0,.323,.11],42],[1,[-.32,1.59,1.18],[0,.15,0],39]),
 take('Dive into the cup','cup','lift',[0,[-1.54,1.45,3.12],[-.12,.43,-.11],42],[.56,[-.28,1.62,.76],[0,.19,.03],41],[1,[.39,1.19,.42],[0,.165,0],42]),
 take('What if he lifts it first','lift','race',[0,[-1.58,1.12,1.53],[0,.449,0],49],[.33,[-1.23,.745,2.77],[0,.739,-.18],49],[.67,[-.28,1.16,3.62],[.1,1.053,-.38],48],[1,[1.44,1.17,3.38],[.22,1.145,-.52],49]),
 take('Reality • still in the cup','race','find',[0,[-.87,1.94,1.61],[0,.23,0],43],[1,[-.19,1.38,.59],[0,.21,0],44]),
 take('The fourth stroke','four','cut',[0,[-.51,.57,2.43],[0,.29,1.04],46],[1,[.17,1.56,.77],[0,.181,0],41])];
 shots[3].subject=a.rig.g;
 shots[0].adjust=(t,pos,look)=>{
   const obj={position:new T.Vector3()};fly(obj,t);
   const target=obj.position.add(g.position);target.y-=.085;
   const dif=target.clone().sub(look);pos.add(dif);look.copy(target)
 };
 const trail=Array.from({length:10},(_,i)=>{const o=ball(g,0,0,0,.009,.009,.009,new T.MeshBasicMaterial({color:cream,transparent:true,opacity:.52-.047*i,depthWrite:false}));o.userData.floats=true;return o});
 function fly(o,t){
 const u=sat((t-C.flight)/(C.land-C.flight)),p=Math.max(0,W.sink-t);
 o.position.set(.19*(1-u),.4+4.8*(1-u*u)+.17*Math.sin(pi*sat((t-C.land)/.32)),u<1?10.25-9.02*u:1.5*p)
 }
 return {g,shots,update(t){
 flag.rotation.y=.24*Math.sin(6*t);
 const lifting=t>C.lift-.075&&t<C.race,end=t>C.four-.2;
 const v=ramp(t,W.lift-.17,W.lift+.96),bend=(1-v)*ramp(t,C.lift-.28,W.lift-.13);
 a.rig.g.visible=lifting;
 const relief=ramp(t,30.74,31.65);
 flag.rotation.x=.028*Math.cos(t*4.9);
 a(t,.385,-.57,-.37,relief>.32?'laugh':v>.53?'happy':'think',{hip:-.055-.348*bend,pitch:.738*bend,head:[-.16+.33*relief,-.12*bend,-.11*relief],handR:[-.18-.29*v,.052+.931*(1-bend)+.125*v,.432+.12*bend],handL:[.38,.59+.66*v,.24],footR:[-.14,0,.22],footL:[.16,0,-.16]},.28);
 r.visible=end;b.visible=!end;
 const d=t-(end?W.four:W.sink),s=Math.max(0,-d),o=end?r:b;
 if(t<C.land+.36)fly(o,t);else o.position.set(0,.4-.252*ramp(d,-.072,.11)+.044*Math.sin(pi*sat((d-.11)/.169)),s*(end?1.21:1.5));
 if(lifting){
 const hand=a.rig.J.H.R.clone().applyAxisAngle(new T.Vector3(0,1,0),-.37).add(a.rig.g.position);
 hand.y-=.114;o.position.lerp(hand,ramp(t,W.lift-.096,W.lift+.114))}
 dark.visible=d<-.04;dark.position.set(o.position.x,.286,o.position.z);
 o.rotation.x=-(s*11.6);o.rotation.y=end?.66:0;
 trail.forEach((dot,i)=>{dot.visible=t>C.flight&&t<C.land-.02;fly(dot,t-(i+1)*.022-.033);dot.scale.setScalar(.016-.001*i)})
 }}
}
function tally(){
 const g=G();course(g,'score');
 const stand=group(g);const judge=golfer(g,true),hero=golfer(g);bag(g,-1.14,-1.2);
 for(let s of [-1,1]){
 rod(stand,s*.91,.53,0,.074,1.08,navy);rod(stand,s*.91,.066,0,.201,.129,gold);
 }
 box(stand,0,1.65,0,2.59,2.22,.18,'#72351f',.069);
 box(stand,0,1.65,.088,2.52,2.12,.05,gold,.021);
 box(stand,0,1.65,.116,2.458,2.046,.039,green,.021);
 plate(stand,0,2.414,.144,2.31,.35,'HOLE   2     /     PAR   3',green,cream,false);
 const items=['TEE SHOT','PENALTY','BACKUP'].map((txt,i)=>{
 const row=group(stand,0,1.985-i*.365,.163);
 box(row,0,0,0,2.32,.335,.054,cream,.02);
 plate(row,-.046,0,.03,1.34,.307,txt,cream,navy,false);
 plate(row,.91,0,.031,.384,.305,'1',navy,cream,false);
 if(i!==1){let o=golf(row,!i);o.position.set(-.91,0,.044)}
 else{disc(row,-.91,0,.042,.122,.062,red);plate(row,-.91,0,.076,.13,.15,'!',red,cream,false)}
 for(let s of [-1,1])disc(stand,s*1.178,row.position.y,.168,.031,.05,gold);
 return row});
 const par=plate(stand,0,.856,.16,2.25,.343,'PAR     3',yellow,navy,false);
 const only=plate(stand,0,.856,.167,2.25,.343,'1   SHOT',red,cream,false);
 const shots=[
 take('Count the strokes','count','par',[0,[-1.37,2.37,5.61],[0,1.944,.17],50],[.62,[.18,1.86,5.71],[0,1.67,.17],48],[1,[.92,1.29,6.05],[0,1.41,.17],46]),
 take('Par saved • celebration','par','cup',[0,[2.13,1.33,6.27],[.13,1.31,.17],49],[.59,[2.68,.94,4.32],[1.67,.93,.41],47],[1,[1.08,1.06,3.98],[1.85,.91,.42],49]),
 take('Two strokes wiped out','lose','back',[0,[1.63,1.25,5.71],[0,1.45,.18],47],[1,[-.97,2.09,5.63],[0,1.46,.18],50])];
 return {g,shots,update(t){
 hero.rig.g.userData.floats=true;const cheer=ramp(t,24.55,25.3),bounce=Math.sin(pi*ramp(t,25.06,25.69));
 hero(t,1.903,.404,-.45,cheer>.5?'laugh':'calm',{handL:[.48,.51+.87*cheer,.12],handR:[-.47,.54+.79*cheer,.22],head:[-.14,.03,-.22*cheer]},.219*bounce);
 judge(t,-1.84,.05,.7,'think',{handL:[.54,1.23,.12],handR:[-.27,.77,.29]});
 items.forEach((o,i)=>{
 const u=ramp(t,[W.first,W.penalty,W.beauty][i]-.19,[W.first,W.penalty,W.beauty][i]+.094)*(i===0?1:1-ramp(t,C.lose+.62-.17*i,C.lose+1.05-.17*i));
 o.rotation.x=(1-u)*1.47;o.position.z=.167+.13*Math.sin(pi*u);o.visible=u>.018});
 par.visible=t>=W.three&&t<C.lose+.38;only.visible=t>=C.lose+.904
 }}
}
function finish(){
 const g=G();course(g,'finish');const a=golfer(g),c=golfer(g,true);bag(g,-1.33,-.54);
 const board=group(g);for(let s of [-1,1]){rod(board,s*1.18,1.16,-1.14,.072,2.32,navy);ball(board,s*1.18,2.949,-1.14,.092,.092,.092,gold)}
 box(board,0,2.18,-1.14,3.03,1.49,.152,'#773119',.061);
 box(board,0,2.18,-1.061,2.94,1.4,.05,gold,.02);
 plate(board,0,2.59,-1.029,2.84,.498,'KENYA OPEN',green,cream,false);
 plate(board,0,2.151,-1.028,2.84,.38,'QUALIFYING  CUT',yellow,navy,false);
 const miss=plate(board,0,1.749,-1.025,2.84,.419,'BROWN     +1',red,cream,false);
 const paper=group(g);paper.userData.floats=true;
 box(paper,0,0,0,.89,1.12,.026,cream,.012);
 plate(paper,0,.395,.016,.84,.221,'The Irish Times',cream,'#332821',false,.98);
 plate(paper,0,.173,.017,.844,.16,'SPORT    /    GOLF',navy,cream,false);
 plate(paper,0,-.298,.022,.801,.153,'A PAIR OF ACES',cream,navy,false);
 for(let i=0;i<4;i++)for(let s of [-1,1])box(paper,.209*s,.021-.069*i,.016,.366-.05*(i%3),.018,.004,'#655849');
 const shots=[
 take('Report • from four to the cut','cut','exit',[0,[1.13,1.04,2.93],[1.217,.78,.52],48],[1,[.48,1.51,4.98],[.73,1.24,0],48]),
 take('The verdict lands','exit','end',[0,[-1.53,2.51,6.11],[0,1.75,-.91],48],[.52,[.03,1.87,5.99],[0,1.49,-.69],46],[1,[.39,.88,4.93],[-.053,1.075,-.18],49])];
 shots[1].subject=a.rig.g;
 return {g,shots,update(t){
 const down=ramp(t,42.12,43.16),u=ramp(t,W.missed,W.missed+.83),drop=ramp(t,44.47,45.46);
 miss.visible=t>W.missed;miss.scale.y=.01+.99*ramp(t,W.missed,W.missed+.174);
 const away=1.39*ramp(t,43.12,44.24);c(t,1.27+away,.05,-.096,'shock',{hip:-.064+.045*Math.sin(away*12),footL:[.15+.08*Math.sin(away*12),.11*Math.max(0,Math.sin(away*12)),0],footR:[-.15-.08*Math.sin(away*12),.11*Math.max(0,-Math.sin(away*12)),0],handL:[.428,.901-.218*down,.561],handR:[-.428,.901-.218*down,.561],head:[-.6*down,-.155,0]});
 paper.position.set(1.218+away,.903-.217*down,.651);paper.rotation.set(.051+.07*down,-.096,0);
 a(t,-.135,.07+.69*drop,.28-.37*u,u<.32?'calm':drop<.23?'shock':'sad',{hip:-.064-.17*drop,pitch:.19*drop,head:[.51*(1-u),.172*drop,-.13*u],footR:[-.19,.105*Math.max(0,Math.sin(drop*pi*2)),.12+.152*Math.sin(drop*pi*2)],footL:[.19,.105*Math.max(0,-Math.sin(drop*pi*2)),-.05-.152*Math.sin(drop*pi*2)],handL:[.31+.105*u,.54+.77*u-.75*drop,.28],handR:[-.32-.129*u+.175*drop,.539+.72*u-.107*drop,.271+.08*drop]})
 }}
}
export const buildMain=()=>[lost(),tee(),walk(),cup(),tally(),finish()];
