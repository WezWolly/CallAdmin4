const dayPhotos={"electrician-van": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/electrician-van.webp\"><img src=\"images/desktop/electrician-van.webp\" alt=\"Electrician lifting a toolbox from his van. Example notification \u2014 Enquiry answered by Omnio &amp; Co.\" fetchpriority=\"high\" decoding=\"async\"></picture>", "electrician-survey": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/electrician-survey.webp\"><img src=\"images/desktop/electrician-survey.webp\" alt=\"Electrician marking a wall during a kitchen survey.\" loading=\"lazy\" decoding=\"async\"></picture>", "electrician-voice-note": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/electrician-voice-note.webp\"><img src=\"images/desktop/electrician-voice-note.webp\" alt=\"Electrician recording a voice note in his parked van.\" loading=\"lazy\" decoding=\"async\"></picture>", "electrician-home": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/electrician-home.webp\"><img src=\"images/desktop/electrician-home.webp\" alt=\"Electrician arriving home to a hug from his daughter.\" loading=\"lazy\" decoding=\"async\"></picture>", "assistant-calendar": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/assistant-calendar.webp\"><img src=\"images/desktop/assistant-calendar.webp\" alt=\"Office assistant checking appointment availability during a call.\" loading=\"lazy\" decoding=\"async\"></picture>", "assistant-desk": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/assistant-desk.webp\"><img src=\"images/desktop/assistant-desk.webp\" alt=\"Office assistant taking a customer call at her desk.\" loading=\"lazy\" decoding=\"async\"></picture>", "plumber-inspection": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/plumber-inspection.webp\"><img src=\"images/desktop/plumber-inspection.webp\" alt=\"Plumber inspecting the pipework under a kitchen sink.\" loading=\"lazy\" decoding=\"async\"></picture>", "plumber-diary": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/plumber-diary.webp\"><img src=\"images/desktop/plumber-diary.webp\" alt=\"Plumber checking his next booking beside his van.\" loading=\"lazy\" decoding=\"async\"></picture>", "engineer-record": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/engineer-record.webp\"><img src=\"images/desktop/engineer-record.webp\" alt=\"Engineer recording a service visit on a tablet.\" loading=\"lazy\" decoding=\"async\"></picture>", "engineer-customer": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/engineer-customer.webp\"><img src=\"images/desktop/engineer-customer.webp\" alt=\"Engineer reviewing a service record with a customer.\" loading=\"lazy\" decoding=\"async\"></picture>", "builder-survey": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/builder-survey.webp\"><img src=\"images/desktop/builder-survey.webp\" alt=\"Builder checking a floor plan on site.\" loading=\"lazy\" decoding=\"async\"></picture>", "builder-delivery": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/builder-delivery.webp\"><img src=\"images/desktop/builder-delivery.webp\" alt=\"Builder checking a delivery note against timber supplies.\" loading=\"lazy\" decoding=\"async\"></picture>", "heating-radiator": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/heating-radiator.webp\"><img src=\"images/desktop/heating-radiator.webp\" alt=\"Heating engineer checking a radiator and recording the visit\" loading=\"lazy\" decoding=\"async\"></picture>", "heating-consultation": "<picture class=\"omnio-photo\"><source media=\"(max-width: 740px)\" srcset=\"images/mobile/heating-consultation.webp\"><img src=\"images/desktop/heating-consultation.webp\" alt=\"Heating engineer taking notes during a home visit\" loading=\"lazy\" decoding=\"async\"></picture>"};
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const trades=[
 ['Electrician','a kitchen rewire','a survey','the socket count and room list','a quote with labour and materials separated','Kitchen survey','Check the proposed socket positions'],
 ['Plumber','a leaking kitchen tap','a repair visit','the parts fitted and your labour time','an invoice ready for your approval','Tap repair','Check access to the stopcock'],
 ['Gas engineer','a landlord gas safety check','an inspection','the completed record','a filed copy and a renewal reminder','Annual inspection','Confirm access with the tenant'],
 ['Builder','a rear extension','a site meeting','your measurements and provisional costs','an estimate with exclusions listed','Site meeting','Ask for a copy of the plans'],
 ['Heating engineer','an unevenly heated room','a heating assessment','your findings and recommended next steps','a customer summary and a follow-up date','Heating assessment','Confirm which rooms are affected'],
 ['Your business','a new job','a first visit','your notes and agreed price','a branded quote for approval','Customer visit','Confirm postcode and parking']
];
const docs=[
 ['Incoming call','“Could someone come round on Thursday to look at a dripping tap?”','Call summary','CALL 024',[['Customer','Sam T.'],['Job','Kitchen tap repair'],['Area','E17'],['Preferred time','Thursday morning'],['Next step','Confirm availability']],'No appointment promised until the diary is checked.'],
 ['Voice note · transcript','“For the hallway, allow three hours at £50 and £65 for materials. Leave decorating out.”','Quote for approval','Q 018',[['Labour · 3 × £50','£150'],['Materials','£65'],['Subtotal','£215'],['Excluded','Decorating']],'Draft only · Check tax treatment and approve before sending.'],
 ['Site notebook','Patio / 18 m². Grey slabs. Take old ones away. Check side access.','Job brief','JOB 041',[['Work','Replace paving'],['Area','18 m²'],['Finish','Grey slabs'],['Disposal','Include removal'],['To confirm','Access and costs']],'Missing details flagged before quoting.'],
 ['Materials list','“Six packs of tiles at £28 each. Deliver to job 41 on Friday. Check with me first.”','Purchase order','PO 032',[['Job reference','041'],['Quantity','6 packs'],['Unit cost','£28'],['Subtotal','£168'],['Requested delivery','Friday']],'Awaiting approval · No order placed.'],
 ['Completion message','“Bathroom repair complete. Two hours at £55 plus a £24 part. Seven-day terms.”','Draft invoice','INV 063',[['Work','Bathroom repair'],['Labour','£110'],['Parts','£24'],['Subtotal','£134'],['Terms','7 days']],'Draft only · Check tax treatment before issue.'],
 ['Your instruction','“Please check invoice 63. If it’s still unpaid, give Alex a gentle reminder.”','Payment reminder','EMAIL',[['Subject','Invoice 063'],['Status','Draft for review']],'Hi Alex, just checking you received invoice 063 for the bathroom repair. Could you let us know when we can expect payment? If you’ve already paid, thank you.'],
 ['Your preference','“Send me a short update at the end of the day. Put anything you need from me first.”','Daily update','17:15',[['Your approval needed','Quote Q018'],['New enquiries','5'],['Visits booked','3'],['Invoices prepared','2'],['Tomorrow','Follow up 2 quotes']],'One customer is waiting for confirmation of Thursday’s visit.']
];
function sheet(title,ref,rows,note){return '<div class="paper"><div class="spread"><h3>'+title+'</h3><small>'+ref+'</small></div>'+rows.map(([a,b])=>'<div class="entry"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'<p class="fine">'+note+'</p></div>'}
function panel(key,i){
 if(key==='day'){
 let [name,job,visit,info,result,title,check]=trades[i];
 const second=['services','why'].includes(document.body.dataset.page);
 const keys=['electrician-survey',second?'plumber-diary':'plumber-inspection',second?'engineer-customer':'engineer-record',second?'builder-delivery':'builder-survey',second?'heating-consultation':'heating-radiator',null];
 const photo=keys[i]?dayPhotos[keys[i]]:'';

 let list=[['08:15','New enquiry','While you’re on site, we answer a call about '+job+'.'],['10:30','Visit arranged','We check the postcode and book '+visit+' within your agreed slots.'],['15:45','Notes received','After the visit, you send us '+info+'.'],['16:50','Admin sorted','We prepare '+result+'.']];
 return '<div class="split"><div class="timeline">'+list.map(([time,t,v])=>'<div><small>'+time+'</small><div><b>'+t+'</b><p>'+v+'</p></div></div>').join('')+'</div><div class="sample">'+photo+'<span class="hand sticker">In your diary</span>'+sheet(title,'Example',[['Trade',name],['Visit','Today · 2pm'],['Customer','Jamie R.'],['Before arrival',check]],'Illustrative diary entry · Timings vary by job.')+'</div></div>'}
 if(key==='doc'&&i<4)return oakExample(i);if(key==='doc'){let [type,words,title,ref,rows,note]=docs[i];return '<div class="split"><div><div class="eyebrow">What you send us</div><div class="source"><small>'+type+'</small><p class="'+(i===2?'hand':'quote')+'">'+words+'</p>'+(i===1?'<div class="wave" aria-hidden="true">'+Array.from({length:30},(_,j)=>'<i style="height:'+(8+Math.abs(Math.sin(j*13)*32))+'px"></i>').join('')+'</div>':'')+'</div><p class="fine muted">Fictional example · Prices shown are for the sample job.</p></div><div><div class="eyebrow">What we prepare</div>'+sheet(title,ref,rows,note)+'</div></div>'}
 if(key==='route')return '<h3>'+['You’re on a job','You miss a call','Your day has ended'][i]+'</h3><p>'+['Switch on forwarding. We answer in your business name, take details and book suitable jobs.','Set your line to divert after a few rings where supported. If you pick up, the call stays with you.','During agreed cover hours we follow your instructions. Outside service hours the caller can leave a voicemail.'][i]+'</p>';
 return "";
}
function estimate(c,m,a,w){const hours=(c*m/60+a)*w;const options=[[5,195,'Starter'],[12,445,'Growth'],[20,695,'Scale']].map(([h,price,name])=>({name,extra:Math.max(0,hours-h),cost:price+Math.max(0,hours-h)*45}));return {hours,options,best:options.reduce((a,b)=>b.cost<=a.cost?b:a)}}
const fmt=v=>v.toLocaleString('en-GB',{maximumFractionDigits:2});
function update(){
 let fields=['calls','minutes','admin','weeks'].map(k=>$('#'+k)),r=$('#result');
 if(fields.some(x=>x.value===''||!x.validity.valid)){r.textContent='Enter valid values in all four fields. Choose between one and five weeks.';return}
 let {hours,options,best}=estimate(...fields.map(x=>Number(x.value)));
 const fit=options.find(o=>o.extra===0);
 r.innerHTML='<small>Estimated monthly workload</small><div class="price">'+fmt(hours)+' <span>hours / month</span></div><h3>'+(hours>20?'Ask for a custom plan':hours===0?'No hours entered':best.name+' · £'+fmt(best.cost))+'</h3><p>'+(hours>20?'Your estimate exceeds our largest included allowance.':hours===0?'Try a typical week to compare packages.':'Lowest estimated cost for this workload. '+(best.extra>0?'Includes about '+fmt(best.extra)+' extra hours, subject to approval and availability.':'Fits within the included hours.'))+'</p>'+(hours>0&&fit&&fit!==best?'<p>For recurring work, '+fit.name+' covers this estimate within the monthly allowance for £'+fmt(fit.cost)+'.</p>':'')+options.map(o=>'<div class="entry"><span>'+o.name+(o.extra>0?' + '+fmt(o.extra)+'h':'')+'</span><b>£'+fmt(o.cost)+'</b></div>').join('')+'<p class="fine">Plan price + hours above the allowance × £45. Totals use unrounded time.</p><div class="actions"><a class="btn" href="contact.html?interest='+(hours>20?'custom':hours===0?'general':best.name)+'">Discuss this estimate →</a></div>'
}
function notify(t,p){$('#noticeTitle').textContent=t;$('#notice p').textContent=p;$('#notice').showModal()}
function menu(open){$('#links').classList.toggle('open',open);$('.burger').setAttribute('aria-expanded',open)}
function filterFaq(){
 let term=$('#find').value.trim().toLowerCase(),n=0;all('.topics details').forEach(x=>{x.hidden=!x.textContent.toLowerCase().includes(term);if(!x.hidden)n++});all('.topics>div').forEach(x=>x.hidden=![...x.querySelectorAll('details')].some(y=>!y.hidden));$('#count').textContent=n?n+' questions':'No matches. Try another word or contact us.'
}
const config=window.omnio;
const current=document.body.dataset.page;
const digits=config.whatsapp.replace(/[\s()+-]/g,'');
const enabled=/^[1-9]\d{7,14}$/.test(digits);
all('[data-wa]').forEach(x=>{
 x.setAttribute('aria-label',enabled?'Chat on WhatsApp':'WhatsApp availability');
 x.onclick=()=>{if(enabled){window.open('https://wa.me/'+digits+(config.message?'?text='+encodeURIComponent(config.message):''),'_blank','noopener,noreferrer')}else notify('WhatsApp coming soon','Messaging is not enabled yet. Please call '+config.phone+' or email '+config.email+'.')}
});
all('[data-telephone]').forEach(x=>{x.textContent=config.phone;x.href='tel:'+config.phone.replace(/[^+0-9]/g,'')});
all('[data-email]').forEach(x=>{x.textContent=config.email;x.href='mailto:'+config.email});
$('#dismiss').onclick=()=>$('#notice').close();
$('.burger').onclick=()=>menu(!$('#links').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#links').classList.contains('open')){menu(false);$('.burger').focus()}});
document.addEventListener('click',e=>{
 if(!e.target.closest('.burger'))menu(false);
 const x=e.target.closest('[data-switch]');if(!x)return;
 const key=x.dataset.switch;
 all('[data-switch="'+key+'"]').forEach(y=>y.setAttribute('aria-pressed',y===x));
 if(key==='doc')stopVoice();
 $('[data-output="'+key+'"]').innerHTML=panel(key,+x.dataset.index);
 if(key==='doc')initPlayer()
});
all('[data-output]').forEach(x=>{
 const key=x.dataset.output,index=current==='services'&&key==='doc'?1:0;
 all('[data-switch="'+key+'"]').forEach(y=>y.setAttribute('aria-pressed',Number(y.dataset.index)===index));
 x.innerHTML=panel(key,index)
});
if(current==='pricing'){all('.calc input').forEach(x=>x.oninput=update);update()}
if(current==='faq'){$('#find').oninput=filterFaq;filterFaq();all('.jump a').forEach(a=>a.onclick=()=>{$('#find').value='';filterFaq()})}
function reveal(){
 const id=location.hash.slice(1);if(!id)return;
 const el=document.getElementById(id);
 if(el){const details=el.querySelector('details');if(details&&/^(s|f)\d+$/.test(id))details.open=true;el.scrollIntoView()}
}
if($('[data-output="doc"]')){mountOak();initPlayer()}
window.addEventListener('hashchange',reveal);reveal();
