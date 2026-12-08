const assert=require('node:assert/strict');const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');const nm=require('./newsmonitor.js');const ctx={window:{}};vm.runInNewContext(fs.readFileSync(process.argv[2],'utf8'),ctx);const data=ctx.window.PVTM_CONTENT;const t='2026-12-08';let n=0;function check(name,f){f();n++;console.log('PASS '+name);}
check('seven-day inclusive',()=>assert.deepEqual(nm.range('seven',t),['2026-12-02',t]));
check('week Monday',()=>assert.deepEqual(nm.range('week',t),['2026-12-07',t]));
check('previous week',()=>assert.deepEqual(nm.range('lastweek',t),['2026-11-30','2026-12-06']));
check('previous month',()=>assert.deepEqual(nm.range('lastmonth',t),['2026-11-01','2026-11-30']));
check('year rollover',()=>assert.deepEqual(nm.range('lastmonth','2027-01-03'),['2026-12-01','2026-12-31']));
check('invalid date',()=>{assert.equal(nm.valid('2026-02-30'),false);assert.equal(nm.valid('2024-02-29'),true);});
const s={from:'0001-01-01',to:t,q:'',group:'',market:'',verification:''};
check('all real records',()=>assert.equal(nm.select(data.news,s).length,data.news.length));
check('all unique IDs',()=>assert.equal(new Set(data.news.map(r=>r.id)).size,data.news.length));
check('date filter counts',()=>{for(const p of ['today','yesterday','seven','week','lastweek','month','lastmonth']){const [from,to]=nm.range(p,t);const a=nm.select(data.news,{...s,from,to});assert.equal(a.length,data.news.filter(r=>r.edition>=from&&r.edition<=to).length);console.log(p+': '+a.length+' tin, '+new Set(a.map(r=>r.edition)).size+' ngay');}});
check('group/market/verification combine',()=>{const r=data.news[0];const a=nm.select(data.news,{...s,group:r.group,market:r.market,verification:r.verified?'yes':'no'});assert(a.some(x=>x.id===r.id));assert(a.every(x=>x.group===r.group&&x.market===r.market&&x.verified===r.verified));});
check('accent-insensitive search',()=>{const row={edition:t,title:'Chống bán phá giá',id:'test'};assert.equal(nm.select([row],{...s,q:'chong ban pha gia'}).length,1);});
check('empty and future exclusion',()=>{assert.equal(nm.select(data.news,{...s,q:'zzzz-no-match-zzzz'}).length,0);assert.equal(nm.select([{edition:'2026-12-09'}],s).length,0);});
console.log(n+' TESTS PASSED');