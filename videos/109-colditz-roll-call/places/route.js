import {T,G,group,ball,rod,box,mesh,plate,ink,ivory,pi,canvasTex,mapped,sat,ramp,C,W} from '../art.js';
import {player,line,shotAt} from '../world.js';
// North-up illustrated atlas, schematic course through the four named countries.
export function route(){
 const g=G(),map=canvasTex(2048,2048,(c,w,h)=>{
  c.scale(w/1000,h/1000);c.fillStyle='#318e9e';c.fillRect(0,0,1000,1000);
  c.strokeStyle='#99ced3';c.lineWidth=.6;
  for(let i=0;i<1000;i+=40){c.beginPath();c.moveTo(0,i);c.lineTo(1000,i);c.moveTo(i,0);c.lineTo(i,1000);c.stroke()}
  function land(path,col='#ffda88'){
   const p=new Path2D(path);c.fillStyle=col;c.strokeStyle='#916537';c.lineWidth=2;c.fill(p);c.stroke(p);
  }
  land('M1000 92L790 179 727 188 692 212 667 198 640 210 608 191 595 139 578 156 575 206 533 211 508 227 482 225 458 268 404 306 362 317 342 305 345 334 290 324 277 337 340 371 365 408 358 475 236 466 216 483 191 595 238 604 260 639 332 631 358 593 364 559 414 522 426 492 452 466 489 482 538 462 556 455 580 500 622 533 613 571 631 546 648 565 627 525 590 485 584 443 615 423 626 454 642 443 750 568 1000 548Z');
  land('M357 473L425 493 413 522 365 559 358 593 332 631 260 639 238 604 263 510 222 505 236 466Z','#ffae5b');
  land('M522 387L563 374 580 395 553 411 533 407 513 415Z','#ffb65d');
  land('M254 81L299 89 282 119 324 109 300 158 316 187 290 185 285 154 256 173 272 137 248 125Z');
  land('M290 186L317 181 350 219 341 227 377 232 365 254 386 266 349 279 319 272 267 294 298 263 258 253 277 240 270 220 296 224Z','#ffb65d');
  land('M217 166L252 155 261 184 238 222 189 228 209 201 197 186Z');
  land('M20 715L225 695 267 645 306 680 444 650 521 661 567 691 525 764 1000 797V1000H0Z');
  c.fillStyle='#855331';c.font='bold 15px Arial';c.fillText('FRANCE',395,385);c.fillText('ITALY',565,471);
  c.save();c.translate(149,385);c.rotate(-.8);c.fillStyle='#caeeee';c.font='italic 20px Georgia';c.fillText('A T L A N T I C',0,0);c.restore()
 });
 mesh(g,new T.PlaneGeometry(14,14),mapped(map),0,0,0);
 const pos=(x,y)=>[(x-500)*.014,(500-y)*.014,.031];
 const pts=[pos(631,286),pos(543,394),pos(318,545),pos(329,244)];
 const stops=[42.46,43.65,44.58,45.82];
 const links=pts.slice(1).map((b,i)=>{
  const a=pts[i],l=group(g,...a),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  l.userData.floats=true;l.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);const fill=group(l);box(fill,len/2,0,.019,len,.061,.045,'#c11c28');return fill
 });
 const pins=pts.map(([x,y],i)=>{
  const p=group(g,x,y,.1);ball(p,0,0,.04,.11,.11,.11,'#be1623');
  plate(p,0,.33,.086,[1.29,1.9,.97,1.57][i],.36,['COLDITZ','SWITZERLAND','SPAIN','ENGLAND'][i],'#162e45','#fff2c6',false);
  return p
 });
 const heroes=[player(g,'teal','#0c83cc'),player(g,'copper','#f88b1a')];
 for(const o of [...pins,...heroes.map(h=>h.rig.g)])o.userData.floats=true;
 const shots=[shotAt('Both made it home','route','end',[
 [C.route,[1.7,2.23,4.78],[1.67,2.69,.11],49],[43.69,[.36,1.12,5.96],[.55,1.38,.14],49],[44.57,[-2.8,-.26,5.51],[-2.5,-.22,.091],48],[45.86,[-2.84,3.36,5.17],[-2.41,3.56,.16],48],[C.end,[-2.15,3.61,4.28],[-2.38,3.83,.18],46]])];
 return {g,shots,update(t){
  links.forEach((l,i)=>l.scale.x=Math.max(.001,ramp(t,stops[i]+.08,stops[i+1]-.09)));
  pins.forEach((p,i)=>{let a=ramp(t,stops[i]-.24,stops[i]+.02);p.scale.setScalar(.001+a+.23*Math.sin(a*pi))});
  heroes.forEach((h,i)=>{
   const u=ramp(t,45.72+i*.06,46.13+i*.06);
   h.rig.g.scale.setScalar(.001+.56*u+.096*Math.sin(u*pi));
   h.act(t,-2.4+(i-.5)*.61,4.14,.21,0,'laugh',{handL:[.49,1.27+.18*Math.sin(t*17),0],handR:[-.45,1.33,.1]})
  })
 }}
}
