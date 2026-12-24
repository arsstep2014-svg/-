/* BoxFlow: orthographic 3D geometry projected to Canvas 2D.
   Coordinates are real XYZ, faces are culled, shaded and depth-sorted.
   No WebGL, assets, network or runtime dependency. */
(function(root){'use strict';
const M=typeof module!=='undefined'&&module.exports?require('./maps.js'):root.BoxFlowMaps;
const A=.37, B=.60, ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B);
const view=[sa*cb,sb,ca*cb], light=[-.42,.86,.30];
const project=([x,y,z])=>[ca*x-sa*z,sb*(sa*x+ca*z)-cb*y,view[0]*x+view[1]*y+view[2]*z];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const shade=(color,f)=>{const n=parseInt(color.slice(1),16);return `rgb(${[n>>16,(n>>8)&255,n&255].map(x=>Math.min(255,Math.round(x*f))).join(',')})`;};
function face(out,pts,color){const n=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])),len=Math.hypot(...n);if(!len||dot(n,view)<=.00001)return;const p=pts.map(project),factor=.60+.39*Math.max(0,dot(n,light)/len)+.12*Math.max(0,n[1]/len);out.push({p,depth:p.reduce((s,v)=>s+v[2],0)/p.length,color:shade(color,factor)});}
function box(out,x,y,z,w,h,d,c){const X=x-w/2,Y=y,Z=z-d/2;const v=[[X,Y,Z],[X+w,Y,Z],[X+w,Y,Z+d],[X,Y,Z+d],[X,Y+h,Z],[X+w,Y+h,Z],[X+w,Y+h,Z+d],[X,Y+h,Z+d]];for(const ix of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])face(out,ix.slice().reverse().map(i=>v[i]),c);}
// Mesh rings, in ascending Y. Used for cans, fruit, cups, rounded containers.
function lathe(out,x,y,z,rings,c,n=12){const vs=rings.map(([h,r])=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+h,z+r*Math.sin(i*2*Math.PI/n)]));for(let j=0;j<vs.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n;face(out,[vs[j][i],vs[j+1][i],vs[j+1][k],vs[j][k]],c);}face(out,[...vs.at(-1)].reverse(),c);face(out,vs[0],c);}
function cylinder(o,x,y,z,r,h,c){lathe(o,x,y,z,[[0,r],[h,r]],c,16);}
function sphere(o,x,y,z,r,c){lathe(o,x,y,z,Array.from({length:13},(_,i)=>{let a=-Math.PI/2+i*Math.PI/12;return [r*(1+Math.sin(a)),Math.max(.001,r*Math.cos(a))]}),c,20);}
function model(o,key,x,y,z){const b=(a,h,k,w,H,d,c)=>box(o,x+a,y+h,z+k,w,H,d,c), cy=(a,h,k,r,H,c)=>cylinder(o,x+a,y+h,z+k,r,H,c), sp=(a,h,k,r,c)=>sphere(o,x+a,y+h,z+k,r,c);const cream='#eae6d7',dark='#344c4a',mint='#86b9ac',orange='#db7948',blue='#648bb9';
 switch(key){
 case 'retroCube': b(0,0,0,.81,.81,.81,'#253039');for(let i=0;i<3;i++)for(let j=0;j<3;j++){b(-.27+i*.27,.815,-.27+j*.27,.235,.018,.235,['#f3d65d','#e97046','#f7eee0'][((i+j)%3)]);b(-.27+i*.27,.03+j*.27,.411,.235,.235,.015,['#65a86a','#df5548','#f3d65d'][(i+2*j)%3]);b(.411,.03+j*.27,-.27+i*.27,.015,.235,.235,['#5b93d1','#f7eee0','#df5548'][(2*i+j)%3]);}break;
 case 'handheld': b(0,0,0,.77,.18,1.12,'#c5c1b9');b(0,.18,-.21,.61,.035,.50,'#4c555c');b(0,.218,-.21,.46,.012,.34,'#9db76e');b(-.20,.181,.25,.26,.042,.08,dark);b(-.20,.181,.25,.08,.042,.26,dark);for(const a of [.08,.26])cy(a,.18,.24,.065,.04,'#a6436c');break;
 case 'voyager': b(0,0,0,.94,.12,.94,'#37444c');cy(0,.12,0,.46,.055,'#d5a43b');cy(0,.175,0,.40,.012,'#f2ce75');cy(0,.188,0,.28,.012,'#d5a43b');cy(0,.20,0,.12,.015,'#f2d88d');cy(0,.215,0,.025,.012,dark);break;
 case 'lunar': b(0,.20,0,.60,.23,.60,'#d7aa54');b(0,.43,0,.51,.35,.49,'#e0e5e7');b(0,.61,.25,.31,.12,.018,'#354e69');for(const a of [-.38,.38])for(const k of [-.36,.36]){b(a,.04,k,.08,.35,.08,'#d2dbe0');cy(a,0,k,.12,.05,'#d4aa57');}cy(0,.78,0,.075,.18,'#9baebd');b(0,.96,0,.32,.045,.32,'#e9e8df');break;
 case 'headphones': b(0,0,0,1.0,.15,.72,cream);for(const a of [-.35,.35]){b(a,.15,0,.23,.39,.43,dark);b(a*.83,.20,.01,.13,.28,.35,mint);b(a,.45,0,.13,.38,.13,dark);}b(0,.77,0,.70,.13,.14,dark);break;
 case 'phone': b(0,0,0,.77,.17,1.10,cream);b(0,.17,0,.65,.09,.99,dark);b(0,.26,.02,.56,.025,.79,blue);b(0,.285,-.35,.15,.012,.035,dark);for(let j=0;j<2;j++)for(let i=0;i<3;i++)b(-.16+i*.16,.288,.05+j*.18,.09,.009,.10,[cream,mint,orange][i]);b(.31,.20,.10,.025,.035,.15,cream);break;
 case 'speaker': cy(0,0,0,.37,.78,dark);cy(0,.78,0,.34,.09,mint);cy(0,.87,0,.06,.018,cream);for(let j=0;j<4;j++)b(.05,.15+j*.13,.365,.24,.025,.018,mint);break;
 case 'apple': sp(0,.02,0,.42,'#ce4f42');b(0,.78,0,.07,.18,.07,'#775540');b(.11,.87,0,.21,.035,.10,'#70a65b');break;
 case 'juice': b(0,0,0,.67,.89,.57,orange);b(0,.89,0,.67,.09,.57,cream);cy(.15,.98,0,.10,.10,dark);b(0,.18,.29,.56,.42,.015,cream);sp(0,.26,.31,.14,'#e0a443');b(.06,.57,.30,.31,.055,.016,'#436d56');break;
 case 'bag': b(0,0,0,.76,.67,.59,'#d6a86e');b(0,.66,-.24,.76,.11,.08,'#eed3a4');b(0,.66,.24,.76,.11,.08,'#eed3a4');sp(-.19,.52,.02,.20,'#dc6854');sp(.20,.56,-.12,.19,'#8eab5d');b(.13,.48,.19,.18,.55,.14,'#bc864c');break;
 case 'shoe': b(0,0,0,1.22,.14,.59,cream);b(-.17,.14,0,.86,.26,.53,blue);b(.30,.14,0,.51,.46,.53,blue);b(.32,.60,0,.31,.045,.35,dark);for(let i=0;i<3;i++)b(-.13+i*.13,.40,0,.055,.04,.42,cream);break;
 case 'shirt': b(0,0,0,1.02,.31,.82,'#cdb69e');b(0,.31,0,1.07,.10,.87,'#dfc6af');b(0,.41,0,.42,.018,.57,'#8c88b5');b(-.28,.41,-.12,.17,.018,.22,'#8c88b5');b(.28,.41,-.12,.17,.018,.22,'#8c88b5');break;
 case 'cream': cy(0,0,0,.41,.39,'#d8a7aa');cy(0,.39,0,.42,.16,cream);cy(0,.55,0,.25,.012,'#b8707c');b(0,.12,.40,.32,.15,.018,cream);b(0,.17,.414,.23,.027,.012,'#9e6574');break;
 case 'perfume': b(0,0,0,.69,.66,.48,'#d8ac75');b(0,.66,0,.31,.18,.27,'#a27e59');b(0,.84,0,.37,.20,.31,dark);b(0,.19,.245,.40,.29,.015,cream);b(0,.39,.255,.25,.03,.015,dark);b(-.22,.10,.25,.035,.45,.016,'#f0d8a0');break;
 case 'mug': lathe(o,x,y,z,[[0,.32],[.07,.36],[.56,.39],[.61,.39],[.61,.30],[.16,.30]],'#d69a8a');b(.43,.12,0,.15,.40,.19,'#d69a8a');b(.36,.46,0,.18,.13,.18,'#d69a8a');b(.36,.10,0,.18,.13,.18,'#d69a8a');break;
 case 'vase': lathe(o,x,y,z,[[0,.23],[.14,.37],[.40,.43],[.62,.30],[.82,.18],[.98,.23],[1.01,.23],[1.01,.15],[.83,.15]],mint);break;
 case 'cooler': b(0,0,0,.95,.57,.71,blue);b(0,.57,0,1.0,.14,.76,cream);b(0,.71,0,.41,.09,.12,dark);b(0,.25,.36,.24,.12,.035,cream);b(-.32,.45,.37,.095,.19,.045,dark);b(.32,.45,.37,.095,.19,.045,dark);break;
 case 'milk': b(0,0,0,.57,.78,.57,cream);b(0,.78,0,.57,.14,.48,blue);b(0,.92,0,.57,.07,.13,cream);b(0,.21,.29,.43,.33,.02,blue);cy(.13,.99,0,.08,.09,cream);break;
 case 'monitor': b(0,0,0,.69,.10,.54,dark);b(0,.10,0,.18,.28,.15,dark);b(0,.36,0,1.28,.81,.15,dark);b(0,.43,.08,1.14,.67,.035,blue);b(-.25,.56,.102,.35,.30,.01,mint);break;
 case 'case': b(0,0,0,.91,.86,.49,'#847eaa');b(0,.86,0,.39,.11,.10,dark);for(const a of [-.28,.28]){b(a,.05,.25,.055,.77,.035,'#b4b0ce');b(a,0,.15,.16,.10,.15,dark);}break;
 case 'camera': b(0,0,0,1.0,.61,.55,dark);b(-.22,.61,0,.35,.12,.42,dark);b(.30,.61,0,.19,.065,.18,cream);b(0,.15,.36,.55,.39,.20,'#263530');b(0,.20,.48,.36,.29,.075,blue);b(0,.26,.524,.23,.16,.025,'#233b4c');b(-.06,.34,.54,.08,.045,.015,'#badde4');b(-.33,.43,.28,.12,.10,.035,cream);break;
 case 'plant': lathe(o,x,y,z,[[0,.27],[.12,.32],[.49,.43],[.55,.44],[.55,.36],[.46,.36]],'#b97856');cy(0,.46,0,.35,.04,'#6d503e');b(0,.49,0,.05,.6,.05,'#54754d');for(let i=0;i<5;i++){const a=i*2.4;sp(Math.cos(a)*.20,.67+i*.065,Math.sin(a)*.20,.19,i%2?'#76a16c':'#4c8559');}break;
 case 'kettle': lathe(o,x,y,z,[[0,.30],[.12,.39],[.64,.30],[.78,.21]],'#94b9ba');cy(0,.78,0,.23,.06,dark);b(0,.84,0,.19,.08,.09,dark);b(-.43,.27,0,.19,.40,.15,dark);b(-.31,.60,0,.26,.12,.15,dark);b(-.31,.26,0,.26,.12,.15,dark);b(.34,.57,0,.28,.15,.21,'#94b9ba');break;
 case 'icecream': b(0,0,0,.80,.55,.60,'#b4d4e6');b(0,.55,0,.88,.11,.66,cream);b(0,.12,.307,.56,.28,.02,'#e9afbe');sp(0,.67,0,.20,'#e9afbe');break;
 case 'lamp': cy(0,0,0,.40,.09,dark);cy(0,.09,0,.065,.65,dark);lathe(o,x,y+.64,z,[[0,.43],[.38,.23]],'#e6bb70');cy(0,1.02,0,.23,.045,cream);break;
 case 'backpack': b(0,0,0,.84,.80,.52,'#5a8a78');b(0,.79,0,.42,.12,.12,dark);b(0,.10,.31,.61,.33,.12,'#d3ab66');b(0,.41,.38,.48,.035,.025,dark);b(.19,.37,.40,.045,.08,.025,cream);b(0,.55,.27,.26,.12,.025,cream);for(const a of [-.25,.25])b(a,.10,-.31,.10,.62,.09,dark);break;
 case 'gift': b(0,0,0,.85,.67,.78,'#bd6b79');b(0,.67,0,.91,.12,.84,'#c77b87');b(0,.79,0,.13,.024,.84,'#efc77b');b(0,.79,0,.91,.024,.13,'#efc77b');b(0,.81,0,.48,.15,.12,'#efc77b');break;
 default: b(0,0,0,.78,.70,.68,'#cf9f69');b(0,.70,0,.17,.02,.68,cream);
 }}
