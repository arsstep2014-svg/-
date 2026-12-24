/* Map themes and optional collectible archive. Rules are independent of the UI. */
(function(root){'use strict';
const maps=[
{id:'city',code:'04',name:'Городской терминал',tag:'URBAN / DAY',description:'Дневная смена · классический склад',bg:['#f9f3df','#dce7dc','#a6bfb4'],floor:'#d7ded6',edge:'#647c72',steel:'#607c70',accent:'#e0a84f',egg:'retroCube'},
{id:'polar',code:'12',name:'Полярная станция',tag:'ARCTIC / COLD',description:'Северный склад · ледяной свет',bg:['#f4fbff','#bedce9','#759bb8'],floor:'#d2e5ee',edge:'#6689a0',steel:'#608ca8',accent:'#75cce5',egg:'handheld'},
{id:'night',code:'24',name:'Ночной экспресс',tag:'METRO / NIGHT',description:'Ночная смена · неон и тёмный металл',bg:['#52627f','#293850','#121e35'],floor:'#667386',edge:'#33445c',steel:'#455b79',accent:'#f8b45e',egg:'voyager'},
{id:'orbit',code:'77',name:'Орбитальный хаб',tag:'ORBIT / LAB',description:'Футуристический склад · научная фантастика',bg:['#e4e3fc','#9eacd5','#3f507e'],floor:'#bdc4da',edge:'#5d6e9a',steel:'#697ca8',accent:'#a6e6e0',egg:'lunar'}];
const eggs={retroCube:{name:'Куб-головоломка',year:'1974',story:'Отсылка к головоломке Эрнё Рубика, созданной в 1974 году.'},handheld:{name:'Карманная консоль',year:'1989',story:'Отсылка к первому Game Boy, выпущенному в 1989 году.'},voyager:{name:'Золотая пластинка',year:'1977',story:'Отсылка к золотым пластинкам аппаратов Voyager, запущенных в 1977 году.'},lunar:{name:'Лунный модуль',year:'1969',story:'Отсылка к Apollo 11 и первой высадке людей на Луну в 1969 году.'}};
function get(id){return maps.find(m=>m.id===id)||maps[0];}
function load(raw){return Array.isArray(raw)?Object.keys(eggs).filter(k=>raw.includes(k)):[];}
function collect(found,key){return Object.hasOwn(eggs,key)&&!found.includes(key)?[...found,key]:found;}
function special(s,type,n){if(s.map&&type==='normal'&&n>=4&&!s.eggSpawned){s.eggSpawned=true;return get(s.map).egg;}return null;}
const api={maps,eggs,get,load,collect,special};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BoxFlowMaps=api;
})(globalThis);
