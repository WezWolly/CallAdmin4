const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
function sheet(title,ref,rows,note){return '<div class="paper"><div class="spread"><h3>'+title+'</h3><small>'+ref+'</small></div>'+rows.map(([a,b])=>'<div class="entry"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'<p class="fine">'+note+'</p></div>'}
const workingDays=[["Electrician", "electrician-voice-note", "Ready for approval", "Kitchen rewire", "Quotation Q-104", [["Labour", "\u00a31,450"], ["Materials", "\u00a3720"], ["Total before VAT", "\u00a32,170"]], [["08:15", "Kitchen survey booked", "We answer a call about a kitchen rewire and book a survey during the call."], ["10:30", "A customer accepts a quote", "We follow up two earlier quotes. One customer accepts, so we flag the job for scheduling."], ["13:45", "Voice note from the van", "After the survey, you send us the scope of work, labour costs and materials."], ["15:30", "Quote ready to check", "We prepare an itemised quote in your branding and send it to you for approval."]]], ["Plumber", "plumber-diary", "Gap filled", "Today\u2019s diary", "Updated 12:15", [["13:00", "Tap repair \u00b7 confirmed"], ["15:30", "Leak inspection \u00b7 revised"], ["Customer", "New arrival time confirmed"]], [["08:30", "Afternoon slot opens up", "A customer cancels. We update your diary and check who asked for an earlier visit."], ["09:00", "The gap is filled", "A customer nearby takes the 1pm slot. We confirm the address and access details."], ["12:15", "Running late?", "You\u2019re running behind. We contact your 3pm customer and agree a new arrival time of 3:30pm."], ["16:30", "Tomorrow\u2019s visits confirmed", "We check access and parking for tomorrow\u2019s jobs and add the details to your diary."]]], ["Gas engineer", "engineer-record", "Three visits booked", "Boiler service reminders", "Booking summary", [["Tuesday \u00b7 09:00", "Service confirmed"], ["Tuesday \u00b7 11:30", "Service confirmed"], ["Thursday \u00b7 14:00", "Service confirmed"]], [["08:45", "Upcoming services identified", "We check your records for customers whose annual boiler services are coming up."], ["10:00", "Reminders sent", "We send your agreed reminder to customers who are due to hear from you."], ["13:30", "Three visits booked", "Three customers reply. We agree suitable times within the slots you\u2019ve made available."], ["16:00", "Records updated", "We log each booking and send you a summary of confirmed visits and outstanding replies."]]], ["Builder", "builder-delivery", "Delivery confirmed", "Materials order", "PO-027", [["Site", "Rear extension"], ["Order", "Timber and fixings"], ["Delivery", "Tomorrow \u00b7 08:00\u201310:00"]], [["08:00", "A handwritten list arrives", "You send a photo of the materials list for a rear extension. We check an unclear quantity with you."], ["09:15", "Supplier prices compared", "We ask your preferred suppliers for prices, stock levels and delivery slots."], ["11:30", "Purchase order drafted", "You choose the supplier. We prepare the purchase order and send it to you for approval."], ["14:45", "Delivery confirmed", "Once you approve, we issue the order and confirm tomorrow\u2019s delivery window with the supplier."]]], ["Heating engineer", "heating-radiator", "Invoice sent", "Installation invoice", "Invoice INV-082", [["Work completed", "Radiator installation"], ["Payment terms", "14 days"], ["Status", "Sent \u00b7 awaiting payment"]], [["08:30", "Overdue invoices flagged", "We check your payment records and set aside any invoices with an open query."], ["10:15", "Payment reminders sent", "We follow up agreed overdue balances using the wording you\u2019ve approved."], ["13:00", "Installation complete", "You send the labour and parts costs for a radiator installation. We draft the invoice."], ["15:30", "Invoice issued", "Once you approve the invoice, we send it to the customer and update your records."]]], ["Other trade", "assistant-desk", "Your daily update", "End-of-day summary", "16:45", [["Customer replies", "6 sent"], ["Job files", "4 updated"], ["Your decision", "Approve revised price"]], [["08:15", "Inbox reviewed", "We sort your messages and flag a revised supplier price that needs your decision."], ["10:30", "Customers kept informed", "We answer six routine enquiries using your agreed instructions."], ["14:00", "Job files brought up to date", "We file photos and customer notes against four jobs in your existing system."], ["16:45", "One decision left for you", "We send a short summary of completed work and highlight the supplier price awaiting approval."]]]];
const journeys=[
['All calls','Calls come directly to Omnio. We answer in your business name and handle enquiries according to your instructions.',['Customer calls your existing number','All calls divert to Omnio','We answer in your business name']],
['When busy','Already on another call? Incoming calls are diverted to us so customers aren’t left waiting.',['Customer calls your number','Your line is busy','The call diverts to Omnio','We answer in your business name']],
['No answer','Your phone rings first. If you’re unable to answer after an agreed number of rings, the call comes through to us.',['Customer calls your existing number','Your mobile rings','You are unable to answer','The call diverts to Omnio','We answer in your business name']],
['When unavailable','Taking a day off, attending a meeting or going on holiday? Forward your calls to us during your agreed cover hours.',['You turn on forwarding','Customer calls your number','Omnio receives the call during agreed cover hours','We answer in your business name']]
];
function panel(key,i){
 if(key==='day'){
 const [name,pic,tag,title,ref,rows,events]=workingDays[i];
 return '<div class="split"><div class="timeline">'+events.map(([time,t,v])=>'<div><small>'+time+'</small><div><b>'+t+'</b><p>'+v+'</p></div></div>').join('')+'</div><div class="sample"><picture class="omnio-photo"><img src="images/desktop/'+pic+'.webp" alt="'+({'electrician-voice-note':'Electrician recording a voice note in a parked van','plumber-diary':'Tradesperson checking a diary beside a van','engineer-record':'Engineer checking job records on a tablet','builder-delivery':'Builder receiving materials on site','heating-radiator':'Heating engineer working on a radiator','assistant-desk':'Office assistant at a desk wearing a headset'}[pic]||name+' at work')+'"></picture><span class="hand sticker">'+tag+'</span>'+sheet(title,ref,rows,'Illustrative example. Timings and outcomes vary.')+'</div></div>'
 }
 if(key==='doc')return oakExample(i);
 if(key==='route'){
 const [title,desc,stages]=journeys[i];return '<h3>'+title+'</h3><p>'+desc+'</p><ol class="journey">'+stages.map((v,j)=>'<li style="--step:'+j+'">'+v+'</li>').join('')+'</ol>'
 }
 if(key==='usage'){
 const pct=[50,75,90,100][i],used=12*pct/100;
 return '<div class="meter"><div style="width:'+pct+'%"></div></div><b>'+pct+'% used</b>'+[['Monthly allowance','12 hours'],['Hours used',used],['Remaining',Number((12-used).toFixed(1))+' hours'],['Extra hours authorised','None'],['Extra hourly rate','£45']].map(([a,b])=>'<div class="entry"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'<p class="message"><b>Example notification</b><br>'+['You’ve used half your monthly hours. You have 6 hours left.','You have 3 hours left. Additional time costs £45 an hour and requires your approval.','You have 1 hour 12 minutes left. Please let us know if you’d like to discuss extra time.','You’ve reached your allowance. Admin is paused and calls follow your agreed fallback arrangements.'][i]+'</p>'
 }
}
function estimate(c,m,a,w){const hours=(c*m/60+a)*w;const options=[[5,195,'Starter'],[12,445,'Growth'],[20,695,'Scale']].map(([h,price,name])=>({name,extra:Math.max(0,hours-h),cost:price+Math.max(0,hours-h)*45}));return {hours,options,best:options.reduce((a,b)=>b.cost<=a.cost?b:a)}}
const fmt=v=>v.toLocaleString('en-GB',{maximumFractionDigits:2});
const money=v=>v.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
function update(){
 let fields=['calls','minutes','admin','weeks'].map(k=>$('#'+k)),r=$('#result');
 if((!$('#rc-monthly-import')||$('#rc-monthly-import').hidden)&&fields.some(x=>x.value===''||!x.validity.valid)){r.textContent='Enter valid values in all four fields. Choose between one and five weeks.';return}
 const imported=$('#rc-monthly-import'),direct=imported&&!imported.hidden;
 let directField=$('#rc-monthly-value');if(direct&&(!directField.value||!directField.validity.valid)){r.textContent='Enter valid monthly hours.';return}
 let {hours,options,best}=direct?estimate(0,0,Number(directField.value),1):estimate(...fields.map(x=>Number(x.value)));
 const fit=options.find(o=>o.extra===0);
 r.innerHTML='<small>Estimated monthly workload</small><div class="price">'+fmt(hours)+' <span>hours / month</span></div><h3>'+(hours===0?'No hours entered':best.name+' · £'+money(best.cost))+'</h3><p>'+(hours>20?'Lowest estimated cost including additional time. You may also benefit from a custom plan.':hours===0?'Try a typical week to compare packages.':'Lowest estimated cost for this workload. '+(best.extra>0?'Includes about '+fmt(best.extra)+' extra hours, subject to approval and availability.':'Fits within the included hours.'))+'</p>'+(hours>0&&fit&&fit!==best?'<p>For recurring work, '+fit.name+' covers this estimate within the monthly allowance for £'+money(fit.cost)+'.</p>':'')+options.map(o=>'<div class="entry '+(o===best&&hours?'lowest':'')+'"><span>'+o.name+' · '+[5,12,20][options.indexOf(o)]+'h included'+(o.extra>0?' + '+fmt(o.extra)+'h':'')+'</span><b>£'+money(o.cost)+'</b></div>').join('')+'<p class="fine">Plan price + hours above the allowance × £45. Totals use unrounded time.</p><div class="actions"><a class="btn" href="contact.html?interest='+(hours===0?'general':best.name.toLowerCase())+'#enquiry">Discuss '+(hours===0?'my estimate':best.name)+' →</a></div>'
}
function notify(t,p){$('#noticeTitle').textContent=t;$('#notice p').textContent=p;$('#notice').showModal()}
function menu(open){$('#links').classList.toggle('open',open);$('.burger').setAttribute('aria-expanded',open)}
function initQuestions(){
 const input=$('#find'),reset=$('#fqclear'),picker=$('#fqselect'),blocks=all('.fqblock'),links=all('.fqnav a');
 const clean=t=>t.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9£]+/g,' ').trim();
 function active(id){
  links.forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 function filter(){
  const words=clean(input.value).split(' ').filter(Boolean);
  let count=0;
  blocks.forEach(block=>{
   let shown=0;
   block.querySelectorAll('details').forEach(item=>{
    const content=clean(block.querySelector('h2').textContent+' '+item.innerTextFallback);
    item.hidden=!words.every(word=>content.includes(word));
    if(!item.hidden)shown++;
   });
   block.hidden=!shown;count+=shown;
  });
  reset.hidden=!input.value;
  $('#count').textContent=words.length?(count?count+(count===1?' matching question':' matching questions'):'No matches. Try a different word or contact us below.'):'';
  active(blocks.find(b=>!b.hidden)?.id);
 }
 all('.fqblock details').forEach(item=>item.innerTextFallback=Array.from(item.querySelectorAll('summary,p,th,td,a')).map(n=>n.textContent).join(' '));
 input.addEventListener('input',filter);
 reset.onclick=()=>{input.value='';filter();input.focus()};
 function go(id){
  input.value='';filter();active(id);
  const block=document.getElementById(id);
  block.focus({preventScroll:true});block.scrollIntoView();
 }
 picker.onchange=()=>{if(picker.value)go(picker.value);picker.value=''};
 links.forEach(link=>link.addEventListener('click',()=>go(link.hash.slice(1))));
 document.body.classList.add('fqready');filter();
 let scheduled=false;
 function update(){scheduled=false;const visible=blocks.filter(b=>!b.hidden);active((visible.filter(b=>b.getBoundingClientRect().top<180).pop()||visible[0])?.id)}
 window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}},{passive:true});
}
const config=window.omnio;
const current=document.body.dataset.page;
const digits=config.whatsapp.replace(/[\s()+-]/g,'');
const enabled=!config.staging&&/^[1-9]\d{7,14}$/.test(digits);
all('[data-wa]').forEach(x=>{
 x.hidden=false;if(x.closest('.wa-block'))x.closest('.wa-block').hidden=false;x.setAttribute('aria-label',enabled?'Chat on WhatsApp':'WhatsApp availability');
 x.onclick=()=>{if(enabled){window.open('https://wa.me/'+digits+(config.message?'?text='+encodeURIComponent(config.message):''),'_blank','noopener,noreferrer')}else notify('WhatsApp coming soon','Messaging is not enabled yet. Please call '+config.phone+' or email '+config.email+'.')}
});
all('[data-wa-number]').forEach(x=>{x.textContent=config.whatsapp});
all('[data-telephone]').forEach(x=>{x.textContent=config.phone;x.href='tel:'+config.phone.replace(/[^+0-9]/g,'')});
all('[data-email]').forEach(x=>{x.textContent=config.email;x.href='mailto:'+config.email});
$('#dismiss').onclick=()=>$('#notice').close();
$('.burger').onclick=e=>{
 const open=!$('#links').classList.contains('open');menu(open);
 // Keyboard activation enters the menu; Escape restores the trigger.
 if(open&&e?.detail===0)$('#links a')?.focus();
};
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
 const key=x.dataset.output,requestedDemo=new URLSearchParams(location.search).get('demo'),index=current==='services'&&key==='doc'?(requestedDemo!==null&&/^[0-7]$/.test(requestedDemo)?Number(requestedDemo):1):0;
 all('[data-switch="'+key+'"]').forEach(y=>y.setAttribute('aria-pressed',Number(y.dataset.index)===index));
 x.innerHTML=panel(key,index)
});
if(current==='pricing'){
 function importedHours(){
   const hash=location.hash.slice(1),match=/^calculator-hours=(\d+(?:\.\d+)?)$/.exec(hash),n=match?Number(match[1]):NaN;
   if(!Number.isFinite(n)||n<0||n>10000)return;
   $('#rc-monthly-import').hidden=false;$('#rc-original-estimator').hidden=true;$('#rc-monthly-value').value=n;update();
   $('#calculator').scrollIntoView({block:'start'});
 }
 $('#rc-monthly-value').oninput=update;
 $('#rc-weekly-mode').onclick=()=>{$('#rc-monthly-import').hidden=true;$('#rc-original-estimator').hidden=false;update();$('#calls').focus()};
 all('.weekly input').forEach(x=>x.oninput=update);importedHours();update();window.addEventListener('hashchange',importedHours);
}
if(current==='faq')initQuestions();
function reveal(){
 const id=location.hash.slice(1);if(!id)return;
 const el=document.getElementById(id);
 if(el){const details=el.querySelector('details');if(details&&/^(s|f)\d+$/.test(id))details.open=true;el.scrollIntoView()}
}
if($('[data-output="doc"]')){mountOak();initPlayer()}
window.addEventListener('hashchange',reveal);reveal();
if(current==='pricing'){
 for(const [id,max,step] of [['calls',150,1],['minutes',30,1],['admin',40,0.25]]){
 const field=$('#'+id),slide=document.createElement('input');
 slide.type='range';slide.min=0;slide.max=max;slide.step=step;slide.value=field.value;slide.setAttribute('aria-label',field.parentNode.textContent.trim());
 field.parentNode.after(slide);
 field.addEventListener('input',()=>{slide.max=Math.max(max,+field.value||0);slide.value=field.value});
 slide.addEventListener('input',()=>{field.value=slide.value;update()})
 }
 document.addEventListener('click',e=>{if(e.target.closest('a[href="#carry"]'))$('#carry').open=true});
 if(location.hash==='#carry')$('#carry').open=true;
}
all('.year').forEach(el=>el.textContent=new Date().getFullYear());
all('.services .card').forEach(el=>el.addEventListener('click',e=>{if(!e.target.closest('details,a,button')){let detail=el.querySelector('details');detail.open=!detail.open}}));

