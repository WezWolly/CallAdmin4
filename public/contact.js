const cfg=window.omnio;
const form=document.getElementById('enquiry');
if(form){
 const interests={trial:'4-week trial',starter:'Starter package',growth:'Growth package',scale:'Scale package',discovery:'Discovery call',book:'Discovery call',custom:'Custom package',s0:'Inbound Call Handling & Diary Booking',s1:'Quotes, Estimates & Follow-Ups',s2:'Invoicing, reminders and payment chasing',s3:'Purchase Orders & Supplier Admin',s4:'Certificate, warranty and document management',s5:'Software & Tools Integration'};
 const aliases={'call-handling':'s0',quotes:'s1',invoicing:'s2','purchase-orders':'s3',certificates:'s4',software:'s5'};
 const query=(new URLSearchParams(location.search).get('interest')||'').toLowerCase();
 const choice=interests[aliases[query]||query];
 if(typeof choice==='string')form.elements.interest.value=choice;
 const trialBox=document.getElementById('trialinfo');
 function trialView(){trialBox.hidden=form.elements.interest.value!=='4-week trial'}
 form.elements.interest.addEventListener('change',trialView);trialView();
 if(!trialBox.hidden)setTimeout(()=>trialBox.scrollIntoView(),100);
 const status=document.getElementById('form-status'),btn=form.querySelector('button');
 const fallback=()=>{
  btn.disabled=false;btn.textContent='Open email draft →';
  status.textContent='Online submission is off. You can open a draft in your email app and review it before sending.';
 };
 let ready=false;
 if(cfg.staging){btn.disabled=true;btn.textContent='Send enquiry';status.textContent='Preview only. Sending is disabled.'}
 else if(location.protocol==='file:')fallback();
 else fetch('api/contact.php',{cache:'no-store'}).then(r=>r.json()).then(c=>{
  if(!c.enabled)return fallback();
  const script=document.createElement('script');
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload=()=>{
   ready=true;status.textContent='Complete the security check to send your enquiry.';
   turnstile.render('#challenge',{sitekey:c.sitekey,size:'flexible',callback:()=>{btn.disabled=false},'expired-callback':()=>{btn.disabled=true},'error-callback':()=>{ready=false;fallback()}});
  };script.onerror=fallback;document.head.append(script)
 }).catch(fallback);
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(cfg.staging)return;
  const data=new FormData(form);
  if(!ready){
   const body=['name','business','email','phone','message'].map(k=>k.toUpperCase()+' — '+data.get(k)).join('\n');
   status.textContent='Send the draft from your email app. If it did not open, email '+cfg.email+' directly.';
   location.href='mailto:'+cfg.email+'?subject='+encodeURIComponent('Omnio enquiry — '+data.get('interest'))+'&body='+encodeURIComponent(body);return
  }
  btn.disabled=true;status.textContent='Sending…';
  try{const r=await fetch(form.action,{method:'POST',body:data});const d=await r.json();status.textContent=d.message+(r.ok?'':' Repeat the security check to retry.');if(r.ok){form.reset();trialView()}}
  catch{status.textContent='Unable to confirm delivery. Please email us or try again.'}
  finally{if(window.turnstile)turnstile.reset()}
 })
}
const booking=document.getElementById('calendar');
if(booking){
 const btn=document.getElementById('load-calendar'),direct=document.getElementById('calendar-link');
 if(cfg.staging||!cfg.calendar){
  direct.hidden=true;btn.hidden=true;
  booking.textContent='Use the enquiry form to request a call at a convenient time.'
 }else{
  direct.href=cfg.calendar;
  btn.onclick=()=>{
   const frame=document.createElement('iframe');frame.title='Omnio discovery call calendar';frame.src=cfg.calendar+'?embed=true&theme=light';booking.replaceChildren(frame);btn.hidden=true
  }
 }
}
