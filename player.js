// Recorded audio only; never synthesise speech on the visitor's device.
let stopVoice=()=>{};
function speechPanel(key){
 const bars=Array.from({length:56},(_,i)=>'<i style="height:'+Math.round(15+76*Math.abs(Math.sin(i*1.33)*Math.cos(i*.29)))+'%"></i>').join('');
 return '<div class="phone player" data-track="'+key+'"><b>'+(key==='call'?'Incoming enquiry':'WhatsApp voice note')+'</b><div class="transport"><button class="play" type="button" aria-label="Play">▶</button><div class="visual" aria-hidden="true">'+bars+'</div><button type="button" class="again" aria-label="Replay from start" title="Replay">↺</button></div><div class="clock"><span>0:00</span><span></span></div><p class="small status" role="status"></p></div>';
}
function initPlayer(){
 stopVoice();
 const box=document.querySelector('.player');if(!box)return;
 const key=box.dataset.track,path=window.omnio?.audio?.[key],lines=key==='call'?scripts[1]:[key==='extra'?scripts[2]:scripts[0]];
 const $=s=>box.querySelector(s),play=$('.play'),again=$('.again'),status=$('.status'),bars=[...box.querySelectorAll('i')];
 let player=null,disposed=false,done=false,running=false,failed=false,serial=0;
 let duration=lines.reduce((sum,t)=>sum+t.split(/\s+/).length/2.55+.2,0);
 const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 function draw(){
  const t=done?duration:Math.min(duration,player?.currentTime||0);
  $('.clock span').textContent=clock(t);
  $('.clock span:last-child').textContent=(player&&Number.isFinite(player.duration)?'−':'≈ −')+clock(Math.max(0,duration-t));
  bars.forEach((bar,i)=>bar.classList.toggle('played',t*bars.length>i*duration));
  play.textContent=running?'Ⅱ':done?'↺':'▶';play.setAttribute('aria-label',running?'Pause':done?'Replay':'Play');
 }
 function fail(){
  if(disposed)return;
  running=false;failed=true;if(player)player.pause();draw();
  status.textContent='Audio could not be played. Read the transcript below.';
  const transcript=box.closest('.oak')?.querySelector('details');if(transcript)transcript.open=true;
 }
 function makePlayer(){
  player=new Audio();player.preload='none';player.controls=false;
  player.addEventListener('loadedmetadata',()=>{if(!disposed&&Number.isFinite(player.duration)){duration=player.duration;draw()}});
  player.addEventListener('timeupdate',()=>{if(!disposed)draw()});
  player.addEventListener('ended',()=>{if(!disposed){running=false;done=true;draw()}});
  player.addEventListener('error',fail);
  player.src=path;
 }
 function reset(){serial++;running=false;done=false;failed=false;if(player){player.pause();try{player.currentTime=0}catch(e){}}draw()}
 function start(){
  if(disposed)return;
  if(!path){fail();return;}
  if(done)reset();
  if(failed&&player){player.pause();player=null;failed=false;}
  if(!player)makePlayer();
  status.textContent='';running=true;const token=++serial;draw();
  player.play().catch(()=>{if(token===serial&&!disposed)fail()});
 }
 play.onclick=()=>{if(!running){start();return;}serial++;running=false;player?.pause();draw()};
 again.onclick=()=>{reset();start()};
 draw();
 stopVoice=()=>{disposed=true;serial++;if(player){player.pause();player.removeAttribute('src');player.load()}stopVoice=()=>{}};
}
window.addEventListener('pagehide',()=>stopVoice());
window.addEventListener('pageshow',e=>{if(e.persisted)initPlayer()});
