/* Persistent warehouse economy. Pure functions; storage is handled by app.js. */
(function(root){'use strict';
const upgrades=[
{id:'buffer',name:'Буферная линия',cost:180,icon:'buffer',description:'Дополнительное место для исправления ошибок: лимит 6 вместо 5.'},
{id:'care',name:'Мягкий захват',cost:260,icon:'care',description:'Автоматически включает бережную обработку хрупкого груза.'},
{id:'cold',name:'Холодильный модуль',cost:320,icon:'cold',description:'Автоматически охлаждает холодные грузы в зоне сортировки.'},
{id:'scanner',name:'Умный сканер',cost:420,icon:'scanner',description:'Увеличивает выплату за смену на 25%.'}];
const levels=['Пункт сортировки','Распределительный центр','Логистический хаб'];
const achievements=[{id:'first',name:'Первая смена',description:'Заверши первую смену.',earned:p=>p.shifts>=1},{id:'precise',name:'Без пересорта',description:'Заверши полную смену с 15+ отправлениями и без ошибок.',earned:p=>p.perfect>=1},{id:'hundred',name:'Сотня заказов',description:'Отправь 100 товаров за все смены.',earned:p=>p.shipped>=100},{id:'hub',name:'Большая логистика',description:'Установи все четыре улучшения.',earned:p=>p.owned.length===4}];
const integer=v=>Number.isSafeInteger(v)&&v>=0?v:0;
function load(raw){const p=raw&&typeof raw==='object'?raw:{};return {balance:integer(p.balance),shifts:integer(p.shifts),shipped:integer(p.shipped),perfect:integer(p.perfect),owned:upgrades.filter(u=>Array.isArray(p.owned)&&p.owned.includes(u.id)).map(u=>u.id)};}
function level(p){return p.owned.length===4?3:p.owned.length>=2?2:1;}
function buy(p,id){const u=upgrades.find(u=>u.id===id);if(!u||p.owned.includes(id)||p.balance<u.cost)return null;return {...p,balance:p.balance-u.cost,owned:[...p.owned,id]};}
function reward(s,p){if(!s||!['time','errors'].includes(s.reason)||!s.correct)return 0;const base=s.correct*6+Math.floor(s.score/100)+(s.reason==='time'?40:0)+(s.reason==='time'&&s.errors===0&&s.correct>=15?35:0);return Math.floor(base*(p.owned.includes('scanner')?1.25:1));}
function settle(p,s){if(!s||!['time','errors'].includes(s.reason))return {profile:p,credits:0};const credits=reward(s,p);return {credits,profile:{...p,balance:p.balance+credits,shifts:p.shifts+1,shipped:p.shipped+s.correct,perfect:p.perfect+(s.reason==='time'&&s.errors===0&&s.correct>=15?1:0)}};}
function config(p){return {maxErrors:p.owned.includes('buffer')?6:5,autoCare:p.owned.includes('care'),autoCold:p.owned.includes('cold')};}
const api={upgrades,levels,achievements,load,level,buy,reward,settle,config};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BoxFlowProgress=api;
})(globalThis);