if(current==='pricing'){
 const helper=$('#work-estimator'),apply=$('#apply-work'),output=$('#work-total');
 const list=[...helper.querySelectorAll('.task-pair')];
 function calculateWork(){
  let minutes=0,valid=true;
  list.forEach(pair=>{
   const [qty,time]=pair.querySelectorAll('input');
   valid=valid&&qty.validity.valid&&time.validity.valid&&(!(+qty.value)||+time.value>0);
   minutes+=Number(qty.value)*Number(time.value);
  });
  valid=valid&&minutes>0&&minutes<=10080;
  apply.disabled=!valid;
  output.textContent=valid?'Estimated admin time per week · '+Math.floor(minutes/60)+'h '+minutes%60+'m':minutes>10080?'Please check the weekly total. There are 168 hours in a week.':'Enter a weekly quantity and minutes per task for each activity you need.';
  return valid?Math.round(minutes/60*10000)/10000:null;
 }
 helper.addEventListener('input',calculateWork);
 apply.onclick=()=>{
  const value=calculateWork();if(value===null)return;
  const target=$('#admin');target.value=value;target.dispatchEvent(new Event('input',{bubbles:true}));
  helper.open=false;target.focus();$('#result').scrollIntoView({block:'nearest'});
 };
 calculateWork();
}
