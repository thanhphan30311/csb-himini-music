/* CSB Hi Mini Music Catalog v1. No backend, no analytics, no secrets. */
(function(root){
'use strict';
const MAX_BYTES=32768,MAX_TRACKS=64;
const fold=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
const bytes=s=>new TextEncoder().encode(s).length;
const clean=(s,n)=>typeof s==='string'&&s.trim().length>0&&bytes(s)<=n&&!/[\u0000-\u001f\u007f]/.test(s);
const hosts=new Set(['incompetech.com','www.incompetech.com','upload.wikimedia.org']);
function urlCheck(s,stream=false){
 if(!clean(s,1024))return false;
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&u.hostname.includes('.')&&!/^[0-9.]+$/.test(u.hostname)&&!/(^|\.)(localhost|local|internal|lan|test|invalid|example)$/.test(u.hostname)&&(!stream||(hosts.has(u.hostname)&&!u.search&&/\.mp3$/i.test(u.pathname)));}catch{return false;}
}
function validate(c){
 if(!c||c.schema_version!==1||c.catalog_id!=='csb-himini-music'||!Number.isSafeInteger(c.revision)||c.revision<1||!Array.isArray(c.tracks)||c.tracks.length>MAX_TRACKS||bytes(JSON.stringify(c,null,2)+'\n')>MAX_BYTES)throw Error('Catalog sai schema hoặc vượt giới hạn 64 bài / 32 KiB.');
 const ids=new Set();
 for(const t of c.tracks){
  if(!t||typeof t.id!=='string'||!/^[a-z0-9_-]{1,64}$/.test(t.id)||ids.has(t.id)||!clean(t.title,160)||!clean(t.artist,160)||!clean(t.genre,96)||!Array.isArray(t.tags)||t.tags.length>8||!t.tags.every(x=>clean(x,64))||t.kind!=='direct_mp3'||!urlCheck(t.url,true)||!urlCheck(t.source_url)||!clean(t.license,64)||!urlCheck(t.license_url)||!clean(t.credit,512)||!(t.duration_seconds===null||(Number.isSafeInteger(t.duration_seconds)&&t.duration_seconds>0&&t.duration_seconds<=86400)))throw Error('Bản ghi không hợp lệ hoặc nguồn MP3 chưa được hỗ trợ: '+(t?.id||'?'));
  ids.add(t.id);
 }
 return c;
}
function search(c,q){const terms=fold(q).split(' ').filter(Boolean);return c.tracks.filter(t=>{const s=fold([t.title,t.artist,t.genre,...t.tags].join(' '));return terms.every(x=>s.includes(x));});}
const api={fold,validate,search,urlCheck,MAX_BYTES,MAX_TRACKS};
if(typeof module==='object'&&module.exports)module.exports=api;else root.CSB=api;
})(globalThis);
