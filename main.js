// ===== custom cursor =====
const cur=document.querySelector('.cursor');
let mx=innerWidth/2,my=innerHeight/2,rx=mx,ry=my;
addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;cur.querySelector('.cursor-dot').style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%)`});
(function ring(){rx+=(mx-rx)*.18;ry+=(my-ry)*.18;cur.querySelector('.cursor-ring').style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`;requestAnimationFrame(ring)})();
document.querySelectorAll('a,button,.tilt').forEach(el=>{el.addEventListener('mouseenter',()=>cur.classList.add('hover'));el.addEventListener('mouseleave',()=>cur.classList.remove('hover'))});

// ===== background: drifting constellation that follows the mouse =====
const c=document.getElementById('bg'),ctx=c.getContext('2d');let W,H,pts=[];const cs=getComputedStyle(document.documentElement),DOT=(cs.getPropertyValue('--dot')||'rgba(255,75,43,.7)').trim(),LINE=(cs.getPropertyValue('--lineRGB')||'15,92,90').trim();
function size(){const dprS=Math.min(devicePixelRatio,1.5);W=c.width=innerWidth*dprS;H=c.height=innerHeight*dprS;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';
  pts=Array.from({length:Math.min(55,Math.floor(innerWidth/26))},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25}))}
const LITE=!matchMedia('(hover:hover)').matches||innerWidth<1000||matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!LITE){size();addEventListener('resize',size,{passive:true});}
let lastT=0;(function draw(t){if(LITE||document.hidden){return setTimeout(()=>requestAnimationFrame(draw),500)}if(t&&t-lastT<32){return requestAnimationFrame(draw)}lastT=t||0;ctx.clearRect(0,0,W,H);const dpr=Math.min(devicePixelRatio,1.5),mX=mx*dpr,mY=my*dpr;
  for(const p of pts){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
    const d=Math.hypot(p.x-mX,p.y-mY);if(d<220*dpr){p.x+=(p.x-mX)/d*.6;p.y+=(p.y-mY)/d*.6}}
  for(let i=0;i<pts.length;i++){const a=pts[i];ctx.fillStyle=DOT;ctx.fillRect(a.x,a.y,1.5*dpr,1.5*dpr);
    for(let j=i+1;j<pts.length;j++){const b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<120*dpr){ctx.strokeStyle=`rgba(${LINE},${(1-d/(120*dpr))*.14})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}}
  requestAnimationFrame(draw)})();

// ===== typing terminal =====
const lines=['whoami','> Nallamalli Siva Sai · Backend & AI Engineer','ls ./shipped','> ai4invest.in  triggi.in  trrical.com  hicpl.com  bynd','cat status.txt','> available immediately · hyderabad ✦'];
const typed=document.getElementById('typed');let li=0,ci=0,buf='';
function type(){if(li>=lines.length){return}const l=lines[li];if(ci<l.length){buf+=l[ci++];typed.textContent=buf;setTimeout(type,l.startsWith('>')?12:55)}else{buf+='\n'+(li+1<lines.length&&!lines[li+1].startsWith('>')?'$ ':'');li++;ci=0;typed.textContent=buf;setTimeout(type,li<lines.length&&lines[li].startsWith('>')?250:700)}}
setTimeout(type,1800);

// ===== reveal on scroll =====
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// ===== counters =====
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,end=+el.dataset.count,t0=performance.now(),dur=1600;
  (function tick(t){const p=Math.min(1,(t-t0)/dur),v=Math.round(end*(1-Math.pow(1-p,4)));el.textContent=v.toLocaleString('en-IN')+(end>=1000?'+':'');if(p<1)requestAnimationFrame(tick)})(t0);cio.unobserve(el)}),{threshold:.5});
document.querySelectorAll('[data-count]').forEach(el=>cio.observe(el));

// ===== 3D tilt on media =====
document.querySelectorAll('.tilt').forEach(el=>{
  el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    el.querySelectorAll('.browser,.phone').forEach(m=>{m.style.transform=`rotateY(${x*10}deg) rotateX(${-y*10}deg) ${m.classList.contains('phone')?'translateZ(60px)':''}`})});
  el.addEventListener('mouseleave',()=>el.querySelectorAll('.browser,.phone').forEach(m=>m.style.transform=''))});

// ===== local time =====
const tEl=document.getElementById('time');if(tEl){const f=()=>tEl.textContent='Hyderabad · '+new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})+' IST';f();setInterval(f,30000)}

// ===== full-page scroll preview on hover (auto-loop on touch devices) =====
const canHover=matchMedia('(hover:hover)').matches;
document.querySelectorAll('.scroller').forEach(sc=>{
  const shot=sc.querySelector('.shot'),img=shot&&shot.querySelector('img');if(!img)return;
  const dist=()=>Math.max(0,img.offsetHeight-shot.offsetHeight);
  const go=()=>{const d=dist();img.style.transition=`transform ${Math.max(2,d/(canHover?220:160))}s linear`;img.style.transform=`translateY(-${d}px)`};
  const back=()=>{img.style.transition='transform 1.2s cubic-bezier(.23,1,.32,1)';img.style.transform='translateY(0)'};
  if(canHover){sc.addEventListener('mouseenter',go);sc.addEventListener('mouseleave',back)}
  else{let dir=0,t;const loop=()=>{dir?back():go();dir^=1;t=setTimeout(loop,dir?Math.max(2,dist()/220)*1000+800:2000)};
    new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){if(!t)loop()}else{clearTimeout(t);t=null;back()}}),{threshold:.4}).observe(sc)}
});
