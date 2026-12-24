const test=require('node:test'),assert=require('node:assert/strict');
const S=require('./scene.js'),P=require('./products.js');
function verify(faces){assert.ok(faces.length>0);for(const f of faces){assert.ok(Number.isFinite(f.depth));assert.ok(f.p.length>=3);assert.ok(f.p.flat().every(Number.isFinite));assert.match(f.color,/^rgb\(\d+,\d+,\d+\)$/);}}
test('all 27 procedural product meshes contain finite projected faces',()=>{assert.equal(Object.keys(P.products).length,27);for(const key of Object.keys(P.products)){const f=[];S.model(f,key,0,1,0);verify(f);}});
test('warehouse base and each installed equipment configuration render finite geometry',()=>{const mods=['buffer','care','cold','scanner'];for(let mask=0;mask<16;mask++){const w=S.world(mods.filter((_,i)=>mask&(1<<i)));verify(w.floor);verify(w.objects);}});
