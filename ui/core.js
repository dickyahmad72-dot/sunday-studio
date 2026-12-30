'use strict';
const Studio=(()=>{
const uid=()=>crypto.randomUUID();
const stages=['Ide','Penulisan','Produksi','Editing','Siap tayang','Terbit'];
const platforms=['Facebook Reels','YouTube Shorts','Instagram Reels'];
const defaults={style:"Vertical 9:16. Dark minimalist 2D cut-paper animation. Midnight navy silhouettes, muted teal, ice-blue rim and amber light. Stable matte paper texture. Preserve the episode character design and clear silhouettes.",constraints:"One continuous shot. No text, logos, dialogue, music or photorealism. Ambient sound only.",reference:"Create one 9:16 illustrated master frame. Use Style-C.png as a reference for palette and graphic technique only. Match the new character, central prop and setting described in the first shot.",fallback:"Jika aksi tidak terbaca, pisahkan sebab dan akibat dengan satu potongan pada bunyi kunci."};
const scene=(i=0)=>({name:['Pembuka','Petunjuk','Perubahan','Jeda','Pengungkapan','Penutup'][i]||'Scene '+(i+1),seconds:4,shot:'',note:'',cues:[],uid:uid(),done:false});
const duration=e=>Math.round(e.scenes.reduce((n,s)=>n+Number(s.seconds||0),0)*1000)/1000;
const safeString=a=>typeof a==='string'?a:'';
function normalize(x){
 if(!x||!safeString(x.title).trim()||!Array.isArray(x.scenes)||!x.scenes.length||x.scenes.length>150)throw Error('Butuh judul dan 1–150 scene dalam format episode.json.');
 const str=(k,d='')=>typeof x[k]==='string'?x[k]:d;
 const cleanId=id=>/^[a-z0-9-]{1,64}$/i.test(safeString(id))?id:uid();
 const e={id:cleanId(x.id),num:Number.isSafeInteger(x.num)&&x.num>0?x.num:1,title:x.title,language:str('language','EN').toUpperCase(),style:str('style',defaults.style),constraints:str('constraints',defaults.constraints),reference:str('reference',defaults.reference),caption:str('caption'),test:Number(x.test)||1,fallback:str('fallback',defaults.fallback),stage:stages.includes(x.stage)?x.stage:'Penulisan',platforms:Array.isArray(x.platforms)?platforms.filter(p=>x.platforms.includes(p)):[platforms[0]],date:/^\d{4}-\d\d-\d\d$/.test(str('date'))?str('date'):'',idea:str('idea'),cover:['father','mother','train'].includes(x.cover)?x.cover:'',archived:x.archived===true,updated:Number(x.updated)||0,assets:Array.isArray(x.assets)?x.assets.filter(a=>a&&/^[a-z0-9-]+$/i.test(a.id)&&typeof a.name==='string').map(a=>({id:a.id,name:a.name,type:safeString(a.type),size:Number(a.size)||0,scene:safeString(a.scene)})):[],coverAsset:str('coverAsset'),scenes:x.scenes.map(s=>{
 if(!s||!Array.isArray(s.cues)||s.cues.some(c=>!Array.isArray(c)||c.length!==3||typeof c[2]!=='string'))throw Error('Format cue harus [mulai, selesai, teks].');
 return {uid:cleanId(s.uid),name:safeString(s.name),seconds:Number(s.seconds)||0,shot:safeString(s.shot),note:safeString(s.note),done:s.done===true,cues:s.cues.map(c=>[Number(c[0])||0,Number(c[1])||0,c[2]])}
 })};
 e.seconds=duration(e);return e;
}
const stamp=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(v=>String(v).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0');
const fmt=n=>String(n).padStart(2,'0');
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'episode';
const prompt=(e,s)=>[e.style,s.shot,e.constraints].map(a=>a.trim()).filter(Boolean).join(' ');
function wrap(t){
 const lines=[];for(const w of t.trim().split(/\s+/)){let i=lines.length-1;if(i<0||lines[i].length+w.length+1>37)lines.push(w);else lines[i]+=' '+w}return lines;
}
function pack(e){
 const errors=[],warnings=[],subs=[],vo=[],prompts=[],story=['# '+e.title,e.scenes.length+' adegan • '+duration(e)+' detik • VO '+e.language,'Uji dulu adegan '+fmt(e.test)+'. '+e.fallback];let offset=0;
 for (const [key,label] of Object.entries({title:'Judul',style:'Gaya',constraints:'Batasan',reference:'Referensi',fallback:'Alternatif',caption:'Caption'})) if(!e[key].trim())errors.push(label+' belum diisi.');
 if(!/^[A-Z]{2,3}$/.test(e.language))errors.push('Gunakan kode bahasa 2–3 huruf.');
 if(!(e.test>=1&&e.test<=e.scenes.length&&Number.isInteger(e.test)))errors.push('Pilih adegan uji yang ada.');
 e.scenes.forEach((s,i)=>{
 const name='Scene '+fmt(i+1),len=Math.round(s.seconds*1000),head=fmt(i+1)+'  '+s.name+'  /  '+s.seconds+' detik';
 if(!(len>0&&len<=3600000)||Math.abs(s.seconds*1000-len)>1e-6)errors.push(name+' • periksa durasi (maks. 3 desimal).');
 if(!s.name.trim()||!s.shot.trim()||!s.note.trim())errors.push(name+' • isi nama, arahan visual, dan catatan.');
 let last=0,words=[];
 s.cues.forEach(([a,b,t],j)=>{
 const start=Math.round(a*1000),end=Math.round(b*1000),id=name+' • cue '+(j+1);
 if(!(start>=last&&start<end&&end<=len)||Math.abs(a*1000-start)>1e-6||Math.abs(b*1000-end)>1e-6)errors.push(id+' • periksa durasi, urutan, atau tumpang tindih.');
 const lines=wrap(t);if(!t.trim()||lines.length>2||lines.some(l=>l.length>37))errors.push(id+' • isi teks, maksimal 2 baris × 37 karakter.');
 if(t.length*1000>19*(end-start))warnings.push(id+' • teks perlu dibaca cepat.');
 subs.push((subs.length+1)+'\n'+stamp(offset+start)+' --> '+stamp(offset+end)+'\n'+lines.join('\n'));last=end;words.push(lines.join(' '));
 });
 if(words.length)vo.push(words.join(' '));
 prompts.push(head+'\n\n'+prompt(e,s));story.push('## '+head,stamp(offset)+' – '+stamp(offset+len),s.note,'VO • '+(words.join(' ')||'Tanpa narasi'));offset+=len;
 });
 if(warnings.length)story.push('## Cek sebelum rekaman',...warnings);
 const files={'01-Storyboard.md':story.join('\n\n'),'02-Google-Flow.txt':prompts.join('\n\n\n'),'03-Voiceover.txt':vo.join('\n'),['04-Subtitle-'+e.language+'.srt']:subs.join('\n\n'),'05-Caption.txt':e.caption,'06-Referensi.txt':e.reference};
 Object.keys(files).forEach(k=>{if(files[k])files[k]+='\n'});
 return {errors,warnings,files};
}
return {uid,stages,platforms,defaults,scene,duration,normalize,stamp,fmt,slug,prompt,pack};
})();
if(typeof module!=='undefined')module.exports=Studio;
