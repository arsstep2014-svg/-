/* Guided practice: isolated from career, deterministic, no deadline. */
(function(root){
'use strict';
const E=typeof module!=='undefined'&&module.exports?require('./engine.js'):root.BoxFlowEngine;
const lessons=[
 {type:'normal',product:'apple',dest:0,title:'Первый маршрут',hint:'Яблоко с этикеткой N-01 отправь на Север (1).'},
 {type:'normal',product:'headphones',dest:1,title:'Читаем этикетку',hint:'Наушники с этикеткой C-02 отправь в Центр (2).'},
 {type:'normal',product:'backpack',dest:2,title:'Третий шлюз',hint:'Рюкзак с этикеткой S-03 отправь на Юг (3).'},
 {type:'fragile',product:'mug',dest:1,title:'Хрупкий груз',hint:'Включи «Бережно» (пробел), затем отправь кружку в Центр.'},
 {type:'cold',product:'icecream',dest:0,title:'Холодная цепь',hint:'Включи «Холод» (C), затем отправь мороженое на Север.'},
 {type:'urgent',product:'camera',dest:2,title:'Экспресс',hint:'Срочная посылка: в первой половине зоны отправка даёт двойные базовые очки. Выбери Юг.'},
 {type:'large',product:'monitor',dest:0,title:'Крупный груз',hint:'Монитор дороже обычного груза. Направление — Север.'},
 {type:'premium',product:'gift',dest:1,title:'Премиум',hint:'Подарок стоит 300 базовых очков. Отправь в Центр и заверши обучение.'}
];
function create(){const s=E.create(()=>.5);s.training=true;s.lesson=0;s.nextLessonAt=null;s.attempts=0;s.owned=[];load(s);return s;}
function load(s){const l=lessons[s.lesson];s.items=[{id:s.lesson+1,type:l.type,product:l.product,dest:l.dest,x:-.08}];s.careful=false;s.cold=false;s.nextLessonAt=null;}
function current(s){return lessons[s.lesson]||null;}
function tick(s,dt){if(s.status!=='running'||!Number.isFinite(dt)||dt<=0)return;s.elapsed+=Math.min(.25,dt);if(s.nextLessonAt!==null){if(s.elapsed>=s.nextLessonAt){s.lesson++;if(s.lesson===lessons.length){s.status='finished';s.reason='training';}else load(s);}return;}const p=E.front(s);if(p)p.x=Math.min(.62,p.x+.32*Math.min(.25,dt));}
function action(s){const l=current(s);if(!l||!E.ready(s))return null;if(l.type==='fragile'&&!s.careful)return 'careful';if(l.type==='cold'&&!s.cold)return 'cold';return l.dest;}
function sort(s,dest){if(s.status!=='running'||!E.ready(s)||s.nextLessonAt!==null)return null;const l=current(s);if(dest!==l.dest){s.attempts++;return {kind:'retry',reason:'direction'};}if(l.type==='fragile'&&!s.careful){s.attempts++;return {kind:'retry',reason:'fragile'};}if(l.type==='cold'&&!s.cold){s.attempts++;return {kind:'retry',reason:'cold'};}const r=E.sort(s,dest);if(r?.kind==='success')s.nextLessonAt=s.elapsed+.8;return r;}
const api={lessons,create,current,tick,action,sort};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BoxFlowTutorial=api;
})(globalThis);
