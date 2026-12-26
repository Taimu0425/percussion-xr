'use strict';
const $=id=>document.getElementById(id);
const make=(label,short,sub,sticking)=>({label,short,sub,sticking:sticking||Array.from({length:4*sub},(_,i)=>i%2?'L':'R').join('')});
const q=make('4分音符','4分',1),e=make('8分音符','8分',2),t=make('8分3連符','3連',3),s=make('16分音符','16分',4);
const sets={
 change:[
 {id:'return',name:'チェンジアップ（往復）',desc:'8段階',steps:[q,e,t,s,s,t,e,q]}
 ],
 rudiment:[
 {id:'single',name:'シングルストローク',desc:'R L R L',steps:[make('シングルストローク','Single',4)]},
 {id:'double',name:'ダブルストローク',desc:'R R L L',steps:[make('ダブルストローク','Double',4,'RRLLRRLLRRLLRRLL')]},
 {id:'para',name:'シングルパラディドル',desc:'R L R R',steps:[make('シングルパラディドル','Paradiddle',4,'RLRRLRLLRLRRLRLL')]},
 {id:'triple',name:'トリプルストローク',desc:'R R R L L L',steps:[make('トリプルストローク','Triple',3,'RRRLLLRRRLLL')]}
 ]};
let settings={mode:'change',pattern:'return',bpm:100,bars:1,count:1,repeat:0,guide:'both',volume:50,guideVolume:45,metroSound:'click',guideSound:'pad'};
try{const saved=JSON.parse(localStorage.getItem('percussion-xr-v1'));if(saved)settings={...settings,...saved}}catch{}
if(!sets[settings.mode])settings.mode='change';
if(!sets[settings.mode].some(p=>p.id===settings.pattern))settings.pattern=sets[settings.mode][0].id;
function integer(n,min,max,fallback){n=Number(n);return Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):fallback}
settings.bpm=integer(settings.bpm,40,240,100);settings.volume=integer(settings.volume,0,100,50);
for(const [key,values] of Object.entries({bars:[1,2,4,8],count:[0,1,2],repeat:[0,1,2,4,8]})){settings[key]=Number(settings[key]);if(!values.includes(settings[key]))settings[key]=values[0]}
if(!['beat','note','both'].includes(settings.guide))settings.guide='both';
settings.guideVolume=integer(settings.guideVolume,0,100,45);
const sounds={click:'sine',wood:'triangle',rim:'square',bell:'sine',pad:'triangle'};
if(!Object.hasOwn(sounds,settings.metroSound)||settings.metroSound==='pad')settings.metroSound='click';
if(!Object.hasOwn(sounds,settings.guideSound))settings.guideSound='pad';
const pattern=()=>sets[settings.mode].find(p=>p.id===settings.pattern);
const steps=()=>pattern().steps;
const cycleBars=()=>steps().length*settings.bars;
const save=()=>{try{localStorage.setItem('percussion-xr-v1',JSON.stringify(settings))}catch{}};
const pad=n=>String(n).padStart(2,'0');
const timeText=secs=>pad(Math.floor(secs/60))+':'+pad(Math.floor(secs%60));
const NS='http://www.w3.org/2000/svg';
function svgNode(name,attrs={},txt){const node=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);if(txt!=null)node.textContent=txt;return node}
function drawScore(container,p,mini=false){
 container.replaceChildren();
 const w=mini?280:1000,h=mini?112:186,left=mini?10:60,right=w-30,span=right-left,dx=span/(p.sub*4),y=90,stem=46;
 const svg=svgNode('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':p.label+' '+p.sticking.split('').join(' ')});
 const line=(x1,y1,x2,y2,stroke='#7d8a91',width=1.2)=>svgNode('line',{x1,y1,x2,y2,stroke,'stroke-width':width});
 if(!mini){
  for(let i=0;i<5;i++)svg.append(line(19,66+i*12,w-12,66+i*12,'#65747b'));
  svg.append(svgNode('rect',{x:26,y:76,width:5,height:25,fill:'#b4c0c7'}),svgNode('rect',{x:35,y:76,width:5,height:25,fill:'#b4c0c7'}));
  for(let i=0;i<=4;i++)svg.append(line(left+i*span/4,58,left+i*span/4,151,i===4?'#88969e':'#38484e',i===4?1.6:1.1));
 }
 const n=mini?p.sub:p.sub*4, noteNodes=[],highlightNodes=[],beamNodes=[];
 for(let i=0;i<n;i++){
  const x=left+(i+.5)*dx,r=Math.min(10,dx*.30),g=svgNode('g',{'data-note':i,fill:'#e8eff3',stroke:'#e8eff3'});
  const bg=svgNode('rect',{x:x-dx*.46,y:22,width:dx*.92,height:140,rx:5,fill:'#75f3dd',opacity:0});if(!mini)svg.append(bg);
  highlightNodes.push(bg);
  g.append(svgNode('ellipse',{cx:x,cy:y,rx:r,ry:r*.64,transform:'rotate(-17 '+x+' '+y+')',stroke:'none'}),line(x+r*.8,y,x+r*.8,stem,'currentColor',2.1));
  g.style.color='#e8eff3';g.lastChild.setAttribute('stroke','currentColor');
  if(!mini){g.append(svgNode('text',{x,y:142,fill:'currentColor',stroke:'none','text-anchor':'middle','font-size':Math.min(23,dx*.72),'font-family':'ui-monospace,monospace','font-weight':650},p.sticking[i]||''))}
  svg.append(g);noteNodes.push(g);
 }
 if(p.sub>1){for(let b=0;b<(mini?1:4);b++){
  const r=Math.min(10,dx*.30),x1=left+(b*p.sub+.5)*dx+r*.8,x2=left+((b+1)*p.sub-.5)*dx+r*.8;
  const beam=svgNode('g',{stroke:'#e8eff3'});beam.append(line(x1,stem,x2,stem,'currentColor',5));if(p.sub>=4)beam.append(line(x1,stem+8,x2,stem+8,'currentColor',5));beam.style.color='#e8eff3';svg.append(beam);beamNodes.push(beam);
  if(!mini&&(p.sub===3||p.sub===6)){
   svg.append(svgNode('text',{x:(x1+x2)/2,y:30,fill:'#aab9c2','text-anchor':'middle','font-size':17,'font-family':'ui-monospace,monospace'},String(p.sub)));
  }
 }}
 // Miniature uses just the first beat-sized region scaled to fit.
 if(mini){svg.setAttribute('viewBox',(left-5)+' 27 '+(span/4+10)+' 78')}
 container.append(svg);
 return {noteNodes,highlightNodes,beamNodes};
}
let score=null,shownStep=-1,highlighted=-2,shownBeat=-2;
function highlight(index,sub){if(!score||highlighted===index)return;highlighted=index;score.noteNodes.forEach((g,i)=>{const c=i===index?'#75f3dd':'#e8eff3';g.setAttribute('fill',c);g.setAttribute('stroke',c);g.style.color=c;score.highlightNodes[i].setAttribute('opacity',i===index?'.14':'0')});score.beamNodes.forEach((g,i)=>g.style.color=(index>=0&&Math.floor(index/sub)===i)?'#75f3dd':'#e8eff3')}
function setBeat(b){if(b===shownBeat)return;shownBeat=b;[...$('beats').children].forEach((x,i)=>x.classList.toggle('active',i===b))}
function renderStep(i,bar=0){const p=steps()[i],nextIndex=(i+1)%steps().length;shownStep=i;highlighted=-2;score=drawScore($('notation'),p);
 $('currentLabel').textContent=p.label;$('noteCount').textContent=(p.sub*4)+'打';
 updateNext(i,bar);
 [...$('sequence').children].forEach((el,j)=>el.classList.toggle('active',j===i));
}
let lastNext='';
function updateNext(i,bar){const seq=steps(),lastBar=bar%settings.bars===settings.bars-1,final=settings.repeat>0&&bar+1>=settings.repeat*cycleBars();const p=seq[lastBar?(i+1)%seq.length:i];const key=final?'end':p.label+':'+lastBar;if(lastNext===key)return;lastNext=key;$('nextName').textContent=final?'終了':p.label+(lastBar?'':'（次の小節も）');if(final)$('nextNotation').replaceChildren();else drawScore($('nextNotation'),p,true)}
function refreshSettings(){
 $('bpm').value=settings.bpm;$('bpmRange').value=settings.bpm;$('bpmDisplay').textContent=settings.bpm;
 for(const key of ['bars','count','repeat','guide','volume','guideVolume','metroSound','guideSound'])$(key).value=settings[key];
 $('volumeText').textContent=settings.volume+'%';$('guideVolumeText').textContent=settings.guideVolume+'%';
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===settings.mode));
 $('patterns').replaceChildren(...sets[settings.mode].map(p=>{const b=document.createElement('button');b.className='pattern'+(p.id===settings.pattern?' selected':'');const name=document.createElement('span');name.textContent=p.name;const desc=document.createElement('small');desc.textContent=p.desc;b.append(name,desc);b.onclick=()=>{settings.pattern=p.id;changed()};return b}));
 $('modeLabel').textContent=settings.mode==='change'?'CHANGE UP':'RUDIMENTS';$('sessionName').textContent=pattern().name;
 $('sequence').replaceChildren(...steps().map((p,i)=>{const div=document.createElement('div');div.className='seq';const st=document.createElement('span');st.className='step';st.textContent=pad(i+1);div.append(st,document.createTextNode(p.short+(settings.bars>1?' ×'+settings.bars:'')));return div}));
 $('beatLabels').replaceChildren(...[1,2,3,4].map(i=>{const s=document.createElement('span');s.textContent=i;return s}));
 $('measureTotal').textContent='/ '+pad(cycleBars());
 lastNext='';resetDisplay();save();
}
function changed(){if(running||starting)return;refreshSettings()}
function setBpm(n){if(running||starting)return;settings.bpm=integer(n,40,240,settings.bpm);changed()}
$('bpm').addEventListener('change',e=>setBpm(e.target.value));$('bpmRange').addEventListener('input',e=>{if(running||starting)return;settings.bpm=Number(e.target.value);$('bpm').value=settings.bpm;$('bpmDisplay').textContent=settings.bpm;save()});$('minus').onclick=()=>setBpm(settings.bpm-1);$('plus').onclick=()=>setBpm(settings.bpm+1);
document.querySelectorAll('[data-bpm]').forEach(b=>b.onclick=()=>setBpm(b.dataset.bpm));document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(running||starting)return;settings.mode=b.dataset.mode;settings.pattern=sets[settings.mode][0].id;changed()});
for(const key of ['bars','count','repeat','guide'])$(key).onchange=()=>{settings[key]=key==='guide'?$(key).value:Number($(key).value);changed()};
for(const key of ['metroSound','guideSound'])$(key).onchange=()=>{settings[key]=$(key).value;save()};
for(const key of ['volume','guideVolume'])$(key).oninput=()=>{settings[key]=Number($(key).value);$(key+'Text').textContent=settings[key]+'%';const g=key==='volume'?metroGain:guideGain;if(g&&audio)g.gain.setTargetAtTime(settings[key]/100,audio.currentTime,.015);save()};
let audio=null,metroGain=null,guideGain=null,running=false,starting=false,runId=0,startAt=0,beatSec=.6,barSec=2.4,countSec=0,scheduleBar=0,scheduleNote=0,interval=null,frame=null,oscillators=new Set();
async function ensureAudio(){
 if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio APIが利用できません');audio=new AC();metroGain=audio.createGain();guideGain=audio.createGain();metroGain.connect(audio.destination);guideGain.connect(audio.destination)}
 await audio.resume();
 if(audio.state!=='running')throw Error('オーディオを開始できませんでした');
 metroGain.gain.value=settings.volume/100;guideGain.gain.value=settings.guideVolume/100;
}
function lock(state){document.querySelectorAll('aside button:not(#closeSettings),aside select,aside input:not(#volume):not(#guideVolume),.quick-tempo').forEach(x=>x.disabled=state)}
function uiRunning(state){$('status').classList.toggle('live',state);$('status').innerHTML='<i></i> '+(state?'練習中':'スタンバイ');$('playText').textContent=state?'停止':'練習開始';$('playIcon').textContent=state?'■':'▶';lock(state)}
function resetDisplay(){lastNext='';renderStep(0);highlight(-1,steps()[0].sub);setBeat(-1);$('measure').textContent='01';$('cycle').textContent='1周目';$('timer').textContent='00:00';$('progressFill').style.width='0%';$('countOverlay').hidden=true}
function click(time,channel,accent=false){
 const isMetro=channel==='metro',sound=isMetro?settings.metroSound:settings.guideSound,bus=isMetro?metroGain:guideGain;
 const cfg={click:{freq:1050,decay:.043,level:.17},wood:{freq:780,decay:.038,level:.19},rim:{freq:1850,decay:.027,level:.09},bell:{freq:1320,decay:.11,level:.16},pad:{freq:290,decay:.032,level:.21}}[sound];
 const o=audio.createOscillator(),g=audio.createGain(),attack=.002,decay=cfg.decay;
 o.type=sounds[sound];o.frequency.setValueAtTime(cfg.freq*(accent?1.35:1),time);
 if(sound==='pad'||sound==='wood')o.frequency.exponentialRampToValueAtTime(cfg.freq*.65,time+decay);
 g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(cfg.level*(accent?1.35:1),time+attack);g.gain.exponentialRampToValueAtTime(.0001,time+decay);
 o.connect(g);g.connect(bus);oscillators.add(o);o.onended=()=>{oscillators.delete(o);o.disconnect();g.disconnect()};o.start(time);o.stop(time+decay+.006);
}
async function preview(channel){try{await ensureAudio();const now=audio.currentTime+.025;click(now,channel,channel==='metro');click(now+.25,channel,false)}catch(e){$('notice').textContent=e.message}}
$('previewMetro').onclick=()=>preview('metro');$('previewGuide').onclick=()=>preview('guide');
function eventsForBar(bar){
 if(bar<0)return {sub:1,metro:true,guide:false};
 const p=steps()[Math.floor((bar%cycleBars())/settings.bars)];
 // Each written note is scheduled once. Metronome is a separate sound on quarter beats.
 return {sub:p.sub,metro:settings.guide!=='note',guide:settings.guide!=='beat'};
}
function schedule(){
 if(!running)return;
 const now=audio.currentTime,limit=now+.24,max=settings.repeat?settings.repeat*cycleBars():Infinity;
 while(scheduleBar<max){
  const {sub,metro,guide}=eventsForBar(scheduleBar),time=startAt+countSec+scheduleBar*barSec+scheduleNote*beatSec/sub;
  if(time>limit)break;
  const at=Math.max(time,now+.002);
  if(time>=now-.025){
   if(metro&&scheduleNote%sub===0)click(at,'metro',scheduleNote===0);
   if(guide)click(at,'guide');
  }
  scheduleNote++;
  if(scheduleNote===sub*4){scheduleBar++;scheduleNote=0}
 }
}
function tick(){
 if(!running)return;
 const elapsed=audio.currentTime-startAt,playElapsed=elapsed-countSec;
 if(playElapsed<0){
  if(settings.count===0){frame=requestAnimationFrame(tick);return}const b=Math.max(0,Math.floor(elapsed/beatSec));$('countOverlay').hidden=false;$('countNumber').textContent=(b%4+1);setBeat(b%4);$('progressFill').style.width='0%';
 }else{
  $('countOverlay').hidden=true;
  const bar=Math.floor(playElapsed/barSec),max=settings.repeat?settings.repeat*cycleBars():Infinity;
  if(bar>=max){stop(false);$('notice').textContent='練習完了！';$('progressFill').style.width='100%';return}
  const barInCycle=bar%cycleBars(),i=Math.floor(barInCycle/settings.bars),p=steps()[i],within=playElapsed-bar*barSec;
  if(i!==shownStep)renderStep(i,bar);updateNext(i,bar);
  // Visual playhead tracks the same Web Audio clock as the scheduled clicks.
  highlight(Math.min(p.sub*4-1,Math.floor(within/beatSec*p.sub)),p.sub);setBeat(Math.min(3,Math.floor(within/beatSec)));
  $('measure').textContent=pad(barInCycle+1);$('cycle').textContent=(Math.floor(bar/cycleBars())+1)+'周目';$('timer').textContent=timeText(playElapsed);
  $('progressFill').style.width=((barInCycle+within/barSec)/cycleBars()*100)+'%';
 }
 frame=requestAnimationFrame(tick);
}
async function start(){
 if(running||starting)return;if($('settingsDialog').open)$('settingsDialog').close();starting=true;const id=++runId;lock(true);$('play').disabled=true;$('notice').textContent='';
 try{
  await ensureAudio();if(id!==runId)return;
  beatSec=60/settings.bpm;barSec=beatSec*4;countSec=settings.count*barSec;startAt=audio.currentTime+.16;
  scheduleBar=-settings.count;scheduleNote=0;resetDisplay();running=true;uiRunning(true);schedule();interval=setInterval(schedule,20);frame=requestAnimationFrame(tick);
 }catch(e){$('notice').textContent=e.message;lock(false)}
 finally{starting=false;$('play').disabled=false}
}
function stop(reset=true){++runId;running=false;starting=false;clearInterval(interval);cancelAnimationFrame(frame);for(const o of oscillators){try{o.stop()}catch{}}oscillators.clear();uiRunning(false);$('play').disabled=false;setBeat(-1);$('countOverlay').hidden=true;if(reset)resetDisplay();else highlight(-1,steps()[Math.max(0,shownStep)].sub)}
$('play').onclick=()=>running?stop():start();$('reset').onclick=()=>{stop();$('notice').textContent=''};
function toggleSettings(){const d=$('settingsDialog');if(d.open)d.close();else d.showModal()}
$('settingsButton').onclick=toggleSettings;$('closeSettings').onclick=()=> $('settingsDialog').close();
$('settingsDialog').addEventListener('click',e=>{if(e.target===$('settingsDialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
$('quickMinus').onclick=()=>setBpm(settings.bpm-1);$('quickPlus').onclick=()=>setBpm(settings.bpm+1);
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error('このブラウザでは全画面APIに対応していません。ブラウザの全画面機能をお使いください。')}catch(e){$('notice').textContent=e.message}}
$('fullscreen').onclick=fullscreen;document.addEventListener('fullscreenchange',()=>{$('fullscreen').innerHTML=document.fullscreenElement?'⛶ <span>全画面終了</span>':'⛶ <span>全画面</span>'});
document.addEventListener('keydown',e=>{if($('settingsDialog').open||e.repeat||e.metaKey||e.ctrlKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||(e.key===' '&&e.target.tagName==='BUTTON'))return;const k=e.key.toLowerCase();if(k===' '){e.preventDefault();running?stop():start()}else if(k==='r'){$('reset').click()}else if(k==='s')toggleSettings();else if(k==='f')fullscreen()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(running||starting)){stop();$('notice').textContent='画面が非表示になったため練習を停止しました。'}});
refreshSettings();
