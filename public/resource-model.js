// Pure Resource Centre calculations. Browser and Node use exactly the same functions.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.OmnioResources=api})(typeof window==='object'?window:this,function(){
 const plans=[{name:'Starter',hours:5,price:195},{name:'Growth',hours:12,price:445},{name:'Scale',hours:20,price:695}];
 const finite=(n)=>typeof n==='number'&&Number.isFinite(n);
 const nonneg=(...xs)=>xs.every(x=>finite(x)&&x>=0);
 const rate=x=>nonneg(x)&&x<=100;
 const safe=(v)=>Number.isFinite(v);
 const roundCurrency=x=>Math.round((x+Number.EPSILON)*100)/100;
 function missed(n,reached,booked,value){
  if(!Number.isInteger(n)||!nonneg(n,value)||!rate(reached)||!rate(booked))return null;
  const unreached=n*(1-reached/100),jobs=unreached*booked/100,weekly=jobs*value,annual=weekly*52;
  if(!safe(annual))return null;
  return{unreached,jobs,weekly,monthly:annual/12,annual,annualJobs:jobs*52,recovery:[.1,.25,.5].map(p=>({pct:p*100,value:annual*p}))}
 }
 function time(tasks,weeks,ratePerHour=null,delegation=50){
  if(!finite(weeks)||weeks<1||weeks>52||!rate(delegation)||(ratePerHour!==null&&!nonneg(ratePerHour))||!tasks.every(({qty,mins})=>nonneg(qty,mins)&&Number.isInteger(qty)&&Number.isInteger(mins)&&(!qty||mins>0)))return null;
  const minutes=tasks.reduce((sum,t)=>sum+t.qty*t.mins,0);if(!safe(minutes)||minutes>10080)return null;
  const weekly=minutes/60,annual=weekly*weeks,monthly=annual/12;
  return{minutes,weekly,monthly,annual,days:annual/8,workWeeks:annual/40,value:ratePerHour===null?null:{weekly:weekly*ratePerHour,monthly:monthly*ratePerHour,annual:annual*ratePerHour},scenarios:[25,50,75,100].map(p=>({pct:p,weekly:weekly*p/100,monthly:monthly*p/100,annual:annual*p/100,days:annual*p/800})),selected:monthly*delegation/100}
 }
 function omCost(hours){
  if(!nonneg(hours))return null;
  const options=plans.map(p=>({...p,extra:Math.max(0,hours-p.hours),cost:p.price+Math.max(0,hours-p.hours)*45}));
  return{options,best:options.reduce((a,b)=>b.cost<=a.cost?b:a),overCapacity:hours>20}
 }
 function hire(required,contracted,wage,costs){
  if(!nonneg(required,contracted,wage,...costs)||required<=0||contracted<required)return null;
  const employee=contracted*wage+costs.reduce((a,b)=>a+b,0),quote=omCost(required);
  if(!safe(employee)||!safe(quote.best.cost))return null;
  const omnio=quote.best.cost,delta=roundCurrency(employee-omnio);
  return{employee,omnio,annualEmployee:employee*12,annualOmnio:omnio*12,delta,annualDelta:delta*12,...quote}
 }
 function vat(amount,percent,mode){
  if(!nonneg(amount,percent)||percent>1000||!['add','remove'].includes(mode))return null;
  let net,gross,tax;
  if(mode==='add'){net=roundCurrency(amount);tax=roundCurrency(net*(percent/100));gross=roundCurrency(net+tax)}
  else {gross=roundCurrency(amount);net=roundCurrency(gross/(1+percent/100));tax=roundCurrency(gross-net)}
  return [net,gross,tax].every(safe)?{net,tax,gross}:null;
 }
 function margin(cost,target,mode){
  if(!nonneg(cost)||!finite(target)||!['profit','margin','markup'].includes(mode))return null;
  if(mode==='profit'&&target<0||mode==='margin'&&(target>=100||target<0||cost===0)||mode==='markup'&&(target<0||cost===0))return null;
  const price=roundCurrency(mode==='profit'?target:mode==='margin'?cost/(1-target/100):cost*(1+target/100)),profit=roundCurrency(price-cost);
  return safe(price)&&safe(profit)?{cost,price,profit,margin:price>0?profit/price*100:null,markup:cost>0?profit/cost*100:null}:null;
 }
 const areas=[['Calls and enquiries',[0,1]],['Quotations and follow-ups',[2,3]],['Invoicing and payments',[4,5]],['Organisation and scheduling',[6,7]],['Work-life balance',[8,9]]];
 const bands=n=>n===null?'Not assessed':n>=75?'Well managed':n>=50?'Room for improvement':'Needs attention';
 function health(answers){
  if(!Array.isArray(answers)||answers.length!==10||!Array.from(answers).every(a=>a===null||[0,1,2,3,4].includes(a)))return null;
  function score(vals){const a=vals.filter(x=>x!==null);return a.length?Math.round(100-a.reduce((s,x)=>s+x,0)*25/a.length):null}
  const overall=score(answers),results=areas.map(([name,ids],i)=>{const n=score(ids.map(i=>answers[i]));return{id:i,name,score:n,label:bands(n)}});
  const flags=areas.flatMap(([name,ids],areaId)=>ids.filter(id=>answers[id]===3||answers[id]===4).map(id=>({id,areaId,area:name,answer:answers[id]})));
  return{overall,label:bands(overall),areas:results,flags,priorities:results.filter(a=>a.score!==null&&a.score<75).sort((a,b)=>a.score-b.score||a.id-b.id).slice(0,3)}
 }
 function invoices(total,overdue,count,hours){
  if(!nonneg(total,overdue,count,hours)||!Number.isInteger(count)||overdue>total||hours>168||(overdue===0&&count!==0)||(overdue>0&&count===0))return null;
  return {total,overdue,within:roundCurrency(total-overdue),count,share:total?overdue/total*100:null,average:count?overdue/count:null,annual:hours*52,days:hours*52/8}
 }
 return {missed,time,omCost,hire,vat,margin,health,invoices,plans,bands,roundCurrency};
});
