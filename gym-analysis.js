/*
 * Local video analysis. Pose Landmarker runs on the browser using a public
 * pinned model. No recording, image, or metadata is sent to the model host.
 * Rep estimates are advisory and may be corrected before saving.
 */
(function(global){
'use strict';
const MODEL_VERSION='0.10.21';
const MODEL_BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@'+MODEL_VERSION;
const MODEL_FILE='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const quantile=(values,q)=>{
  if(!values.length)return NaN;
  const a=[...values].sort((x,y)=>x-y),p=(a.length-1)*q,i=Math.floor(p);
  return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(p-i);
};
const median=a=>quantile(a,0.5);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const finite=Number.isFinite;
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const MAIN={
 'db-flat-bench-press':{signal:'elbow',range:35,stability:false},
 'db-incline-bench-press':{signal:'elbow',range:35,stability:false},
 'close-grip-barbell-bench-press':{signal:'elbow',range:35,stability:false},
 'lat-pulldown':{signal:'elbow',range:35,stability:true},
 'chest-supported-cable-row':{signal:'elbow',range:30,stability:true},
 'seated-bayesian-curl':{signal:'elbow',range:40,stability:true},
 'cable-rope-hammer-curl':{signal:'elbow',range:40,stability:true},
 'cable-spider-curl':{signal:'elbow',range:40,stability:true},
 'seated-overhead-rope-extension':{signal:'elbow',range:35,stability:true},
 'seated-db-shoulder-press':{signal:'elbow',range:35,stability:true},
 'incline-cable-fly':{signal:'chest',range:25,stability:false},
 'high-to-low-cable-fly':{signal:'chest',range:25,stability:true},
 'cuffed-lateral-raise':{signal:'shoulder',range:25,stability:true},
 'db-reverse-fly':{signal:'chest',range:25,stability:true},
 'straight-arm-pulldown':{signal:'shoulder',range:30,stability:true},
 'unilateral-prone-leg-curl':{signal:'knee',range:35,fixture:'white',stability:false,twoSides:true},
 'unilateral-leg-extension':{signal:'knee',range:35,fixture:'blue',stability:false,twoSides:true},
 'belt-squat':{signal:'knee',range:35,stability:false,setupCheck:true},
 'barbell-rdl':{signal:'hip',range:30,fixture:'blue',position:'trunkHeight',stability:false},
 'calf-raise-block':{signal:'ankle',range:12,fixture:'blue',position:'hipHeight',stability:false},
 'kneeling-cable-crunch':{signal:'hip',range:18,stability:false}
};
const SIDE={L:{shoulder:11,elbow:13,wrist:15,hip:23,knee:25,ankle:27,foot:31},R:{shoulder:12,elbow:14,wrist:16,hip:24,knee:26,ankle:28,foot:32}};
const vec=(a,b)=>[a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0)];
const norm=v=>Math.hypot(...v);
const angle=(u,v)=>{const d=norm(u)*norm(v);return d<1e-8?NaN:180/Math.PI*Math.acos(clamp(u.reduce((s,x,i)=>s+x*v[i],0)/d,-1,1))};
const jointAngle=(a,b,c)=>angle(vec(a,b),vec(c,b));
function hasPoints(p,indices){return indices.every(i=>p[i]&&finite(p[i].x)&&finite(p[i].y)&&(p[i].visibility??1)>=0.5)}
function signalForSide(p,side,kind){
 const k=SIDE[side];
 const ids=kind==='elbow'?[k.shoulder,k.elbow,k.wrist]:
  kind==='knee'?[k.hip,k.knee,k.ankle]:
  kind==='hip'?[k.shoulder,k.hip,k.knee]:
  kind==='ankle'?[k.knee,k.ankle,k.foot]:
  kind==='shoulder'?[k.hip,k.shoulder,k.elbow]:[11,12,k.elbow];
 if(!hasPoints(p,ids))return null;
 let value;
 if(kind==='chest'){
  const other=SIDE[side==='L'?'R':'L'];
  value=angle(vec(p[k.elbow],p[k.shoulder]),vec(p[k.shoulder],p[other.shoulder]));
 }else value=jointAngle(p[ids[0]],p[ids[1]],p[ids[2]]);
 if(!finite(value))return null;
 return {value,quality:Math.min(...ids.map(i=>p[i].visibility??1))};
}
function extractPose(result,aspect,kind){
 const raw=result?.landmarks?.[0];if(!raw)return null;
 const world=result.worldLandmarks?.[0];
 const points=raw.map((p,i)=>world?.[i]?{...world[i],visibility:p.visibility}:{x:p.x*aspect,y:p.y,z:0,visibility:p.visibility});
 const out={};
 for(const side of ['L','R']){
  const val=signalForSide(points,side,kind);if(val)out[side]=val;
 }
 if(hasPoints(raw,[23,24]))out.hipHeight=(raw[23].y+raw[24].y)/2;
 if(hasPoints(raw,[11,12,23,24]))out.trunkHeight=(raw[23].y+raw[24].y-raw[11].y-raw[12].y)/2;
 if(hasPoints(points,[11,12,23,24])){
  const hip={x:(points[23].x+points[24].x)/2,y:(points[23].y+points[24].y)/2,z:(points[23].z+points[24].z)/2};
  const sh={x:(points[11].x+points[12].x)/2,y:(points[11].y+points[12].y)/2,z:(points[11].z+points[12].z)/2};
  out.trunk=angle(vec(sh,hip),[0,-1,0]);
 }
 return out;
}
/* Pixel feature series: robust fallback for partial-body clips. Static
 * background color is subtracted using per-pixel temporal variance. */
