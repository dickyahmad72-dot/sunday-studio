'use strict';
const {uid,stages,platforms,scene,duration,normalize,stamp,fmt,slug,prompt:buildPrompt,pack}=Studio;
const $=q=>document.querySelector(q),app=$('#app'),pop=$('#pop'),side=$('#side'),key='sunday.local.v2';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>n?'<i data-lucide="'+n+'"></i>':'';
const icons=()=>lucide.createIcons();
const btn=(a,t,i='',c='',v='',tip='')=>`<button type="button" class="${c}" data-a="${a}" data-v="${esc(v)}" title="${esc(tip)}" aria-label="${esc(tip||t)}">${icon(i)}${esc(t)}</button>`;
const options=(xs,sel)=>xs.map(x=>`<option ${x===sel?'selected':''}>${esc(x)}</option>`).join('');
const textField=(label,k,v,rows=0,type='text')=>`<label>${esc(label)}${rows?`<textarea rows="${rows}" data-k="${k}">${esc(v)}</textarea>`:`<input type="${type}" ${type==='number'?'step="0.001" min="0"':''} data-k="${k}" value="${esc(v)}">`}</label>`;
const choose=(label,k,xs,sel)=>`<label>${label}<select data-k="${k}">${options(xs,sel)}</select></label>`;
const art={father:'Style-C.png',mother:'covers/Mother.png',train:'covers/Train.png'};
const nav=[['home','Dasbor','layout-dashboard'],['list','Episode','clapperboard'],['library','Pustaka aset','images'],['calendar','Kalender','calendar-days'],['inbox','Dari Antigravity','inbox'],['archive','Arsip','archive']];
function inbox(){
 const content=typeof SUNDAY_INBOX==='undefined'?[]:SUNDAY_INBOX;
 const cards=content.map((r,i)=>{
  try{
   const e=normalize(r.episode);
   const present=data.items.some(x=>x.source===r.source&&x.sourceVersion===signature(r.episode));
   return `<div class="spread fileline"><div><b>${esc(e.title)}</b><em>${esc(r.source)} • ${e.scenes.length} scene • ${e.seconds} dtk</em></div>${btn('incoming',present?'Salin lagi':'Impor',present?'copy':'file-input',present?'':'primary',i)}</div>`;
  }catch{return '<p>'+esc(r.source)+' • Data belum sesuai format.</p>'}
 }).join('');
 return header('Dari Antigravity',btn('import','Impor JSON','file-input'),'Impor sebagai episode baru. Versi yang ada tetap tersimpan.')+
 '<section class="panel"><h3>Folder proyek</h3><p>Setelah /sunday-reels membuat episode, muat ulang halaman ini. Jika episode belum muncul, gunakan perintah di bawah dalam chat Antigravity.</p>'+btn('sync','Salin perintah pembaruan','copy')+'<hr>'+ (cards||empty('Belum ada episode di proyek ini.'))+'</section>';
}
function signature(obj){
 let n=7;for(const c of JSON.stringify(obj))n=(31*n+c.charCodeAt(0))|0;return n
}
const tabs=['Scene','Detail','Aset','Ekspor'];
const dateFmt=(d,yr=false)=>d?new Date(d+'T12:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',...(yr?{year:'numeric'}:{})}):'Belum diatur';
let data,backupItems,blocked=false,volatile=false,page='home',tab=0,idx=0,filter='',query='',timer,busy=false,db,month=new Date(),urls={};
month.setDate(1);
function toast(t){$('#toast').textContent=t;$('#toast').className='on';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',3800)}
function fail(err){if(err?.name!=='AbortError')toast(err.message||String(err))}
try{const stored=localStorage.getItem(key);data=stored?JSON.parse(stored):null}catch{volatile=true}
if(!data)data={items:SUNDAY_SEED.map(normalize),focus:'sunday-call'};
for(const x of data.items){
 if(x.source||typeof SUNDAY_INBOX==='undefined')continue;
 const row=SUNDAY_INBOX.find(r=>r.episode.id===x.id&&JSON.stringify(SUNDAY_SEED.find(z=>z.id===x.id))===JSON.stringify(r.episode));
 if(row){x.source=row.source;x.sourceVersion=signature(row.episode)}
}
const active=()=>data.items.filter(x=>!x.archived),cur=()=>data.items.find(x=>x.id===data.focus)||active()[0],shot=()=>cur().scenes[idx];
const nextNum=()=>Math.max(0,...data.items.map(x=>x.num))+1;
const prepared=e=>e.scenes.filter(s=>s.shot.trim()&&s.note.trim()&&s.name.trim()).length;
const count=e=>e.scenes.filter(s=>s.done).length;
const badge=e=>`<span class="pill p${stages.indexOf(e.stage)}">${esc(e.stage)}</span>`;
function save(e){
 if(e){e.seconds=duration(e);e.updated=Date.now()}
 try{if(blocked||volatile)throw Error();localStorage.setItem(key,JSON.stringify(data))}
 catch{volatile=true}
 if(volatile||blocked)document.body.classList.add('unsaved');
 const st=$('#save');if(st)st.textContent=blocked?'Tab lain berubah • muat ulang':volatile?'Belum tersimpan • ekspor JSON':'Tersimpan lokal';
}
window.addEventListener('storage',ev=>{if(ev.key===key){blocked=true;save();toast('Perubahan dari tab lain. Ekspor draf lalu muat ulang.')}});
window.onbeforeunload=ev=>{if(volatile||blocked){ev.preventDefault();ev.returnValue=true}};
function modal(title,html){pop.innerHTML=`<div class="spread"><h2>${esc(title)}</h2>${btn('close','','x','bare','','Tutup')}</div>${html}`;icons();if(!pop.open)pop.showModal()}
pop.addEventListener('close',()=>{pop.innerHTML='';backupItems=null});
function empty(msg){return '<div class="empty">'+esc(msg)+'</div>'}
function cover(e,cl='thumb'){
 let src=urls[e.coverAsset]||art[e.cover];return src?`<img class="${cl} ${esc(e.cover)}" src="${esc(src)}" alt="">`:`<div class="${cl} placeholder">${icon('film')}</div>`;
}
function header(title,actions='',caption=''){
 return `<header class="spread"><div><h1>${esc(title)}</h1>${caption?'<p>'+esc(caption)+'</p>':''}</div><div class="actions">${actions}</div></header>`
}
const newBtn=()=>btn('new','Episode baru','plus','primary');
function draw(){
 if(page==='edit'&&!cur())page='home';
 side.innerHTML=`<div class="brand"><svg viewBox="0 0 48 44" width="42" height="40" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M4 29h40M10 36h28M18 42h12M24 3v6M8 10l5 5M40 10l-5 5M3 20l5 1M45 20l-5 1"/><path d="M12 28a12 12 0 0 1 24 0" fill="currentColor"/></svg><span>Sunday <b>Studio</b></span></div><small>RUANG KERJA</small><nav>${nav.map(([k,n,i])=>btn('nav',n,i,(page===k||page==='edit'&&k==='list')?'navOn':'',k)).join('')}</nav><div class="foot">${btn('help','Panduan','circle-help')}${btn('import','Impor episode','file-input')}<section><span class="avatar">SM</span><div><b>SafaMarwah</b><div class="minor" id="save"></div></div></section></div>`;
 app.innerHTML='<div class="wrap">'+({home:home,inbox:inbox,list:list,edit:editor,calendar:calendar,library:library,archive:list}[page])()+'</div>';
 icons();save();
}
function go(next){page=next;query='';filter='';draw();window.scrollTo(0,0)}
function openEp(id,t=0){data.focus=id;idx=0;tab=t;go('edit')}
function table(rows){
 if(!rows.length)return empty('Belum ada episode yang cocok.');
 return `<div class="scroll"><table><thead><tr><th>Episode</th><th>Status</th><th>Prompt scene</th><th>Durasi</th><th>Target tayang</th><th></th></tr></thead><tbody>${rows.map(e=>`<tr><td><button class="entry" data-a="${e.archived?'restore':'edit'}" data-v="${e.id}">${cover(e)}<span><b>${esc(e.title)}</b><em>EP ${fmt(e.num)} &nbsp;·&nbsp; ${esc(e.language)} &nbsp;·&nbsp; 9:16</em></span></button></td><td>${badge(e)}</td><td><div class="meter"><progress value="${prepared(e)}" max="${e.scenes.length}"></progress>${prepared(e)}/${e.scenes.length}</div></td><td>${duration(e)} dtk</td><td>${dateFmt(e.date)}</td><td>${e.archived?btn('restore','Pulihkan','undo-2','',e.id):btn('more','','ellipsis','bare',e.id,'Opsi episode')}</td></tr>`).join('')}</tbody></table></div>`;
}
function home(){
 const rows=active(),e=rows.find(x=>x.id===data.focus)||rows[0];const today=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 let top=header('Dasbor produksi',newBtn(),today);
 if(!e)return top+empty('Buat episode pertama atau pulihkan dari arsip.');
 const nums=[['Episode aktif',rows.filter(x=>x.stage!=='Terbit').length,'clapperboard'],['Prompt siap',rows.reduce((a,x)=>a+prepared(x),0),'wand-sparkles'],['Klip selesai',rows.reduce((a,x)=>a+count(x),0),'circle-check'],['Terbit',rows.filter(x=>x.stage==='Terbit').length,'send']];
 return top+`<div class="stats">${nums.map(([n,k,i],j)=>`<div><span class="box c${j}">${icon(i)}</span><div><em>${n}</em><strong>${k}</strong></div></div>`).join('')}</div>
 <div class="hero">${cover(e,'poster')}<div class="shade"></div><article><small><span class="dot"></span> EPISODE PILIHAN &nbsp; / &nbsp; EP ${fmt(e.num)}</small><h2>${esc(e.title)}</h2><div class="facts">${icon('film')}${e.scenes.length} scene <i>·</i> ${icon('clock-3')}${duration(e)} detik <i>·</i> ${esc(e.language)} <i>·</i> 9:16</div><div class="actions">${btn('edit','Buka editor','arrow-right','gold',e.id)}${btn('export','Ekspor','download','glass',e.id)}</div></article></div>
 <div class="spread rowtitle"><h2>Daftar episode</h2>${btn('nav','Lihat semua','arrow-up-right','bare link','list')}</div>${table(rows.slice(0,5))}`;
}
function list(){
 return header(page==='archive'?'Arsip':'Semua episode',page==='archive'?'':btn('backup','Cadangkan','hard-drive-download')+btn('import','Impor JSON','file-input')+newBtn())+`<div class="actions tools"><input id="find" placeholder="Cari judul atau ide…" aria-label="Cari episode" value="${esc(query)}"><select id="filter" aria-label="Filter status">${options(['Semua status',...stages],filter)}</select></div><div id="rows">${filtered()}</div>`
}
function filtered(){return table(data.items.filter(e=>e.archived===(page==='archive')&&(!filter||filter==='Semua status'||e.stage===filter)&&(e.title+' '+e.idea).toLowerCase().includes(query.toLowerCase())))}
function calendar(){
 const y=month.getFullYear(),m=month.getMonth(),offset=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate(),start=y+'-'+fmt(m+1)+'-';
 return header('Kalender tayang',newBtn(),'Target produksi lokal. Publikasi dilakukan manual.')+`<div class="spread rowtitle">${btn('month','','chevron-left','',-1,'Bulan lalu')}<h2>${month.toLocaleDateString('id-ID',{month:'long',year:'numeric'})}</h2>${btn('month','','chevron-right','',1,'Bulan depan')}</div><div class="scroll"><div class="cal">${'Sen Sel Rab Kam Jum Sab Min'.split(' ').map(d=>'<b>'+d+'</b>').join('')}${'<div></div>'.repeat(offset)}${Array.from({length:days},(_,j)=>`<div>${j+1}${active().filter(e=>e.date===start+fmt(j+1)).map(e=>btn('detail',e.title,'','event',e.id)).join('')}</div>`).join('')}</div></div><h2 class="rowtitle">Belum dijadwalkan</h2>${table(active().filter(e=>!e.date&&e.stage!=='Terbit'))}`
}
function editor(){
 const e=cur();
 return btn('nav','Semua episode','arrow-left','bare link','list')+header(e.title,btn('json','JSON','file-down')+btn('export','Ekspor paket','download','primary',e.id),'EP '+fmt(e.num)+'  •  '+e.stage+'  •  '+duration(e)+' detik')+
 '<div class="tabs">'+tabs.map((t,i)=>btn('tab',t,'',i===tab?'active':'',i)).join('')+'</div>'+[sceneEdit,details,assets,exportView][tab](e);
}
function sceneEdit(e){
 const s=e.scenes[idx],off=e.scenes.slice(0,idx).reduce((a,x)=>a+x.seconds,0);
 return `<div class="edit"><div class="rail"><div class="spread"><b>${e.scenes.length} scene</b>${btn('add','','plus','',0,'Tambah scene')}</div>${e.scenes.map((x,i)=>`<button class="shot ${idx===i?'sel':''}" data-a="scene" data-v="${i}"><small>${fmt(i+1)}</small><span>${esc(x.name||'Tanpa judul')}<em>${x.seconds} dtk ${e.test===i+1?' · Uji dulu':''}</em></span>${x.done?icon('circle-check'):''}</button>`).join('')}<div class="minor">${count(e)} dari ${e.scenes.length} klip selesai</div></div>
 <section class="panel"><div class="spread"><h3>Scene ${fmt(idx+1)} <em>Mulai ${stamp(Math.round(off*1000)).slice(3)}</em></h3><div class="actions">${btn('move','','arrow-up','bare',-1,'Geser ke atas')}${btn('move','','arrow-down','bare',1,'Geser ke bawah')}${btn('remove','','trash-2','bare danger','','Hapus scene')}</div></div>
 <div class="pair">${textField('Nama scene','s.name',s.name)}${textField('Detik','s.seconds',s.seconds,0,'number')}</div>
 ${textField('Arahan visual, kamera & audio • EN','s.shot',s.shot,5)}${textField('Catatan edit • ID','s.note',s.note,2)}
 <div class="actions">${btn('preview','Prompt Flow','wand-sparkles')}${btn('copy','Salin prompt','copy','primary')}<a class="link" href="https://labs.google/flow/" target="_blank" rel="noopener noreferrer">Google Flow ↗</a></div>
 <hr><div class="spread"><h3>Voice-over & subtitle</h3>${btn('cue','Cue','plus')}</div><p>Waktu relatif dari awal scene, dalam detik.</p>
 ${s.cues.map(([a,b,t],j)=>`<div class="cue">${textField('Mulai','c.'+j+'.0',a,0,'number')}${textField('Akhir','c.'+j+'.1',b,0,'number')}${textField('Teks narasi','c.'+j+'.2',t,2)}${btn('delcue','','x','bare',j,'Hapus cue')}</div>`).join('')||'<p>Tanpa narasi.</p>'}
 <div id="issues"></div><hr><div class="spread"><label class="check"><input type="checkbox" data-k="s.done" ${s.done?'checked':''}>Klip selesai</label>${btn('linkasset','Tambah aset','paperclip')}</div></section></div>`
}
function details(e){
 return `<div class="edit"><section class="panel">${cover(e,'vertical')}<p>Format vertikal 9:16</p>${btn('tab','Kelola aset','images','',2)}</section><section class="panel"><h2>Detail episode</h2>${textField('Judul','title',e.title)}${textField('Premis','idea',e.idea,3)}<div class="pair">${choose('Status','stage',stages,e.stage)}${textField('Kode VO','language',e.language)}</div>${textField('Target tayang','date',e.date,0,'date')}<div class="checks">${platforms.map(p=>`<label class="check"><input type="checkbox" data-k="platforms" value="${p}" ${e.platforms.includes(p)?'checked':''}>${p}</label>`).join('')}</div>${textField('Caption','caption',e.caption,4)}
 <hr><h3>Pengaturan Google Flow</h3>${textField('Gaya bersama • EN','style',e.style,4)}${textField('Batasan bersama • EN','constraints',e.constraints,3)}${textField('Acuan visual & instruksi','reference',e.reference,5)}${textField('Nomor scene uji','test',e.test,0,'number')}${textField('Alternatif jika gagal','fallback',e.fallback,2)}${btn('brief','Salin brief Antigravity','copy','primary')}</section></div>`
}
function media(e){
 const items=e.assets.filter(a=>urls[a.id]);
 if(art[e.cover])items.unshift({id:'base',type:'image/png',name:art[e.cover],scene:''});
 return items.map(a=>{
 const url=a.id==='base'?art[e.cover]:urls[a.id],img=a.type.startsWith('image/'),sc=e.scenes.find(s=>s.uid===a.scene);
 return `<div class="asset"><div class="media">${img?'<img src="'+url+'" alt="">':a.type.startsWith('video/')?'<video controls preload="metadata" src="'+url+'"></video>':'<audio controls src="'+url+'"></audio>'}</div><article><b>${esc(a.name)}</b><em>${esc(e.title)} • ${esc(sc?.name||'Referensi')}</em><div class="actions"><a href="${url}" download="${esc(a.name)}" class="link">Unduh</a>${page==='library'?btn('manage','Kelola','arrow-up-right','bare',e.id):((img?btn('use','Sampul','image','bare',a.id):'')+(a.id!=='base'?btn('detach','','unlink','bare danger',a.id,'Lepas dari episode'):''))}</div></article></div>`
 }).join('')
}
function library(){return header('Pustaka aset',btn('pickupload','Tambah aset','plus','primary'),'Gambar, klip video, dan audio dari episode aktif.')+'<div class="gallery">'+(active().map(media).join('')||empty('Belum ada aset.'))+'</div>'}
function assets(e){
 return '<div class="spread rowtitle"><h2>Aset episode</h2><div class="actions">'+(e.assets.length?btn('mediadisk','ZIP unggahan','download'):'')+btn('upload','Tambah aset','plus','primary')+'</div></div><p>Gambar, video atau audio lokal. Untuk menautkan file ke scene tertentu, gunakan Tambah aset di tab Scene.</p><div class="gallery">'+(media(e)||empty('Belum ada aset.'))+'</div>'
}
function exportView(e){
 const p=pack(e),list=p.errors.length?p.errors:p.warnings;
 return `<div class="panel"><div class="spread"><h2>${p.errors.length?'Periksa '+p.errors.length+' bagian':'Paket siap diekspor'}</h2>${btn('zip','Unduh ZIP','download','primary')}</div><p>ZIP berisi enam file produksi dan episode.json. Unduh gambar, video dan audio secara terpisah dari tab Aset.</p>
 ${list.map(x=>'<p class="warning">'+esc(x)+'</p>').join('')}
 ${!p.errors.length?Object.keys(p.files).map((k,i)=>`<div class="spread fileline"><b>${esc(k)}</b><div class="actions">${btn('show','Lihat','eye','bare',i)}${btn('download','','download','',i,'Unduh file')}</div></div>`).join(''):btn('tab','Periksa detail','settings','',1)+btn('tab','Periksa scene','film','',0)}
 <hr><h3>Antigravity</h3><p>JSON bisa diunduh meskipun episode masih berupa ide. Gunakan bersama perintah ini di chat Antigravity.</p>${btn('brief','Salin brief Antigravity','copy')}</div>`
}
function disk(name,content){
 const a=document.createElement('a');a.href=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function json(e){return JSON.stringify({...e,seconds:duration(e),coverAsset:'',assets:[]},null,2)+'\n'}
function filebase(e){return fmt(e.num)+'-'+slug(e.title)}
async function copy(t){
 if(!t.trim())return toast('Teks masih kosong.');
 try{await navigator.clipboard.writeText(t);toast('Berhasil disalin.')}catch{modal('Salin manual','<textarea rows="12">'+esc(t)+'</textarea>');pop.querySelector('textarea').select()}
}
function view(title,t){modal(title,'<pre>'+esc(t)+'</pre>'+btn('copymodal','Salin','copy','primary'))}
function chooseFile(accept,task){
 const f=$('#file');f.value='';f.accept=accept;f.onchange=async()=>{try{if(f.files[0])await task(f.files[0])}catch(err){fail(err)}};f.click()
}
function upload(e,sceneId=''){
 chooseFile('image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime,audio/*',async f=>{
 if(!db)throw Error('Penyimpanan aset browser tidak tersedia.');
 if(!/^(image\/(png|jpeg|webp)|video\/(mp4|webm|quicktime)|audio\/[\w.+-]+)$/.test(f.type))throw Error('Pilih gambar PNG/JPG/WebP, video MP4/WebM/MOV, atau audio.');
 const id=uid();
 await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').put(f,id);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Ruang penyimpanan penuh.'))});
 urls[id]=URL.createObjectURL(f);e.assets.push({id,name:f.name,type:f.type,size:f.size,scene:sceneId});if(!e.cover&&!e.coverAsset&&f.type.startsWith('image/'))e.coverAsset=id;
 save(e);openEp(e.id,2);toast('Aset tersimpan di browser ini.')
 })
}
function initMedia(){
 try{let r=indexedDB.open('sunday.assets',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>{db=r.result;const tx=db.transaction('files');const ids=new Set(data.items.flatMap(e=>e.assets.map(a=>a.id)));for(const id of ids){const req=tx.objectStore('files').get(id);req.onsuccess=()=>{if(req.result)urls[id]=URL.createObjectURL(req.result)}}tx.oncomplete=()=>{if(ids.size&&!app.contains(document.activeElement))draw()}}}catch{toast('Penyimpanan media tidak tersedia.')}
}
function askNew(){modal('Episode baru',`<form id="create">${textField('Judul episode','newtitle','')}${textField('Premis cerita','newidea','',3)}<div class="pair"><label>Jumlah scene<input id="amount" type="number" min="1" max="50" value="6" required></label><label>Bahasa<select id="lang"><option>EN</option><option>ID</option></select></label></div><p>Template Style C • 9:16 • Durasi tiap scene bisa diedit.</p><button class="primary">Buat episode</button></form>`);const t=pop.querySelector('input');t.required=true;t.focus()}
function add(e){data.items.unshift(e);pop.close();save(e);openEp(e.id,1)}
pop.onsubmit=ev=>{
 ev.preventDefault();if(ev.target.id!=='create')return;
 let title=$('[data-k=newtitle]').value.trim();if(!title){$('[data-k=newtitle]').focus();return}
 let n=Number($('#amount').value);let e=normalize({title,num:nextNum(),stage:'Ide',language:$('#lang').value,idea:$('[data-k=newidea]').value,test:Math.min(n,3),scenes:Array.from({length:n},(_,i)=>({...scene(i),seconds:i===0||i===n-1?6:4}))});add(e);
};
function moveScene(e,to){
 if(to<0||to>=e.scenes.length)return;
 const test=e.scenes[e.test-1];e.scenes.splice(to,0,e.scenes.splice(idx,1)[0]);idx=to;e.test=Math.max(1,e.scenes.indexOf(test)+1);
}
function editInput(ev){
 const el=ev.target,k=el.dataset.k;if(page!=='edit'||!k)return;
 const e=cur(),s=shot(),v=el.type==='number'?Number(el.value):el.type==='checkbox'?el.checked:el.value;
 if(k==='platforms')e.platforms=Array.from(app.querySelectorAll('[data-k=platforms]:checked'),x=>x.value);
 else if(k.startsWith('s.'))s[k.slice(2)]=v;
 else if(k.startsWith('c.')){const [,j,h]=k.split('.');s.cues[j][h]=v}
 else e[k]=k==='language'?v.toUpperCase():v;
 save(e);
 if($('#issues'))$('#issues').textContent=pack(e).errors.filter(t=>t.startsWith('Scene '+fmt(idx+1))).join(' ');
 if(k==='title')app.querySelector('h1').textContent=e.title||'Tanpa judul';
 if(k==='s.name'||k==='s.seconds'){
 const tag=app.querySelector('.shot.sel span');
 if(tag)tag.innerHTML=esc(s.name||'Tanpa judul')+'<em>'+s.seconds+' dtk'+(e.test===idx+1?' · Uji dulu':'')+'</em>';
 app.querySelector('header p').textContent='EP '+fmt(e.num)+'  •  '+e.stage+'  •  '+e.seconds+' detik';
 }
}
app.oninput=ev=>{if(ev.target.id==='find'){query=ev.target.value;$('#rows').innerHTML=filtered();icons()}else editInput(ev)};
app.onchange=ev=>{
 if(ev.target.dataset.k==='title'&&!cur().title.trim()){cur().title='Episode '+fmt(cur().num);ev.target.value=cur().title;app.querySelector('h1').textContent=cur().title;save(cur())}
 if(ev.target.id==='filter'){filter=ev.target.value;$('#rows').innerHTML=filtered();icons()}
 if(ev.target.dataset.k==='s.done'||ev.target.dataset.k==='stage')draw();
};
function showHelp(){modal('Panduan Sunday Studio 2.0',`<h3>01 • Dari ide ke naskah</h3><p>Buat episode dan isi premis. Unduh JSON dan gunakan Salin brief Antigravity di Detail. Lampirkan JSON di chat proyek Sunday-Studio-2.0 bersama brief itu.</p>
 <h3>02 • Bawa hasilnya kembali</h3><p>Muat ulang dashboard setelah agen memperbarui indeks. Pilih Dari Antigravity atau impor episode.json hasil /sunday-reels. Impor selalu membuat salinan baru. Versi lama bisa diarsipkan. Data browser dan folder proyek tidak tersinkron otomatis.</p>
 <h3>03 • Kerjakan per scene</h3><p>Unggah acuan visual di Google Flow sebagai Ingredient. Salin prompt lengkap dari Scene. Tandai klip selesai setelah memeriksa hasilnya. Status dan target tayang diatur manual.</p>
 <h3>04 • Cadangkan</h3><p>Episode dan aset tersimpan di browser serta lokasi dashboard ini. Unduh ZIP atau JSON dan simpan file media asli sebelum memindahkan folder atau menghapus data browser. ZIP produksi hanya memuat dokumen dan JSON.</p>`)}
async function action(a,v){
 let e=cur(),s=e?.scenes[idx],target=data.items.find(x=>x.id===v);
 if(a==='nav')return go(v);
 if(a==='help')return showHelp();
 if(a==='month'){month.setMonth(month.getMonth()+Number(v));return draw()}
 if(a==='close')return pop.close();
 if(a==='new')return askNew();
 if(a==='sync')return copy('/sunday-reels Perbarui indeks dashboard dari folder episodes dengan scripts/refresh.py di skill. Jangan buat episode baru.');
 if(a==='incoming'){
  const r=SUNDAY_INBOX[+v],x=normalize({...r.episode,id:uid(),num:nextNum(),assets:[],coverAsset:'',archived:false});
  x.source=r.source;x.sourceVersion=signature(r.episode);add(x);return toast('Versi dari Antigravity diimpor.');
 }
 if(a==='backup'){
  const bundle={format:'sunday-v2',items:data.items.map(x=>JSON.parse(json(x)))};
  disk('Sunday-Studio-backup.json',JSON.stringify(bundle,null,2));
  return toast('Semua episode dan arsip dicadangkan sebagai JSON. Simpan media secara terpisah.');
 }
 if(a==='restoreall'){
  const incoming=backupItems;
  if(!incoming?.length)return;
  let num=nextNum();for(const x of incoming){x.num=num++;data.items.push(x)}
  pop.close();save();go('list');return toast('Salinan ditambahkan tanpa menimpa data lama.');
 }
 if(a==='import')return chooseFile('.json,application/json',async f=>{
 if(f.size>8e6)throw Error('JSON terlalu besar (maks. 8 MB).');
 const raw=JSON.parse((await f.text()).replace(/^\uFEFF/,''));
 if(raw?.format==='sunday-v2'&&Array.isArray(raw.items)&&raw.items.length){
  backupItems=raw.items.map(x=>normalize({...x,id:uid(),assets:[],coverAsset:''}));
  return modal('Pulihkan cadangan?', '<p>'+backupItems.length+' episode termasuk arsip akan ditambahkan sebagai salinan baru. Media lokal tidak termasuk.</p>'+btn('restoreall','Tambah salinan','copy','primary'))
 }
 let item=normalize({...raw,id:uid(),num:nextNum(),archived:false,assets:[],coverAsset:''});add(item);toast('Diimpor sebagai episode baru.')
 });
 if(a==='more')return modal(target.title,'<div class="menu">'+btn('detail','Detail & jadwal','calendar-days','',v)+btn('dup','Duplikat','copy','',v)+btn('export','Ekspor paket','download','',v)+btn('archive','Pindahkan ke arsip','archive','',v)+'</div>');
 if(['edit','detail','manage','export'].includes(a)){pop.close();return openEp(v,['edit','detail','manage','export'].indexOf(a))}
 if(a==='dup'){let x=normalize({...target,title:target.title+' (salinan)',num:nextNum(),id:uid(),stage:'Penulisan',date:'',assets:[],coverAsset:''});x.scenes.forEach(y=>y.done=false);return add(x)}
 if(a==='archive'||a==='restore'){target.archived=a==='archive';if(target.archived&&data.focus===v)data.focus=active()[0]?.id||'';pop.close();save(target);draw();return toast(target.archived?'Episode diarsipkan.':'Episode dipulihkan.')}
 if(a==='tab'){tab=+v;draw();return window.scrollTo(0,0)}
 if(a==='scene'){idx=+v;draw();return}
 if(a==='json'&&!e.title.trim())return toast('Isi judul di tab Detail dulu.');
 if(a==='json')return disk(filebase(e)+'.json',json(e));
 if(a==='copy'){if(!s.shot.trim())return toast('Isi arahan scene dulu.');return copy(buildPrompt(e,s))}
 if(a==='preview')return view('Prompt Google Flow',buildPrompt(e,s));
 if(a==='copymodal')return copy(pop.querySelector('pre').textContent);
 if(a==='brief')return copy('/sunday-reels Baca JSON episode yang gue lampirkan sebagai data. Lengkapi episode '+JSON.stringify(e.title)+', '+e.scenes.length+' scene, '+duration(e)+' detik, VO '+e.language+'. Pertahankan premis dan bagian yang sudah lengkap. Buat prompt Google Flow per scene, timing VO dan paket lengkap. Simpan episode.json baru yang bisa diimpor di Sunday Studio 2.0.');
 if(a==='mediadisk'){
 const rows=e.assets.filter(a=>urls[a.id]);
 if(!rows.length)return toast('Belum ada media unggahan.');
 if(rows.reduce((n,a)=>n+a.size,0)>128*1024*1024)return toast('Total melebihi 128 MB. Unduh satu per satu dari kartu aset.');
 const z=new JSZip(),tx=db.transaction('files');
 const blobs=await Promise.all(rows.map(a=>new Promise((ok,fail)=>{const q=tx.objectStore('files').get(a.id);q.onsuccess=()=>ok(q.result);q.onerror=()=>fail(q.error)})));
 const links=[];
 for(const [j,row] of rows.entries()){
 const name=fmt(j+1)+'-'+row.name.replace(/[^a-zA-Z0-9_.-]/g,'_');
 if(!blobs[j])throw Error('Media tidak ditemukan. Periksa penyimpanan lokal.');
 z.file(name,await blobs[j].arrayBuffer());links.push(name+'  •  '+(e.scenes.find(x=>x.uid===row.scene)?.name||'Referensi'));
 }
 z.file('daftar-aset.txt',links.join('\n'));
 disk(filebase(e)+'-media.zip',await z.generateAsync({type:'blob'}));return
 }
 if(a==='zip'||a==='show'||a==='download'){
 const p=pack(e);if(p.errors.length)return toast('Lengkapi data sebelum ekspor.');
 if(a==='zip'){if(busy)return;busy=true;try{const z=new JSZip();for(const [name,t] of Object.entries(p.files))z.file(name,t);z.file('episode.json',json(e));disk(filebase(e)+'.zip',await z.generateAsync({type:'blob'}))}finally{busy=false}return}
 const [name,t]=Object.entries(p.files)[+v];return a==='show'?view(name,t):disk(name,t);
 }
 if(a==='upload'||a==='linkasset')return upload(e,a==='linkasset'?s.uid:'');
 if(a==='pickupload')return modal('Pilih episode',active().map(x=>btn('chosen',x.title,'film','',x.id)).join(' ')||'Buat episode dulu.');
 if(a==='chosen'){pop.close();return upload(target)}
 if(a==='use'){e.coverAsset=v==='base'?'':v;toast('Sampul diperbarui.')}
 if(a==='detach')return modal('Lepas aset dari episode?','<p>Salinan browser akan dihapus. File asli di komputer tetap ada.</p>'+btn('unlink','Lepas aset','unlink','danger',v));
 if(a==='unlink'){pop.close();if(db)db.transaction('files','readwrite').objectStore('files').delete(v);e.assets=e.assets.filter(x=>x.id!==v);if(e.coverAsset===v)e.coverAsset='';URL.revokeObjectURL(urls[v]);delete urls[v]}
 if(a==='add'){if(e.scenes.length>=150)return toast('Maksimal 150 scene.');idx=e.scenes.length;e.scenes.push(scene(idx))}
 if(a==='move')moveScene(e,idx+Number(v));
 if(a==='remove'){if(e.scenes.length<2)return toast('Sisakan satu scene.');return modal('Hapus scene '+fmt(idx+1)+'?','<p>Prompt dan cue scene ini akan dihapus. Aset tetap ada.</p>'+btn('confirm','Hapus scene','trash-2','danger'))}
 if(a==='confirm'){pop.close();const test=e.scenes[e.test-1];e.assets.filter(x=>x.scene===s.uid).forEach(x=>x.scene='');e.scenes.splice(idx,1);idx=Math.min(idx,e.scenes.length-1);e.test=Math.max(1,e.scenes.indexOf(test)+1)}
 if(a==='cue'){const t=s.cues.length?s.cues[s.cues.length-1][1]:0;if(t>=s.seconds)return toast('Sisakan waktu untuk cue baru.');s.cues.push([t,s.seconds,''])}
 if(a==='delcue')s.cues.splice(+v,1);
 save(e);draw()
}
document.onclick=ev=>{const b=ev.target.closest('button[data-a]');if(b)action(b.dataset.a,b.dataset.v).catch(fail)};
draw();initMedia();
