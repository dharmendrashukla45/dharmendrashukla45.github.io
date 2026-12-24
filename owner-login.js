'use strict';
(()=>{
const $=s=>document.querySelector(s), owner='dharmendrashukla45', repo='/repos/'+owner+'/'+owner+'.github.io', path=repo+'/contents/', modal=$('#modal'), area=$('#fields'), section=$('#section'), key=$('#key'), enter=$('#enter'), publish=$('#publish');
let token='',sha,doc,dirty=false,timer,busy=false;
const photos=new Map(), q=s=>doc.querySelector(s), all=s=>[...doc.querySelectorAll(s)];
const status=t=>$('#status').textContent=t;
if(window!==top||location.origin!=='https://dharmendrashukla.co.in'){key.disabled=true;status('Open https://dharmendrashukla.co.in/admin.html directly.');return}
enter.disabled=false;
const root='https://dlfeyfmfjrvbggagmylz.supabase.co',apikey='sb_publishable_unB4Fs4CEcc1V20AdAWBOQ_auO3eH5q';
let factor='',verified=false;
async function request(route,body,method='POST'){
 return fetch(root+route,{method,headers:{apikey,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(60000)})
}
async function auth(route,body,method){
 const r=await request('/auth/v1/'+route,body,method);
 if(!r.ok){const e=await r.json().catch(()=>({}));throw Error(e.msg||e.message||e.error_description||'Sign-in failed. Please retry.')}
 return r.status===204?{}:r.json()
}
async function api(url,data,raw=false){
 const r=await request('/functions/v1/portfolio-owner',{url,data,raw});
 if(!r.ok)throw Error(({401:'Session not accepted. Sign in again.',403:'Owner access denied. Check OTP and GitHub permissions.',409:'File changed. Reload before editing.',502:'GitHub access expired. Update the server secret.'})[r.status]||'Portal request failed ('+r.status+').');
 return raw?r:r.json()
}
function logout(){dirty=false;if(token)request('/auth/v1/logout?scope=local').catch(()=>{});token='';key.value='';location.reload()}
function reset(){if(token){clearTimeout(timer);timer=setTimeout(()=>busy?reset():logout(),1200000)}}
for(const e of ['input','pointerdown','keydown'])document.addEventListener(e,reset)
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}};
window.onpagehide=()=>{token='';key.value=''};
window.onpageshow=e=>{if(e.persisted)logout()};
$('#exit').onclick=()=>{if(!busy&&(!dirty||confirm('Discard unpublished changes?')))logout()};
const forgot=$('#forgot'),storageKey='ds-recovery-v1';
let recovering=false;
const b64u=a=>btoa(String.fromCharCode(...a)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
forgot.onclick=async()=>{
 const mail=$('#email');key.value='';
 if(!mail.reportValidity())return;
 forgot.disabled=enter.disabled=true;
 try{
 const verifier=b64u(crypto.getRandomValues(new Uint8Array(48)));
 const challenge=b64u(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
 localStorage.setItem(storageKey,JSON.stringify({verifier,expires:Date.now()+3600000}));
 await auth('recover?redirect_to='+encodeURIComponent(location.origin+'/admin.html'),{email:mail.value.trim(),code_challenge:challenge,code_challenge_method:'s256'});
 status('Check your inbox. Open the latest reset link in this browser on this device. You will also need your authenticator.')
 }catch(e){status(e.message)}finally{forgot.disabled=enter.disabled=false}
};
async function recover(){
 const params=new URLSearchParams(location.search),code=params.get('code');
 if(!code&&!location.hash.includes('error='))return;
 history.replaceState(null,'',location.pathname);
 enter.disabled=forgot.disabled=true;
 try{
 const state=JSON.parse(localStorage.getItem(storageKey)||'null');
 if(!code||!state||state.expires<Date.now())throw Error('Request a fresh reset email and open it in this browser.');
 const session=await auth('token?grant_type=pkce',{auth_code:code,code_verifier:state.verifier});
 localStorage.removeItem(storageKey);
 if(session.user.id!=='c180426b-2fb4-472f-bbdd-526536d29a77')throw Error('Owner only.');
 token=session.access_token;
 const user=await auth('user',null,'GET');
 const current=user.factors?.find(f=>f.factor_type==='totp'&&f.status==='verified');
 if(!current)throw Error('A linked authenticator is required.');
 recovering=true;factor=current.id;reset();$('#creds').hidden=true;$('#mfa').hidden=$('#restart').hidden=false;
 enter.textContent='Verify authenticator';status('Enter your authenticator code to change your password.');$('#otp').focus()
 }catch(e){token='';status(e.message)}finally{enter.disabled=forgot.disabled=false}
}
recover();
enter.onclick=async()=>{
 enter.disabled=true;
 try{
 if(!factor){
 const email=$('#email').value.trim(),password=key.value;key.value='';
 if(!password||!email)throw Error('Enter your email and password.');
 status('Signing in…');token='';
 const session=await auth('token?grant_type=password',{email,password});
 if(session.user.id!=='c180426b-2fb4-472f-bbdd-526536d29a77')throw Error('Owner only.');
 token=session.access_token;reset();
 const user=await auth('user',null,'GET');
 const current=user.factors?.find(f=>f.factor_type==='totp'&&f.status==='verified');
 if(current)factor=current.id;
 else{
 const item=await auth('factors',{factor_type:'totp',issuer:'DS Portal',friendly_name:'DS '+Date.now()});
 $('#secret').textContent=item.totp.secret;$('#setup').hidden=false;factor=item.id
 }
 $('#creds').hidden=true;$('#mfa').hidden=$('#restart').hidden=false;enter.textContent='Verify and open dashboard';status('');$('#otp').focus();return
 }
 if(!verified){
 const code=$('#otp').value.trim();$('#otp').value='';
 if(!/^[0-9]{6}$/.test(code))throw Error('Enter the six digits from your authenticator.');
 status('Verifying…');
 const route='factors/'+encodeURIComponent(factor);
 const challenge=await auth(route+'/challenge',{});
 const result=await auth(route+'/verify',{challenge_id:challenge.id,code});
 if(!result.access_token)throw Error('Start over to sign in.');
 token=result.access_token;verified=true;$('#secret').textContent='';$('#mfa').hidden=true;enter.textContent='Open dashboard'
 }
 if(recovering){
 if($('#newpass').hidden){$('#newpass').hidden=false;enter.textContent='Save new password';status('Use at least 12 characters.');$('#np').focus();return}
 const password=$('#np').value;
 if(password.length<12||password!==$('#repeat').value)throw Error('Enter matching passwords of at least 12 characters.');
 await auth('user',{password},'PUT');$('#np').value=$('#repeat').value='';
 await request('/auth/v1/logout?scope=global').catch(()=>{});token='';clearTimeout(timer);$('#newpass').hidden=enter.hidden=true;$('#restart').textContent='Return to sign in';status('Password changed. Sign in with your new password.');return
 }
 status('Checking access…');
 if((await api('/user')).login.toLowerCase()!==owner)throw Error('Only the portfolio owner can sign in.');
 const file=await api(path+'index.html?ref=main');sha=file.sha;
 if(!file.content)throw Error('Could not read the website.');
 doc=new DOMParser().parseFromString(new TextDecoder().decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))),'text/html');
 if(!q('#profile')||!q('.shots'))throw Error('Website template changed.');
 render();$('#login').hidden=true;$('#studio').hidden=$('#exit').hidden=false;status('');reset()
 }catch(e){if(!factor)token='';status(e.message)}finally{enter.disabled=false}
};
$('#restart').onclick=logout;
$('#login').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input'))enter.click()};
function changed(){dirty=true;$('#state').textContent='Unpublished';status('')}
function el(parent,tag,text=''){const x=document.createElement(tag);parent.append(x);x.textContent=text;return x}
function field(card,title,value,save,long=false){
 const x=el(el(card,'label',title),long?'textarea':'input');x.value=value;if(long)x.rows=Math.min(15,3+Math.floor(value.length/55));
 x.oninput=()=>{save(x.value);changed()};return x
}
function button(parent,title,fn){const x=el(parent,'button',title);x.onclick=fn;return x}
function refresh(){changed();render()}
function remove(card,node){button(card,'Remove',()=>{if(confirm('Remove this entry from the draft?')){node.remove();refresh()}})}
function image(card,node){
 const img=el(card,'img');if(node.getAttribute('src'))img.src=photos.get(node)?.url||node.getAttribute('src');img.alt=node.alt;
 const file=el(el(card,'label','Choose photo (JPEG, PNG or WebP)'),'input');file.type='file';file.accept='image/jpeg,image/png,image/webp';
 file.onchange=async()=>{
 const f=file.files[0];if(!f)return;
 $('#review').disabled=true;
 try{
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>16000000)throw Error('Choose a JPEG, PNG or WebP under 16 MB.');
 const pic=await createImageBitmap(f),scale=Math.min(1,1600/Math.max(pic.width,pic.height)),c=document.createElement('canvas');
 c.width=Math.round(pic.width*scale);c.height=Math.round(pic.height*scale);c.getContext('2d').drawImage(pic,0,0,c.width,c.height);pic.close();
 const blob=await new Promise(r=>c.toBlob(r,'image/webp',.87));
 if(!blob||blob.size>3000000)throw Error('Choose a smaller image.');
 const name='photo-'+crypto.randomUUID()+(blob.type==='image/webp'?'.webp':'.png');
 if(photos.has(node))URL.revokeObjectURL(photos.get(node).url);
 img.src=URL.createObjectURL(blob);photos.set(node,{blob,url:img.src,name});node.setAttribute('src',name);
 if(node.closest('figure')){node.width=c.width;node.height=c.height}
 changed()
 }catch(e){status(e.message)}finally{$('#review').disabled=false}
 }
}
const groups={profile:'Profile & portrait',resume:'Private Resume',analytics:'Visitor Analytics',history:'Backups & activity',scope:'Corporate & Plant HR',ai:'AI in HR',highlights:'Achievements',experience:'Experience',expertise:'Expertise',education:'Education & skills',certificates:'Certificates',gallery:'Photo gallery',articles:'HR articles',contact:'Contact & LinkedIn',search:'Search & social preview'};
for(const [k,v] of Object.entries(groups))section.add(new Option(v,k));
section.onchange=()=>{render();scrollTo(0,0)};
function editText(card,node,title){
 for(const t of [...node.childNodes])if(t.nodeType===3&&t.data.trim()){
 const pre=t.data.match(/^[\s·]*/)[0],post=t.data.match(/\s*$/)[0];
 if(!t.data.slice(pre.length).trim())continue;
 field(card,title,t.data.slice(pre.length).trim(),v=>t.data=pre+v+post,node.tagName==='P'||t.length>80)
 }
}
function render(){
 const id=section.value,root=q('#'+id);area.replaceChildren();
 const card=()=>el(area,'article');
 if(id==='history'){
 const c=card(),web='https://github.com/'+owner+'/'+owner+'.github.io/';
 el(c,'h2','Website history');el(c,'p','Review published edits on GitHub or download a ZIP of the current public files. This excludes your private resume and form replies.');
 for(const [label,url] of [['View change history','commits/main/'],['Download website ZIP','archive/refs/heads/main.zip']]){
 const a=el(el(c,'p'),'a',label+' ↗');a.href=web+url;a.target='_blank';a.rel='noopener noreferrer'
 }
 return
 }
 if(id==='analytics'){
 const c=card(),base='https://analytics.google.com/analytics/web/#/a421704520p571351181/';
 el(c,'small','dharmendrashukla.co.in');
 el(c,'h2','Visitor Analytics');
 el(c,'p','Open your private Google Analytics reports using the Google account that owns this property. Only visits with analytics consent are measured. No visitor names or contact details are provided here.');
 for(const [name,url] of [['Realtime visitors',base+'realtime/overview'],['Traffic and engagement',base+'reports/intelligenthome'],['Google Search performance','https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fdharmendrashukla.co.in%2F']]){
 const link=el(el(c,'p'),'a',name+' ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.style.display='inline-block';link.style.padding='10px 0'
 }
 return
 }
 if(id==='resume'){
 const c=card(),store='/repos/'+owner+'/private-resume',name='Dharmendra-Shukla-Resume.pdf',file=store+'/contents/'+name,web='https://github.com/'+owner+'/private-resume';
 el(c,'small','Owner documents');
 el(c,'h2','Private resume');
 el(c,'p','This PDF is separate from your public site. Changes here do not affect the Request Resume form. Previous versions remain in private Git history.');
 const note=el(c,'p','Checking private access…');note.setAttribute('role','status');
 const download=button(c,'Download PDF',async()=>work(async()=>{
 await check();
 const res=await api(file+'?ref=main',null,true);
 if(!res.ok)throw Error('Could not download PDF.');
 const blob=await res.blob();await verify(blob);
 const a=el(c,'a');a.href=URL.createObjectURL(blob.slice(0,blob.size,'application/pdf'));a.download=name;a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);note.textContent='Download requested. Check your browser downloads.'
 }));download.className='primary';
 const input=el(el(c,'label','Replace with a PDF (up to 5 MB)'),'input');input.type='file';input.accept='application/pdf,.pdf';
 const replace=button(c,'Replace private PDF',()=>work(async()=>{
 const f=input.files[0];if(!f)throw Error('Choose a PDF first.');
 await verify(f);await check();
 if(!confirm('Replace your private resume with '+f.name+'? This saves immediately without publishing your website.')){note.textContent='Cancelled.';return}
 const bytes=new Uint8Array(await f.arrayBuffer());let raw='';
 for(let j=0;j<bytes.length;j+=8192)raw+=String.fromCharCode(...bytes.subarray(j,j+8192));
 await check();
 const response=await api(file,{branch:'main',message:'Replace private resume',content:btoa(raw),sha:version});
 version=response.content.sha;input.value='';note.textContent='Private resume updated.'
 }));
 el(c,'p','Only the verified owner can download or replace this PDF.');
 const link=el(c,'a','Open PDF in GitHub ↗');link.href=web+'/blob/main/'+name;link.target='_blank';link.rel='noopener noreferrer';
 let version;
 async function verify(f){if(f.size>5000000||await f.slice(0,5).text()!=='%PDF-')throw Error('Choose a valid PDF up to 5 MB.')}
 async function check(){const info=await api(store);if(info.private!==true||info.owner.login.toLowerCase()!==owner)throw Error('Private storage could not be verified.')}
 async function work(action){
 if(busy)return;
 busy=true;download.disabled=input.disabled=replace.disabled=section.disabled=$('#review').disabled=true;
 note.textContent='Checking private storage…';
 try{await action()}catch(e){note.textContent=e.message.includes('Website repository')?'Private resume access unavailable. Check the private repository or server access.':e.message}
 finally{busy=false;section.disabled=$('#review').disabled=false;download.disabled=input.disabled=replace.disabled=!version;reset()}
 }
 work(async()=>{await check();const items=await api(store+'/contents?ref=main');version=items.find(x=>x.name===name&&x.type==='file')?.sha;if(!version)throw Error('Resume missing. Check the private repository.');note.textContent='Private PDF ready.'});
 return
 }
 if(id==='profile'){
 const a=card();image(a,q('figure img'));
 for(const [s,l] of [['main small','Specialisations'],['main p b','Designation'],['main p:first-of-type','Company · Location'],['main p:nth-of-type(2)','Summary'],['figcaption b','Years'],['figcaption','Experience label']])editText(a,q(s),l);
 return
 }
 if(id==='search'){
 const a=card();field(a,'Page title',doc.title,v=>{doc.title=v;all('meta[property="og:title"],meta[name="twitter:title"]').forEach(m=>m.content=v)});
 field(a,'Search description',q('meta[name=description]').content,v=>all('meta[name=description],meta[property="og:description"],meta[name="twitter:description"]').forEach(m=>m.content=v),true);return
 }
 if(id==='contact'){
 const a=card();all('#contact>div>p:not(:has(a))').forEach(p=>editText(a,p,'Contact message'));
 field(a,'LinkedIn profile URL',q('a[title="LinkedIn"]').getAttribute('href'),v=>all('a[title="LinkedIn"],#contact a.btn,footer a[target]').forEach(x=>x.setAttribute('href',v.trim())));
 field(a,'Google Forms link ending in /viewform',q('#contact .line').getAttribute('href'),v=>{q('#contact .line').setAttribute('href',v.trim());q('#contact iframe').setAttribute('src',v.trim()+'?embedded=true')});return
 }
 if(id==='gallery'){
 button(area,'+ Add photo',()=>{const b=el(q('.shots'),'button');b.type='button';const img=el(b,'img');img.loading='lazy';el(b,'span');q('.shots').prepend(b);refresh()});
 all('.shots button').forEach(b=>{const a=card(),i=b.querySelector('img'),s=b.querySelector('span');image(a,i);field(a,'Event caption',s.textContent,v=>s.textContent=v);field(a,'Photo description',i.alt,v=>i.alt=v);remove(a,b)});return
 }
 const optional=['certificates','articles'].includes(id);
 if(optional||['experience','education','highlights','expertise'].includes(id))button(area,'+ Add entry',()=>{
 let r=root;
 if(!r){r=doc.createElement('section');r.id=id;q('#gallery').before(r);el(el(r,'div'),'h2',groups[id]);el(r,'div')}
 const d=id==='expertise',a=el(r.lastElementChild,d?'details':'article');
 if(id==='experience')el(a,'small','Dates');
 el(a,d?'summary':'h3',id==='experience'?'Company':'Title');
 if(id==='experience')el(a,'p','Role · Location');
 const p=el(a,'p','Description');p.style.whiteSpace='pre-line';r.lastElementChild.prepend(a);refresh()
 });
 if(!root||!root.querySelector('article,details')){el(card(),'p','No entries yet. Add one to show this section on your website.');return}
 root.querySelectorAll('article,details').forEach((a,i)=>{
 const c=card();el(c,'small','Entry '+(i+1));
 a.querySelectorAll('small,h2,h3,summary,p,b').forEach(n=>editText(c,n,({SMALL:'Date or label',P:'Details',B:'Label'})[n.tagName]||'Heading'));
 if(optional||(['experience','education','highlights','expertise'].includes(id)&&root.querySelectorAll('article,details').length>1))remove(c,a)
 })
}
function serialize(preview){
 const copy=doc.cloneNode(true), get=s=>copy.querySelector(s);
 for(const id of ['articles','certificates'])if(!get('#'+id+' article'))get('#'+id)?.remove();
 const meta=get('script[type="application/ld+json"]'),data=JSON.parse(meta.textContent),person=data.mainEntity;
 data.name=copy.title;data.description=get('meta[name=description]').content;
 person.jobTitle=get('main p b').textContent;
 const [org,place]=get('main p').lastChild.textContent.split('·');
 person.worksFor.name=org.trim();if(place&&place.trim()!==person.workLocation.name.split(',')[0])person.workLocation.name=place.trim();
 person.image=new URL(get('figure img').getAttribute('src'),location.origin).href;
 copy.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"]').forEach(m=>m.content=person.image);
 meta.textContent=JSON.stringify(data).replace(/</g,'\\u003c');
 if(preview){get('dialog')?.remove();
 copy.querySelectorAll('script,iframe,meta[http-equiv]').forEach(n=>n.remove());
 copy.querySelectorAll('img').forEach(i=>{const p=[...photos.values()].find(p=>p.name===i.getAttribute('src'));if(p)i.src=p.url;i.loading='eager'});
 copy.querySelectorAll('a').forEach(a=>a.removeAttribute('href'))
 }
 return '<!doctype html>'+copy.documentElement.outerHTML
}
$('#review').onclick=()=>{
 try{
 if(!/^https:\/\/(www\.)?linkedin\.com\/in\/[\w%-]+\/?$/.test(q('a[title="LinkedIn"]').getAttribute('href'))||!/^https:\/\/docs\.google\.com\/forms\/d\/(e\/)?[\w-]+\/viewform$/.test(q('#contact .line').getAttribute('href')))throw Error('Check the LinkedIn and Google Forms links in Contact.');
 if(!q('.shots button')||all('.shots button').some(b=>!b.querySelector('img').getAttribute('src')||!b.querySelector('img').alt.trim()||!b.textContent.trim()))throw Error('Keep at least one gallery photo and complete all photo descriptions and captions.');
 if(!q('main p b').textContent.trim()||!doc.title.trim())throw Error('A designation and page title are required.');
 $('iframe').srcdoc=serialize(true);$('#result').textContent='Layout preview only. Links, slideshow and contact form are disabled here.';publish.disabled=!dirty;modal.showModal()
 }catch(e){status(e.message)}
};
$('#back').onclick=()=>modal.close();
modal.oncancel=e=>{if(busy)e.preventDefault()};
async function save(name,blob,old){
 let raw='';const bytes=new Uint8Array(await blob.arrayBuffer());
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return api(path+name,{branch:'main',message:'Update portfolio '+name,sha:old,content:btoa(raw)})
}
$('#probe').onclick=async()=>{
 const report=$('#probeResult');
 if(dirty||busy){report.textContent='Finish your current edits first.';return}
 busy=true;$('#probe').disabled=true;
 try{
 report.textContent='Checking the current homepage…';
 const get=()=>api(path+'index.html?ref=main'),before=await get();
 if(!before.content||before.sha!==sha)throw Error('Reload the dashboard first.');
 const blob=new Blob([Uint8Array.from(atob(before.content),c=>c.charCodeAt(0))]);
 const result=await save('index.html',blob,before.sha);
 if(result.content.sha!==before.sha||(await get()).sha!==before.sha)throw Error('File version changed. Check GitHub.');
 report.textContent='Publishing verified. The homepage is unchanged.'
 }catch(e){report.textContent=e.message}finally{busy=false;$('#probe').disabled=false}
};
publish.onclick=async()=>{
 if(busy||!dirty||!confirm('Publish these changes publicly? New photos are uploaded first and remain in GitHub history even if the page update fails.'))return;
 busy=true;publish.disabled=$('#back').disabled=true;
 const info=$('#result');info.textContent='Checking latest version…';
 try{
 const html=serialize(false);
 if((await api(path+'index.html?ref=main')).sha!==sha)throw Error('The live file has changed. Reload before editing again.');
 for(const [node,p] of photos)if(doc.contains(node)&&!p.saved){info.textContent='Uploading photo…';await save(p.name,p.blob);p.saved=true}
 info.textContent='Publishing…';const result=await save('index.html',new Blob([html]),sha);sha=result.content.sha;
 dirty=false;$('#state').textContent='Saved';info.textContent='Saved to GitHub. The public site may take a few minutes to update.'
 }catch(e){info.textContent=e.message+' Check GitHub before retrying. Your draft is still open.'}
 finally{busy=false;publish.disabled=!dirty;$('#back').disabled=false}
}
})();