const routes=['#e9a24b','#66c9b4','#a8a8ed'];
function world(owned=[],mapId='city'){const theme=M.get(mapId),o=[];box(o,0,-.31,-.60,15.0,.30,7.0,theme.edge);box(o,0,-.01,-.60,14.9,.035,6.9,theme.floor);box(o,0,-.28,2.91,14.9,.12,.035,'#3d5750');
 for(let i=-6;i<=6;i++)box(o,i,0,-.6,.016,.029,6.8,'#c1cdc2');for(let z=-3;z<=2;z++)box(o,0,0,z,14.7,.029,.016,'#c1cdc2');
 // Painted work lanes and pallet positions are part of the floor, not UI.
 for(const z of [1.23,2.64])box(o,0,.037,z,13.8,.009,.055,'#f1c66a');
 for(let i=0;i<14;i++)box(o,-6.5+i,.039,2.40,.32,.01,.055,'#a6b7a9');
 const floor=o.splice(0);
 // Rear racks, cargo crates, terminal equipment.
 for(const x of [-5.4,-3.4]){for(const dx of [-.83,.83])for(const dz of [-.38,.38])box(o,x+dx,.02,-2.8+dz,.085,2.2,.085,theme.steel);for(const y of [.12,.83,1.54]){box(o,x,y,-2.8,1.75,.10,.88,'#789186');for(let i=0;i<3;i++)box(o,x-.56+i*.55,y+.1,-2.8,.43,.44,.52,['#cfaa7e','#9cafb7','#e1c59a'][i]);}}
 // Rack labels, carton tape and warehouse instruments.
 for(const x of [-5.4,-3.4])for(const y of [.12,.83,1.54])for(let i=0;i<3;i++){const a=x-.56+i*.55;box(o,a,y+.54,-2.8,.09,.018,.52,'#f1dfb9');box(o,a,y+.25,-2.535,.20,.095,.018,'#f8f4e7');box(o,a,y+.31,-2.525,.12,.018,.013,'#465e54');}
 for(const x of [-5.4,-3.4]){box(o,x,2.14,-2.37,1.59,.16,.08,'#d2aa5f');box(o,x,2.17,-2.31,.43,.07,.025,'#f7edd5');}
 // Packing bench and its control screen fill the otherwise empty rear bay.
 for(const x of [-1.8,-.25])for(const z of [-3.30,-2.50])box(o,x,.03,z,.10,.80,.10,'#526c65');
 box(o,-1.03,.82,-2.90,1.85,.13,1.0,'#b9a17c');box(o,-1.51,.95,-2.92,.55,.36,.47,'#c69b68');box(o,-1.51,1.31,-2.92,.09,.023,.47,'#e8cfa0');
 box(o,-.52,.95,-3.08,.18,.25,.15,'#344c46');box(o,-.52,1.20,-3.08,.66,.39,.12,'#344c46');box(o,-.52,1.25,-3.01,.56,.29,.025,'#74b7a4');for(let i=0;i<3;i++)box(o,-.52,1.30+i*.07,-2.99,.37,.025,.01,'#c8f0cc');
 // Conveyor deck and supports, stripe zone, inbound gantry.
 for(const x of [-6,-2,2,6])for(const z of [-.6,.6])box(o,x,.02,z,.18,.65,.18,'#71877e');box(o,0,.53,0,13.8,.23,1.78,'#506c62');box(o,0,.58,.90,13.7,.095,.045,theme.accent);for(let i=0;i<13;i++)box(o,-6+i,.60,.932,.045,.045,.024,'#344e45');box(o,0,.76,0,13.8,.055,1.51,'#30463f');
 for(let i=0;i<42;i++)box(o,-6.65+i*.32,.817,0,.025,.014,1.44,'#63786e');
 for(const z of [-.84,.84])box(o,0,.75,z,13.8,.14,.11,'#9caea2');
 const start=-6.2+12.0*.48;box(o,(start+6.75)/2,.838,0,6.75-start,.012,1.40,'#465b4d');for(let i=0;i<24;i++){const x=start+i*.30;if(x<6.75)for(const z of [-.67,.67])box(o,x,.858,z,.16,.016,.10,'#e4ba68');}
 for(const z of [-.94,.94])box(o,-6.25,.03,z,.19,2.12,.19,'#678579');box(o,-6.25,2.04,0,.26,.17,2.08,'#678579');box(o,-6.25,1.95,0,.29,.09,.76,'#e2c174');
 // Status tower and reader at the intake.
 box(o,-6.25,2.21,.64,.15,.25,.15,'#304b40');for(let i=0;i<3;i++)cylinder(o,-6.25,2.46+i*.11,.64,.09,.095,['#e6745c','#e8bc65','#85c49d'][i]);
 // Output docks are physically separate behind conveyor; animation routes to them.
 for(let i=0;i<3;i++){const x=2.6+i*1.65,c=routes[i];box(o,x,.03,-2.55,1.45,.19,1.65,'#95a69b');box(o,x,.22,-2.55,1.32,.74,1.44,'#59756b');box(o,x,.96,-2.55,1.42,.12,1.54,c);box(o,x,.44,-1.80,1.02,.45,.03,'#2b413b');box(o,x,1.08,-2.55,1.12,.1,1.2,'#c3cfc4');box(o,x,.78,-1.73,.38,.12,.045,c);box(o,x,.14,-1.40,1.13,.06,.50,'#73877c');
 for(let j=0;j<5;j++)box(o,x,.20,-1.19-j*.10,1.02,.045,.035,'#b8c5b6');
 for(const dx of [-.62,.62])box(o,x+dx,.20,-1.45,.065,.12,.65,c);
 box(o,x+.48,1.18,-2.94,.10,.19,.10,'#344b43');cylinder(o,x+.48,1.37,-2.94,.075,.11,c);}

 // Floor markings, control cabinet and safety bollards.
 for(let i=0;i<9;i++)box(o,-5.8+i*.42,.035,1.78,.24,.012,.07,'#e1b967');
 box(o,6.8,.02,1.65,.65,1.15,.58,'#749185');box(o,6.8,.83,1.95,.47,.23,.035,'#d7dfce');for(const x of [-6.8,6.9]){cylinder(o,x,.03,-1.2,.11,.64,'#e9b95e');cylinder(o,x,.37,-1.2,.12,.10,'#43584f');}
 // Installed equipment changes the actual warehouse geometry.
 if(owned.includes('buffer')){for(const x of [-4.9,-3.8,-2.7]){box(o,x,.03,2.05,.84,.12,.82,'#7e998a');box(o,x,.16,2.05,.69,.59,.66,'#c8a16b');box(o,x,.76,2.05,.17,.025,.68,'#f2d6a2');}}
 if(owned.includes('care')){const x=-.6,z=-1.35;cylinder(o,x,.03,z,.36,.20,'#375e55');cylinder(o,x,.23,z,.23,.94,'#c68d40');box(o,x+.45,1.17,z,1.05,.24,.28,'#e2aa54');cylinder(o,x+.91,.72,z,.12,.48,'#8ba79b');box(o,x+.91,.69,z,.48,.12,.37,'#3e6259');}
 if(owned.includes('cold')){box(o,.35,.04,-2.9,1.2,1.8,.9,'#86afb9');box(o,.35,.20,-2.43,1.02,1.42,.04,'#cfe6e9');box(o,.72,.73,-2.39,.07,.38,.07,'#4d777d');for(let i=0;i<4;i++)box(o,.35,.27+i*.08,-2.39,.7,.025,.02,'#83a9ae');}
 if(owned.includes('scanner')){for(const z of [-.94,.94])box(o,1.15,.03,z,.17,2.18,.17,'#496f65');box(o,1.15,2.14,0,.23,.18,2.06,'#416b5c');box(o,1.15,2.02,0,.24,.07,1.2,'#89e5c6');}
 // Map-specific architecture placed behind the active conveyor.
 if(theme.id==='polar'){
  for(const x of [-5.5,-3.4,-1.3]){box(o,x,.03,-3.75,1.9,2.65,.16,'#91b5ca');box(o,x,1.84,-3.65,1.65,.50,.04,'#d6f5fc');for(let j=0;j<4;j++)box(o,x-.65+j*.43,1.84,-3.62,.055,.50,.05,'#749ab0');}
  for(const x of [-5.6,-4.4,-3.2]){box(o,x,.02,2.63,.72,.47,.52,'#b8dce6');box(o,x,.49,2.63,.74,.075,.54,'#effaff');}
  box(o,-.7,.03,2.65,1.15,.60,.48,'#7299b4');for(let i=0;i<5;i++)box(o,-1.1+i*.20,.19,2.90,.055,.25,.018,'#d9eef4');
 }else if(theme.id==='night'){
  for(const x of [-5.7,-3.6,-1.5,.6]){box(o,x,.03,-3.74,2.0,2.72,.15,'#354459');box(o,x,2.45,-3.62,1.68,.075,.055,'#f0b866');for(let j=0;j<3;j++)box(o,x-.65+j*.65,1.95,-3.63,.36,.29,.04,['#607fba','#69d0c2','#d8a36b'][j]);}
  for(const x of [-6.1,-3.9,-1.7,3.3,5.5]){box(o,x,.05,2.72,.86,.11,.15,'#2b3d59');box(o,x,.16,2.72,.65,.035,.10,'#6ee3d5');}
  box(o,-.8,.03,2.53,1.05,.59,.47,'#405776');box(o,-.8,.64,2.53,.91,.04,.38,'#f2b96a');
 }else if(theme.id==='orbit'){
  for(const x of [-5.7,-3.6,-1.5,.6]){box(o,x,.03,-3.73,2.0,2.75,.15,'#64749a');box(o,x,1.65,-3.62,1.7,.78,.045,'#293f67');for(let j=0;j<5;j++)box(o,x-.65+j*.31,2.11,-3.58,.055,.05,.02,'#d7ecff');box(o,x,2.53,-3.60,1.78,.065,.06,'#a3e8e5');}
  for(const x of [-5.6,-3.4]){cylinder(o,x,.03,2.35,.36,.12,'#405578');cylinder(o,x,.15,2.35,.28,.70,'#d0d9e7');cylinder(o,x,.85,2.35,.28,.10,'#83d4df');}
  box(o,-.8,.03,2.5,1.1,.52,.55,'#7283ac');box(o,-.8,.55,2.5,.91,.08,.43,'#b9ebed');
 }else{
  for(const x of [-5.7,-3.6,-1.5]){box(o,x,.04,-3.74,2.0,2.50,.15,'#a5b6a6');box(o,x,1.85,-3.62,1.65,.45,.035,'#e1eee0');for(let j=0;j<3;j++)box(o,x-.55+j*.55,1.85,-3.59,.04,.45,.04,'#83978b');}
  for(const x of [-5.7,-4.7]){box(o,x,.03,2.55,.76,.13,.56,'#aa8962');box(o,x,.16,2.55,.65,.36,.47,'#d7b480');}
 }
 return {floor,objects:o};
}

