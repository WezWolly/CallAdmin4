// Branded controls. Playback sources are public, even without a download button.
let stopVoice=()=>{};
function speechPanel(key){
 const bars=Array.from({length:56},(_,i)=>'<i style="height:'+Math.round(15+76*Math.abs(Math.sin(i*1.33)*Math.cos(i*.29)))+'%"></i>').join('');
 return '<div class="phone player" data-track="'+key+'"><b>'+(key==='call'?'Incoming enquiry':'WhatsApp voice note')+'</b><div class="transport"><button class="play" type="button" aria-label="Play">▶</button><div class="visual" aria-hidden="true">'+bars+'</div><button type="button" class="again" aria-label="Replay from start" title="Replay">↺</button></div><div class="clock"><span>0:00</span><span></span></div><p class="small status" role="status"></p></div>';
}
function britishVoices(){
 const available=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^en[-_]gb/i.test(v.lang)&&!/espeak|flite|compact/i.test(v.name)&&/natural|neural|premium|enhanced|google uk english|online|daniel|serena|kate|stephanie|oliver/i.test(v.name));
 const f=available.find(v=>/sonia|libby|maisie|female|kate|stephanie|serena|hazel|susan|sarah|bella/i.test(v.name));
 const m=available.find(v=>/ryan|thomas|daniel|oliver|george|\bmale\b/i.test(v.name));
 return {f,m};
}
function initPlayer(){
 stopVoice();
 const box=document.querySelector('.player');if(!box)return;
 const key=box.dataset.track, path=window.omnio.audio[key], isCall=key==='call';
 const lines=isCall?scripts[1]:key==="extra"?[scripts[2].replace("£280","two hundred and eighty pounds")]:[scripts[0].replace('£55','fifty-five pounds').replace('£86','eighty-six pounds')];
 const $=s=>box.querySelector(s),play=$('.play'),again=$('.again'),status=$('.status'),bars=[...box.querySelectorAll('i')];
 let running=false,done=false,disposed=false,player=null,elapsed=0,stamp=0,part=0,serial=0,request=null,ownSpeech=false,pauseTimer=0;
 let duration=lines.reduce((sum,t)=>sum+t.split(/\s+/).length/2.55+.2,0);
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 function draw(){
  const t=done?duration:Math.min(duration,player?player.currentTime:elapsed+(running?(performance.now()-stamp)/1000:0));
  $('.clock span').textContent=clock(t);
  $('.clock span:last-child').textContent=(player?'−':'≈ −')+clock(Math.max(0,duration-t));
  bars.forEach((bar,i)=>bar.classList.toggle('played',t*bars.length>i*duration));
  play.textContent=running?'Ⅱ':done?'↺':'▶';play.setAttribute('aria-label',running?'Pause':done?'Replay':'Play');
 }
 function finish(){running=false;done=true;ownSpeech=false;draw()}
 function fail(){
  if(disposed)return;
  running=false;ownSpeech=false;draw();
  status.textContent='Audio unavailable here. Read the full conversation below.';
  const transcript=box.closest('.oak').querySelector('details');transcript.open=true;
 }
 function reset(){
  serial++;clearTimeout(pauseTimer);
  if(player){player.pause();player.currentTime=0}
  request=null;if(ownSpeech){speechSynthesis.cancel();speechSynthesis.resume();ownSpeech=false}
  running=done=false;part=elapsed=0;draw()
 }
 function next(token){
  if(disposed||token!==serial||!running)return;
  if(part===lines.length)return finish();
  const {f,m}=britishVoices(),voice=isCall&&part%2===0?f:m;
  if(!voice)return fail();
  request=new SpeechSynthesisUtterance(lines[part]);request.voice=voice;request.lang='en-GB';
  request.rate=isCall?(part%2===0?1:0.98):1.04;
  request.onend=()=>{if(token!==serial||disposed)return;request=null;part++;pauseTimer=setTimeout(()=>next(token),210)};
  request.onerror=()=>{if(token===serial)fail()};
  ownSpeech=true;speechSynthesis.speak(request)
 }
 function availability(){
  if(disposed||path)return;
  const {f,m}=britishVoices(),ok=window.omnio.britishVoicePreview&&m&&(!isCall||f);
  play.disabled=again.disabled=!ok;
  status.textContent=ok?'Illustrative British speech · Voice quality depends on your device.':'British audio unavailable on this device. Read the transcript below.';
  if(!ok)box.closest('.oak').querySelector('details').open=true;
 }
 if(path){
  player=new Audio();player.preload='metadata';player.controls=false;
  player.onloadedmetadata=()=>{if(Number.isFinite(player.duration))duration=player.duration;draw()};
  player.onended=finish;player.onerror=fail;player.src=path;
  status.textContent='Illustrative recording';
 }else{availability();window.speechSynthesis?.addEventListener('voiceschanged',availability)}
 function start(){
  if(done)reset();stamp=performance.now();running=true;
  if(player)player.play().catch(fail);
  else if(request&&ownSpeech)speechSynthesis.resume();
  else{clearTimeout(pauseTimer);next(serial)}
  draw()
 }
 play.onclick=()=>{if(!running)return start();elapsed+=(performance.now()-stamp)/1000;running=false;if(player)player.pause();else if(request)speechSynthesis.pause();draw()};
 again.onclick=()=>{reset();request=null;start()};
 const timer=setInterval(()=>{if(running)draw()},250);draw();
 stopVoice=()=>{disposed=true;clearInterval(timer);reset();window.speechSynthesis?.removeEventListener('voiceschanged',availability);stopVoice=()=>{}}
}
window.addEventListener('pagehide',()=>stopVoice());
window.addEventListener('pageshow',e=>{if(e.persisted)initPlayer()});
