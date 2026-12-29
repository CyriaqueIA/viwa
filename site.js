{
const $=i=>document.getElementById(i),all=s=>[...document.querySelectorAll(s)],R=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(v,a,b)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},flat=matchMedia('(orientation:landscape) and (max-height:520px)'),small=innerWidth<=900&&!flat.matches,tight=()=>innerWidth<=900&&!flat.matches;
const keys=(d,K)=>{for(let i=1;i<K.length;i++)if(d<=K[i][0]){const t=ease(d,K[i-1][0],K[i][0]);return K[i-1][1]+(K[i][1]-K[i-1][1])*t}return K[K.length-1][1]};
// ---- La plongée : un seul plan filmé, avancé par le défilement normal de la page
const FR=90,CROSS=[[0,1.1],[12,1.02],[17,.93],[23,.8],[27,.72],[31,.66],[34,.63],[40,.61],[44,.56],[47,.5],[53,.43],[58,.33],[64,.26],[67,.2],[70,.12],[73,.05],[76,-.03],[89,-.2]].map(([i,y])=>[i/89,y]),fr=[],dir='video/plongee'+(small?'-m':'')+'/',cv=$('dive'),cx=cv.getContext('2d'),va=$('va'),vu=$('vu'),pf=$('plouf'),eau=$('eau'),rec=$('recette'),shore=$('shore'),row=$('row'),bot=document.querySelector('.bot'),bu=$('b-u'),bi=$('b-i');
let d=0,shown=-1,last=0,vel=0,py=scrollY,wet=false;
const load=async()=>{const todo=[];for(const s of [8,4,2,1])for(let i=0;i<FR;i+=s)if(!todo.includes(i))todo.push(i);const next=()=>new Promise(r=>{const i=todo.shift();if(i===undefined)return r(0);const m=new Image;m.src=dir+String(i).padStart(2,'0')+'.webp';const ok=()=>{m.ok=!!m.naturalWidth;fr[i]=m;shown=-1;r(1)};m.decode?m.decode().then(ok,ok):m.onload=ok});await Promise.all([1,2,3,4,5,6].map(async()=>{while(await next());}))};
const size=()=>{cv.width=Math.min(cv.clientWidth*Math.min(devicePixelRatio||1,2),1920);cv.height=cv.width*cv.clientHeight/cv.clientWidth;shown=-1;bc.width=innerWidth;bc.height=innerHeight};
const near=i=>{for(let k=0;k<FR;k++){if(fr[i-k]&&fr[i-k].ok)return fr[i-k];if(fr[i+k]&&fr[i+k].ok)return fr[i+k]}};
const put=(m,a)=>{const k=Math.max(cv.width/m.naturalWidth,cv.height/m.naturalHeight),w=m.naturalWidth*k,h=m.naturalHeight*k;cx.globalAlpha=a;cx.drawImage(m,(cv.width-w)/2,cv.height-h,w,h)};
const paint=x=>{x=Math.round(x*4)/4;if(x===shown)return;const i=Math.floor(x),m=near(i);if(!m)return;put(m,1);const n=fr[i+1];if(x>i&&n&&n.ok)put(n,x-i);shown=x};
const play=(v,on)=>{if(calm){v.pause();return}if(on&&v.paused)v.play().catch(()=>{});if(!on&&!v.paused)v.pause()};
// ---- Bulles : le panache filmé quand la bouteille entre dans l'eau, puis de petites bulles qui montent
const plouf=(at=0)=>{if(calm)return;pf.currentTime=at;pf.playbackRate=1.3;pf.play().catch(()=>{})};
const bc=$('bul'),bx=bc.getContext('2d'),sp=document.createElement('canvas');sp.width=sp.height=48;{const c=sp.getContext('2d'),g=c.createRadialGradient(24,24,10,24,24,23);g.addColorStop(0,'#ffffff08');g.addColorStop(.72,'#ffffff30');g.addColorStop(.92,'#ffffffd0');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.beginPath();c.arc(24,24,23,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(16,15,4.5,2.8,-.7,0,7);c.fill()}
const B=Array.from({length:small?26:54},()=>({x:Math.random(),y:Math.random()*1.2,s:Math.random()**3*17+3,p:Math.random()*7,v:.5+Math.random()}));
const bubbles=(t,dt,a,m)=>{bx.clearRect(0,0,bc.width,bc.height);if(a<=0)return;const W=bc.width,H=bc.height;for(const b of B){b.y-=(b.v*(.035+b.s*.006)*dt/1000)+clamp(vel,-60,60)*.00012*b.s*.5;if(b.y<-.05){b.y=1.08;b.x=Math.random()}if(b.y>1.15)b.y=-.04;const y=b.y*H,fade=clamp((m*H-H*.12-y)/(H*.22))*clamp(y/(H*.2));if(fade<=0)continue;bx.globalAlpha=a*fade*.85;const s=b.s*(1+.06*Math.sin(t/160+b.p));bx.drawImage(sp,b.x*W+Math.sin(t/900*b.v+b.p)*b.s*1.4,y,s,s)}};
// ---- Fruits : chaque morceau a sa profondeur, son ressort et sa dérive
const POS=[[-21,9,25,.9,0],[20,-15,23,.8,0],[25,13,18,1.35,1],[-17,-20,16,.55,0],[-20,31,13,1.6,1],[13,-33,12,.4,0]];
let F=[],mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
const spawn=id=>{for(const f of F){f.dead=1;f.x+=0}const old=F.filter(f=>f.dead);F=POS.map((q,i)=>{const e=new Image;e.alt='';e.src=`img/fruits/${id}-${i}.webp`;e.style.zIndex=9-i;$(q[4]?'fruits2':'fruits').append(e);return{e,q,x:0,y:-6,vx:q[0]*1.2,vy:-20-Math.random()*20,r:(Math.random()-.5)*160,vr:0,o:0,wait:calm?0:i*55,seed:i*1.9+Math.random()}}).concat(old.slice(-6));for(const f of old.slice(0,-6))f.e.remove()};
const fruits=(t,dt)=>{const H=innerHeight/100*(tight()?.62:Math.min(1,innerWidth/innerHeight/1.65)),open=ease(d,.46,.88),step=Math.min(dt,40)/1000;for(const f of F){const q=f.q;f.wait-=dt;if(f.dead){f.vy-=70*step;f.o-=dt/260;f.x+=f.vx*step*.4;f.y+=f.vy*step;if(f.o<=0){f.e.remove();f.gone=1;continue}}else if(f.wait<=0){const go=calm?(open>.5?1:0):open,tx=q[0]*go,ty=q[1]*go-(1-go)*4,tr=(q[0]>0?9:-9)*go;
  for(let n=0;n<2;n++){const h=step/2;f.vx+=((tx-f.x)*46-f.vx*6.2)*h;f.vy+=((ty-f.y)*46-f.vy*6.2-clamp(vel,-40,40)*q[3]*3)*h;f.vr+=((tr-f.r)*20-f.vr*3.4)*h;f.x+=f.vx*h;f.y+=f.vy*h;f.r+=f.vr*h}
  if(calm){f.x=tx;f.y=ty;f.r=tr}f.o+=(clamp(go*2.4-.25)-f.o)*Math.min(1,dt/130)}
  const idle=calm?0:1,dx=idle*(Math.sin(t/1700+f.seed)*1.1-mx*5*q[3]),dy=idle*(Math.cos(t/1350+f.seed*2)*1.5-my*4*q[3]),s=q[2]*H*(.35+.65*clamp(Math.hypot(f.x,f.y)/Math.hypot(q[0],q[1])));
  f.e.style.width=q[2]*H+'px';f.e.style.opacity=clamp(f.o);f.e.style.transform=`translate(-50%,-50%) translate(${((f.x+dx)*H).toFixed(1)}px,${((f.y+dy)*H).toFixed(1)}px) rotate(${(f.r+idle*Math.sin(t/2100+f.seed)*7).toFixed(1)}deg) scale(${(s/(q[2]*H)).toFixed(3)})`}F=F.filter(f=>!f.gone)};
// ---- Boucle
const tick=n=>{const dt=Math.min(n-last,200);last=n;const H=innerHeight,goal=clamp((scrollY-H*.04)/(rec.offsetTop-H*.06));d+=(goal-d)*(calm?1:1-Math.exp(-dt/110));if(Math.abs(goal-d)<.0006)d=goal;vel+=((scrollY-py)/Math.max(dt,8)*16-vel)*.18;py=scrollY;
 const m=shore.getBoundingClientRect().top/H,ready=!!near(0),S=R.style;
 // La bouteille quitte le rocher, prend son élan, plonge, puis remonte se stabiliser
 S.setProperty('--d',d.toFixed(4));S.setProperty('--e',ease(d,.12,.9).toFixed(4));S.setProperty('--j',calm?0:keys(d,[[0,0],[.14,-4],[.3,-8],[.52,12],[.74,-3.5],[1,0]]).toFixed(3));S.setProperty('--r',(calm?-6*d:keys(d,[[0,0],[.14,3],[.3,9],[.52,-15],[.76,-2],[1,-7]])).toFixed(2)+'deg');S.setProperty('--z',calm?1:keys(d,[[0,1],[.3,1.06],[.52,.94],[1,1]]).toFixed(4));
 if(ready)paint(d*(FR-1));cv.style.opacity=ready?clamp(d/.02)*clamp((1-d)/.03):0;vu.style.opacity=ready?+(d>.9):clamp((d-.35)*3);
 // Ligne d'eau sur la bouteille
 const wl=keys(d,CROSS)*H,br=bi.getBoundingClientRect(),cut=clamp((wl-br.top)/br.height);bu.style.clipPath=`inset(${(cut*100).toFixed(1)}% 0 0 0)`;bu.style.opacity=(1-ease(d,.6,.9)*.85).toFixed(3);
 if(!wet&&d>.36){wet=true;plouf(.05)}if(wet&&d<.24){wet=false;pf.pause()}
 const rt=rec.getBoundingClientRect().top;pf.style.opacity=wet?(small?.7:.86)*ease(d,.3,.4)*clamp(1.9-pf.currentTime/1.15)*(1-ease(-rt/H,.05,.6)):0;pf.style.transform=`translate(${tight()?0:-1}vw,${rt<0?rt:Math.max(-H*.06,wl-H*.05)}px)`;
 const pale=m<-.1;play(va,d<.04);play(vu,d>.84&&!pale);if(m>1.7)eau.dataset.off=1;else delete eau.dataset.off;eau.style.opacity=m>1.7?0:1;eau.dataset.m=m.toFixed(4);
 bubbles(n,dt,calm?0:ease(d,.5,.7),Math.min(m,1.4));if(rt>-H)fruits(n,dt);
 document.body.classList.toggle('on-shore',m<-.02);
 const r=row.getBoundingClientRect();if(r.top<H*1.2&&r.bottom>0)row.style.setProperty('--k',((r.top+r.height/2)/H-.5).toFixed(4));
 requestAnimationFrame(tick)};
size();addEventListener('resize',size);if(document.readyState==='complete')load();else addEventListener('load',load);
// ---- Recettes
const N=VIWA.length;let cur=-1;
const go=(i,first)=>{i=(i+N)%N;if(i===cur)return;cur=i;const p=VIWA[i];R.style.setProperty('--g',p.c);R.style.setProperty('--l',p.l);
 $('r-n').textContent=p.n;$('r-g').textContent=p.g;$('r-t').textContent=p.t;$('l-y').replaceChildren(...p.y.map(y=>{const s=document.createElement('span');s.textContent=y;return s}));$('l-m').textContent=p.m;$('l-v').textContent=p.v;
 bi.src=bu.src='img/'+p.i+'.webp';all('.pick button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));spawn(p.i);
 if(!first&&!calm){plouf(.12);document.querySelector('.bob').animate([{transform:'translateY(-105%) rotate(16deg)'},{transform:'translateY(9%) rotate(-7deg)',offset:.42,easing:'ease-in-out'},{transform:'translateY(-3.5%) rotate(3deg)',offset:.72,easing:'ease-in-out'},{transform:'none'}],{duration:1250,easing:'cubic-bezier(.3,.1,.3,1)'});
 ['r-n','r-g','r-t'].forEach((e,k)=>$(e).animate([{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],{duration:620,delay:160+k*80,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}));$('label').animate([{opacity:0,translate:'0 60px',rotate:'12deg'},{opacity:1,translate:'0 0',rotate:'2deg'}],{duration:850,delay:220,fill:'backwards',easing:'cubic-bezier(.2,1.3,.4,1)'})}};
all('.pick button').forEach(b=>b.onclick=()=>go(+b.dataset.i));
document.querySelector('.pick').onkeydown=e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();go(cur+s);all('.pick button')[(cur+N)%N].focus()}};
let sx=null,sy=0;rec.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button')){sx=e.clientX;sy=e.clientY}});addEventListener('pointerup',e=>{if(sx===null)return;const x=e.clientX-sx;if(Math.abs(x)>50&&Math.abs(x)>Math.abs(e.clientY-sy))go(cur+(x<0?1:-1));sx=null});addEventListener('pointercancel',()=>sx=null);
go(0,true);requestAnimationFrame(tick);
// ---- Le stoppeur : un grand coup de molette vers le bas s'arrête sur la bouteille, le geste suivant repart
{let armed=scrollY<rec.offsetTop-innerHeight*.25,hold=null,seen=0,raf=0,finger=false,lift=-1e9,stick=-1e9;
addEventListener('touchstart',()=>{finger=true;stick=-1e9},{passive:true});for(const k of ['touchend','touchcancel'])addEventListener(k,()=>{finger=false;lift=performance.now()},{passive:true});
const top=()=>Math.round(rec.offsetTop),at=y=>scrollTo({top:y,behavior:'instant'}),free=()=>{hold=null;cancelAnimationFrame(raf)};
const dock=v=>{armed=false;const a=scrollY,b=top(),s=performance.now(),D=calm||a>=b?1:clamp((b-a)*3/Math.max(v,1)*16,160,520);hold={s,D,peak:v,low:v,n:s,t:s};
 (function f(){const t=clamp((performance.now()-s)/D);at(a+(b-a)*(1-(1-t)**3));if(t<1)raf=requestAnimationFrame(f)})()};
addEventListener('wheel',e=>{if(e.ctrlKey||!e.deltaY)return;const n=performance.now(),v=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 if(v<0){free();seen=0;return}seen=n;
 if(hold){const h=hold,age=n-h.s-h.D,gap=e.timeStamp-h.t;h.t=e.timeStamp;h.n=n;
  // nouveau geste : pause, reprise d'élan, ou molette qui continue de tourner
  if(age>250&&(gap>180||(v>18&&v>h.low*1.7)||(age>800&&v>18&&v>=h.peak*.8))){free();return}
  h.peak=Math.max(h.peak,v);h.low=Math.min(h.low,v);e.preventDefault();return}
 if(armed&&scrollY<top()&&scrollY+v*3>=top()){e.preventDefault();dock(v)}},{passive:false});
addEventListener('scroll',()=>{const y=scrollY,b=top();if(y<b-innerHeight*.25){if(!hold)armed=true}else if(y>b+1){const n=performance.now();if(armed&&n-seen<400)dock(60);else if(!finger&&(armed&&n-lift<2500||n-stick<250&&n-lift<4000)){stick=n;armed=false;at(b)}else if(hold&&performance.now()-hold.n<140)at(b);else armed=false}},{passive:true})}
// ---- Les blocs de l'eau claire émergent en douceur
if(!calm){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{rootMargin:'0px 0px -8%'});all('.range h2,.tabs-t,.where>div,.where li,.pro>div,.fig,#form,.faq details,.love').forEach((e,i)=>{e.classList.add('rv');e.style.transitionDelay=e.matches('li,details')?[...e.parentNode.children].indexOf(e)*70+'ms':'0ms';io.observe(e)})}
$('form').addEventListener('submit',e=>{e.preventDefault();const v=new FormData(e.target),l=[['Nom','nom'],['Société','societe'],['E-mail','email'],['Type de lieu','type']].map(([a,b])=>a+' : '+v.get(b)).join('\n');location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Devenir distributeur : '+v.get('societe'))+'&body='+encodeURIComponent(l+'\n\n'+v.get('message'));$('c-out').textContent='Si votre messagerie s’est ouverte, il reste à envoyer l’e-mail. Sinon, écrivez à '+MAIL+'.'});
}
