const reduce=false; // motion stays on by request; CSS softens it for reduced-motion users
const fine=matchMedia('(hover:hover) and (min-width:821px)').matches;
// fade-in on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.fade').forEach(el=>io.observe(el));
// split headline into letters, reveal, and lift letters near the cursor
document.querySelectorAll('[data-split]').forEach(h=>{
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(w);return}const ws=document.createElement('span');ws.className='w';[...w].forEach(ch=>{const s=document.createElement('span');s.className='ch';s.textContent=ch;ws.append(s)});f.append(ws)});c.replaceWith(f)}else walk(c)})};
  walk(h);const chs=[...h.querySelectorAll('.ch')];
  chs.forEach((c,i)=>c.style.transitionDelay=(i*18)+'ms');
  requestAnimationFrame(()=>h.classList.add('on'));
  setTimeout(()=>chs.forEach(c=>c.style.transitionDelay='0ms'),chs.length*18+1000);
  if(!fine||reduce)return;
  h.addEventListener('mousemove',e=>{chs.forEach(c=>{const r=c.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy),k=Math.max(0,1-d/160);c.style.transform=`translateY(${-k*18}px) rotate(${dx>0?-k*6:k*6}deg)`;c.style.color=k>.55?'var(--accent)':''})});
  h.addEventListener('mouseleave',()=>chs.forEach(c=>{c.style.transform='';c.style.color=''}));
});
// auto-playing card stack with 3D tilt
const stage=document.querySelector('[data-stage]');
if(stage){
  const slides=[...stage.querySelectorAll('.slide')],cur=stage.querySelector('[data-cur]'),bar=stage.querySelector('[data-bar]'),stack=stage.querySelector('[data-stack]'),glare=stage.querySelector('[data-glare]');
  stage.querySelector('[data-total]').textContent=String(slides.length).padStart(2,'0');
  let i=0,paused=false,t0=performance.now();const DUR=3200;
  const layout=()=>slides.forEach((s,k)=>{const p=(k-i+slides.length)%slides.length;s.className='slide p'+p});
  const next=()=>{const out=slides[i];i=(i+1)%slides.length;layout();out.classList.add('out');setTimeout(()=>{out.classList.remove('out');layout()},700);cur.textContent=String(i+1).padStart(2,'0');t0=performance.now()};
  layout();
  const tick=now=>{if(!paused&&!reduce){const p=(now-t0)/DUR;bar.style.width=Math.min(100,p*100)+'%';if(p>=1)next()}else t0=now-(parseFloat(bar.style.width||0)/100)*DUR;requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
  stage.addEventListener('click',next);
  if(fine&&!reduce){
    stage.addEventListener('mousemove',e=>{const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;stack.style.transform=`rotateY(${x*18}deg) rotateX(${-y*14}deg)`;glare.style.setProperty('--gx',(x+.5)*100+'%');glare.style.setProperty('--gy',(y+.5)*100+'%');paused=true});
    stage.addEventListener('mouseleave',()=>{stack.style.transform='';paused=false});
  }
}
// custom cursor + magnetic button
if(fine){
  const ring=document.querySelector('[data-cursor]'),dot=document.querySelector('[data-dot]');let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%)`});
  const loop=()=>{rx+=(mx-rx)*.18;ry+=(my-ry)*.18;ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`;requestAnimationFrame(loop)};loop();
  document.querySelectorAll('a,[data-stage]').forEach(el=>{el.addEventListener('mouseenter',()=>ring.classList.add('big',...(el.matches('.card,[data-stage]')?['view']:[])));el.addEventListener('mouseleave',()=>ring.classList.remove('big','view'))});
  document.querySelectorAll('[data-magnetic]').forEach(b=>{b.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.3}px,${(e.clientY-r.top-r.height/2)*.4}px)`});b.addEventListener('mouseleave',()=>b.style.transform='')});
}
