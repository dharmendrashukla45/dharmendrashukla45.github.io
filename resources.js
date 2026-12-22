(()=>{
const $=s=>document.querySelector(s), el=(p,t,v)=>{const n=document.createElement(t);n.textContent=v;p.append(n);return n};
const money=v=>v.toLocaleString('en-IN',{style:'currency',currency:'INR'}),rates=['Eligible wages (₹)','Employee rate (%)','Employer rate (%)'],parts=([w,a,b])=>[['Employee share',w*a/100],['Employer share',w*b/100],['Combined contribution',w*(a+b)/100]];
const tools=[
['CTC to in-hand',['Annual CTC (₹)','Annual employer costs and non-monthly benefits (₹)','Monthly employee deductions incl. TDS (₹)'],'Exclude variable and annual payouts from regular monthly pay. Enter 0 where applicable.',([c,e,d])=>e>c||d>(c-e)/12?'Check costs and deductions against CTC.':[['Monthly gross',(c-e)/12],['Monthly take-home',(c-e)/12-d]]],
['Provident fund',rates,'Use the same contribution base for both shares. Excludes pension allocation, insurance and administrative charges.',parts],
['ESIC',rates,'Enter the covered wage base and applicable share rates. Results are before statutory rounding.',parts],
['Gratuity',['Current monthly basic salary (₹)','Completed years of service','Additional months (0–11)','Remaining days (0–30)','DA and other eligible monthly wages, excluding basic (₹)'],'Monthly wages ÷ 26 × 15 × counted years. Use last-drawn pay at exit. Leave optional fields blank for zero. Only service beyond six extra months adds a year. Standard monthly-rated estimate before any ceiling. Check eligibility separately. Not for pro-rata or seasonal cases.',([basic,years,m,d,extra])=>{
 const counted=years+Number(m>6||(m===6&&d>0));
 if(basic<=0)return 'Enter a positive monthly basic salary.';
 return [['Counted years',String(counted)],['Calculation',money(basic+extra)+' ÷ 26 × 15 × '+counted],['Estimated gratuity',(basic+extra)/26*15*counted]]
}],
['Bonus',['Eligible earnings for bonus period (₹)','Bonus rate (%)'],'Use the total eligible earnings after applying relevant limits.',([w,r])=>[['Estimated bonus',w*r/100]]],
['Full & final',['Unpaid salary (₹)','Leave encashment (₹)','Gratuity, bonus and other dues (₹)','Recoveries, tax and deductions (₹)'],'Include each item only once. Confirm recoveries separately.',([s,l,b,r])=>[[s+l+b>=r?'Net payable':'Excess deductions to review',Math.abs(s+l+b-r)]]],
['Attrition',['Opening headcount','Closing headcount','Exits during period'],'Exits divided by average opening and closing headcount. The result covers the selected period and is not annualised.',([a,b,x])=>a+b?[['Average headcount',String((a+b)/2)],['Attrition',(200*x/(a+b)).toFixed(2)+'%']]:'Average headcount must be above zero.'],
['Leave encashment',['Eligible leave days','Payable daily rate (₹)'],'Use the approved daily rate and days available for encashment.',([d,w])=>[['Gross leave payout',d*w]]]
];
const select=$('#choice'),fields=$('#amounts'),out=$('#answer');
const shift=(date,n)=>{
 const a=new Date(date),day=a.getUTCDate();a.setUTCDate(1);a.setUTCMonth(a.getUTCMonth()+n);
 const last=new Date(a);last.setUTCMonth(last.getUTCMonth()+1,0);
 a.setUTCDate(Math.min(day,last.getUTCDate()));return +a
};
tools.push(
['In-hand to CTC',['Target monthly take-home (₹)','Monthly employee deductions including TDS (₹)','Annual employer costs and non-monthly benefits (₹)'],'Enter your known deductions and employer costs. Tax and contributions are not inferred.',([net,d,c])=>[['Monthly gross',net+d],['Annual CTC',(net+d)*12+c]]],
['Gratuity by dates',['Joining date','Last working date','Last monthly basic (₹)','DA and other eligible monthly wages (₹)'],'Includes both dates. For continuous monthly-rated service, only time beyond six extra months adds a year. Month ends use the last valid date. Enter 0 if no additions. Before any ceiling. Verify eligibility and service breaks separately. Not for pro-rata or seasonal cases.',([a,b,w,d])=>{
 if(b<a||b>=shift(a,1200)||!w)return 'Check dates and basic salary. Use a service period below 100 years.';
 const end=b+86400000;let months=0;while(shift(a,months+1)<=end)months++;
 const y=Math.floor(months/12),m=months%12,days=(end-shift(a,months))/86400000;
 return [['Calendar service',y+'y '+m+'m '+days+'d'],...tools[3][3]([w,y,m,days,d])]
}],
['Manpower cost',['Headcount','Monthly gross per employee (₹)','Monthly employer costs per employee (₹)','Annual one-off costs for whole team (₹)'],'Average per employee. Monthly cost excludes one-off costs.',([n,g,c,b])=>!n?'Enter at least one employee.':[['Monthly team cost',n*(g+c)],['Annual budget',12*n*(g+c)+b],['Annual cost per employee',12*(g+c)+b/n]]],
['Workforce MIS',['Approved positions','Opening headcount','Joiners','Exits'],'Use the same reporting period for all counts. Attrition is not annualised.',([p,h,j,e])=>{
 const n=h+j-e;if(!p||n<0)return 'Check approved positions and exits.';
 return [['Closing headcount',String(n)],[n>p?'Above plan':'Open positions',String(Math.abs(p-n))],['Staffing', (100*n/p).toFixed(1)+'%'],['Attrition',n+h?(200*e/(n+h)).toFixed(2)+'%':'N/A']]
}],
['Attendance',['Scheduled person-days','Absent person-days'],'Exclude weekly offs and holidays from scheduled days. Use your own approved absence classification.',([s,a])=>!s||a>s?'Check scheduled and absent days.':[['Present person-days',String(s-a)],['Absence rate',(100*a/s).toFixed(2)+'%']]],
['Hiring conversion',['Interviewed','Offers','Accepted offers','Joined'],'Use a single hiring cohort. Count each candidate once at each stage.',([i,o,a,j])=>!i||o>i||a>o||j>a?'Check the sequence from interviewed to joined.':[['Offer acceptance',o?(100*a/o).toFixed(1)+'%':'N/A'],['Offer to joining',o?(100*j/o).toFixed(1)+'%':'N/A'],['Interview to joining',(100*j/i).toFixed(1)+'%']]])

tools.push(['TDS budget',['Estimated annual income tax including cess (₹)','Tax deducted to date (₹)','Remaining salary payments'],'Use the annual tax estimate from your tax computation. This tool spreads the balance across remaining payments. It does not apply tax slabs or calculate liability.',([t,d,n])=>!n||n>12||!Number.isInteger(n)?'Enter 1 to 12 payments.':[['Remaining tax',Math.max(0,t-d)],['Per payment',Math.max(0,t-d)/n],['Excess deducted for review',Math.max(0,d-t)]]])
tools.forEach(([name],i)=>select.add(new Option(name,i)));
function draw(){
 const [,labels,note,calc]=tools[select.value];fields.replaceChildren();$('#tip').textContent=note;
 const inputs=labels.map((l,i)=>{const x=el(el(fields,'label',l),'input','');x.type='number';x.inputMode='decimal';x.min=0;x.max=l.includes('%')?100:1e10;x.step=select.value==='6'?1:'any';x.required=true;
 if(select.value==='3'){
  if(i>=2){x.required=false;x.placeholder='Optional · 0'}
  if(i>=1&&i<=3){x.step=1;x.max=[0,100,11,30][i];x.inputMode='numeric'}
 }
 if(select.value==='9'&&i<2){x.type='date';x.removeAttribute('inputmode');x.min='1900-01-01';x.max='2200-12-31'}
 if(select.value==='10'&&i===0||['11','13'].includes(select.value))x.step=1;
 return x});
 function run(){
 out.replaceChildren();
 if(inputs.some(x=>x.validity.badInput||x.value&&!x.validity.valid)){out.textContent=select.value==='3'?'Use whole years (0–100), months (0–11) and days (0–30). Amounts must be non-negative.':'Check your inputs. Use non-negative numbers, percentages up to 100 and whole headcounts.';return}
 if(inputs.some(x=>x.required&&!x.value)){out.textContent='Fill in every field to see your estimate.';return}
 const result=calc(inputs.map(x=>x.value?x.valueAsNumber:0));if(typeof result==='string'){out.textContent=result;return}
 result.forEach(([l,v])=>el(el(out,'div',l),'b',typeof v==='number'?money(v):v))
 }
 fields.oninput=run;run()
}
select.onchange=draw;$('#clearCalc').onclick=draw;draw();
$('#shareCard').onclick=async()=>{
 const url='https://dharmendrashukla.co.in/#card';
 try{if(navigator.share)await navigator.share({title:'Dharmendra Shukla',url});else{await navigator.clipboard.writeText(url);$('#shareNote').textContent='Card link copied.'}}catch(e){if(e.name!=='AbortError')$('#shareNote').textContent=url}
}
$('#eventPick').onchange=e=>{document.querySelectorAll('.shots button').forEach(b=>b.hidden=!b.textContent.includes(e.target.value))};
const night=$('#night');
function mode(dark){document.body.classList.toggle('dim',dark);night.textContent=dark?'☀':'☾';night.setAttribute('aria-pressed',String(dark))}
try{mode(localStorage.getItem('ds-theme')==='dark')}catch{mode(false)}
night.onclick=()=>{mode(!document.body.classList.contains('dim'));try{localStorage.setItem('ds-theme',document.body.classList.contains('dim')?'dark':'light')}catch{}};
$('#guideBtn').onclick=()=>{const guide=$('#guideText');guide.hidden=!guide.hidden;$('#guideBtn').setAttribute('aria-expanded',String(!guide.hidden))};
$('#findGuide').oninput=e=>{
 const term=e.target.value.toLowerCase().trim();let n=0;
 document.querySelectorAll('#library details').forEach(x=>{x.hidden=!x.textContent.toLowerCase().includes(term);if(!x.hidden)n++});
 $('#found').textContent=term?n+' matching guides':''
};
const docs=[
['Interview invitation','Dear [Name],\n\nWe would like to invite you to interview for [Role] on [Date] at [Time, time zone].\n\nLocation or meeting link: [Details]\nInterviewer: [Name]\n\nPlease confirm your availability or suggest another time.\n\nRegards,\n[Sender]'],
['Job description','Role: [Title]\nLocation and shift: [Details]\nReports to: [Role]\n\nPurpose\n[What outcome does the role own?]\n\nKey responsibilities\n1. [Task and expected result]\n2. [Quality and safety responsibilities]\n3. [Reporting and coordination]\n\nEssential skills: [List]\nExperience: [Years and relevant work]\nSuccess measures: [Measures]'],
['Training record','Topic and procedure version: [Reference]\nDepartment: [Team]\nTrainer: [Name]\nDate and duration: [Details]\n\nLearning objective: [Outcome]\nAttendance record: [Reference]\nAssessment method and result: [Details]\nFollow-up training: [Owner and due date]\nReviewed by: [Role]'],
['Joining checklist','Employee reference: [ID]\nDepartment: [Team]\nJoining date: [Date]\n\n[ ] Confirm role, reporting line and shift\n[ ] Verify records through the approved secure channel\n[ ] Arrange access and equipment\n[ ] Complete site safety and quality induction\n[ ] Schedule role training and first review\n[ ] Check payroll and attendance setup'],
['Weekly HR report','Week ending: [Date]\n\nPeople: [Opening + joiners - exits = closing]\nHiring: [Vacancies, interviews, offers and expected joining]\nAttendance: [Exceptions and responsible owners]\nPayroll: [Stage and open checks]\nAudit actions: [Evidence, deadlines and owners]\nDecisions needed: [Decision and due date]'],
['Interview scorecard','Role: [Title]\nCandidate reference: [ID]\n\n1. Describe a time you handled a process deviation.\n2. How do you check the accuracy of your records?\n3. When would you escalate an issue to a supervisor?\n\nFor each response, record job-related evidence, the expected standard and follow-up questions.\n\nPanel comments: [Notes]\nNext step: [Action]']
];
const picker=$('#templates'),txt=$('#draft');
docs.forEach(([title],i)=>picker.add(new Option(title,i)));
const drafts=docs.map(x=>x[1]);txt.oninput=()=>drafts[picker.value]=txt.value;
picker.onchange=()=>{txt.value=drafts[picker.value];$('#copyMsg').textContent=''};picker.onchange();
$('#downloadText').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt.value],{type:'text/plain;charset=utf-8'}));a.download=docs[picker.value][0]+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)};
$('#copyText').onclick=async()=>{try{await navigator.clipboard.writeText(txt.value);$('#copyMsg').textContent='Copied.'}catch{txt.select();$('#copyMsg').textContent='Select Copy on your device.'}};
$('#printEstimate').onclick=()=>{document.body.classList.add('printResult');window.print()};window.addEventListener('afterprint',()=>document.body.classList.remove('printResult'));
$('#datesBtn').onclick=()=>{select.value='9';draw();select.focus()};
const install=$('#installBtn'),info=$('#installInfo');let offer;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;install.textContent='Install DS HR'});
install.onclick=async()=>{if(offer){const ev=offer;offer=null;await ev.prompt();await ev.userChoice;install.textContent='Install help'}else info.hidden=!info.hidden};
window.addEventListener('appinstalled',()=>{install.hidden=true;info.hidden=true});
if(matchMedia('(display-mode: standalone)').matches)install.hidden=true;
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{install.textContent='Add to home screen'});
function online(){ $('#offlineMsg').hidden=navigator.onLine }
online();window.addEventListener('online',online);window.addEventListener('offline',online);

})();