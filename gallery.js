const originals=[...document.querySelectorAll('.shots button')], box=document.querySelector('#viewer'),picture=box.querySelector('img'),play=box.querySelector('#playPics');
let shots=originals;let i=0,timer,start;
function show(n){
 i=(n+shots.length)%shots.length;
 const item=shots[i],img=item.querySelector('img');
 picture.src=img.src;picture.alt=img.alt;
 box.querySelector('div').textContent=(i+1)+' / '+shots.length+' · '+item.querySelector('span').textContent+' · '+img.alt;
}
function stop(){clearInterval(timer);timer=null;play.textContent='Slideshow'}
originals.forEach(b=>b.onclick=()=>{shots=originals.filter(x=>!x.hidden);show(shots.indexOf(b));box.showModal()});
box.querySelector('#dismiss').onclick=()=>box.close();
box.onclose=stop;
play.onclick=()=>{if(timer)return stop();play.textContent='Pause';timer=setInterval(()=>show(i+1),4500)};
function move(d){stop();show(i+d)}
box.querySelector('#prevPic').onclick=()=>move(-1);
box.querySelector('#nextPic').onclick=()=>move(1);
box.onkeydown=e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)};
picture.ontouchstart=e=>start=e.touches.length===1?e.touches[0].clientX:null;
picture.ontouchend=e=>{if(start==null)return;const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>50)move(dx<0?1:-1);start=null};
const menu=document.querySelector('#menu'),links=document.querySelector('nav');
function toggleMenu(open){links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu'}
document.addEventListener('click',e=>toggleMenu(e.target===menu&&!links.classList.contains('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggleMenu(false);menu.focus()}});