function fixtureSeries(frames,kind,w,h){
 if(!frames.length)return [];
 const count=w*h,visits=new Uint16Array(count);
 const thresholds=kind==='blue'?(r,g,b)=>b>65&&b>r*1.35&&b>g*1.09:
   (r,g,b)=>Math.min(r,g,b)>149&&Math.max(r,g,b)-Math.min(r,g,b)<37;
 const masks=[];
 for(const frame of frames){
  const mask=new Uint8Array(count),rgb=frame.rgb;
  for(let y=Math.floor(h*.38);y<h-2;y++){
   for(let x=1;x<w-1;x++){
    const i=y*w+x,j=i*4;
    if(thresholds(rgb[j],rgb[j+1],rgb[j+2])){mask[i]=1;visits[i]++}
   }
  }
  masks.push(mask);
 }
 const series=[];
 for(let f=0;f<frames.length;f++){
  let sumY=0,sumX=0,sum=0;
  const mask=masks[f];
  for(let i=0;i<count;i++){
   // Weight frequently changing pixels; ignore persistently visible walls, plates and lamps.
   if(!mask[i]||visits[i]<3||visits[i]>frames.length*.86)continue;
   const occupancy=visits[i]/frames.length,weight=Math.sqrt(occupancy*(1-occupancy));
   sum+=weight;sumY+=Math.floor(i/w)*weight;sumX+=(i%w)*weight;
  }
  series.push({t:frames[f].t,v:sum>=3?sumY/sum:null,x:sum>=3?sumX/sum:null,quality:sum>=3?0.7:0});
 }
 return series;
}
function smoothSeries(series){
 return series.map((p,i)=>{
  if(!finite(p.v))return {...p,v:null};
  const local=series.slice(Math.max(0,i-2),i+3).map(x=>x.v).filter(finite);
  return {...p,v:median(local)};
 });
}
function cyclesInWindow(series,lo,hi,minRange){
 const span=hi-lo;if(!finite(span)||span<minRange)return [];
 const lower=lo+span*.23,upper=lo+span*.77;
 let first=null,latest=null,turned=false,repStart=null,peak=null,lastTime=null;
 const reps=[];
 for(const p of series){
  if(!finite(p.v)){
   if(lastTime!==null&&p.t-lastTime>1.3){first=latest=repStart=peak=null;turned=false}
   continue;
  }
  if(lastTime!==null&&p.t-lastTime>1.3){first=latest=repStart=peak=null;turned=false}
  lastTime=p.t;
  const zone=p.v<=lower?'low':p.v>=upper?'high':null;
  if(!zone)continue;
  if(first===null){first=zone;latest=zone;repStart=p;peak=null;continue}
  if(zone===latest){
   if(!turned)repStart=p; // Ignore time spent at rest before first reversal.
   else if(peak&&(zone==='low'?p.v<peak.v:p.v>peak.v))peak=p;
   continue;
  }
  latest=zone;
  if(!turned){turned=true;peak=p;continue}
  if(zone===first){
   const dt=p.t-repStart.t;
   if(dt>=.55&&dt<=16)reps.push({start:repStart.t,end:p.t,duration:dt,amplitude:Math.abs(peak.v-repStart.v)});
   turned=false;repStart=p;peak=null;
  }
 }
 return reps;
}
function groupCycles(cycles){
 const groups=[];
 for(const rep of cycles){
  const prev=groups.at(-1),last=prev?.at(-1);
  // A change of roughly one repetition interval is a rest/side change.
  if(!prev||rep.start-last.end>Math.max(3.0,median(prev.map(x=>x.duration))*1.65))groups.push([rep]);
  else prev.push(rep);
 }
 return groups.filter(g=>g.length>=2);
}
function pickCycles(raw,minRange,twoSides){
 const series=smoothSeries(raw),valid=series.filter(p=>finite(p.v));
 if(valid.length<15)return {groups:[],quality:0,range:0};
 // Use overlapping windows to locate repeated activity even in long clips with setup.
 const candidates=[],lastTime=series.at(-1).t;
 for(const windowSec of [16,24,42,70,100]){
  for(let start=0;start<lastTime;start+=windowSec/3){
   const window=series.filter(p=>p.t>=start&&p.t<=start+windowSec);
   const v=window.map(p=>p.v).filter(finite);
   if(v.length<12)continue;
   const lo=quantile(v,.08),hi=quantile(v,.92);
   for(const g of groupCycles(cyclesInWindow(window,lo,hi,minRange))){
    const d=g.map(r=>r.duration),med=median(d);
    const variation=median(d.map(x=>Math.abs(x-med)))/Math.max(.5,med);
    const amp=median(g.map(r=>r.amplitude));const consistent=median(g.map(r=>Math.abs(r.amplitude-amp)))/Math.max(1,amp);
    const score=g.length*(1-Math.min(.55,variation))*(1-Math.min(.4,consistent));
    candidates.push({g,score,range:hi-lo});
   }
  }
 }
 // Include whole series when the position and range have remained stable.
 const values=valid.map(p=>p.v),lo=quantile(values,.08),hi=quantile(values,.92);
 for(const g of groupCycles(cyclesInWindow(series,lo,hi,minRange))){
  const durations=g.map(r=>r.duration),m=median(durations);
  const consistency=median(durations.map(d=>Math.abs(d-m)))/Math.max(.5,m);
  const score=g.length*(1-Math.min(.6,consistency));
  candidates.push({g,score,range:hi-lo});
 }
 if(!candidates.length)return {groups:[],quality:0,range:0};
 // The best window identifies the working rhythm. Extend it with matching
 // runs from adjacent windows, avoiding double counting overlapping cycles.
 candidates.sort((a,b)=>b.score-a.score);
 const first=candidates[0];
 function extend(anchor){
  const found=[...anchor.g];
  const d=median(anchor.g.map(r=>r.duration)),amp=median(anchor.g.map(r=>r.amplitude));
  const tolerance=Math.max(.35,d*.34);
  let changed=true;
  const pool=candidates.flatMap(c=>c.g).sort((a,b)=>a.start-b.start);
  while(changed){
   changed=false;
   for(const r of pool){
    const center=(r.start+r.end)/2;
    if(found.some(x=>Math.abs(center-(x.start+x.end)/2)<Math.max(tolerance,(x.duration+r.duration)*.32)))continue;
    const min=found[0],max=found.at(-1),nearBefore=r.end<=min.start+.7&&min.start-r.end<=Math.max(3,d*1.4),nearAfter=r.start>=max.end-.7&&r.start-max.end<=Math.max(3,d*1.4);
    if(!(nearBefore||nearAfter)||r.duration<d*.45||r.duration>d*2.1||r.amplitude<amp*.55||r.amplitude>amp*1.9)continue;
    found.push(r);found.sort((a,b)=>a.start-b.start);changed=true;
   }
  }
  return {...anchor,g:found,score:anchor.score+Math.max(0,found.length-anchor.g.length)*.7};
 }
 const primary=extend(first),chosen=[primary];
 if(twoSides){
  const second=candidates.find(c=>c.g.length>=3&&(
   c.g.at(-1).end+2<primary.g[0].start||c.g[0].start>primary.g.at(-1).end+2));
  if(second){
   const expanded=extend(second);
   // Keep the side-change boundary, rather than allowing duplicate counts.
   const clean=expanded.g.filter(r=>r.end+1<primary.g[0].start||r.start>primary.g.at(-1).end+1);
   if(clean.length>=2)chosen.push({...expanded,g:clean});
  }
 }
 chosen.sort((a,b)=>a.g[0].start-b.g[0].start);
 return {groups:chosen.map(c=>c.g),quality:primary.score,range:primary.range};
}

