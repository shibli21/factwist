import {T,group,box,rod,disc,ball,ring,paint,matte,mesh,stem,pi,ink,gold,ivory,trim,onyx,red,ramp,mix,walnut,W} from './art.js';
export const pitch=.17,deck=1.48;
const light=paint('#fff0bf'),dark=paint('#182545');
export function chessman(g,type,white){
 const p=group(g),m=white?light:dark;
 const h={P:.156,Q:.246,K:.273,B:.218,N:.199,R:.184}[type];
 const a=group(p);a.scale.set(.068,h,.068);
 stem(a,0,0,0,[[0,0],[.95,0],[1,.055],[.94,.13],[.75,.16],[.74,.215],[.58,.26],[.41,.41],[.32,.57],[.61,.62],[.61,.69],[.31,.72],[0,.72]],m);
 rod(a,0,.147,0,.87,.046,gold);
 if(type==='P')ball(a,0,.815,0,.541,.205,.541,m);
 if(type==='R'){
   rod(a,0,.801,0,.735,.277,m);
   for(let j=0;j<6;j++){const b=group(a);b.rotation.y=j*pi/3;box(b,0,.948,.56,.31,.125,.26,m)}
 }
 if(type==='B'){
   ball(a,0,.801,0,.52,.143,.52,m);ball(a,0,.953,0,.147,.036,.147,gold);
 }
 if(type==='N'){
   ball(a,0,.746,0,.46,.238,.472,m);
   ball(a,0,.863,white?-.36:.36,.41,.127,.735,m);
   for(let d of [-1,1]){rod(a,d*.234,.99,0,.139,.16,m,.01);ball(a,.412*d,.89,white?-.29:.29,.071,.025,.078,gold)}
 }
 if(type==='K'){
   ball(a,0,.766,0,.567,.109,.567,m);box(a,0,.934,0,.188,.205,.19,gold);box(a,0,.963,0,.635,.048,.19,gold);
 }
 if(type==='Q'){
   rod(a,0,.79,0,.38,.182,gold,.71);
   for(let i=0;i<6;i++){const d=group(a);d.rotation.y=i*pi/3;ball(d,0,.906,.527,.139,.05,.139,gold)}
   ball(a,0,.961,0,.188,.059,.188,red)
 }
 return p
}
export function tile(f,r){return new T.Vector3((f-3.5)*pitch,deck,.055+(3.5-r)*pitch)}
export function arc(t,from,to,a,b,lift=.109){
 const u=ramp(t,a,b),p=from.clone().lerp(to,u);
 p.y+=lift*Math.sin(Math.PI*u);return p
}
export const opening=t=>arc(t,tile(5,1),tile(5,2),13.32,13.98);
export const response=t=>arc(t,tile(4,6),tile(4,4),16.97,18.33,.145);
export const blunder=t=>arc(t,tile(6,1),tile(6,3),41.97,42.87,.17);
export const finish=t=>arc(t,tile(3,7),tile(7,3),47.64,49.04,.267);
export function board(s){
 const g=group(s);
 box(g,0,deck-.06,.055,1.447,.086,1.448,walnut,.018);
 for(let d of [-1,1]){
   box(g,d*.696,deck-.015,.055,.03,.025,1.42,gold);
   box(g,0,deck-.015,.055+d*.696,1.42,.025,.03,gold)
 }
 const pieces={},moves=[['51',opening],['46',response],['61',blunder],['37',finish]];
 for(let r=0;r<8;r++)for(let f=0;f<8;f++){
   const p=tile(f,r);
   box(g,p.x,deck-.011,p.z,pitch,.022,pitch,(f+r)%2?'#ffd9a3':'#345349');
   if(r>1&&r<6)continue;
   const man=chessman(g,(r===0||r===7)?'RNBQKBNR'[f]:'P',r<2);
   man.position.copy(p);pieces[f+''+r]=man
 }
 const glowLine=group(g);
 // The queen attacks along h4–g3–f2–e1. Each square lights up in turn.
 const trail=[];
 for(let i=0;i<4;i++){
    const p=tile(7-i,3-i),r=ring(glowLine,p.x,deck+.004,p.z,.076,.009,paint('#ed241d'));r.rotation.x=pi/2;
    trail.push(r)
 }
 return {g,update(t){
   moves.forEach(([id,path])=>pieces[id].position.copy(path(t)));
   trail.forEach((r,i)=>r.visible=t>49.11+i*.134);
   const king=pieces['40'];king.rotation.x=1.43*ramp(t,49.75,50.09);
   king.position.y=deck+.048*ramp(t,49.75,50.09);
 }}
}

