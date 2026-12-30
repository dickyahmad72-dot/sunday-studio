// Offline unit tests for the data model, view templates and command handlers.
// Node.js 20+, no package installation. Does not launch a browser.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const zip = require('../ui/lib/jszip.min.js');
const core = require('../ui/core.js');
const root = path.resolve(__dirname,'..');
const read = f=>fs.readFileSync(path.join(root,f),'utf8');
const e1 = core.normalize(JSON.parse(read('episodes/01-the-sunday-call/episode.json')));
const e2 = core.normalize(JSON.parse(read('episodes/02-one-more-bowl/episode.json')));
const e3 = core.normalize(JSON.parse(read('episodes/03-the-second-umbrella/episode.json')));
assert.equal(e1.seconds,28);
assert.equal(e2.seconds,24);
assert.deepEqual(core.pack(e1).errors,[]);
assert.deepEqual(core.pack(e2).errors,[]);
assert.ok(core.pack(e3).errors.length>=6);
for(const [file,t] of Object.entries(core.pack(e1).files))assert.equal(t,read('episodes/01-the-sunday-call/paket/'+file),file);
assert.equal(core.stamp(3723456),'01:02:03,456');
const bad=structuredClone(e1);
bad.scenes[0].cues[0][1]=5;
assert.ok(core.pack(bad).errors.length);
bad.scenes[0].cues[0][1]=1;
bad.scenes[1].seconds=1;
assert.ok(core.pack(bad).errors.length);
assert.throws(()=>core.normalize({title:'abc',scenes:[]}));
const store=new Map(),els=new Map();
function el(id){
 if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',className:'',showModal(){this.open=true},close(){this.open=false},focus(){},addEventListener(){},querySelector:el});
 return els.get(id);
}
const ctx=vm.createContext({
 console,crypto:require('node:crypto').webcrypto,JSZip:zip,URL,Blob,
 window:{addEventListener(){},scrollTo(){}},lucide:{createIcons(){}},
 document:{querySelector:el},localStorage:{setItem(k,v){store.set(k,v)},getItem(k){return store.get(k)}},
 setTimeout(){},clearTimeout(){},indexedDB:{open(){return {}}}
});
const run=t=>vm.runInContext(t,ctx);
for(const name of ['seed','from-agent','core','studio'])run(read('ui/'+name+'.js'));
const contains=t=>assert.ok(el('#app').innerHTML.includes(t),t);
const step=async(a,v='')=>run('action('+JSON.stringify(a)+','+JSON.stringify(v)+')');
(async()=>{
 contains('The Sunday Call');
 contains('Daftar episode');
 await step('edit','sunday-call');contains('Salin prompt');
 await step('scene','2');contains('Dua detik');
 await step('move','1');assert.equal(run('cur().test'),4);
 await step('move','-1');assert.equal(run('cur().test'),3);
 await step('add');assert.equal(run('duration(cur())'),32);
 await step('confirm');assert.equal(run('duration(cur())'),28);
 await step('tab','1');contains('Detail episode');
 await step('tab','2');contains('Style-C.png');
 await step('tab','3');contains('Paket siap');
 run('disk=(name,b)=>{globalThis.result=b}');
 await step('zip');
 const z=await zip.loadAsync(await ctx.result.arrayBuffer(),{checkCRC32:true});
 assert.equal(Object.keys(z.files).length,7);
 assert.equal(await z.file('04-Subtitle-EN.srt').async('string'),read('episodes/01-the-sunday-call/paket/04-Subtitle-EN.srt'));
 await step('nav','inbox');contains('Salin lagi');
 await step('incoming','1');assert.equal(run('data.items.length'),4);
 const copyId=run('cur().id');
 await step('archive',copyId);assert.equal(run('active().length'),3);
 await step('restore',copyId);assert.equal(run('active().length'),4);
 await step('dup',copyId);assert.equal(run('active().length'),5);
 await step('nav','calendar');contains('Kalender tayang');
 await step('month','-1');
 await step('nav','library');contains('Mother.png');
 await step('nav','list');contains('Semua episode');
 await step('nav','archive');contains('Arsip');
 await step('nav','home');contains('Dasbor produksi');
 assert.equal(JSON.parse(store.get('sunday.local.v2')).items.length,5);
 assert.ok(run('esc("<a>")')==='&lt;a&gt;');
 await step('new');
 el('[data-k=newtitle]').value='A new episode';
 el('[data-k=newidea]').value='A father waits at the station.';
 el('#amount').value='6';el('#lang').value='EN';
 el('#pop').onsubmit({preventDefault(){},target:{id:'create'}});
 assert.equal(run('cur().title'),'A new episode');
 assert.equal(run('cur().seconds'),28);
 run("editInput({target:{dataset:{k:'date'},type:'date',value:'2027-01-10'}})");
 assert.equal(run('cur().date'),'2027-01-10');
 await step('backup');
 const bk=JSON.parse(ctx.result);
 assert.equal(bk.items.length,6);
 assert.equal(bk.items[0].assets.length,0);
 run('backupItems=JSON.parse(result).items.map(x=>normalize({...x,id:uid()}))');
 await step('restoreall');
 assert.equal(run('data.items.length'),12);
 console.log('OK • episode, cue validation, views, navigation, archive/restore, import, duplication, local state, ZIP and SRT.');
})().catch(err=>{console.error(err);process.exitCode=1});
