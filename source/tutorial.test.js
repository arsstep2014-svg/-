const test=require('node:test'),a=require('node:assert/strict'),T=require('./tutorial.js'),E=require('./engine.js');
function ready(s){for(let i=0;i<20&&!E.ready(s);i++)T.tick(s,.25);a.ok(E.ready(s));}
function advance(s){for(let i=0;i<4;i++)T.tick(s,.25);}
test('training is deterministic and disables career equipment',()=>{const s=T.create();a.equal(s.training,true);a.deepEqual(s.owned,[]);a.equal(E.front(s).product,'apple');a.equal(T.action(s),null);});
test('training stops at the sorting zone without missed cargo',()=>{const s=T.create();for(let i=0;i<500;i++)T.tick(s,.25);a.equal(E.front(s).x,.62);a.equal(s.errors,0);a.equal(s.status,'running');});
test('wrong direction allows retry without removing cargo',()=>{const s=T.create();ready(s);a.equal(T.sort(s,1).kind,'retry');a.equal(s.attempts,1);a.equal(s.errors,0);a.equal(E.front(s).product,'apple');a.equal(T.sort(s,0).kind,'success');});
test('full guided run covers all types, waits for handling, finishes once',()=>{const s=T.create();for(const l of T.lessons){ready(s);if(l.type==='fragile'||l.type==='cold'){a.equal(T.sort(s,l.dest).kind,'retry');a.equal(T.action(s),l.type==='fragile'?'careful':'cold');(l.type==='fragile'?E.toggleCareful:E.toggleCold)(s);}a.equal(T.action(s),l.dest);a.equal(T.sort(s,l.dest).kind,'success');a.equal(T.sort(s,l.dest),null);advance(s);}a.equal(s.status,'finished');a.equal(s.correct,8);a.equal(s.errors,0);a.equal(s.attempts,2);a.equal(T.current(s),null);});
test('training before readiness cannot sort',()=>{const s=T.create();a.equal(T.sort(s,0),null);a.equal(s.attempts,0);});
