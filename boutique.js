{
const $=i=>document.getElementById(i),all=s=>[...document.querySelectorAll(s)],KEY='viwa-panier-2';
const eur=c=>(c/100).toFixed(2).replace('.',',')+' €',sum=m=>Object.values(m).reduce((a,b)=>a+b,0),names=m=>Object.entries(m).map(([k,q])=>q+' '+G[k].n).join(', ');
const mixKey=m=>'mix:'+Object.keys(m).sort().map(k=>k+'='+m[k]).join('&');
const info=k=>{if(G[k])return G[k];if(k.startsWith('mix:')){const m={};for(const s of k.slice(4).split('&')){const [i,q]=s.split('=');if(!G[i]||G[i].b!==1||!(+q>0&&+q<25))return null;m[i]=+q}const n=sum(m);return n===12||n===24?{n:'Pack de '+n,d:names(m),p:n*250,i:'pack',c:'#ffe04a',b:n}:null}
 if(k.startsWith('duo:')){const a=k.slice(4).split(',');return a.length===3&&a.every(x=>x.startsWith('aq-')&&G[x])?{n:'Trio Aquaboost',d:a.map(x=>G[x].n).join(', ')+' + bouteille en verre',p:3720,i:a[0],c:'#c5ecf8',b:0}:null}return null};
let cart={};try{for(const [k,q] of Object.entries(JSON.parse(localStorage.getItem(KEY))||{}))if(info(k)&&Number.isInteger(q)&&q>0&&q<100)cart[k]=q}catch{}
const step=(k,q)=>`<span class="qty"><button data-dec="${k}" aria-label="Retirer un ${info(k).n}">−</button><span>${q}</span><button data-add="${k}" aria-label="Ajouter un ${info(k).n}">+</button></span>`;
const base=new Map(all('[data-act]').map(e=>[e,e.innerHTML]));
const draw=()=>{let n=0,t=0,b=0,h='';for(const [k,q] of Object.entries(cart)){const x=info(k);n+=q;t+=q*x.p;b+=q*x.b;h+=`<div class="li" style="--c:${x.c}"><div class="im"><img src="img/${x.i}.webp" alt=""></div><div><strong>${x.n}</strong><small>${x.d}</small>${step(k,q)}</div><b>${eur(q*x.p)}</b></div>`}
 $('lines').innerHTML=h||'<p style="padding:34px 0">Votre panier est vide. Le pack de 12 est livré gratuitement.</p>';$('c-n').textContent=n;$('c-tot').textContent=eur(t);$('c-f').hidden=!n;
 const free=b>=12||t>=6000,r=12-b;$('p-t').textContent=free?'La livraison est offerte.':`Plus que ${r} bouteille${r>1?'s':''} ou ${eur(6000-t)} pour la livraison offerte.`;$('p-b').style.width=(free?100:Math.max(b/12,t/6000)*100)+'%';$('c-s').textContent=free?'Livraison offerte.':'Frais de livraison calculés au paiement.';$('pay-m').textContent='';
 const hasAq=Object.keys(cart).some(k=>/^(aq-|duo:)/.test(k)),u=!n?null:hasAq?(cart.verre?null:'verre'):'aq-electraberry';$('up').innerHTML=u?`<div class="im" style="--c:${G[u].c}"><img src="img/${G[u].i}.webp" alt=""></div><div><strong>${hasAq?'':'Aquaboost '}${G[u].n}</strong><small>${G[u].d}, ${eur(G[u].p)}</small></div><button class="add" data-add="${u}">Ajouter</button>`:'';
 for(const [e,html] of base){const q=cart[e.dataset.act],w=q?step(e.dataset.act,q):html;if(e._w!==w){e.innerHTML=w;e._w=w}}
 try{localStorage.setItem(KEY,JSON.stringify(cart))}catch{}};
const put=k=>{cart[k]=Math.min(99,(cart[k]||0)+1);draw();if(!$('cart').open)$('cart').showModal()};
document.addEventListener('click',e=>{const a=e.target.closest('[data-add],[data-dec]');if(!a)return;const k=a.dataset.add||a.dataset.dec,p=!!a.dataset.add,w=a.closest('[data-act],.lines');const q=Math.min(99,(cart[k]||0)+(p?1:-1));if(q>0)cart[k]=q;else delete cart[k];draw();const f=w&&(w.querySelector(`[data-${p?'add':'dec'}="${k}"]`)||w.querySelector(`[data-add="${k}"]`));(f||($('cart').open?$('c-x'):a)).focus({preventScroll:true})});
$('c-o').onclick=()=>$('cart').showModal();$('c-x').onclick=()=>$('cart').close();$('cart').onclick=e=>{if(e.target===$('cart'))$('cart').close()};$('pay').onclick=()=>$('pay-m').textContent='Maquette : le paiement sera relié à la boutique Shopify de VIWA.';
// Composition du pack
let size=12,mix={...MIX[0]};
const pack=()=>{const n=sum(mix),left=size-n,nine=size===9,m=nine?Object.fromEntries(Object.keys(MIX[0]).map(k=>[k,1])):mix,L=Object.entries(m);
 $('mixer').hidden=nine;$('show').innerHTML=L.map(([k,q])=>`<figure><img src="img/${k}.webp" alt="${G[k].n}">${nine?'':`<b>×${q}</b>`}</figure>`).join('');$('show-t').textContent=nine?'Les 9 recettes, une de chaque':n?`${n} bouteille${n>1?'s':''} dans votre pack`:'Ajoutez vos goûts';
 all('[data-tile]').forEach(t=>{const q=mix[t.dataset.tile]||0;t.querySelector('b').textContent=q;t.querySelector('[data-less]').disabled=!q;t.querySelector('[data-more]').disabled=left<1});
 $('left').textContent=left>0?`Encore ${left} bouteille${left>1?'s':''} à choisir.`:'Votre pack est complet. Retirez un goût pour en changer.';
 all('[data-mix]').forEach((b,i)=>{const f=size/12;b.setAttribute('aria-pressed',mixKey(mix)===mixKey(Object.fromEntries(Object.entries(MIX[i]).map(([k,q])=>[k,q*f]))))});
 const ok=nine||!left,pr=nine?'22 €':size===12?'30 €':'60 €';$('add-pack').disabled=$('st-b').disabled=!ok;$('add-pack').textContent=ok?`Ajouter au panier, ${pr}`:`Encore ${left} à choisir`;$('st-t').textContent=`Pack de ${size}, ${pr}`};
const preset=i=>mix=Object.fromEntries(Object.entries(MIX[i]).map(([k,q])=>[k,q*(size/12)]));
all('[name=s]').forEach(r=>r.onchange=()=>{size=+r.value;if(size!==9)preset(0);pack()});all('[data-mix]').forEach(b=>b.onclick=()=>{preset(+b.dataset.mix);pack()});
all('[data-more]').forEach(b=>b.onclick=()=>{const k=b.dataset.more;if(sum(mix)<size)mix[k]=(mix[k]||0)+1;pack()});all('[data-less]').forEach(b=>b.onclick=()=>{const k=b.dataset.less;if(mix[k]>1)mix[k]--;else delete mix[k];pack()});
$('add-pack').onclick=$('st-b').onclick=()=>put(size===9?'pack':mixKey(mix));
const io=new IntersectionObserver(([e])=>$('stick').classList.toggle('on',!e.isIntersecting&&e.boundingClientRect.top<0));io.observe($('add-pack'));
all('[data-f]').forEach(b=>b.onclick=()=>{all('[data-f]').forEach(x=>x.setAttribute('aria-pressed',x===b));all('[data-t]').forEach(c=>c.hidden=b.dataset.f!=='all'&&!c.dataset.t.split(' ').includes(b.dataset.f))});
// Trio Aquaboost
let sel=[];const slots=()=>{$('slots').innerHTML=[0,1,2].map(i=>sel[i]?`<button data-un="${i}" aria-label="Retirer ${G[sel[i]].n}"><img src="img/${sel[i]}.webp" alt=""></button>`:`<span>${i+1}</span>`).join('')+'<span class="gift"><img src="img/verre.webp" alt="Bouteille en verre incluse"></span>';$('s-txt').textContent=sel.length?sel.map(k=>G[k].n).join(', ')+(sel.length<3?'. Encore '+(3-sel.length)+'.':'.'):'Touchez les boîtes de votre choix.';$('s-add').disabled=sel.length<3;all('[data-pick]').forEach(b=>b.disabled=sel.length>2)};
all('[data-pick]').forEach(b=>b.onclick=()=>{if(sel.length<3)sel.push(b.dataset.pick);slots()});$('slots').onclick=e=>{const b=e.target.closest('[data-un]');if(b){sel.splice(+b.dataset.un,1);slots()}};$('s-add').onclick=()=>{const k='duo:'+[...sel].sort().join(',');sel=[];slots();put(k)};
slots();pack();draw();
}
