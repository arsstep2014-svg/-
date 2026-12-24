/* Release settings: validated, versioned, independent of DOM/storage. */
(function(root){'use strict';
const key='boxflow.settings.v1';
function load(raw,legacySound=false){const p=raw&&typeof raw==='object'?raw:{};return {sound:typeof p.sound==='boolean'?p.sound:legacySound===true,volume:Number.isFinite(p.volume)?Math.max(0,Math.min(100,Math.round(p.volume))):65,music:typeof p.music==='boolean'?p.music:true,musicVolume:Number.isFinite(p.musicVolume)?Math.max(0,Math.min(100,Math.round(p.musicVolume))):45,quality:p.quality==='eco'?'eco':'auto',motion:p.motion==='reduced'?'reduced':'system',mode:['classic','rush','precision'].includes(p.mode)?p.mode:'classic'};}
function frameInterval(p){return p.quality==='eco'?1000/30:1000/60;}
function pixelRatio(p,dpr){return Math.max(1,Math.min(p.quality==='eco'?1:2,Number.isFinite(dpr)?dpr:1));}
function reduced(p,system){return p.motion==='reduced'||!!system;}
function read(storage,k,fallback){try{const value=storage().getItem(k);return value===null?fallback:JSON.parse(value);}catch(_){return fallback;}}
function write(storage,k,value){try{storage().setItem(k,JSON.stringify(value));return true;}catch(_){return false;}}
const api={key,load,frameInterval,pixelRatio,reduced,read,write};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BoxFlowSettings=api;
})(globalThis);
