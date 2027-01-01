(()=>{
const cfg=window.omnio, form=document.getElementById('enquiry'),by=id=>document.getElementById(id);
if(form){
 const f=form.elements,topic=f.interest,method=f.preference,trial=by('trialinfo'),btn=form.querySelector('[type=submit]'),status=by('form-status'),failed=by('failed'),sent=by('sent');
 const choices={trial:'Free trial',book:'Request a call',discovery:'Request a call',starter:'Starter package',growth:'Growth package',scale:'Scale package',custom:'Custom package',s0:'Call handling & diary bookings',s1:'Quotes, estimates & follow-ups',s2:'Invoicing & payment chasing',s3:'Purchase orders & supplier admin',s4:'Certificates, warranties & service reminders',s5:'Software & record management'};
 const alias={'call-handling':'s0',quotes:'s1',invoicing:'s2','purchase-orders':'s3',certificates:'s4',software:'s5'};
 const key=(new URLSearchParams(location.search).get('interest')||'').toLowerCase();
 const value=choices[alias[key]||key];
 if(typeof value==='string'){
  if(!Array.from(topic.options).some(o=>o.value===value))topic.add(new Option(value));
  topic.value=value;
 }
 if(!cfg.staging&&/^[1-9]\d{7,14}$/.test(cfg.whatsapp.replace(/[\s()+-]/g,'')))method.add(new Option('WhatsApp'));
 const clear=el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');by('err-'+el.name)?.remove()};
 const issue=(el,msg)=>{
  clear(el);const t=document.createElement('span');t.id='err-'+el.name;t.className='issue';t.textContent=msg;
  el.after(t);el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',t.id)
 };
 const update=()=>{
  trial.hidden=topic.value!=='Free trial';if(trial.hidden)trial.querySelector('details').open=false;
  f.phone.required=topic.value==='Request a call'||['Telephone','WhatsApp'].includes(method.value);
  f.message.required=topic.value==='General enquiry';
  by('telmark').textContent=f.phone.required?' *':'';
  by('msgmark').textContent=f.message.required?' *':'';
  clear(f.phone);clear(f.message)
 };
 topic.onchange=()=>{update();if(!trial.hidden)trial.scrollIntoView({block:'start'})};
 method.onchange=update;update();form.noValidate=true;
 if(!trial.hidden)setTimeout(()=>trial.scrollIntoView(),180);
 form.oninput=e=>clear(e.target);
 function validate(){
  for(const el of [f.name,f.email,f.phone,f.message]){
   clear(el);
   if(el.required&&!el.value.trim())issue(el,({name:'Enter your name.',email:'Enter your email address.',phone:'Enter a phone number so we can contact you.',message:'Tell us how we can help.'})[el.name]);
   else if(el===f.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value))issue(el,'Enter a valid email address.');
   else if(el===f.phone&&el.value.trim()&&(!/^[+()\d .-]+$/.test(el.value)||!/^\d{7,15}$/.test(el.value.replace(/\D/g,''))))issue(el,'Check your phone number, including the area code.')
  }
  const bad=form.querySelector('[aria-invalid=true]');if(bad)bad.focus();return !bad;
 }
 const answers={
 general:['Thank you for getting in touch.','We’ve received your enquiry and will be in touch shortly.'],
 'Free trial':['Thank you for your interest in our free trial.','We’ll be in touch to discuss your requirements and arrange the next steps.'],
 'Request a call':['Thank you for requesting a call.','We’ll give you a call during our normal office hours.']};
 let mode='loading',busy=false,tokenOK=false;
 function done(kind){
  const [head,body]=answers[kind]||answers.general;
  sent.querySelector('h2').textContent=head;sent.querySelector('p').textContent=body;
  sent.querySelector('small').textContent=cfg.staging?'Preview only. No enquiry or email was sent.':'';
  form.reset();form.hidden=trial.hidden=true;sent.hidden=false;sent.focus();sent.scrollIntoView({block:'start'})
 }
 sent.querySelector('a').onclick=e=>{e.preventDefault();if(window.reviewQuery!==undefined)parent.goToPage("contact.html#enquiry");else location.href="contact.html"};
 function fallback(){
  mode='draft';btn.disabled=false;btn.textContent='Open email draft →';
  status.textContent='Online sending is unavailable. Review and send the draft in your email app or email '+cfg.email+' directly.'
 }
 if(cfg.staging){
  mode='demo';btn.disabled=false;status.textContent='Preview only. Use sample details to try the form. Nothing will be sent.'
 }else if(location.protocol==='file:')fallback();
 else fetch('api/contact.php',{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(c=>{
  if(!c.enabled)return fallback();
  const script=document.createElement('script');
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload=()=>{
   mode='live';status.textContent='Complete the security check to send your enquiry.';
   window.turnstile.render('#challenge',{sitekey:c.sitekey,size:'flexible',callback:()=>{if(mode==='live'){tokenOK=true;btn.disabled=busy;status.textContent=''}},'expired-callback':()=>{tokenOK=false;btn.disabled=true},'error-callback':()=>{fallback();return true}})
  };script.onerror=fallback;document.head.append(script)
 }).catch(fallback);
 form.onsubmit=async e=>{
  e.preventDefault();if(busy||btn.disabled)return;
  failed.hidden=true;if(!validate())return;
  const data=new FormData(form),kind=topic.value;
  if(mode==='draft'){
   const body=['name','business','email','phone','preference','interest','message'].map(k=>k.toUpperCase()+' — '+data.get(k)).join('\n');
   status.textContent='Send the draft from your email app. If it did not open, email '+cfg.email+' directly.';
   location.href='mailto:'+cfg.email+'?subject='+encodeURIComponent('Omnio enquiry — '+kind)+'&body='+encodeURIComponent(body);return
  }
  if(mode!=='demo'&&!tokenOK)return;
  busy=true;btn.disabled=true;btn.textContent='Sending…';form.setAttribute('aria-busy','true');
  const fields=[...form.querySelectorAll('input:not([type=hidden]),select,textarea')];fields.forEach(el=>el.disabled=true);
  let failure='We couldn’t send your enquiry. Please try again or contact us directly by telephone or email.';
  try{
   if(mode==='demo'){await new Promise(resolve=>setTimeout(resolve,500));done(kind);return}
   const response=await fetch(form.action,{method:'POST',body:data});
   const d=await response.json();
   if(response.ok&&d.sent===true){done(kind);return}
   if(response.status===429)failure='Please wait 15 minutes before trying again or contact us directly.';
   if(d.field&&['name','email','phone','message','interest','preference'].includes(d.field))issue(f[d.field],d.message);
   if(d.check)failure='Please repeat the security check and try again.'
  }catch{failure='We couldn’t confirm delivery. Please contact us directly to check before trying again.'}
  finally{
   busy=false;form.removeAttribute('aria-busy');fields.forEach(el=>el.disabled=false);
   if(!form.hidden){
    failed.querySelector('p').textContent=failure;failed.hidden=false;btn.textContent='Send enquiry →';
    tokenOK=false;btn.disabled=true;if(window.turnstile)window.turnstile.reset();else fallback();
    (form.querySelector('[aria-invalid=true]')||failed).focus()
   }
  }
 }
}
const cal=by('calendar');
if(cal){
 const btn=by('load-calendar'),link=by('calendar-link'),note=by('booknote');
 if(!cfg.staging&&/^https:\/\//i.test(cfg.calendar)){
  link.href=cfg.calendar;link.hidden=btn.hidden=false;
  note.textContent='Showing times connects to '+new URL(cfg.calendar).hostname+'.';
  btn.onclick=()=>{
   const frame=document.createElement('iframe'),u=new URL(cfg.calendar);u.searchParams.set('embed','true');
   frame.src=u.href;frame.title='Book a call with Omnio';cal.replaceChildren(frame);btn.hidden=true;cal.focus();cal.scrollIntoView()
  }
 }else note.textContent='Online booking is currently unavailable. You can still request a call.'
}
})();
