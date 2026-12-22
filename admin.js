'use strict';
(()=>{
const $=s=>document.querySelector(s), owner='dharmendrashukla45', repo='/repos/'+owner+'/'+owner+'.github.io', path=repo+'/contents/', modal=$('#modal'), area=$('#fields'), section=$('#section'), key=$('#key'), enter=$('#enter'), publish=$('#publish');
let token='',sha,doc,dirty=false,timer,busy=false;
const photos=new Map(), q=s=>doc.querySelector(s), all=s=>[...doc.querySelectorAll(s)];
const status=t=>$('#status').textContent=t;
if(window!==top||location.origin!=='https://dharmendrashukla.co.in'){key.disabled=true;status('Open https://dharmendrashukla.co.in/admin.html directly.');return}
enter.disabled=false;
async function api(url,data){
 const response=await fetch('https://api.github.com'+url,{method:data?'PUT':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined,redirect:'error',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(45000)});
 if(!response.ok) throw Error(({401:'Invalid or expired token.',403:'Access denied. Check repository permissions or GitHub limits.',404:'Website repository unavailable.',409:'Site changed. Reload before editing again.',422:'GitHub rejected this update. Check for a newer version.'})[response.status]||'GitHub error '+response.status);
 return response.json()
}
function logout(){dirty=false;token='';key.value='';location.reload()}
function reset(){if(token){clearTimeout(timer);timer=setTimeout(()=>busy?reset():logout(),1200000)}}
for(const e of ['input','pointerdown','keydown'])document.addEventListener(e,reset)
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}};
window.onpagehide=()=>{token='';key.value=''};
window.onpageshow=e=>{if(e.persisted)logout()};
$('#exit').onclick=()=>{if(!busy&&(!dirty||confirm('Discard unpublished changes?')))logout()};
enter.onclick=async()=>{
 token=key.value.trim();key.value='';enter.disabled=true;
 try{
 if(!/^github_pat_[\w]+$/.test(token))throw Error('Use a fine-grained GitHub token.');
 status('Checking access…');
 if((await api('/user')).login.toLowerCase()!==owner)throw Error('Only the portfolio owner can sign in.');
 const file=await api(path+'index.html?ref=main');sha=file.sha;
 if(!file.content)throw Error('Could not read the website.');
 doc=new DOMParser().parseFromString(new TextDecoder().decode(Uint8Array.from(atob(file.content),c=>c.charCodeAt(0))),'text/html');
 if(!q('#profile')||!q('.shots'))throw Error('Website template changed.');
 render();$('#login').hidden=true;$('#studio').hidden=$('#exit').hidden=false;status('');reset()
 }catch(e){token='';status(e.message)}finally{enter.disabled=false}
};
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
 const res=await fetch('https://api.github.com'+file+'?ref=main',{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github.raw+json'},cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.timeout(60000)});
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
 el(c,'p','For in-panel access, select both dharmendrashukla45.github.io and private-resume in your fine-grained GitHub token settings. Contents read and write is needed to replace the PDF. Keep the repository private.');
 const link=el(c,'a','Open PDF in GitHub ↗');link.href=web+'/blob/main/'+name;link.target='_blank';link.rel='noopener noreferrer';
 let version;
 async function verify(f){if(f.size>5000000||await f.slice(0,5).text()!=='%PDF-')throw Error('Choose a valid PDF up to 5 MB.')}
 async function check(){const info=await api(store);if(info.private!==true||info.owner.login.toLowerCase()!==owner)throw Error('Private storage could not be verified.')}
 async function work(action){
 if(busy)return;
 busy=true;download.disabled=input.disabled=replace.disabled=section.disabled=$('#review').disabled=true;
 note.textContent='Checking private storage…';
 try{await action()}catch(e){note.textContent=e.message.includes('Website repository')?'Private resume access unavailable. Use the GitHub link below or check your token permissions.':e.message}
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
