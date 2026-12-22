(()=>{
'use strict';
if(location.origin!=='https://dharmendrashukla.co.in'||window!==top||location.pathname!=='/'&&location.pathname!=='/index.html')return;
const id='G-33YSJTSVWQ',key='ds-analytics-v1',panel=document.getElementById('dsConsent'),settings=document.getElementById('dsPrivacy');
let active=false,choice;
try{choice=localStorage.getItem(key)}catch{}
function start(){
 if(active)return;
 active=true;
 window.dataLayer=window.dataLayer||[];
 function gtag(){window.dataLayer.push(arguments)}
 gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 gtag('js',new Date());
 let ref='';
 try{ref=new URL(document.referrer).origin}catch{}
 gtag('config',id,{page_location:location.origin+'/',page_referrer:ref,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:15552000,cookie_flags:'SameSite=Lax;Secure'});
 const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(tag);
}
function save(v){
 try{localStorage.setItem(key,v)}catch{}
 panel.hidden=true;
 if(v==='yes')start();
 else if(active){
 window['ga-disable-'+id]=true;
 for(const n of ['_ga','_ga_33YSJTSVWQ'])for(const domain of ['',';domain=dharmendrashukla.co.in'])document.cookie=n+'=;path=/;max-age=0;secure'+domain;
 location.reload()
 }
}
settings.hidden=false;settings.onclick=()=>{panel.hidden=false;document.getElementById('dsAllow').focus()};
document.getElementById('dsAllow').onclick=()=>save('yes');
document.getElementById('dsDecline').onclick=()=>save('no');
if(choice==='yes')start();else if(choice!=='no')panel.hidden=false;
})();