let enginePromise=null;
let timestamp=0;
async function getEngine(){
 if(!enginePromise)enginePromise=(async()=>{
  const {FilesetResolver,PoseLandmarker}=await import(MODEL_BASE+'/vision_bundle.mjs');
  const resolver=await FilesetResolver.forVisionTasks(MODEL_BASE+'/wasm');
  return PoseLandmarker.createFromOptions(resolver,{
   baseOptions:{modelAssetPath:MODEL_FILE,delegate:'CPU'},runningMode:'VIDEO',numPoses:1,
   minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45,minTrackingConfidence:.45
  });
 })().catch(error=>{enginePromise=null;throw error});
 return enginePromise;
}
function onVideo(video,event,timeout=12000){
 return new Promise((resolve,reject)=>{
  const finish=(error)=>{clearTimeout(timer);video.removeEventListener(event,ok);video.removeEventListener('error',fail);error?reject(error):resolve()};
  const ok=()=>finish(),fail=()=>finish(new Error('Video konnte nicht gelesen werden.'));
  const timer=setTimeout(()=>finish(new Error('Video nicht bereit ('+event+', '+video.currentTime.toFixed(2)+' s, Status '+video.readyState+').')),timeout);
  video.addEventListener(event,ok,{once:true});video.addEventListener('error',fail,{once:true});
 });
}
async function seek(video,t){
 if(Math.abs(video.currentTime-t)<.03&&video.readyState>=2&&!video.seeking)return;
 // WebKit can suppress seeked at time zero and for an already decoded frame.
 const target=Math.min(Math.max(t,.012),video.duration-.01);
 for(let attempt=0;attempt<2;attempt++){
  const desired=target+attempt*.012;
  const ready=()=>!video.seeking&&video.readyState>=2&&Math.abs(video.currentTime-desired)<.05;
  const changed=new Promise((resolve,reject)=>{
   const clear=()=>{clearInterval(check);clearTimeout(timer);video.removeEventListener('seeked',done);video.removeEventListener('error',failed)};
   const done=()=>{if(ready()){clear();resolve(true)}};
   const failed=()=>{clear();reject(Error('Dekodierung fehlgeschlagen.'))};
   const timer=setTimeout(()=>{clear();resolve(false)},5000);
   const check=setInterval(done,100);
   video.addEventListener('seeked',done);video.addEventListener('error',failed);
   video.currentTime=desired;
  });
  if(await changed)return;
 }
 throw Error('Videobild fehlt bei '+t.toFixed(2)+' s, Status '+video.readyState+'.');
}
function analysisNotes(groups,source,poseRows,profile,exerciseId){
 const reps=groups.flat(),durations=reps.map(r=>r.duration),amp=reps.map(r=>r.amplitude);
 const cadence=median(durations),medAmp=median(amp);
 const lastAmp=amp.length>=4?median(amp.slice(-Math.ceil(amp.length/3))):NaN;
 const firstAmp=amp.length>=4?median(amp.slice(0,Math.ceil(amp.length/3))):NaN;
 const shorter=finite(lastAmp)&&finite(firstAmp)&&lastAmp<firstAmp*.75;
 const notes=[];
 if(finite(cadence))notes.push('Mittlere Wiederholungsdauer ca. '+cadence.toFixed(1)+' s.'+(cadence>7?' Du kannst prüfen, ob du ohne unnötige Pausen gleichmäßig weiterkommst.':cadence<1.2?' Kontrolliert absenken; vermeide Schwung.':''));
 if(shorter)notes.push('Bewegungsamplitude zum Satzende sichtbar geringer – Last/Ermüdung prüfen, gleichmäßige ROM anstreben.');
 const active=poseRows.filter(p=>groups.some(g=>p.t>=g[0].start&&p.t<=g.at(-1).end)),trunk=active.map(p=>p.trunk).filter(finite);
 let movement=null;
 if(profile.stability&&trunk.length>=10){
  movement=quantile(trunk,.9)-quantile(trunk,.1);
  if(movement>18)notes.push('Oberkörperwinkel verändert sich im Satz deutlich (ca. '+Math.round(movement)+'°). Prüfe Abstützung und Schwung.');
  else notes.push('Der erkennbare Oberkörperwinkel bleibt im Satz relativ stabil.');
 }
 if(source==='pose-position')notes.push('Zählung anhand der Körperhöhe/Bewegungsposition; detaillierte Gelenkwinkel sind damit nur eingeschränkt beurteilbar.');
 if(source==='fixture')notes.push('Wiederholungen aus der Bewegung im Bild geschätzt; Gelenkwinkel/Technik wegen Ausschnitt nicht zuverlässig bewertbar.');
 if(profile.setupCheck)notes.push('Belt Squat: nur auf einer dafür freigegebenen, rutschfesten Standfläche belasten. Tragfähigkeit und Seilführung sind aus einem Video nicht prüfbar.');
 if(exerciseId==='barbell-rdl')notes.push('Hüftbeuge kontrollieren: Hüfte zurück, Stange nahe am Bein; Rückenposition nur bei geeignetem seitlichem Bild sicher beurteilbar.');
 if(exerciseId==='calf-raise-block')notes.push('Für Wadenheben: Fersen, Block und Knie komplett filmen. Langsam senken und vollständig in deiner schmerzfreien Bewegungsweite anheben.');
 return {notes,cadence:finite(cadence)?Math.round(cadence*10)/10:null,shorter,movement:finite(movement)?Math.round(movement):null};
}
async function analyze(blob,exerciseId,opts={}){
 const profile=MAIN[exerciseId];if(!profile)throw new Error('Unbekannte Übung.');
 if(!blob?.size)throw new Error('Keine Videodatei vorhanden.');
 const video=document.createElement('video');video.muted=true;video.playsInline=true;video.preload='auto';
 video.style.cssText='position:fixed;left:-10000px;top:0;width:180px;height:320px;pointer-events:none';
 document.body.append(video);
 const url=URL.createObjectURL(blob);video.src=url;video.load();
 try{
  if(video.readyState<1)await onVideo(video,'loadedmetadata');
  if(!finite(video.duration)||video.duration<=0)throw new Error('Videodauer nicht lesbar – bitte als MP4 exportieren.');
  const from=clamp(opts.start??0,0,Math.max(0,video.duration-.2)),to=clamp(opts.end??video.duration,from+.1,video.duration);
  const duration=to-from,step=Math.max(.16,duration/1000); // 5–6 Hz on typical set clips
  const poseRows=[],fixtureFrames=[],w=72,h=Math.round(w*video.videoHeight/video.videoWidth);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  let engine=null,error="";
  try{engine=await getEngine()}catch(e){error=e.message||String(e);if(!profile.fixture)throw new Error('Lokales Pose-Modell konnte nicht geladen werden: '+error)}
  if(opts.onProgress)opts.onProgress(0);
  for(let t=from,count=0;t<to-.07;t+=step,count++){
   await seek(video,t);
   if(engine){
    try{const res=engine.detectForVideo(video,timestamp+=Math.max(1,step*1000));const p=extractPose(res,video.videoWidth/video.videoHeight,profile.signal);poseRows.push({t,...(p||{})})}catch{poseRows.push({t})}
   }
   if(profile.fixture){ctx.drawImage(video,0,0,w,h);fixtureFrames.push({t,rgb:ctx.getImageData(0,0,w,h).data})}
   if(count%10===0){opts.onProgress?.((t-from)/duration);await delay(0)}
  }
  opts.onProgress?.(1);
  const side=opts.side==='L'||opts.side==='R'?opts.side:null;
  const candidateSides=side?[side]:['L','R'];
  const candidates=candidateSides.map(s=>{
   const signal=poseRows.map(p=>({t:p.t,v:p[s]?.value??null,quality:p[s]?.quality??0}));
   const detected=pickCycles(signal,profile.range,profile.twoSides&&opts.side==='both');return {...detected,source:'pose',side:s,signal};
  });
  if(profile.position){
   const signal=poseRows.map(p=>({t:p.t,v:p[profile.position]??null}));
   candidates.push({...pickCycles(signal,profile.position==='hipHeight'?.01:.045,false),source:'pose-position',side:null,signal});
  }
  // Cropped body / moving plate fallback. Use several short moving-background
  // windows, since levelling and installing plates can otherwise overwhelm reps.
  if(profile.fixture){
   const fixtureMin=exerciseId==='calf-raise-block'?Math.max(1.3,h*.013):Math.max(4,h*.036);
   const whole=fixtureSeries(fixtureFrames,profile.fixture,w,h);
   candidates.push({...pickCycles(whole,fixtureMin,profile.twoSides&&opts.side==='both'),source:'fixture',side:null,signal:whole});
   if(!profile.twoSides){
    for(const windowSec of [35,55,80]){
     for(let from=fixtureFrames[0].t;from<fixtureFrames.at(-1).t-10;from+=windowSec/2){
      const segment=fixtureFrames.filter(f=>f.t>=from&&f.t<=from+windowSec);
      if(segment.length<30)continue;
      const signal=fixtureSeries(segment,profile.fixture,w,h);
      const scored=pickCycles(signal,fixtureMin,false);
      candidates.push({...scored,source:'fixture',side:null,signal});
     }
    }
   }
  }
  candidates.sort((a,b)=>(b.quality*(b.source==="pose"?1.03:1))-(a.quality*(a.source==="pose"?1.03:1)));
  const best=candidates[0],groups=best?.groups||[],counts=groups.map(g=>g.length);
  const activeSamples=best?.signal?.filter(p=>groups.some(g=>p.t>=g[0].start&&p.t<=g.at(-1).end))||[];
  const coverage=activeSamples.length?activeSamples.filter(p=>finite(p.v)).length/activeSamples.length:0;
  const confidence=groups.length&&best.source==='pose'&&coverage>=.85&&best.quality>=4.5&&duration<90&&(!profile.twoSides||opts.side!=='both'||groups.length===2)?'hoch':groups.length?'prüfen':'unzureichend';
  const details=analysisNotes(groups,best?.source,poseRows,profile,exerciseId);
  if(!counts.length)details.notes.push('Keine ausreichend gleichmäßige Wiederholungsfolge erkannt. Kameraposition / Analysezeitraum prüfen oder manuell bestätigen.');
  if(profile.twoSides&&opts.side==='both'&&counts.length!==2)details.notes.push('Zweite Seite kann fehlen oder nicht eindeutig sein. Wiederholungen beider Seiten überprüfen.');
  return {counts,confidence,duration,source:best?.source||'none',coverage:Math.round(coverage*100),ranges:groups.map(g=>[Math.round(g[0].start*10)/10,Math.round(g.at(-1).end*10)/10]),...details,error};
 }finally{video.removeAttribute('src');video.load();video.remove();URL.revokeObjectURL(url)}
}
// Long clips often include setup. Require independent re-sampling of the
// complete active interval and agreement of both counts before promotion.
async function analyzeSessionClip(blob,exerciseId,opts={}){
 const first=await analyze(blob,exerciseId,opts);
 if(first.duration<90||first.source!=='pose'||first.confidence!=='prüfen'||first.coverage<85||
    first.ranges.length!==1||first.counts[0]<5||opts.side==='both'||opts.start||opts.end)return first;
 const [a,b]=first.ranges[0],start=Math.max(0,Math.floor(a)-2),end=Math.ceil(b)+2;
 if(end-start>=90||start===0||!Number.isFinite(end))return first;
 try{
  const repeat=await analyze(blob,exerciseId,{...opts,start,end,onProgress:p=>opts.onProgress?.(p,true)});
  if(repeat.source==='pose'&&repeat.confidence==='hoch'&&repeat.counts.length===1&&
     repeat.counts[0]===first.counts[0]&&Math.abs(repeat.ranges[0][0]-a)<2&&
     Math.abs(repeat.ranges[0][1]-b)<2&&repeat.shorter===first.shorter){
    return {...repeat,verifiedWindow:[start,end]};
  }
 }catch{}
 return first;
}
global.GymAnalysis={analyze:analyzeSessionClip,profile:MAIN,_test:{pickCycles,fixtureSeries,signalForSide,analysisNotes}};
})(window);
