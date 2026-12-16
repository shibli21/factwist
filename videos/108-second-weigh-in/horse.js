import {group,ball,box,rod,ring,disc,paint,matte,ivory,ink,gold,pi,ramp} from './art.js';
import {bar,arc,saddle,red,wood,human} from './props.js';
export function horse(g,racing=false){
 const root=group(g),back=group(root),head=group(back,.849,1.649,0);
 const coat=paint('#b85a30'),nose=matte('#efae84'),mane=paint('#361d2b'),hoof=paint('#271922');
 ball(back,0,1.01,0,.846,.399,.334,coat);
 ball(back,-.523,1.017,0,.396,.426,.359,coat);
 bar(back,[.442,1.04,0],[.917,1.703,0],.333,coat,.201);
 for(let i=0;i<7;i++)ball(back,.221+.078*i,1.334+.08*i,0,.132,.147,.128,mane);
 ball(head,.116,.073,0,.348,.348,.255,coat);
 ball(head,.312,-.096,0,.352,.243,.225,coat).rotation.z=-.66;
 ball(head,.497,-.236,0,.261,.192,.245,nose);
 ball(head,.392,.016,0,.122,.245,.077,ivory).rotation.z=-.54;
 for(const s of [-1,1]){
  ball(head,.014,.426,.132*s,.069,.185,.069,coat).rotation.z=.194;
  ball(head,.057,.445,.14*s,.035,.116,.034,nose).rotation.z=.197;
  ball(head,.234,.148,.211*s,.095,.113,.053,ivory);
  ball(head,.271,.141,.242*s,.057,.084,.044,ink);
  ball(head,.302,.176,.267*s,.021,.024,.019,ivory);
  ball(head,.679,-.196,.132*s,.069,.072,.05,mane);
  arc(head,[[.022,.346,.148*s],[.025,.031,.268*s],[.353,-.179,.242*s],[.487,-.251,.213*s]],.023,mane);
  disc(head,.344,-.177,.264*s,.045,.026,gold);
  arc(head,[[.718,-.307,.078*s],[.665,-.328,.14*s],[.524,-.339,.207*s]],.009,mane);
  if(racing)arc(back,[[1.18,1.469,.253*s],[.815,1.354,.365*s],[.34,1.697,.241*s]],.018,mane);
 }
 ball(head,.174,.362,0,.196,.093,.197,mane).rotation.z=-.59;
 const tail=group(back,-.807,1.17,0);
 arc(tail,[[0,0,0],[-.208,.027,0],[-.312,-.161,0],[-.461,-.512,0]],.082,mane);
 ball(tail,-.433,-.434,0,.145,.304,.118,mane).rotation.z=-.44;
 const pad=saddle(back,-.038,1.427,.207,1.25);
 const legs=[];
 for(const s of [-1,1])for(const j of [-1,1]){
   const top=group(root,.522*j,1,.198*s),low=group(top,0,-.482,0);
   rod(top,0,-.217,0,.074,.532,coat,j<0?.184:.134);
   ball(top,0,-.479,0,.081,.089,.081,coat);
   rod(low,0,-.202,0,.054,.409,coat,.073);
   rod(low,0,-.376,0,.065,.121,ivory);
   rod(low,.013,-.461,0,.097,.114,hoof,.072);
   legs.push({top,low,s,j});
 }
 const man=racing?human(back,'red'):null;
 return {root,back,head,animate(t,speed=0,blink=0){
  const phase=t*13.3;
  back.position.y=.067*speed*Math.sin(phase);
  back.rotation.z=.053*speed*Math.cos(phase);
  head.rotation.z=.041*Math.sin(t*3.1)+.082*speed*Math.cos(phase)+blink;
  tail.rotation.z=.18*Math.sin(t*6)-.86*speed;
  for(const {top,low,s,j} of legs){
   const p=phase+(s===1?1.49:0)+j*1.324;
   top.rotation.z=speed*(.672*Math.sin(p)+j*.222);
   low.rotation.z=-speed*j*Math.max(0,Math.cos(p))*.973;
  }
  if(man)man.pose(t,-.12,1.451,0,1.12,'smug',{hip:-.46+.037*Math.sin(phase),pitch:.524,head:[-.6,-.28,0],footR:[-.387,-.357,.087],footL:[.387,-.357,.087],handL:[.205,.232,.505],handR:[-.196,.232,.491]});
 }};
}