function painter(canvas){const ctx=canvas.getContext('2d');if(!ctx)return null;let w=0,h=0,scale=1,ox=0,oy=0,base=document.createElement('canvas');const bctx=base.getContext('2d');let flights=[],prev=new Map(),lastEvent=null,flash=null,staticFaces=world(),layoutKey="";let theme=M.get('city');let preferences={quality:"auto",motion:"system"},reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function xy(v){return [ox+v[0]*scale,oy+v[1]*scale];}
 function paint(c,faces){for(const f of faces.slice().sort((a,b)=>a.depth-b.depth)){c.beginPath();f.p.forEach((p,i)=>{const [x,y]=xy(p);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fillStyle=f.color;c.fill();c.strokeStyle=f.color;c.lineWidth=.65;c.stroke();}}
 function label(c,text,x,y,z,color,active=false,gate=false){const [px,py]=xy(project([x,y,z]));const compact=gate&&scale<28;const fs=compact?8:Math.max(10,Math.min(17,scale*.29));c.font=`700 ${fs}px ui-monospace, monospace`;c.textAlign='center';c.textBaseline='middle';const tw=c.measureText(text).width+(compact?6:16);c.fillStyle=active?'#263e35':'#fff9ec';c.beginPath();c.roundRect(px-tw/2,py-(compact?7:10),tw,compact?14:20,4);c.fill();c.fillStyle=color;c.fillRect(px-tw/2+1,py-(compact?4:7),compact?2:4,compact?8:14);c.fillStyle=active?'#fff9ec':'#243e35';c.fillText(text,px+(compact?1:2),py);}
 function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(preferences.quality==="eco"?1:2,window.devicePixelRatio||1);const W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(!W||!H)return false;if(W===w&&H===h)return true;w=W;h=H;canvas.width=base.width=w;canvas.height=base.height=h;const vertices=[...staticFaces.floor,...staticFaces.objects].flatMap(f=>f.p);const minX=Math.min(...vertices.map(p=>p[0])),maxX=Math.max(...vertices.map(p=>p[0])),minY=Math.min(...vertices.map(p=>p[1]))-.20,maxY=Math.max(...vertices.map(p=>p[1]));scale=Math.min(w*.94/(maxX-minX),h*.89/(maxY-minY));ox=w*.50-(minX+maxX)*scale/2;oy=h*.52-(minY+maxY)*scale/2;const grad=bctx.createRadialGradient(w*.42,h*.26,0,w*.48,h*.5,Math.max(w,h)*.72);grad.addColorStop(0,theme.bg[0]);grad.addColorStop(.6,theme.bg[1]);grad.addColorStop(1,theme.bg[2]);bctx.fillStyle=grad;bctx.fillRect(0,0,w,h);
 // Decorative atmosphere is static, deterministic and cached with the warehouse.
 if(theme.id!=='city'){bctx.save();for(let i=0;i<62;i++){const px=((i*193+67)%997)/997*w,py=((i*131+31)%487)/487*h;if(theme.id==='night'){if(i%3===0){bctx.fillStyle='#e9bf7529';bctx.fillRect(px,py,Math.max(1,w*.002),Math.max(1,h*.012));}}else{bctx.fillStyle=theme.id==='orbit'?'#f0f3ff88':'#ffffff92';bctx.beginPath();bctx.arc(px,py,Math.max(.6,Math.min(2.2,w*.0015)*(i%3+1)/2),0,Math.PI*2);bctx.fill();}}bctx.restore();}
 const [fx,fy]=xy(project([0,-.30,-.6]));bctx.save();bctx.translate(fx+scale*.12,fy+scale*.45);bctx.rotate(.21);bctx.scale(1,.39);const shadow=bctx.createRadialGradient(0,0,scale*.5,0,0,scale*8.1);shadow.addColorStop(0,'#203b3266');shadow.addColorStop(.72,'#203b3228');shadow.addColorStop(1,'#203b3200');bctx.fillStyle=shadow;bctx.fillRect(-scale*8.1,-scale*8.1,scale*16.2,scale*16.2);bctx.restore();
 paint(bctx,staticFaces.floor);paint(bctx,staticFaces.objects);for(let i=0;i<3;i++)label(bctx,['N-01','C-02','S-03'][i],2.6+i*1.65,1.34,-2.55,routes[i],false,true);return true;}

function drawAtmosphere(now){
 ctx.save();
 if(theme.id==='city'){
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<3;i++){const t=((now*0.00007)+i*0.22)%1;const x=w*(t*1.3-.2);const g=ctx.createLinearGradient(x,0,x+w*.18,0);g.addColorStop(0,'#ffffff00');g.addColorStop(.5,'#fff4cc33');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(x,-10,w*.18,h+20);} 
  for(let i=0;i<14;i++){const x=((i*89+Math.floor(now*0.05))%w), y=((i*57+Math.floor(now*0.03))%h);ctx.fillStyle='#fff8d244';ctx.beginPath();ctx.arc(x,y,1.2+(i%3)*.7,0,Math.PI*2);ctx.fill();}
 } else if(theme.id==='polar'){
  for(let i=0;i<40;i++){const x=((i*97)+(now*0.03*(1+i%3)))%w;const y=((i*61)+(now*0.05*(1+i%2)))%h;ctx.fillStyle='#ffffffc8';ctx.beginPath();ctx.arc(x,y,.8+(i%3)*.55,0,Math.PI*2);ctx.fill();}
 } else if(theme.id==='night'){
  ctx.globalCompositeOperation='screen';
  for(let i=0;i<8;i++){const y=(i*57 + now*0.08)%h;ctx.fillStyle=i%2?'#68e0d51a':'#f7b14e14';ctx.fillRect(0,y,w,1.4);} 
  for(let i=0;i<5;i++){const x=((i*181+now*0.14)%w);ctx.fillStyle='#7bf5ee66';ctx.beginPath();ctx.arc(x,h*.22+(i%3)*h*.18,1.5,0,Math.PI*2);ctx.fill();}
 } else if(theme.id==='orbit'){
  ctx.globalCompositeOperation='screen';
  ctx.strokeStyle='#c7efff3d'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(w*.78,h*.24,Math.min(w,h)*.16,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<26;i++){const x=((i*111)+(now*0.02*(i%4+1)))%w;const y=((i*73)+(now*0.012*(i%3+1)))%h;ctx.fillStyle=i%5===0?'#fff1b2cc':'#eff6ffbb';ctx.fillRect(x,y,1.4,1.4);} 
 }
 ctx.restore();
}
function drawEquipmentFx(now,owned){
 ctx.save();
 if(owned.includes('scanner')){
  const sweep=Math.sin(now/260)*0.86; const a=xy(project([1.15,2.06,sweep])), b=xy(project([1.15,.18,sweep]));
  const g=ctx.createLinearGradient(a[0],a[1],b[0],b[1]); g.addColorStop(0,'#98ffe200'); g.addColorStop(.35,'#98ffe28a'); g.addColorStop(1,'#98ffe200');
  ctx.strokeStyle=g; ctx.lineWidth=Math.max(2,scale*.08); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke();
 }
 if(owned.includes('cold')){
  for(let i=0;i<4;i++){const t=(now/1000+i*.18)%1; const p=xy(project([.62+.08*Math.sin(i), .92+t*.34, -2.42+.08*i])); ctx.fillStyle='rgba(225,248,255,'+(0.22*(1-t)).toFixed(3)+')'; ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(2,scale*.07*(1-t*.2)),0,Math.PI*2); ctx.fill();}
 }
 if(owned.includes('buffer')){
  for(const x of [-4.9,-3.8,-2.7]){const p=xy(project([x,.82,2.05])); const glow=.55+.45*Math.sin(now/260+x); ctx.fillStyle='rgba(242,214,162,'+(0.12+glow*.18).toFixed(3)+')'; ctx.beginPath(); ctx.arc(p[0],p[1],Math.max(4,scale*.22),0,Math.PI*2); ctx.fill();}
 }
 if(owned.includes('care')){
  for(let i=0;i<3;i++){const t=(now/190+i*.33)%1; const p=xy(project([.92+.02*i,.86+t*.28,-1.35])); ctx.fillStyle='rgba(255,227,153,'+(0.35*(1-t)).toFixed(3)+')'; ctx.fillRect(p[0],p[1],Math.max(1.5,scale*.03),Math.max(1.5,scale*.03));}
 }
 ctx.restore();
}
 function draw(s,now=0){const owned=s.owned||[],map=M.get(s.map),key=map.id+":"+owned.slice().sort().join(",");if(key!==layoutKey){layoutKey=key;theme=map;staticFaces=world(owned,map.id);w=0;h=0;}if(!resize())return;ctx.drawImage(base,0,0); if(!reduced && preferences.quality!=="eco")drawAtmosphere(now);const items=s.items||[];if(s.last&&s.last!==lastEvent){const old=prev.get(s.last.id);if(old&&s.last.kind==='success'){flights.push({p:old,start:now});flash={dest:old.dest,start:now,points:s.last.points||0,kind:"success"};}else if(old&&s.last.kind==='error'){flash={dest:old.dest,start:now,kind:"error"};}lastEvent=s.last;}prev=new Map(items.map(p=>[p.id,{...p}]));const active=items[0];const objects=[];for(const p of items){const x=-6.2+p.x*12.0;if(x<-6.5)continue;objects.push({p,x,y:.875,z:0,ready:p===active&&p.x>=.48});}
 flights=flights.filter(f=>now-f.start<650);for(const f of flights){const t=reduced?1:Math.max(0,Math.min(1,(now-f.start)/650)),a=1-(1-t)**3;objects.push({p:f.p,x:(-6.2+f.p.x*12)*(1-a)+(2.6+f.p.dest*1.65)*a,y:.875+Math.sin(t*Math.PI)*.9,z:-2.55*a,flight:true});}
 // Moving roller highlights and a compact sorting arm (animation follows simulation time).
 const elapsed=s.elapsed||0,mechanics=[];for(let i=0;i<34;i++){const x=-6.55+((i*.40+elapsed*1.8)%13.6);box(mechanics,x,.858,0,.035,.012,.95,'#81968a');}
 const pulse=flash&&flash.kind==="success"&&!reduced?Math.max(0,1-(now-flash.start)/650):0;
 const armX=1.0,armZ=1.53,reach=.25+.72*pulse;
 cylinder(mechanics,armX,.03,armZ,.28,.17,'#435f55');cylinder(mechanics,armX,.20,armZ,.16,.66,'#c68d40');
 box(mechanics,armX,.86,armZ-reach/2,.24,.18,reach+.21,'#e2aa54');cylinder(mechanics,armX,.60,armZ-reach,.09,.26,'#52786b');box(mechanics,armX,.55,armZ-reach,.32,.09,.22,'#3e6259');
 for(const dx of [-.12,.12])box(mechanics,armX+dx,.44,armZ-reach,.055,.14,.14,'#e3b65f');paint(ctx,mechanics); if(!reduced && preferences.quality!=="eco")drawEquipmentFx(now, owned);
 // Render moving goods in geometric depth order.
 objects.sort((a,b)=>project([a.x,a.y,a.z])[2]-project([b.x,b.y,b.z])[2]);
 for(const o of objects){const {p,x,y,z}=o;const [sx,sy]=xy(project([x,.87,z]));ctx.fillStyle=o.ready?'#e8b86688':'#1b3c2e35';ctx.beginPath();ctx.ellipse(sx,sy,scale*.65,scale*.23,0,0,Math.PI*2);ctx.fill();const f=[];model(f,p.product||'box',x,y,z);paint(ctx,f);
 if(o.ready){ctx.save();ctx.strokeStyle=routes[p.dest];ctx.lineWidth=Math.max(1.5,scale*.045);ctx.beginPath();ctx.ellipse(sx,sy,scale*.75,scale*.28,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
 if(!o.flight){const code=['N-01','C-02','S-03'][p.dest],tag=(Object.hasOwn(M.eggs,p.product)?' ◆':'')+({urgent:' !',fragile:' ◇',cold:' ❄',large:' +',premium:' ★'}[p.type]||'');label(ctx,code+tag,x,y+1.48,z,routes[p.dest],o.ready);}
}
 if(flash&&now-flash.start<950){const t=Math.max(0,(now-flash.start)/950),ok=flash.kind==='success';const [x,y]=xy(project([2.6+flash.dest*1.65,1.8,-2.55]));const rise=reduced?0:t*scale*.65;
 ctx.save();ctx.globalAlpha=Math.min(1,(1-t)*2.3);ctx.font=`800 ${Math.max(12,scale*.43)}px Arial`;ctx.textAlign='center';const text=ok?'+'+flash.points:'×';const width=ctx.measureText(text).width+16;ctx.fillStyle=ok?'#275e46':'#a8473d';ctx.beginPath();ctx.roundRect(x-width/2,y-rise-18,width,27,8);ctx.fill();ctx.fillStyle='#fff9ed';ctx.fillText(text,x,y-rise+1);
 if(ok&&!reduced){for(let i=0;i<7;i++){const a=i*Math.PI*2/7;ctx.fillStyle=i%2?routes[flash.dest]:'#fff4c9';ctx.beginPath();ctx.arc(x+Math.cos(a)*scale*(.22+t*.66),y+Math.sin(a)*scale*(.15+t*.45),Math.max(1.1,scale*.045*(1-t)),0,Math.PI*2);ctx.fill();}}ctx.restore();}

 }
 return {draw,configure(p){preferences=p;reduced=p.motion==="reduced"||window.matchMedia("(prefers-reduced-motion: reduce)").matches;w=0;h=0;},reset(){flights=[];prev.clear();lastEvent=null;flash=null;}};
}
const api={painter,project,model,world};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BoxFlowScene=api;
})(globalThis);
