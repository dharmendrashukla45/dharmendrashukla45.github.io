(()=>{
const $=s=>document.querySelector(s), el=(p,t,v)=>{const n=document.createElement(t);n.textContent=v;p.append(n);return n};
const money=v=>v.toLocaleString('en-IN',{style:'currency',currency:'INR'}),rates=['Eligible wages (₹)','Employee rate (%)','Employer rate (%)'],parts=([w,a,b])=>[['Employee share',w*a/100],['Employer share',w*b/100],['Combined contribution',w*(a+b)/100]];
const tools=[
['CTC to in-hand',['Annual CTC (₹)','Annual employer costs and non-monthly benefits (₹)','Monthly employee deductions incl. TDS (₹)'],'Exclude variable and annual payouts from regular monthly pay. Enter 0 where applicable.',([c,e,d])=>e>c||d>(c-e)/12?'Check costs and deductions against CTC.':[['Monthly gross',(c-e)/12],['Monthly take-home',(c-e)/12-d]]],
['Provident fund',rates,'Use the same contribution base for both shares. Excludes pension allocation, insurance and administrative charges.',parts],
['ESIC',rates,'Enter the covered wage base and applicable share rates. Results are before statutory rounding.',parts],
['Gratuity',['Eligible daily wage (₹)','Payable days per year','Eligible service in years'],'Enter approved service after any applicable rounding. This estimate is before any ceiling.',([w,d,y])=>[['Estimated gratuity',w*d*y]]],
['Bonus',['Eligible earnings for bonus period (₹)','Bonus rate (%)'],'Use the total eligible earnings after applying relevant limits.',([w,r])=>[['Estimated bonus',w*r/100]]],
['Full & final',['Unpaid salary (₹)','Leave encashment (₹)','Gratuity, bonus and other dues (₹)','Recoveries, tax and deductions (₹)'],'Include each item only once. Confirm recoveries separately.',([s,l,b,r])=>[[s+l+b>=r?'Net payable':'Excess deductions to review',Math.abs(s+l+b-r)]]],
['Attrition',['Opening headcount','Closing headcount','Exits during period'],'Exits divided by average opening and closing headcount. The result covers the selected period and is not annualised.',([a,b,x])=>a+b?[['Average headcount',String((a+b)/2)],['Attrition',(200*x/(a+b)).toFixed(2)+'%']]:'Average headcount must be above zero.'],
['Leave encashment',['Eligible leave days','Payable daily rate (₹)'],'Use the approved daily rate and days available for encashment.',([d,w])=>[['Gross leave payout',d*w]]]
];
const select=$('#choice'),fields=$('#amounts'),out=$('#answer');
tools.forEach(([name],i)=>select.add(new Option(name,i)));
function draw(){
 const [,labels,note,calc]=tools[select.value];fields.replaceChildren();$('#tip').textContent=note;
 const inputs=labels.map(l=>{const x=el(el(fields,'label',l),'input','');x.type='number';x.inputMode='decimal';x.min=0;x.max=l.includes('%')?100:1e10;x.step=select.value==='6'?1:'any';x.required=true;return x});
 function run(){
 out.replaceChildren();
 if(inputs.some(x=>x.validity.badInput||x.value&&!x.validity.valid)){out.textContent='Check your inputs. Use non-negative numbers, percentages up to 100 and whole headcounts.';return}
 if(inputs.some(x=>!x.value)){out.textContent='Fill in every field to see your estimate.';return}
 const result=calc(inputs.map(x=>x.valueAsNumber));if(typeof result==='string'){out.textContent=result;return}
 result.forEach(([l,v])=>el(el(out,'div',l),'b',typeof v==='number'?money(v):v))
 }
 fields.oninput=run;run()
}
select.onchange=draw;$('#clearCalc').onclick=draw;draw();
$('#shareCard').onclick=async()=>{
 const url='https://dharmendrashukla.co.in/#card';
 try{if(navigator.share)await navigator.share({title:'Dharmendra Shukla',url});else{await navigator.clipboard.writeText(url);$('#shareNote').textContent='Card link copied.'}}catch(e){if(e.name!=='AbortError')$('#shareNote').textContent=url}
}
})();
