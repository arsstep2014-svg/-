const {test}=require('node:test');const assert=require('node:assert/strict');const E=require('./engine.js');
const state=(type='normal',x=.6,dest=1)=>{const s=E.create(()=>.5);s.items=[{id:1,type,x,dest}];s.nextSpawn=Infinity;return s;};
test('rejects action before dispatch zone',()=>{const s=state('normal',.3);assert.equal(E.sort(s,1),null);assert.equal(s.items.length,1);});
test('correct sorting awards 100 and increments streak',()=>{const s=state();assert.equal(E.sort(s,1).points,100);assert.equal(s.correct,1);assert.equal(s.combo,1);assert.equal(s.items.length,0);});
test('wrong destination resets streak',()=>{const s=state();s.combo=3;assert.equal(E.sort(s,2).reason,'direction');assert.equal(s.combo,0);assert.equal(s.errors,1);});
test('fragile requires careful handling',()=>{const s=state('fragile');assert.equal(E.sort(s,1).reason,'fragile');const t=state('fragile');assert.equal(E.toggleCareful(t),true);assert.equal(E.sort(t,1).points,150);assert.equal(t.careful,false);});
test('urgent early and late bonus',()=>{assert.equal(E.sort(state('urgent',.6),1).points,200);assert.equal(E.sort(state('urgent',.9),1).points,100);});
test('large parcel base points',()=>assert.equal(E.sort(state('large'),1).points,160));
test('combo multiplier caps at two',()=>{const s=state();s.combo=20;assert.equal(E.sort(s,1).points,200);});
test('missed parcel and error limit end shift',()=>{const s=state('normal',1.05);s.errors=4;E.tick(s,.2);assert.equal(s.missed,1);assert.equal(s.status,'finished');assert.equal(s.reason,'errors');assert.equal(E.sort(s,1),null);});
test('timer ends shift and stops simulation',()=>{const s=E.create();s.nextSpawn=Infinity;E.tick(s,70);assert.equal(s.elapsed,60);assert.equal(s.reason,'time');E.tick(s,5);assert.equal(s.elapsed,60);});
test('speed increases and initial spawn is valid',()=>{const s=E.create(()=>.2);E.tick(s,.1);assert.equal(s.items[0].type,'normal');s.elapsed=21;assert.equal(E.stage(s),2);assert.equal(E.speed(s),.23);s.elapsed=41;assert.equal(E.stage(s),3);assert.equal(E.speed(s),.28);});
test('summary accuracy and error-failure grade',()=>{const s=E.create();s.correct=27;s.errors=1;s.reason='time';assert.equal(E.summary(s).grade,'S');assert.equal(E.summary(s).accuracy,96);s.reason='errors';assert.equal(E.summary(s).grade,'D');});
test('full deterministic shift is winnable without errors',()=>{const s=E.create(()=>.4);while(s.status==='running'){E.tick(s,.05);if(E.ready(s)){const p=E.front(s);if(p.type==='fragile')E.toggleCareful(s);if(p.type==='cold')E.toggleCold(s);E.sort(s,p.dest);}}assert.equal(s.reason,'time');assert.equal(s.errors,0);assert.ok(s.correct>=25);assert.equal(E.summary(s).grade,'S');});

test('cold goods require cooling and reset the mode',()=>{assert.equal(E.sort(state('cold'),1).reason,'cold');const s=state('cold');assert.equal(E.toggleCold(s),true);assert.equal(E.sort(s,1).points,150);assert.equal(s.cold,false);});
test('premium gives 300 and five correct shipments unlock multiplier',()=>{assert.equal(E.sort(state('premium'),1).points,300);const s=state();s.combo=4;assert.equal(E.sort(s,1).points,125);});
test('catalogue has 27 distinct models and every type selects a valid product',()=>{const P=require('./products');assert.equal(Object.keys(P.products).length,27);for(const t of Object.keys(E.types))for(const r of [0,.5,.999])assert.ok(P.products[P.choose(t,r)]);});
