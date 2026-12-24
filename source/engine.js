/* BoxFlow — deterministic game rules, independent of the DOM. */
(function(root){
  'use strict';
  const P=typeof module!=='undefined'&&module.exports?require('./products.js'):root.BoxFlowProducts;
  const M=typeof module!=='undefined'&&module.exports?require('./maps.js'):root.BoxFlowMaps;
  const DURATION=60, MAX_ERRORS=5, READY=.48, EXIT=1.06;
  const destinations=[{name:'Север',code:'N-01',key:'1',color:'#e9a24b'},{name:'Центр',code:'C-02',key:'2',color:'#66c9b4'},{name:'Юг',code:'S-03',key:'3',color:'#a8a8ed'}];
  const types={normal:{label:'Обычная',points:100},urgent:{label:'Срочная',points:100},fragile:{label:'Хрупкий',points:150},large:{label:'Крупный',points:160},cold:{label:'Холодный',points:150},premium:{label:'Премиум',points:300}};
  const modes={classic:{label:'Стандарт',speed:1,interval:1},rush:{label:'Час пик',speed:1.12,interval:.89},precision:{label:'Точность',speed:.88,interval:1.05}};
  const events=[{id:'express',label:'Экспресс-партия',description:'Срочные грузы: +50 очков за каждый',start:12,end:19},{id:'surge',label:'Пиковый поток',description:'Конвейер ускорен на 20%',start:28,end:35},{id:'premium',label:'Золотое окно',description:'За каждую верную отправку +50 очков',start:46,end:53}];
  function event(s){return s.mode==='rush'?events.find(e=>s.elapsed>=e.start&&s.elapsed<e.end)||null:null;}
  function create(random=Math.random,config={}){const mode=Object.hasOwn(modes,config.mode)?config.mode:'classic';return {random,mode,map:config.map?M.get(config.map).id:null,eggSpawned:false,maxErrors:mode==='precision'?3:config.maxErrors===6?6:MAX_ERRORS,autoCare:!!config.autoCare,autoCold:!!config.autoCold,elapsed:0,score:0,combo:0,bestCombo:0,correct:0,errors:0,missed:0,items:[],nextSpawn:0,serial:0,careful:false,cold:false,status:'running',reason:null,last:null};}
  function stage(s){return s.elapsed<20?1:s.elapsed<40?2:3;}
  function speed(s){return [.18,.23,.28][stage(s)-1]*modes[s.mode].speed*(event(s)?.id==='surge'?1.2:1);}
  function front(s){return s.items[0]||null;}
  function ready(s){const p=front(s);return !!(p&&p.x>=READY);}
  function finish(s,reason){s.status='finished';s.reason=reason;s.careful=false;s.cold=false;}
  function fault(s,p,reason){s.errors++;s.combo=0;s.careful=false;s.cold=false;if(reason==='missed')s.missed++;s.last={kind:'error',reason,id:p.id};if(s.errors>=s.maxErrors)finish(s,'errors');return s.last;}
  function spawn(s){
    const r=s.random(),n=s.serial+1,level=stage(s);let type='normal';
    // First parcels teach the directions before introducing special handling.
    if(n===3)type='fragile';else if(n===5)type='urgent';else if(n===7)type='large';else if(n===9)type='cold';else if(n===12)type='premium';else if(n>9){if(r<.13)type='fragile';else if(r<.25)type='urgent';else if(r<.35)type='cold';else if(r<.45&&level>1)type='large';else if(r>.96)type='premium';}
    if(event(s)?.id==='express')type='urgent';
    s.items.push({id:++s.serial,type,dest:Math.min(2,Math.floor(s.random()*3)),product:M.special(s,type,n)||P.choose(type,((n*0.61803398875)%1)),x:-.08});
    s.nextSpawn=s.elapsed+([2.15,1.77,1.47][level-1])*modes[s.mode].interval+(type==='large'?.25:0);
  }
  function tick(s,dt){
    if(s.status!=='running'||!Number.isFinite(dt)||dt<=0)return;
    // Fixed-size substeps preserve ordering and deadlines at low frame rates.
    while(dt>1e-8&&s.status==='running'){
      const step=Math.min(dt,.05,DURATION-s.elapsed); if(step<=0){finish(s,'time');break;}
      s.elapsed+=step;dt-=step;
      for(const p of s.items)p.x+=speed(s)*step;
      while(front(s)&&front(s).x>=EXIT&&s.status==='running')fault(s,s.items.shift(),'missed');
      if(s.status!=='running')break;
      if(s.elapsed>=DURATION-1e-8){s.elapsed=DURATION;finish(s,'time');break;}
      // Stop feeding new parcels before the shift ends; remaining work can be sorted.
      if(s.elapsed>=s.nextSpawn&&s.elapsed<DURATION-5)spawn(s);
    }
  }
  function toggleCareful(s){if(s.status!=='running'||!ready(s))return false;s.careful=!s.careful;return s.careful;}
  function toggleCold(s){if(s.status!=='running'||!ready(s))return false;s.cold=!s.cold;return s.cold;}
  function sort(s,dest){
    if(s.status!=='running'||!ready(s)||!Number.isInteger(dest)||dest<0||dest>2)return null;
    const p=s.items.shift();
    if(p.dest!==dest)return fault(s,p,'direction');
    if(p.type==='fragile'&&!s.careful&&!s.autoCare)return fault(s,p,'fragile');
    if(p.type==='cold'&&!s.cold&&!s.autoCold)return fault(s,p,'cold');
    const express=p.type==='urgent'&&p.x<=.76;
    s.careful=false;s.cold=false;s.correct++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);
    const multiplier=1+Math.min(4,Math.floor(s.combo/5))*.25;
    const ev=event(s),eventBonus=ev?.id==='premium'||(ev?.id==='express'&&p.type==='urgent')?50:0;
    const points=Math.round((types[p.type].points+(express?100:0)+eventBonus)*multiplier);
    s.score+=points;s.last={kind:'success',points,express,eventBonus,id:p.id};return s.last;
  }
  function summary(s){const total=s.correct+s.errors;const accuracy=total?Math.round(s.correct/total*100):0;return {accuracy,grade:s.reason==='errors'?'D':accuracy>=95&&s.correct>=25?'S':accuracy>=85&&s.correct>=20?'A':accuracy>=70&&s.correct>=12?'B':'C',correct:s.correct,errors:s.errors,score:s.score,bestCombo:s.bestCombo};}
  const api={DURATION,MAX_ERRORS,READY,EXIT,destinations,types,modes,events,event,create,stage,speed,front,ready,tick,sort,toggleCareful,toggleCold,summary};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BoxFlowEngine=api;
})(globalThis);
