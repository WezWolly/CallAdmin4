(function(){
 const M=window.OmnioResources;if(!M)return;
 const el=id=>document.getElementById(id),q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
 const gb=new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}),num=new Intl.NumberFormat('en-GB',{maximumFractionDigits:2});
 const money=x=>x===null?'Not applicable':gb.format(x),fmt=x=>x===null?'Not applicable':num.format(x),percent=x=>x===null?'Not applicable':fmt(x)+'%',hours=x=>{const m=Math.round(x*60);return Math.floor(m/60)+'h '+m%60+'m'};
 const val=id=>{const f=el(id);return f&&String(f.value).trim()!==''&&f.validity.valid?Number(f.value):NaN},opt=id=>el(id).value.trim()===''?null:val(id);
 const row=(label,value)=>'<div class="entry"><span>'+label+'</span><b>'+value+'</b></div>';
 const big=(label,value)=>'<div class="rc-result-label">'+label+'</div><div class="rc-result-number">'+value+'</div>';
 const err=msg=>'<p class="rc-errors">'+msg+'</p>';
 const note=s=>'<p class="rc-muted">'+s+'</p>';
 const copy=(label,v)=>'<button class="rc-action" type="button" data-rc-copy="'+String(v).replace(/[&"<>]/g,'')+'" aria-label="Copy '+label+'">Copy '+label+'</button>';
 const controls=html=>'<div class="rc-controls">'+html+'</div><p class="rc-muted" data-copy-status role="status"></p>';
 function updateFieldModes(){
  if(el('vat-rate')){el('vat-custom-label').hidden=el('vat-rate').value!=='custom';el('vat-custom').disabled=el('vat-custom-label').hidden}
  if(el('mm-mode')){
   const mode=el('mm-mode').value;
   el('mm-target-label').textContent=mode==='profit'?'Selling price (£)':mode==='margin'?'Desired margin (%)':'Desired markup (%)';
   el('mm-target').min=0;el('mm-target').max=mode==='margin'?'99.99':mode==='markup'?'100000':'1000000000';
   const expanded=el('mm-break').checked;
   el('mm-single').hidden=expanded;el('mm-details').hidden=!expanded;
   el('mm-cost').disabled=expanded;qa('#mm-details input').forEach(x=>x.disabled=!expanded);
  }
  if(el('hire-expand')){const expanded=el('hire-expand').checked;el('hire-extra-basic').hidden=expanded;el('hire-extra').disabled=expanded;el('hire-extra-detail').hidden=!expanded;qa('#hire-extra-detail input').forEach(x=>x.disabled=!expanded)}
 }
 function renderMissed(){
  const result=M.missed(val('mc-count'),val('mc-reached'),val('mc-booked'),val('mc-value'));
  return result?big('Potential annual revenue missed',money(result.annual))+row('Unreached new enquiries / week',fmt(result.unreached))+row('Potential jobs / week',fmt(result.jobs))+row('Potential jobs / year',fmt(result.annualJobs))+row('Weekly potential revenue',money(result.weekly))+row('Monthly average',money(result.monthly))+'<h3>What if you recovered some of that work?</h3>'+result.recovery.map(x=>row('Recover '+x.pct+'% of potential revenue',money(x.value))).join('')+note('Illustrative potential revenue only. Based on 52 weeks and 12 monthly averages; no guarantee of bookings or income. Revenue is before your costs.'):err('Enter a whole number of missed enquiries, a value of £0 or more, and percentages between 0 and 100.');
 }
 const defaultTasks=[['Telephone calls and messages',25,4],['Quotations and estimates',5,20],['Invoices',8,10],['Payment reminders',4,5],['Appointment bookings',10,5],['Purchase orders',3,10],['Emails and correspondence',20,5],['General administration',5,10]];
 let customId=0;
 function appendTask(name,qty,mins,custom=false){
  const root=el('at-tasks'),d=document.createElement('div');d.className='rc-task';
  const id='at-task-'+(++customId);d.innerHTML=(custom?'<label class="rc-control">Task name<input type="text" maxlength="80" placeholder="Custom task" aria-label="Custom task name"></label>':'<b>'+name+'</b>')+'<label class="rc-control">Per week<input data-qty type="number" min="0" max="10080" step="1" inputmode="numeric" aria-label="'+(custom?'Custom task':name)+' quantity per week"></label><label class="rc-control">Minutes<input data-mins type="number" min="0" max="10080" step="1" inputmode="numeric" aria-label="'+(custom?'Custom task':name)+' minutes per task"></label>'+(custom?'<button type="button" class="rc-remove" aria-label="Remove custom task">×</button>':'<span></span>');
  d.id=id;q('[data-qty]',d).value=qty;q('[data-mins]',d).value=mins;if(custom&&name)q('[type=text]',d).value=name;
  root.append(d);if(custom)q('.rc-remove',d).onclick=()=>{d.remove();render('time')};return d
 }
 function tasksReset(clear){el('at-tasks').replaceChildren();defaultTasks.forEach(([n,q,m])=>appendTask(n,clear?0:q,clear?0:m))}
 function renderTime(){
  const tasks=qa('.rc-task',el('at-tasks')).map(t=>{const n=q('[data-qty]',t),m=q('[data-mins]',t);return{qty:n.value!==''&&n.validity.valid?Number(n.value):NaN,mins:m.value!==''&&m.validity.valid?Number(m.value):NaN}});
  const r=M.time(tasks,val('at-weeks'),opt('at-rate'),val('at-delegate'));
  if(!r)return err('Check your entries. Enter whole non-negative quantities and minutes, positive minutes for tasks you do, and 1–52 working weeks. Total time cannot exceed 168 hours in a week.');
  const value=r.value?'<h3>Potential value of that time</h3>'+row('Weekly',money(r.value.weekly))+row('Average month',money(r.value.monthly))+row('Yearly',money(r.value.annual))+note('Potential charge-out value only. Actual chargeable hours and earnings will depend on the work available.'):'';
  return big('Admin time each week',hours(r.weekly))+row('Average month',hours(r.monthly))+row('Working year',hours(r.annual))+row('Equivalent 8-hour days / year',fmt(r.days))+row('Equivalent 5-day working weeks',fmt(r.workWeeks))+value+'<h3>Time you could reclaim</h3><div class="rc-scenario"><b>Delegate</b><b>Hours/week</b><b>Days/year</b></div>'+r.scenarios.map(x=>'<div class="rc-scenario"><span>'+x.pct+'%</span><b>'+hours(x.weekly)+'</b><b>'+fmt(x.days)+'</b></div>').join('')+'<h3>Selected monthly support</h3>'+row(fmt(val('at-delegate'))+'% delegation',hours(r.selected))+(r.selected>0?'<div class="rc-controls"><a class="btn" href="pricing.html#calculator-hours='+r.selected.toFixed(8).replace(/0+$/,'').replace(/\.$/,'')+'">Find a package with these hours →</a></div>':note('Select a share of your time and enter a workload to compare packages.'))+note('Monthly average = weekly hours × working weeks ÷ 12. Only the selected monthly hours will be transferred.');
 }
 function renderHiring(){
  const costs=el('hire-expand').checked?['hire-ni','hire-pension','hire-equipment','hire-software','hire-other'].map(val):[val('hire-extra')];
  const r=M.hire(val('hire-required'),val('hire-contracted'),val('hire-wage'),costs);
  if(!r)return err('Enter a positive monthly workload, contracted hours at least equal to the workload, and non-negative wage and costs.');
  const outcome=r.delta>0?'Estimated annual saving with Omnio':r.delta<0?'Estimated annual saving with in-house support':'Estimated costs are equal';
  return (r.overCapacity?'<h3>Discuss capacity and a suitable plan</h3>'+note('This workload is above the standard 20-hour package. The package and all extra hours must be agreed before support can begin.'):'')+big(outcome,money(Math.abs(r.annualDelta)))+row('In-house monthly cost',money(r.employee))+row('In-house annual cost',money(r.annualEmployee))+row('Omnio estimated monthly cost',money(r.omnio))+row('Omnio estimated annual cost',money(r.annualOmnio))+row('Estimated monthly difference',money(Math.abs(r.delta)))+'<h3>Suitable package estimate</h3>'+row(r.best.name,r.best.hours+'h included')+row('Additional hours needed',fmt(r.best.extra))+note('Additional time is £45 per hour, with your approval and subject to availability. Uses the displayed package prices; VAT treatment for Omnio’s fees is not included in this comparison. Enter employment costs consistently. Equivalent workload and productivity assumed. This is an illustration, not a quote.')+'<div class="rc-controls"><a class="btn" href="pricing.html#packages">Explore our packages →</a></div>';
 }
 function renderVat(){
  const r=M.vat(val('vat-amount'),el('vat-rate').value==='custom'?val('vat-custom'):Number(el('vat-rate').value),el('vat-mode').value);
  if(!r)return err('Enter a valid non-negative amount and a valid VAT rate.');
  return big('Including VAT',money(r.gross))+row('Excluding VAT',money(r.net))+row('VAT amount',money(r.tax))+controls(copy('net',money(r.net))+copy('VAT',money(r.tax))+copy('total',money(r.gross)))+note('Check the rate applicable to your transaction. Figures are rounded to pennies for an illustration; actual invoice calculations can vary by rounding method.');
 }
 function renderMargin(){
  const costs=el('mm-break').checked?['mm-materials','mm-labour','mm-other'].map(val):[val('mm-cost')];
  const cost=costs.some(x=>!Number.isFinite(x)||x<0)?NaN:costs.reduce((a,b)=>a+b,0);
  const r=M.margin(cost,val('mm-target'),el('mm-mode').value);
  if(!r)return err('Enter non-negative costs and selling price or markup. To set a target margin, enter positive costs and a margin below 100%.');
  return big('Selling price',money(r.price))+row('Total costs',money(r.cost))+row('Profit before excluded costs',money(r.profit))+row('Profit margin',percent(r.margin))+row('Markup',percent(r.markup))+controls(copy('selling price',money(r.price))+copy('profit',money(r.profit))+copy('margin',percent(r.margin))+copy('markup',percent(r.markup)))+note('All amounts exclude VAT. Include the relevant costs for a useful estimate. A percentage is not applicable when its denominator is zero.');
 }
 function renderInvoices(){
  const r=M.invoices(val('inv-total'),val('inv-overdue'),val('inv-count'),val('inv-hours'));
  if(!r)return err('Check your figures. Overdue balances cannot exceed total unpaid balances. If you have overdue balances, enter at least one overdue invoice; if none are overdue, enter zero. Weekly hours must be between 0 and 168.');
  const message=r.overdue>0?'You’re currently waiting for '+money(r.overdue)+' in overdue payments and spending the equivalent of '+fmt(r.days)+' working days a year chasing invoices. What else could you do with that time?':r.total>0?'None of your '+money(r.total)+' outstanding balance is overdue. You spend around '+fmt(r.days)+' working days a year chasing payments.':r.annual>0?'You have no unpaid invoices at the moment. Your typical chasing time is '+fmt(r.days)+' working days a year.':'You have no unpaid invoices and have entered no time chasing payments.';
  return big('Overdue payments',money(r.overdue))+row('Total outstanding',money(r.total))+row('Still within payment terms',money(r.within))+row('Percentage overdue',percent(r.share))+row('Average overdue invoice',money(r.average))+row('Annual chasing time',fmt(r.annual)+' hours')+row('Equivalent working days',fmt(r.days)+' days')+(r.total>0?'<div class="rc-breakdown" role="img" aria-label="'+fmt(r.share)+'% overdue; '+fmt(100-r.share)+'% within terms"><span style="width:'+r.share+'%"></span></div>'+note('Turquoise: overdue · blue-grey: within payment terms'):'')+'<p>'+message+'</p>'+note('Assumes 52 weeks and eight-hour working days. No guarantee of payment or recovery.');
 }
 const renderers={missed:renderMissed,time:renderTime,hiring:renderHiring,vat:renderVat,margin:renderMargin,invoices:renderInvoices};
 function render(k){updateFieldModes();const r=el('rc-result-'+k);if(r)r.innerHTML=renderers[k]()}
 function initTool(form){
  const k=form.dataset.rc;if(k==='time')tasksReset(false);
  const sync=(e)=>{const t=e.target;if(t.dataset.rcRange){el(t.dataset.rcRange).value=t.value}else if(t.id){const slide=q('[data-rc-range="'+t.id+'"]',form);if(slide){slide.max=Math.max(+slide.dataset.originalMax,Number(t.value)||0);slide.value=t.value}}
    if(e.type==='change'&&t.id==='hire-expand'){
      const fields=['hire-ni','hire-pension','hire-equipment','hire-software','hire-other'];
      const total=fields.reduce((a,id)=>a+(Number(el(id).value)||0),0);
      if(!t.checked)el('hire-extra').value=total.toFixed(2);
      else if(Math.abs(total-Number(el('hire-extra').value))>.005){fields.forEach(id=>el(id).value='0');el('hire-other').value=el('hire-extra').value}
    }
    if(e.type==='change'&&t.id==='mm-break'){
      const fields=['mm-materials','mm-labour','mm-other'];
      const total=fields.reduce((a,id)=>a+(Number(el(id).value)||0),0);
      if(!t.checked)el('mm-cost').value=total.toFixed(2);
      else if(Math.abs(total-Number(el('mm-cost').value))>.005){fields.forEach(id=>el(id).value='0');el('mm-other').value=el('mm-cost').value}
    }
    if(t.id==='mm-mode'&&e.type==='change')el('mm-target').value=t.value==='profit'?1200:20;
    render(k)};
  form.addEventListener('input',sync);form.addEventListener('change',sync);
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('click',e=>{
   const b=e.target.closest('[data-rc-reset],[data-rc-clear],[data-rc-add]');if(!b)return;
   if(b.hasAttribute('data-rc-add')){appendTask('',0,0,true).querySelector('input').focus();render(k);return}
   form.reset();if(k==='time')tasksReset(b.hasAttribute('data-rc-clear'));
   if(b.hasAttribute('data-rc-clear'))qa('input[type=number]',form).forEach(f=>{if(f.id==='at-weeks')return;if(f.id==='at-rate')f.value='';else if(f.id!=='at-delegate')f.value='0'});
   qa('[data-rc-range]',form).forEach(s=>{s.value=el(s.dataset.rcRange).value});render(k)
  });
  render(k)
 }
 document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-rc-copy]');if(!b)return;const status=q('[data-copy-status]',b.closest('.rc-results'));
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(b.dataset.rcCopy)}else{let input=document.createElement('textarea');input.value=b.dataset.rcCopy;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();const ok=document.execCommand('copy');input.remove();if(!ok)throw Error();b.focus()}status.textContent='Copied '+b.dataset.rcCopy}
  catch{status.textContent='Clipboard unavailable. Select the result and copy it manually.'}
 });
 const qs=['How often do you miss customer calls while working?','How often do you struggle to return enquiries promptly?','How often are quotations delayed because you’re too busy?','How often do quotations go without a follow-up?','How often do you delay sending invoices after completing work?','How often do overdue payments go unchased?','How often do you struggle to keep track of appointments?','How often does paperwork build up during the week?','How often do you spend evenings or weekends catching up on admin?','How often does administration prevent you from taking on more work?'];
 const recs=[['You could be missing new business','Unanswered calls or delayed responses could send potential customers elsewhere.','missed-calls-calculator.html','Calculate the cost of missed calls'],['Quotations could be costing you opportunities','Prompt and clear quotations, followed up consistently, can help customers make decisions.','quotation-guide.html','Explore quotation support'],['You could improve your cash flow','Invoice delays and overdue balances may affect when you get paid.','payment-guide.html#outstanding-invoices','Review outstanding invoices'],['Scheduling and paperwork could be taking over','A clearer diary and timely paperwork can reduce avoidable interruptions.','services.html#s0','Explore calls and bookings'],['You could reclaim your evenings','Routine administration appears to be taking valuable personal or working time.','admin-time-calculator.html','Calculate your admin time']];
 function gauge(score){const n=score===null?0:Math.min(100,Math.max(0,score)),theta=Math.PI*(1-n/100),x=120+95*Math.cos(theta),y=120-95*Math.sin(theta);return '<svg class="rc-gauge" viewBox="0 0 240 145" role="img" aria-label="'+(score===null?'Insufficient answers':score+' out of 100')+'"><path d="M25 120 A95 95 0 0 1 215 120" stroke="#304963" fill="none" stroke-width="18" stroke-linecap="round"/>'+(n>0?'<path d="M25 120 A95 95 0 0 1 215 120" stroke="#00d1c1" fill="none" stroke-width="18" stroke-linecap="round" pathLength="100" stroke-dasharray="'+n+' 100"/>':'')+(score!==null?'<circle cx="'+x+'" cy="'+y+'" r="11" fill="#ffe388" stroke="#0a2342" stroke-width="4"/>':'')+'<text x="120" y="122" text-anchor="middle" font-size="37" font-weight="bold" fill="white">'+(score===null?'—':score)+'<tspan fill="#00d1c1">/</tspan>100</text></svg>'}
 function initHealth(){
  const root=el('rc-health-check');if(!root)return;
  let idx=0,answers=Array(10).fill(undefined);
  function step(focus=false){
   const text=['Never','Occasionally','Sometimes','Often','Almost always','Not applicable'];
   root.innerHTML='<p class="rc-muted">Question '+(idx+1)+' of 10</p><div class="rc-progress" role="progressbar" aria-label="Assessment progress" aria-valuemin="0" aria-valuemax="10" aria-valuenow="'+(idx+1)+'"><span style="width:'+((idx+1)*10)+'%"></span></div><h2 id="rc-question" tabindex="-1">'+qs[idx]+'</h2><p class="rc-muted">Choose Not applicable only if the question genuinely does not apply to your business.</p><fieldset class="rc-options" aria-labelledby="rc-question">'+text.map((s,i)=>'<label class="rc-option"><input type="radio" name="rc-answer" value="'+i+'" '+(answers[idx]===(i===5?null:i)?'checked':'')+'>'+s+'</label>').join('')+'</fieldset><div class="rc-controls"><button class="rc-action" type="button" id="rc-prev" '+(idx===0?'disabled':'')+'>Previous</button><button class="btn" type="button" id="rc-next" '+(answers[idx]===undefined?'disabled':'')+'>'+(idx===9?'See results':'Next')+' →</button><button class="rc-action" type="button" id="rc-restart">Restart</button></div>';
   qa('[name=rc-answer]',root).forEach(i=>i.onchange=()=>{answers[idx]=Number(i.value)===5?null:Number(i.value);el('rc-next').disabled=false});
   el('rc-prev').onclick=()=>{idx--;step(true)};el('rc-next').onclick=()=>{if(answers[idx]===undefined)return;if(idx===9)finish();else{idx++;step(true)}};
   el('rc-restart').onclick=()=>{idx=0;answers=Array(10).fill(undefined);step(true)};
   if(focus)el('rc-question').focus()
  }
  function finish(){
   const r=M.health(answers);if(!r)return;
   const flags=r.flags.length?'<section class="rc-priority" aria-labelledby="rc-flag-heading"><h2 id="rc-flag-heading">Individual issues to address</h2><p>These answers deserve attention even if your overall score is good.</p><ul>'+r.flags.map(f=>'<li>'+qs[f.id]+' <strong>'+(f.answer===4?'Almost always':'Often')+'</strong></li>').join('')+'</ul></section>':'';
   const recommendations=r.priorities.map(a=>{const [h,d,url,txt]=recs[a.id];return '<article class="rc-priority"><h3>'+h+'</h3><p>'+d+'</p><a href="'+url+'" class="rc-card-link">'+txt+' →</a></article>'}).join('');
   root.innerHTML='<div class="rc-score">'+gauge(r.overall)+'<div><p>Your business admin score</p><h2 id="rc-health-result" tabindex="-1">'+(r.overall===null?'Insufficient answers':r.overall+'/100')+'</h2><h3>'+(r.overall===null?'You selected Not applicable for all questions':r.label)+'</h3></div></div><p class="rc-muted">An indicative self-assessment, not a validated diagnostic. Not applicable responses are excluded. Each answered question is equally weighted; 75–100 well managed, 50–74 room for improvement, below 50 needs attention.</p><div class="rc-ratings">'+r.areas.map(a=>row(a.name,'<span class="'+(a.score===null?'':a.score>=75?'rc-good':a.score>=50?'rc-mid':'rc-bad')+'">'+a.label+'</span>')).join('')+'</div>'+flags+(recommendations?'<h2>Areas to focus on</h2>'+recommendations:r.overall===null?'<p>Retake the assessment if you want to identify specific areas for improvement.</p>':'<p>Your answers suggest the areas you assessed are generally well managed. Retake the check whenever your workload changes.</p>')+'<div class="rc-controls"><button class="btn" type="button" id="rc-print">Print results</button><button class="rc-action" type="button" id="rc-retake">Retake assessment</button><button class="rc-action" type="button" id="rc-edit">Review last answer</button></div>';
   el('rc-print').onclick=()=>window.print();el('rc-retake').onclick=()=>{idx=0;answers=Array(10).fill(undefined);step(true)};el('rc-edit').onclick=()=>{idx=9;step(true)};el('rc-health-result').focus()
  }
  step()
 }
 qa('form[data-rc]').forEach(initTool);initHealth()
})();
