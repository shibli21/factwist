import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {makeFlight,warpFlow,warpPush} from '../src/kit/stage/flight.js';
test('flow paths keep timing, speed and overlap handles while legacy push stays clamped',()=>{
const T=[0,.32,2.9,4],carry=[.87,.19,.27,.63];
for (const speeds of [carry,[1,1,1,1],undefined]) {
  const f=t=>warpFlow(T,t,speeds);
  for (const [i,t] of T.entries()) {
    assert.ok(Math.abs(f(t)-i/3)<1e-10);
    if (i&&i<3) {
      const h=1e-7,L=(f(t)-f(t-h))/h,R=(f(t+h)-f(t))/h;
      assert.ok(Math.abs(L-R)<.00001 && R>0);
    }
  }
  for(let j=1;j<=4000;j++)assert.ok(f(j/1000)>f((j-1)/1000));
}
const first={from:0,to:4,pace:'flow',name:'a',T,carry,pos:T.map(t=>[t,1,4]),look:T.map(t=>[t,1,0]),fov:[48,42,45,46],focus:[4,3,4,5]};
const second={...first,T:T.map(t=>4+t),from:4,to:8,name:'b',in:'dissolve',w:.3};
const {cameraAt:c,blendAt}=makeFlight([first,second]);
assert.ok(blendAt(4));
for(const i of [0,1]){
 const previous=c(3.91,i),edge=c(4,i),next=c(4.09,i);
 assert.ok(previous.pos.x<edge.pos.x&&edge.pos.x<next.pos.x);
 assert.ok(previous.look.x<edge.look.x&&edge.look.x<next.look.x);
 assert.deepEqual(c(4,i).pos,edge.pos);
}
for(const t of T)assert.equal(c(t,0).fov,first.fov[T.indexOf(t)]);
for(const carry of [[1,1],[1,0,1,1],[1,2,1,1]])assert.throws(()=>makeFlight([{...first,carry}]),/Invalid flow/);
assert.throws(()=>makeFlight([{...first,T:[0,2,2,4]}]),/Invalid flow/);
const legacy=makeFlight([{...first,pace:'push',drift:0}]);
assert.equal(legacy.cameraAt(1.5).u,warpPush(T,1.5));
assert.deepEqual(legacy.cameraAt(4.11).pos,legacy.cameraAt(4).pos);
});


