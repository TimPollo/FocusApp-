/* Capture labels, local batch analysis and import receipts for FitPlan. */
(function(global){
'use strict';
const PLAN=global.GYM_PLAN;
const FIT_URL='https://timpollo.github.io/Fitness001/';
const PENDING_PREFIX='focus-gym-pending:';
const RECEIPT_PREFIX='fitplan-gym-receipt:';
const SELECT_KEY='focus-gym-selection-v2';
const $=id=>document.getElementById(id);
let running=false,reviewSessions=[],analysisById=new Map(),assignments=new Map(),processed=new Set();
let secondFor='';
let selectedDate='',selectedCode='',selectedSlot='';
const enc=data=>{const a=new TextEncoder().encode(JSON.stringify(data));let str='';for(const byte of a)str+=String.fromCharCode(byte);return btoa(str).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const dec=value=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
const localGet=(k,fallback=null)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??fallback}catch{return fallback}};
const localSet=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const dateNow=()=>dateKey(new Date());
const validDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value);
const weekday=date=>new Date(date+'T12:00:00').getDay()||7;
const defaultDay=date=>PLAN.days.find(d=>d.weekday===weekday(date))?.code||'T1';
const exForId=id=>Object.values(PLAN.exercises).find(e=>e.dbIndex===Number(id));
function slots(code){
 const d=PLAN.days.find(x=>x.code===code);
 return (d?.workout||[]).flatMap(item=>{
  const ex=PLAN.exercises[item.exercise];
  return Array.from({length:item.sets},(_,i)=>({key:ex.dbIndex+':'+(i+1),exerciseId:item.exercise,idx:ex.dbIndex,set:i+1,name:ex.label,unilateral:!!ex.unilateral,optional:!!item.optional}));
 });
}
function slotLabel(s){return 'Satz '+s.set+' · '+s.name+(s.optional?' (optional)':'')}
const options=(code,empty=false)=>(empty?'<option value="">Übung und Satz wählen</option>':'')+slots(code).map(s=>'<option value="'+s.key+'">'+escapeHTML(slotLabel(s))+'</option>').join('');
const dayOptions=()=>PLAN.days.map(d=>'<option value="'+d.code+'">'+escapeHTML(d.code+' · '+d.name+' · '+d.title)+'</option>').join('');
function shiftDay(day,offset){
 const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+offset);return dateKey(d);
}
function saveSelection(){if(!selectedDate||!selectedCode)return;localSet(SELECT_KEY,{savedAt:Date.now(),date:selectedDate,code:selectedCode,slot:selectedSlot,secondFor,side:$('gymSide')?.value||'both'})}
function updateSide(){
 $('slotDisplay').textContent=$('gymSlot').selectedOptions[0]?.textContent||'';
 const sel=slots(selectedCode).find(s=>s.key===selectedSlot),wrap=$('gymSideWrap');
 wrap.hidden=!sel?.unilateral;
 if(!sel?.unilateral)$('gymSide').value='single';
 else if($('gymSide').value==='single')$('gymSide').value='both';
}
function renderRecordingPicker(){
 $('gymDate').value=selectedDate;$('gymDay').innerHTML=dayOptions();$('gymDay').value=selectedCode;
 const day=PLAN.days.find(d=>d.code===selectedCode);$('gymDaySummary').textContent=(day?day.code+' · '+day.title:'Trainingstag')+' · '+selectedDate.slice(8)+'.'+selectedDate.slice(5,7)+'. · ändern';
 $('gymSlot').innerHTML=options(selectedCode);
 if(!slots(selectedCode).some(x=>x.key===selectedSlot))selectedSlot=slots(selectedCode)[0]?.key||'';
 $('gymSlot').value=selectedSlot;updateSide();saveSelection();
}
function updateGymMode(mode){
 $('gymTargetPanel').hidden=mode!=='video';$('gymOpenReview').hidden=mode!=='video';document.body.classList.toggle('gym-mode',mode==='video');
 if(mode==='video'){
  $('sessionCategory').value='Training';
  $('pomodoroEnabled').checked=false;
  if($('sessionTitle').value==='Fokus-Session')$('sessionTitle').value='Gym-Video';
 }
}
function target(){
 if(selectedMode!=='video')return null;
 const s=slots(selectedCode).find(x=>x.key===selectedSlot);
 if(!s)return null;
 return {second:secondFor===selectedSlot,weight:$('gymWeight')?.value.trim()||'',date:selectedDate,code:selectedCode,exerciseId:s.exerciseId,idx:s.idx,set:s.set,side:s.unilateral?($('gymSide').value==='RL'?'both':$('gymSide').value):'single',first:['RL','R'].includes($('gymSide').value)?'R':'L',name:s.name};
}
function onSaved(savedTarget){
 if(!savedTarget)return;
 $('gymReviewPanel').hidden=true;
 $('filmStatus').textContent='Je Satz 5 Sekunden Titel, dann die Aufnahme. Ohne Ton.';
 const list=slots(savedTarget.code),pos=list.findIndex(s=>s.key===savedTarget.idx+':'+savedTarget.set);
 if(pos<0)return;
 // If the user films L and R separately, keep the same set for the other side.
 if(['L','R'].includes(savedTarget.side)&&!savedTarget.second){
  $('gymSide').value=savedTarget.side==='L'?'R':'L';secondFor=selectedSlot;saveSelection();return;
 }
 if(savedTarget.second)$('gymSide').value=savedTarget.side==='R'?'L':'R';secondFor='';
 if(list[pos+1]?.idx!==savedTarget.idx&&$('gymWeight'))$('gymWeight').value='';
 if(pos<list.length-1)selectedSlot=list[pos+1].key;
 renderRecordingPicker();
}
function inferSlot(title,code){
 const norm=String(title||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const set=Number(norm.match(/(?:satz\s*|[_ -]?0)([12])\b/)?.[1]||norm.match(/([12])(?:\.mp4|\.mov|\.webm)?$/)?.[1]||0);
 const rules=[
  [/waden|calf/,'calf-raise-block'],[/rumani|\brdl|kreuzheben/,'barbell-rdl'],[/leg.?curl|beinbeuger/,'unilateral-prone-leg-curl'],
  [/gewichtsgurt|belt.?squat|pendulum/,'belt-squat'],[/beinstrecker|leg.?extension/,'unilateral-leg-extension'],
  [/spider/,'cable-spider-curl'],[/hammer/,'cable-rope-hammer-curl'],[/stretch.?curl|bayesian/,'seated-bayesian-curl'],
  [/crunch/,'kneeling-cable-crunch'],[/reverse.?fly/,'db-reverse-fly']
 ];
 const eid=rules.find(([re])=>re.test(norm))?.[1];
 return eid&&slots(code).find(s=>s.exerciseId===eid&&s.set===(set||1))?.key||'';
}
function formatReps(result){return result?.counts?.length?result.counts.join(' / '):''}
function parseReps(value,side,unilateral){
 const clean=String(value||'').trim();
 if(!/^\d{1,2}(?:\s*[/|,]\s*\d{1,2})?$/.test(clean))return null;
 const nums=clean.split(/[/|,]/).map(Number);
 if(nums.some(n=>n<1||n>50))return null;
 if(unilateral&&side==='both'&&nums.length!==2)return null;
 if((!unilateral||side!=='both')&&nums.length!==1)return null;
 return nums;
}
let reviewToken=0;
function reviewPosition(){
 if($('gymReviewPanel').hidden)return null;
 const cards=[...$('gymReviewList').querySelectorAll('.gym-review-row')].map(card=>({
  id:card.dataset.id,slot:card.querySelector('.gym-assign').value,side:card.querySelector('.gym-side').value,
  checked:card.querySelector('.gym-include').checked,reps:card.querySelector('.gym-reps').value,
  start:card.querySelector('.gym-start').value,end:card.querySelector('.gym-end').value
 }));
 return {date:$('gymReviewDate').value,target:$('gymTargetDate').value,code:$('gymReviewDay').value,night:$('gymNight').checked,cards};
}
async function resumeReview(pos){
 if(!pos||!validDate(pos.date)||!validDate(pos.target)||!PLAN.days.some(d=>d.code===pos.code))return;
 $('gymReviewDate').value=pos.date;$('gymTargetDate').value=pos.target;
 $('gymReviewDay').innerHTML=dayOptions();$('gymReviewDay').value=pos.code;$('gymNight').checked=pos.night;
 for(const row of pos.cards)assignments.set(row.id,{...row,code:pos.code});
 $('gymReviewPanel').hidden=false;
 await loadReview();
 for(const card of $('gymReviewList').querySelectorAll('.gym-review-row')){
  const row=pos.cards.find(r=>r.id===card.dataset.id);
  card.querySelector('.gym-include').checked=!!row?.checked;
  if(row){card.querySelector('.gym-start').value=row.start;card.querySelector('.gym-end').value=row.end}
 }
}
async function loadReview({preferLatest=false,onlyCode=false}={}){
 const token=++reviewToken;
 const all=(await sessionIndex()).filter(s=>s.mode==='video'&&s.status==='complete'&&s.blob&&!s.gymExportedAt);
 if(token!==reviewToken)return;
 if(preferLatest&&!all.some(s=>(s.gymTarget?.date||dateKey(new Date(s.startedAt)))===$('gymReviewDate').value)&&all.length){
  $('gymReviewDate').value=all.map(s=>s.gymTarget?.date||dateKey(new Date(s.startedAt))).sort().at(-1);
  $('gymReviewDay').value=all.find(s=>s.gymTarget?.date===$('gymReviewDate').value)?.gymTarget.code||defaultDay($('gymReviewDate').value);
 }
 const date=$('gymReviewDate').value,code=$('gymReviewDay').value;
 if(preferLatest||onlyCode||!$('gymTargetDate').value)$('gymTargetDate').value=date;
 reviewSessions=all.filter(s=>{
  if(onlyCode&&s.gymTarget?.code&&s.gymTarget.code!==code)return false;
  const day=s.gymTarget?.date||dateKey(new Date(s.startedAt));
  return day===date||(!onlyCode&&$('gymNight').checked&&day===shiftDay(date,1)&&new Date(s.startedAt).getHours()<5);
 }).sort((a,b)=>a.startedAt-b.startedAt);
 const list=$('gymReviewList');list.replaceChildren();
 for(const session of reviewSessions){
  const card=document.createElement('div');card.className='gym-review-row';
  const original=session.gymTarget;
  const stored=original&&slots(code).some(x=>x.idx===original.idx&&x.set===original.set)?original:null;
  const previousAssignment=assignments.get(session.id);
  const old=previousAssignment?.code===code?previousAssignment:null;
  const selected=old?.slot|| (stored?stored.idx+':'+stored.set:original?'':inferSlot(session.title,code));
  const result=analysisById.get(session.id)||session.gymAnalysis||null;
  card.dataset.id=session.id;
  card.innerHTML=`<label class="gym-review-check"><input type="checkbox" class="gym-include" checked> ${escapeHTML(session.title)} · ${formatTime(session.durationMs||0)}</label>
  <div class="field"><label>Übung / Satz</label><select class="gym-assign" aria-label="Übung für ${escapeHTML(session.title)}">${options(code,true)}</select></div>
  <div class="field-grid"><label class="field gym-side-field"><span>SEITE</span><select class="gym-side"><option value="both">Beide nacheinander</option><option value="L">Links</option><option value="R">Rechts</option><option value="single">Ein Satz / beidbeinig</option></select></label><label class="field"><span>WIEDERHOLUNGEN</span><input class="gym-reps" type="text" inputmode="decimal" placeholder="z. B. 10 oder 10 / 9"></label></div>
  <details class="gym-trim"><summary>Analysezeitraum (optional)</summary><div class="field-grid"><label class="field"><span>START (SEK.)</span><input class="gym-start" type="number" min="0" step=".1" value="0"></label><label class="field"><span>ENDE (SEK.)</span><input class="gym-end" type="number" min="0" step=".1" placeholder="automatisch"></label></div></details>
  <div class="gym-assess" role="status"></div><label class="gym-review-check gym-confirm" hidden><input type="checkbox" class="gym-approved"> Schätzung / Ausführung geprüft</label>
  <button type="button" class="quiet-button gym-analyze-one">Dieses Video analysieren</button>`;
  card.querySelector('.gym-assign').value=selected||'';
  const found=slots(code).find(s=>s.key===selected);
  card.querySelector('.gym-side').value=old?.side||stored?.side||(found?.unilateral?'both':'single');
  card.querySelector('.gym-side-field').hidden=!found?.unilateral;
  card.querySelector('.gym-reps').value=old?.reps||(found?.unilateral?'':formatReps(result));
  if(found?.unilateral)card.querySelector('.gym-reps').placeholder='Selbst zählen · L / R';
  // A result is valid only for its originally assigned exercise and selected side.
  if(result&&result.code===code&&result.slot===selected&&result.side===card.querySelector('.gym-side').value)showResult(card,result);
  const change=()=>{
   const value=card.querySelector('.gym-assign').value;
   const slot=slots(code).find(s=>s.key===value);
   card.querySelector('.gym-side-field').hidden=!slot?.unilateral;
   if(!slot?.unilateral)card.querySelector('.gym-side').value='single';
   else if(card.querySelector('.gym-side').value==='single')card.querySelector('.gym-side').value='both';
   analysisById.delete(session.id);card.querySelector('.gym-assess').textContent='Noch nicht für diese Zuordnung analysiert.';card.querySelector('.gym-reps').value='';
   card.querySelector('.gym-confirm').hidden=false;card.querySelector('.gym-approved').checked=false;
   saveAssignment(card,code);
  };
  card.querySelector('.gym-assign').addEventListener('change',change);
  card.querySelector('.gym-side').addEventListener('change',change);
  card.querySelector('.gym-reps').addEventListener('input',()=>{
   card.querySelector('.gym-confirm').hidden=false;
   card.querySelector('.gym-approved').checked=false;saveAssignment(card,code);
  });
  card.querySelector('.gym-analyze-one').onclick=()=>runAnalysis([card]);
  list.append(card);
 }
 if(!reviewSessions.length)list.innerHTML='<p class="helper">An diesem Aufnahmedatum gibt es keine Gym-Clips. Du kannst Videos über die Dateiauswahl hinzufügen.</p>';
 $('gymReviewCount').textContent=reviewSessions.length+' Videos';
}
function saveAssignment(card,code){
 assignments.set(card.dataset.id,{code,slot:card.querySelector('.gym-assign').value,side:card.querySelector('.gym-side').value,reps:card.querySelector('.gym-reps').value});
}
function showResult(card,result){
 const assess=card.querySelector('.gym-assess');
 assess.replaceChildren();
 const head=document.createElement('b');
 head.textContent=result.side!=='single'?'Links und rechts selbst zählen':result.confidence==='hoch'?'Schätzung · gute Erkennung':result.confidence==='prüfen'?'Schätzung · prüfen':'Nicht eindeutig erkannt';
 assess.append(head);
 if(result.ranges?.length){const span=document.createElement('p');span.textContent='Erkannte Bewegungsphasen: '+result.ranges.map(r=>r[0]+'–'+r[1]+' s').join(' / ');assess.append(span)}
 for(const note of result.notes||[]){const node=document.createElement('p');node.textContent=note;assess.append(node)}
 const confirm=card.querySelector('.gym-confirm');
 confirm.hidden=false;card.querySelector('.gym-approved').checked=result.confidence==='hoch'&&result.source==='pose'&&result.counts.length>0;
}
async function runAnalysis(cards){
 if(running||finishing||cutting)return;
 running=true;
 $('gymAnalyzeAll').disabled=true;$('gymTransfer').disabled=true;
 let wake=null;try{wake=await navigator.wakeLock?.request('screen')}catch{}
 try{
  for(const [index,card] of cards.entries()){
   const session=reviewSessions.find(s=>s.id===card.dataset.id),key=card.querySelector('.gym-assign').value,code=$('gymReviewDay').value,slot=slots(code).find(s=>s.key===key);
   if(!session||!slot){card.querySelector('.gym-assess').textContent='Bitte zuerst Übung/Satz zuordnen.';continue}
   const side=slot.unilateral?card.querySelector('.gym-side').value:'single';
   const output=card.querySelector('.gym-assess');
   card.querySelector('.gym-analyze-one').disabled=true;
   try{
    $('gymReviewStatus').textContent=`Video ${index+1} von ${cards.length} · Modell / Analyse läuft lokal …`;
    const from=Number(card.querySelector('.gym-start').value)||0,end=Number(card.querySelector('.gym-end').value)||undefined;
    const analysis=await GymAnalysis.analyze((await dbGet('sessions',session.id)).blob,slot.exerciseId,{side,start:from,end,onProgress:(p,again)=>{output.textContent=(again?'Kontrollzählung · ':'Analysiere lokal · ')+Math.round(p*100)+' %';}});
    const result={...analysis,slot:key,code,side};
    analysisById.set(session.id,result);
    if(!slot.unilateral)card.querySelector('.gym-reps').value=formatReps(result);
    showResult(card,result);saveAssignment(card,code);
    const saved=await dbGet('sessions',session.id);
    if(saved?.blob){saved.gymAnalysis=result;await dbPut('sessions',saved)}
   }catch(error){output.textContent='Analyse nicht möglich: '+(error.message||error)+'. Video bleibt erhalten; Wiederholungen kannst du ergänzen.';card.querySelector('.gym-confirm').hidden=false;card.querySelector('.gym-approved').checked=false}
   finally{card.querySelector('.gym-analyze-one').disabled=false}
  }
  $('gymReviewStatus').textContent='Analyse beendet. Prüfe unsichere Ergebnisse, dann übertragen.';
 }finally{if(wake)try{await wake.release()}catch{}running=false;$('gymAnalyzeAll').disabled=false;$('gymTransfer').disabled=false}
}
function autoAssign(){
 const code=$('gymReviewDay').value,list=slots(code).filter(s=>!s.optional),cards=[...$('gymReviewList').querySelectorAll('.gym-review-row')],used=new Set();
 for(const card of cards){const v=card.querySelector('.gym-assign').value;if(v)used.add(v)}
 for(const card of cards){
  const select=card.querySelector('.gym-assign');
  if(select.value)continue;
  const next=list.find(slot=>!used.has(slot.key));
  if(!next)break;
  select.value=next.key;used.add(next.key);select.dispatchEvent(new Event('change'));
 }
}
async function importFiles(files){
 if(!files?.length)return;
 const date=$('gymReviewDate').value,code=$('gymReviewDay').value;
 let count=0;
 for(const f of files){
  if(!f.type.startsWith('video/')&&!/\.(mp4|mov|webm|m4v)$/i.test(f.name))continue;
  const key=inferSlot(f.name,code),slot=slots(code).find(s=>s.key===key);
  const session={id:makeId(),title:f.name.replace(/\.[^.]+$/,''),category:'Training',mode:'video',startedAt:new Date(date+'T12:00:00').getTime()+count,durationMs:0,status:'complete',mediaType:'video',mime:f.type||'video/mp4',blob:f,thumbnail:null,completedAt:Date.now(),gymTarget:slot?{date,code,exerciseId:slot.exerciseId,idx:slot.idx,set:slot.set,side:slot.unilateral?'both':'single',name:slot.name}:{date,code}};
  await dbPut('sessions',session);count++;
 }
 $('gymReviewStatus').textContent=count+' Videos lokal hinzugefügt.';
 await renderLibrary();await loadReview();
}
async function makeBatch(){
 if(running||finishing||cutting)return;
 const code=$('gymReviewDay').value,date=$('gymTargetDate').value;
 if(!validDate(date))throw new Error('Datum fehlt.');
 const cards=[...$('gymReviewList').querySelectorAll('.gym-review-row')].filter(c=>c.querySelector('.gym-include').checked);
 if(!cards.length)throw new Error('Keine Videos ausgewählt.');
 const entries=[],seen=new Set();
 for(const card of cards){
  const slot=slots(code).find(s=>s.key===card.querySelector('.gym-assign').value);
  if(!slot)throw new Error('Bitte alle ausgewählten Clips einer Übung und einem Satz zuordnen.');
  const side=slot.unilateral?card.querySelector('.gym-side').value:'single',counts=parseReps(card.querySelector('.gym-reps').value,side,slot.unilateral);
  if(!counts)throw new Error(slotLabel(slot)+': bitte Wiederholungen eingeben (für beide Seiten z. B. 10 / 9).');
  
  const sideKeys=side==='both'?['L','R']:[side];
  for(const k of sideKeys){const key=slot.key+':'+k;if(seen.has(key))throw new Error(slotLabel(slot)+': dieselbe Seite wurde mehrfach zugeordnet.');seen.add(key)}
  const result=analysisById.get(card.dataset.id)||reviewSessions.find(s=>s.id===card.dataset.id)?.gymAnalysis;
  const analysis=result?.slot===slot.key&&result.side===side?result:null;
  if(!card.querySelector('.gym-approved').checked&&!card.querySelector('.gym-confirm').hidden)
   throw Error(slotLabel(slot)+': bitte unsichere Schätzung prüfen und bestätigen.');
  entries.push({first:reviewSessions.find(s=>s.id===card.dataset.id)?.gymTarget?.first,i:card.dataset.id,w:reviewSessions.find(s=>s.id===card.dataset.id&&s.gymTarget?.idx===slot.idx)?.gymTarget?.weight||'',e:slot.idx,s:slot.set,side,r:counts,q:analysis?.confidence||'manuell',src:analysis?.source||'manual',n:analysis?.notes||['Wiederholungen manuell bestätigt; keine automatische Technikbewertung.'],t:analysis?.cadence??null,rom:!!analysis?.shorter,m:analysis?.movement??null,corrected:!!analysis&&formatReps(analysis)!==counts.join(' / ')});
 }
 const id=makeId(),batch={v:1,id,date,code,entries};
 localSet(PENDING_PREFIX+id,{ids:entries.map(x=>x.i),createdAt:Date.now()});
 await Promise.all(entries.map(async e=>{const s=await dbGet('sessions',e.i);if(s?.blob){s.gymPending=id;await dbPut('sessions',s)}}));
 // A fragment travels between standalone app containers without uploading videos.
 // Keep a downloadable JSON if the browser blocks navigation or storage is isolated.
 const data=enc(batch);
 $('gymTransferStatus').innerHTML='';
 const next=document.createElement('a');next.className='primary-button gym-link';next.href=FIT_URL+'#gym-import='+data;next.textContent='In FitPlan übernehmen ›';
 $('gymTransferStatus').append(next);
 const copy=document.createElement('button');copy.className='quiet-button gym-link';copy.type='button';copy.textContent='Alle Ergebnisse kopieren';copy.onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(batch));showToast('Kopiert. Jetzt in ProteinMilch auf Einfügen tippen.')}catch{showToast('Kopieren nicht verfügbar – Ergebnisdatei verwenden.')}};
 $('gymTransferStatus').append(copy);
 const jsonLink=document.createElement('a');jsonLink.className='quiet-button gym-link';jsonLink.textContent='Ergebnisdatei als Alternative speichern';jsonLink.href=URL.createObjectURL(new Blob([JSON.stringify(batch)],{type:'application/json'}));jsonLink.download='FitPlan-Gym-'+date+'.json';$('gymTransferStatus').append(jsonLink);
 $('gymTransferStatus').append(document.createTextNode(' Die Originalvideos bleiben lokal, bis FitPlan das Speichern bestätigt.'));
}
async function exportBundle(){
 if(running)throw Error('Bitte warte bis die Analyse fertig ist.');
 const code=$('gymReviewDay').value,date=$('gymTargetDate').value,id=makeId();
 if(!validDate(date))throw Error('Zieldatum wählen.');
 const cards=[...$('gymReviewList').querySelectorAll('.gym-review-row')].filter(c=>c.querySelector('.gym-include').checked);
 if(!cards.length)throw Error('Keine Videos ausgewählt.');
 const entries=[],blobs=[],seen=new Set();
 for(const c of cards){
  const slot=slots(code).find(s=>s.key===c.querySelector('.gym-assign').value),session=await dbGet('sessions',c.dataset.id);
  if(!slot||!session?.blob)throw Error('Bitte alle Videos einem Satz zuordnen.');
  const side=slot.unilateral?c.querySelector('.gym-side').value:'single';
  for(const key of side==='both'?['L','R']:[side]){if(seen.has(slot.key+':'+key))throw Error('Doppelte Satzzuordnung.');seen.add(slot.key+':'+key)}
  entries.push({first:session.gymTarget?.first,i:session.id,e:slot.idx,s:slot.set,side,size:session.blob.size,mime:session.blob.type||session.mime||'video/mp4',start:Number(c.querySelector('.gym-start').value)||0,end:Number(c.querySelector('.gym-end').value)||null});blobs.push(session.blob);
  session.gymPending=id;await dbPut('sessions',session);
 }
 const manifest=new TextEncoder().encode(JSON.stringify({v:1,id,date,code,entries}));
 const header=new Uint8Array(12);header.set(new TextEncoder().encode('FOCUSGYM'));new DataView(header.buffer).setUint32(8,manifest.length,true);
 const bundle=new Blob([header,manifest,...blobs],{type:'application/octet-stream'});
 localSet(PENDING_PREFIX+id,{ids:entries.map(x=>x.i),createdAt:Date.now()});
 const url=URL.createObjectURL(bundle),link=document.createElement('a');link.href=url;link.download='Training-'+date+'.focusgym';link.click();setTimeout(()=>URL.revokeObjectURL(url),120000);
 showToast('Session-Datei bereit. In ProteinMilch öffnen und analysieren.',6000);
}
async function deleteSessionVideos(){
 if(running)throw Error('Bitte warte bis die Analyse fertig ist.');
 const marked=new Set([...$('gymReviewList').querySelectorAll('.gym-review-row')].filter(c=>c.querySelector('.gym-include').checked).map(c=>c.dataset.id));
 const sessions=reviewSessions.filter(s=>s.blob&&marked.has(s.id));
 if(!sessions.length)return;
 if(!confirm(sessions.length+' markierte Videos endgültig aus Focus löschen? Stelle sicher, dass du die Session-Datei gespeichert oder die Ergebnisse importiert hast.'))return;
 for(const s of sessions)await fullyDeleteSession(s.id);
 await renderLibrary();await renderStats();await updateStorage();await loadReview();showToast(sessions.length+' Videos gelöscht.');
}
async function consumeReceipt(receipt){
 if(!receipt||typeof receipt.id!=='string'||!Array.isArray(receipt.ids) )return;
 const pending=localGet(PENDING_PREFIX+receipt.id);
 if(!pending)return;
 const acknowledged=new Set(receipt.ids.filter(id=>pending.ids.includes(id)));
 if(!acknowledged.size||acknowledged.size!==pending.ids.length)return;
 const receiptKey=receipt.id+':'+[...acknowledged].sort().join(',');if(processed.has(receiptKey))return;processed.add(receiptKey);
 let count=0;
 try{
  await releaseSession({id:receipt.id,entries:[...acknowledged].map(i=>({i}))},true);
  count=acknowledged.size;
  localStorage.removeItem(PENDING_PREFIX+receipt.id);
  localStorage.removeItem(RECEIPT_PREFIX+receipt.id);
  if(count){showToast(count+' Videos nach bestätigter FitPlan-Speicherung freigegeben.');await renderLibrary();await renderStats();await updateStorage();if(!$('gymReviewPanel').hidden)await loadReview()}
 }catch(e){processed.delete(receiptKey);showToast('Videos konnten nicht freigegeben werden: '+e.message)}
}
async function checkReceipts(){
 if(location.hash.startsWith('#gym-ack=')){
  try{const receipt=dec(location.hash.slice(9));await consumeReceipt(receipt);history.replaceState(null,'',location.pathname+location.search)}catch{}
 }
 for(let i=localStorage.length-1;i>=0;i--){
  const k=localStorage.key(i);if(k?.startsWith(RECEIPT_PREFIX))await consumeReceipt(localGet(k));
 }
}
async function openReview(){
 await switchTab('library');
 $('gymReviewPanel').hidden=false;
 $('gymReviewDate').value=selectedDate;
 $('gymReviewDay').innerHTML=dayOptions();$('gymReviewDay').value=selectedCode;
 await loadReview({preferLatest:true});$('gymReviewPanel').scrollIntoView({block:'start',behavior:'smooth'});
}
const RESUME='focus-gym-auto-v6';
let finishing=false;
async function syncPlan(batch){
 const frame=document.createElement('iframe');
 frame.hidden=true;frame.title='Trainingsplan speichern';
 let timer;
 try{
  await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(Error('FitPlan nicht erreichbar.')),30000);
   frame.onload=resolve;frame.onerror=()=>reject(Error('FitPlan offline.'));
   frame.src=FIT_URL+'?focus-sync=1';document.body.append(frame);
  });
  const api=frame.contentWindow;
  if(!api.FitGym?.saveSession)throw Error('FitPlan aktualisieren.');
  if(!await api.fitReady){
   const link=document.createElement('a');link.href=FIT_URL+'?focus-login=1';
   link.className='primary-button';link.textContent='Einmalig in FitPlan anmelden';
   $('gymTransferStatus').replaceChildren(link);
   throw Error('Bitte FitPlan in diesem Fenster verbinden.');
  }
  const receipt=await api.FitGym.saveSession(batch);
  if(receipt?.id!==batch.id||receipt.ids.length!==batch.entries.length||batch.entries.some(e=>!receipt.ids.includes(e.i)))
    throw Error('FitPlan hat nicht alle Sätze bestätigt.');
  return receipt;
 }finally{clearTimeout(timer);frame.remove()}
}
async function releaseSession(batch,manual=false){
 const db=await openDB();
 await new Promise((resolve,reject)=>{
  const tx=db.transaction(['sessions','chunks','frames'],'readwrite');
  tx.oncomplete=resolve;tx.onabort=()=>reject(Error('Lokale Löschung ausstehend.'));
  const sessions=tx.objectStore('sessions');
  for(const entry of batch.entries){
   const req=sessions.get(entry.i);
   req.onsuccess=()=>{
    const s=req.result;
    if(!s?.blob||(manual?s.gymPending!==batch.id:(s.gymAuto!==batch.id||s.gymTarget?.date!==batch.date||s.gymTarget?.code!==batch.code))){tx.abort();return}
    s.blob=null;s.thumbnail=null;s.mediaType='analysed';s.gymExportedAt=Date.now();s.gymAuto=null;s.gymPending=null;
    sessions.put(s);
    for(const name of ['chunks','frames']){
     const store=tx.objectStore(name),keys=store.index('sid').getAllKeys(entry.i);
     keys.onsuccess=()=>keys.result.forEach(key=>store.delete(key));
    }
   };
  }
 });
}
async function finishTraining(resume=null){
 if(finishing||running||busy)return;
 finishing=true;
 const status=$('gymReviewStatus'),button=$('gymOpenReview');
 let wake;
 try{
  if(active){if(active.mode!=='video'||!await stopSession())throw Error('Letzter Satz noch nicht gespeichert.')}
  button.disabled=true;
  $('gymReviewPanel').inert=true;
  const date=resume?.date||selectedDate,code=resume?.code||selectedCode;
  const all=await sessionIndex();
  const clips=all.filter(s=>s.mode==='video'&&s.gymTarget?.date===date&&s.gymTarget?.code===code&&!s.gymExportedAt&&(!resume||resume.ids.includes(s.id)));
  if(!clips.length){if(resume)localStorage.removeItem(RESUME);else await openReview();return}
  await switchTab('library');
  $('gymReviewPanel').hidden=false;$('gymReviewDate').value=date;$('gymReviewDay').innerHTML=dayOptions();$('gymReviewDay').value=code;
  await loadReview({onlyCode:true});status.scrollIntoView({block:'center'});
  if(clips.some(s=>s.status!=='complete'||!s.blob)||resume&&resume.ids.length!==clips.length)throw Error('Aufnahme unvollständig. Bitte Sessions prüfen.');
  if(clips.some(s=>s.gymPending))throw Error('Manueller Import offen. Bitte zuerst die Bestätigung in FitPlan prüfen.');
  const id=resume?.id||makeId(),ids=clips.map(c=>c.id);
  localSet(RESUME,{date,code,id,ids});
  try{wake=await navigator.wakeLock?.request('screen')}catch{}
  const entries=[],issues=[];
  for(const [i,s] of clips.entries()){
   const t=s.gymTarget,ex=PLAN.exercises[t.exerciseId];
   status.textContent='Video '+(i+1)+' von '+clips.length+' · Analyse auf diesem Gerät …';
   try{
    if(!ex||ex.dbIndex!==t.idx)throw Error('Zuordnung prüfen.');
    const current=await dbGet('sessions',s.id);
    if(!current?.blob)throw Error('Video nicht verfügbar.');
    const a=resume&&s.gymAuto===id&&s.gymAnalysis?s.gymAnalysis:await GymAnalysis.analyze(current.blob,t.exerciseId,{side:t.side});
    const result={...a,slot:t.idx+':'+t.set,side:t.side,code};
    s.gymAnalysis=result;s.gymAuto=id;analysisById.set(s.id,result);
    await dbPut('sessions',{...current,gymAnalysis:result,gymAuto:id});
    if(ex.unilateral)throw Error('Links und rechts selbst zählen. Film kopieren und in Proteinplan eintragen.');
    if(a.source!=='pose'||a.confidence!=='hoch'||!parseReps(formatReps(a),t.side,ex.unilateral))throw Error('Erkennung prüfen.');
    const quality=a.shorter||a.movement>18||a.cadence<1.2?'Ausführung prüfen':'Gleichmäßiger Bewegungsverlauf';
    entries.push({i:s.id,e:t.idx,s:t.set,side:t.side,r:a.counts,q:a.confidence,src:a.source,
     n:[quality,ex.cues[1],...(a.notes||[]).slice(0,2)],t:a.cadence,rom:!!a.shorter,m:a.movement,w:t.weight||''});
   }catch(e){issues.push(s.title+' · '+e.message)}
  }
  await loadReview();
  if(issues.length){localStorage.removeItem(RESUME);throw Error(issues.join(' / '))}
  const batch={v:1,id,date,code,entries};
  status.textContent='Speichere und prüfe alle Sätze in FitPlan …';
  await syncPlan(batch);
  await releaseSession(batch);
  localStorage.removeItem(RESUME);
  $('gymTransferStatus').replaceChildren();
  analysisById.clear();await loadReview();await renderLibrary();await renderStats();await updateStorage();
  status.textContent=entries.length+' Videos ausgewertet · in FitPlan gespeichert · Videos gelöscht.';
  showToast(status.textContent);
 }catch(e){status.textContent=e.message+' · Keine automatische Löschung ohne Bestätigung.';showToast(status.textContent,7000)}
 finally{if(wake)try{await wake.release()}catch{}finishing=false;button.disabled=false;$('gymReviewPanel').inert=false}
}
let cutting=false,filmSources=[],filmCache=null;
async function copyFilm(){
 if(running||finishing||cutting||active||busy)return;
 const status=$('filmStatus');
 cutting=true;
 $('copyFilm').disabled=true;
 let lock;
 try{
  if(!window.webkit?.messageHandlers?.focusFilm)throw Error('Für den MP4-Schnitt die installierte iPhone-App FocusFrame öffnen. Im Browser kannst du die Session-Datei übertragen.');
  try{lock=await navigator.wakeLock?.request('screen')}catch{}
  if($('gymReviewPanel').hidden){
   const all=(await sessionIndex()).filter(s=>s.mode==='video'&&s.status==='complete'&&s.blob&&!s.gymExportedAt).sort((a,b)=>a.startedAt-b.startedAt);
   const last=all.at(-1);
   if(!last)throw Error('Keine abgeschlossenen Gym-Videos vorhanden.');
   $('gymReviewDate').value=last.gymTarget?.date||dateKey(new Date(last.startedAt));
   $('gymReviewDay').innerHTML=dayOptions();
   $('gymReviewDay').value=last.gymTarget?.code||defaultDay($('gymReviewDate').value);
   await loadReview({onlyCode:true});
  }
  const date=$('gymTargetDate').value,code=$('gymReviewDay').value;
  const cards=[...$('gymReviewList').querySelectorAll('.gym-review-row')].filter(c=>c.querySelector('.gym-include').checked);
  if(!cards.length||!validDate(date))throw Error('Training und Videos auswählen.');
  const batch={v:1,film:true,id:makeId(),date,code,entries:[]},seen=new Set(),clips=[];
  for(const card of cards){
   const s=reviewSessions.find(x=>x.id===card.dataset.id);
   const slot=slots(code).find(x=>x.key===card.querySelector('.gym-assign').value);
   if(!slot||!s?.blob?.size)throw Error('Unter „Training wählen“ alle Clips einem Satz zuordnen.');
   const side=slot.unilateral?card.querySelector('.gym-side').value:'single';
   if(slot.unilateral&&side==='single')throw Error('Bitte Seite auswählen.');
   for(const k of side==='both'?['L','R']:[side]){
    if(seen.has(slot.key+k))throw Error('Doppelt zugeordnet. '+slotLabel(slot)+' unter „Training wählen“ prüfen.');
    seen.add(slot.key+k);
   }
   filmSources.push(s.id);
   clips.push({title:slot.name,set:'Satz '+slot.set+({L:' · Links',R:' · Rechts',both:s.gymTarget?.first==='R'?' · Rechts zuerst':' · Links zuerst'}[side]||''),size:s.blob.size});
   batch.entries.push({first:s.gymTarget?.first||(side==='R'?'R':'L'),i:s.id,e:slot.idx,s:slot.set,side,w:s.gymTarget?.idx===slot.idx?s.gymTarget.weight||'':''});
  }
  busy=true;
  $('libraryList').inert=true;
  $('gymReviewPanel').inert=true;
  for(const [index,e] of batch.entries.entries()){
   const msg='Analyse '+(index+1)+' / '+cards.length+' · '+clips[index].title;
   status.textContent=msg;
   const card=cards[index],slot=slots(code).find(x=>x.idx===e.e);
   let a;
   try{
    a=await GymAnalysis.analyze((await dbGet('sessions',e.i)).blob,slot.exerciseId,{side:e.side,start:Number(card.querySelector('.gym-start').value)||0,end:Number(card.querySelector('.gym-end').value)||undefined,onProgress:(p,again)=>status.textContent=(again?'Kontrollzählung '+(index+1)+' / '+cards.length:msg)+' · '+Math.round(p*100)+' %'});
   }catch{a={notes:['Video nicht zuverlässig auswertbar. Wiederholungen eintragen.']}}
   const count=slot.unilateral?null:parseReps(formatReps(a),e.side,false);
   Object.assign(e,{r:count||Array(e.side==='both'?2:1).fill(null),q:count?a.confidence:'unzureichend',src:a.source||'manual',n:[...(a.notes||[]),PLAN.exercises[slot.exerciseId]?.cues?.[1]].filter(Boolean),t:a.cadence,rom:!!a.shorter,m:a.movement});
  }
  status.textContent='Trainingsvideo wird geschnitten. FocusFrame geöffnet lassen …';
  await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('Schnitt ohne Rückmeldung. Aufnahmen bleiben erhalten.')),Math.max(30*60*1000,reviewSessions.reduce((total,s)=>total+(Number(s.durationMs)||0),0)*2));
   global.filmDone=error=>{clearTimeout(timeout);error?reject(Error(error)):resolve()};
   window.webkit.messageHandlers.focusFilm.postMessage({clips,text:JSON.stringify(batch)});
  });
  status.textContent=clips.length+' Aufnahmen vom '+date.split('-').reverse().join('.')+' kopiert. Innerhalb einer Stunde in Proteinplan „Training einfügen“ wählen.';
 }catch(error){status.textContent=error.message}
 finally{filmCache=null;filmSources=[];global.filmDone=null;$('libraryList').inert=false;busy=false;cutting=false;$('gymReviewPanel').inert=false;$('copyFilm').disabled=false;if(lock)await lock.release().catch(()=>{})}
}
async function filmChunk(index,offset){
 if(!filmCache||filmCache.id!==filmSources[index]){
  filmCache=null;
  filmCache=await dbGet('sessions',filmSources[index]);
 }
 const bytes=new Uint8Array(await filmCache.blob.slice(offset,offset+384*1024).arrayBuffer());
 let binary='';
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(binary);
}
async function eraseHistory(){
 if(active||busy||running||finishing||cutting)return;
 busy=true;
 try{
  const db=await openDB();
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(['sessions','chunks','frames'],'readwrite');
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Löschen fehlgeschlagen.'));
   for(const store of ['sessions','chunks','frames'])tx.objectStore(store).clear();
  });
  reviewSessions=[];analysisById.clear();assignments.clear();
  localStorage.removeItem(RESUME);localStorage.removeItem(SELECT_KEY);
  secondFor='';selectedSlot='';$('gymWeight').value='';$('gymSide').value='both';renderRecordingPicker();
  $('gymReviewPanel').hidden=true;$('gymReviewList').replaceChildren();$('gymTransferStatus').replaceChildren();
  $('filmStatus').textContent='Aufnahmen gelöscht. Dein Trainingsplan bleibt erhalten.';
  await renderLibrary();await renderStats();await updateStorage();
 }catch(e){showToast(e.message)}finally{busy=false}
}

function initialize(){
 $('copyFilm').onclick=copyFilm;
 $('clearHistory').onclick=()=>{if(!busy&&!running&&!finishing&&!cutting){$('clearConfirm').returnValue='';$('clearConfirm').showModal()}};
 $('clearConfirm').onclose=()=>{if($('clearConfirm').returnValue==='erase')eraseHistory()};
 const saved=localGet(SELECT_KEY,{});selectedDate=validDate(saved.date)&&(saved.date===dateNow()||Date.now()-saved.savedAt<6*3600000)?saved.date:dateNow();
 selectedCode=saved.date===selectedDate&&PLAN.days.some(d=>d.code===saved.code)?saved.code:defaultDay(selectedDate);
 selectedSlot=saved.date===selectedDate?saved.slot:'';
 secondFor=saved.date===selectedDate?saved.secondFor||'':''; $('gymSide').value=saved.date===selectedDate?saved.side||'both':'both';
 renderRecordingPicker();
 $('gymYesterday').onclick=()=>{$('gymDate').value=shiftDay(dateNow(),-1);$('gymDate').dispatchEvent(new Event('change'))};
 $('gymPrevious').onclick=()=>{$('gymTargetDate').value=shiftDay($('gymReviewDate').value,-1);$('gymTargetDate').dispatchEvent(new Event('change'))};
 $('gymNight').onchange=()=>loadReview().catch(e=>showToast(e.message));
 $('gymTargetDate').onchange=()=>{
  const day=$('gymTargetDate').value;
  if(!validDate(day))return;
  const plan=PLAN.days.find(d=>d.weekday===weekday(day));
  if(plan&&plan.code!==$('gymReviewDay').value){$('gymReviewDay').value=plan.code;$('gymReviewDay').dispatchEvent(new Event('change'))}
 };
 $('gymDate').addEventListener('change',e=>{if($('gymWeight'))$('gymWeight').value='';selectedDate=e.target.value||dateNow();selectedCode=defaultDay(selectedDate);secondFor='';selectedSlot='';renderRecordingPicker()});
 $('gymDay').addEventListener('change',e=>{if($('gymWeight'))$('gymWeight').value='';selectedCode=e.target.value;secondFor='';selectedSlot='';renderRecordingPicker()});
 $('gymSlot').addEventListener('change',e=>{if($('gymWeight'))$('gymWeight').value='';secondFor='';selectedSlot=e.target.value;updateSide();saveSelection()});
 $('gymSide').addEventListener('change',()=>{secondFor='';saveSelection()});
 $('gymOpenReview').addEventListener('click',()=>finishTraining());
 const resume=localGet(RESUME);if(resume)setTimeout(()=>finishTraining(resume),500);
 $('gymLibraryReview').addEventListener('click',()=>openReview().catch(e=>showToast(e.message)));
 $('gymReviewDate').addEventListener('change',()=>{$('gymTargetDate').value=$('gymReviewDate').value;$('gymReviewDay').value=defaultDay($('gymReviewDate').value);loadReview().catch(e=>showToast(e.message))});
 $('gymReviewDay').addEventListener('change',()=>loadReview().catch(e=>showToast(e.message)));
 $('gymReviewAssign').onclick=autoAssign;
 $('gymFiles').addEventListener('change',e=>importFiles([...e.target.files]).catch(err=>showToast(err.message)).finally(()=>e.target.value=''));
 $('gymAnalyzeAll').onclick=()=>runAnalysis([...$('gymReviewList').querySelectorAll('.gym-review-row')].filter(c=>c.querySelector('.gym-include').checked));
 $('gymTransfer').onclick=async()=>{try{const cards=[...$('gymReviewList').querySelectorAll('.gym-review-row')].filter(c=>c.querySelector('.gym-include').checked&&!parseReps(c.querySelector('.gym-reps').value,c.querySelector('.gym-side').value,slots($('gymReviewDay').value).find(s=>s.key===c.querySelector('.gym-assign').value)?.unilateral));if(cards.length)await runAnalysis(cards);await makeBatch()}catch(e){showToast(e.message,6500)}};
 $('gymBundle').onclick=()=>exportBundle().catch(e=>showToast(e.message,6500));
 $('gymDeleteAll').onclick=()=>deleteSessionVideos().catch(e=>showToast(e.message));
 $('gymNativeCapture').onchange=async e=>{try{await openReview();$('gymTargetDate').value=selectedDate;$('gymReviewDate').value=selectedDate;$('gymReviewDay').value=selectedCode;await importFiles([...e.target.files]);}catch(err){showToast(err.message)}finally{e.target.value=''}};
 window.addEventListener('storage',e=>{if(e.key?.startsWith(RECEIPT_PREFIX))checkReceipts()});
 window.addEventListener('hashchange',checkReceipts);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkReceipts()});
 checkReceipts().catch(()=>{});
}
global.FocusGym={reviewPosition,resumeReview,copyFilm,filmChunk,syncPlan,finishTraining,initialize,updateGymMode,target,onSaved,openReview,checkReceipts};
})(window);
