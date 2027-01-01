/* TATANKA Agenda: parti usate sia dall'app dell'allenatore sia da quella del cliente */
const $=i=>document.getElementById(i), E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const HOURS=Array.from({length:47},(_,i)=>i/2), WK=[1,2,3,4,5,6,0], G=['Domenica','Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato'], MAX=3;
const PLANS={singola:{t:'Lezione singola',m:0},mensile:{t:'Mensile',m:1},trimestrale:{t:'Trimestrale',m:3},annuale:{t:'Annuale',m:12}};
const PRESETS=[['Black Friday',30],['Natale',20],['Anno nuovo',20],['San Valentino',15],['Prova estate',15]];
/* un orario valido: sempre testo, mai altro (arriva da fuori) */
const okC=c=>typeof c==='string'&&/^[0-6]-\d{1,2}(\.5)?$/.test(c)&&HOURS.includes(+c.slice(2));
const p2=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const D=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)};
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const addM=(s,n)=>{const d=D(s),g=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(g,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return iso(d)};
const dow=s=>D(s).getDay(), today=()=>iso(new Date()), K=(d,h)=>d+'|'+(+h<10?'0':'')+ +h, hm=h=>Math.floor(h)+(h%1?':30':':00');
/* ore in decimali: 18.5 = 18:30. Una lezione dura un'ora: è finita se K(d,h)<now(), deve ancora iniziare se fut(d,h) */
const half=()=>{const d=new Date();return d.getHours()+(d.getMinutes()>=30?.5:0)},now=()=>K(today(),Math.max(0,half()-.5)),fut=(d,h)=>K(d,h)>K(today(),half());
const nice=s=>s===today()?'oggi':s===add(today(),1)?'domani':G[dow(s)].toLowerCase()+' '+D(s).getDate()+' '+D(s).toLocaleDateString('it-IT',{month:'long'});
const short=s=>D(s).getDate()+' '+D(s).toLocaleDateString('it-IT',{month:'long'});
const eur=n=>Math.round(n)+' €',eurc=n=>{const x=Math.round(n*100)/100;return(x%1?x.toFixed(2).replace('.',','):x)+' €'}, first=p=>p.name.split(' ')[0];

const sortC=a=>[...a].sort((x,y)=>{const[i,j]=x.split('-'),[k,l]=y.split('-');return(+i||7)-(+k||7)||j-l});
const cell=c=>{const[d,h]=c.split('-');return G[d]+' alle '+hm(h)};
const B=(a,t,c='')=>`<button class="btn ${c}" data-a="${a}">${t}</button>`;
const num=t=>{let n=String(t||'').replace(/[^\d+]/g,'');if(n.startsWith('+'))return n.slice(1);if(n.startsWith('00'))return n.slice(2);return n&&n.length<=10?'39'+n:n};
const wa=(text,tel)=>`<a class="btn v wide" target="_blank" rel="noopener" href="https://wa.me/${num(tel)}?text=${encodeURIComponent(text)}">Apri WhatsApp</a>`;
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const dec=t=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
/* calendario da oggi a un anno: di(d) dice cosa scrivere sotto al giorno ('' = niente), fn è l'azione al tocco */
const yearHTML=(di,fn)=>{const t=today(),[Y,M]=t.split('-').map(Number);let o='';
  for(let i=0;i<13;i++){const m=new Date(Y,M-1+i,1),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),nm=m.toLocaleDateString('it-IT',{month:'long',year:'numeric'});
    o+=`<section class="card mese"><h3>${nm[0].toUpperCase()+nm.slice(1)}</h3><div class="cal">${['L','M','M','G','V','S','D'].map(x=>`<i>${x}</i>`).join('')}${'<span></span>'.repeat(i?(m.getDay()+6)%7:0)}`;
    /* nel mese in corso si parte dalla settimana di oggi */
    const g0=i?1:Math.max(1,D(t).getDate()-(D(t).getDay()+6)%7);if(!i&&g0===1)o+='<span></span>'.repeat((m.getDay()+6)%7);
    for(let g=g0;g<=n;g++){const d=iso(new Date(m.getFullYear(),m.getMonth(),g)),x=d<t?null:di(d),c=(d===t?'oggi ':'')+(x?x.c:'');o+=x?`<button class="${c}" data-a="${fn}:${d}" aria-label="${nice(d)}, ${x.l}">${g}<small>${x.t}</small></button>`:`<span class="${c}${d<t?' via':''}">${g}</span>`}
    o+='</div></section>'}return o};
/* due tocchi veloci nello stesso punto: il secondo cadrebbe sul tasto che ha preso il posto del primo. Vale solo per i tasti da ripetere. */
let tocco={t:0};
const doppio=(e,f)=>{const o=tocco;tocco={t:e.timeStamp,x:e.clientX,y:e.clientY};return e.detail>0&&e.timeStamp-o.t<450&&Math.hypot(e.clientX-o.x,e.clientY-o.y)<30&&!/^(cell|gym|set|less|price|offPct|day|offNm|mute|turnGym)$/.test(f)};
/* dopo un ridisegno il punto scelto con la tastiera o col lettore schermo resta sullo stesso tasto */
const fermo=fn=>{const a=document.activeElement,k=a&&a.dataset&&a.dataset.a;fn();if(k&&!a.isConnected){const e=[...document.querySelectorAll('[data-a]')].find(x=>x.dataset.a===k);if(e)e.focus({preventScroll:true})}};
const scrive=()=>/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName);
const TTS='speechSynthesis'in window;
const hush=()=>{if(TTS)speechSynthesis.cancel();const v=document.getElementById('film');if(v)v.pause()};
/* video guida: si apre da solo la prima volta, poi resta sempre nel tasto in alto */
const filmHTML=(k,primo)=>`<h3>${primo?'Prima guarda come si usa':'Come si usa'}</h3><p class="mut">Dura meno di due minuti. Alza il volume. La voce è creata al computer.</p><video id="film" src="video-${k}${NEUTRO?"-neutro":""}.mp4" poster="video-${k}${NEUTRO?"-neutro":""}.jpg" controls playsinline preload="none"></video><p id="filmno" class="no" hidden>Il video non parte. Controlla internet e riprova.</p><div id="filmgo">${B('play','Fai partire il video','r wide')}</div><div id="filmend">${B('close',primo?'Lo guardo dopo':'Chiudi','wide')}</div>${primo?'<p class="mut" style="margin-top:8px">Lo ritrovi quando vuoi: tasto '+(k==='cliente'?'Aiuto':'Guida')+', in alto a destra.</p>':''}`;
document.addEventListener('error',e=>{if(e.target.id==='film')document.getElementById('filmno').hidden=false},true);
document.addEventListener('ended',e=>{if(e.target.id==='film'){const b=document.querySelector('#filmend .btn');b.textContent='Ho capito, inizio';b.classList.add('v')}},true);
document.addEventListener('play',e=>{if(e.target.id==='film')document.getElementById('filmgo').hidden=true},true);
const playFilm=()=>{const v=document.getElementById('film');document.getElementById('filmno').hidden=true;if(v.error)v.load();v.play().catch(()=>{})};
const primaVolta=k=>{const n='tatanka-film-'+k;try{if(localStorage.getItem(n))return false;keep(n,'1')}catch{}return true};
function say(t){if(!TTS)return;hush();const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices().find(x=>x.lang.replace('_','-').toLowerCase().startsWith('it'));u.lang='it-IT';if(v)u.voice=v;u.rate=.95;speechSynthesis.speak(u)}
const local=()=>location.protocol==='file:'||['127.0.0.1','localhost'].includes(location.hostname);

/* orari di chi allena: ore[giorno, 0 = domenica] = 0 (non allena) oppure [dalle, alle] oppure [dalle, alle, pausa dalle, pausa alle].
   Senza orari scelti vale DEF. La lezione dura un'ora e deve finire dentro l'orario. */
const ORA0=0,ORA1=24,DEF=[0,1,2,3,4,5,6].map(d=>d?[7,21.5]:0),mezz=n=>typeof n==='number'&&n>=ORA0&&n<=ORA1&&n%.5===0;
const apre=(o,d,h)=>(o=o||DEF,!!o[d])&&+h>=o[d][0]&&+h+1<=o[d][1]&&!(o[d].length===4&&+h<o[d][3]&&+h+1>o[d][2]);
const apreC=(o,c)=>apre(o,+c[0],+c.slice(2)),giorni=o=>WK.filter(d=>HOURS.some(h=>apre(o,d,h)));
const okOre=o=>{if(!Array.isArray(o)||o.length!==7)return null;const r=o.map((x,i)=>Array.isArray(x)&&(x.length===2||x.length===4)&&x.every(mezz)&&x.every((n,j)=>!j||(j===2?n>=x[0]:n>x[j-1]))&&(x.length===2||x[3]<=x[1])?x:0);return giorni(r).length?r:null};
const oreT=x=>x?`dalle ${hm(x[0])} alle ${hm(x[1])}${x.length===4?`, pausa ${hm(x[2])}-${hm(x[3])}`:''}`:'non allena';
/* giorni uguali di fila stanno su una riga sola */
const oreHTML=o=>{const r=[];WK.forEach((d,i)=>{const t=oreT(o[d]),l=r[r.length-1];if(l&&l.t===t){l.b=d;l.n++}else r.push({a:d,b:d,n:1,t,on:o[d]})});return r.filter(x=>x.on).map(x=>`<p><b>${G[x.a]}${x.n>1?(x.n===2?' e ':' - ')+G[x.b].toLowerCase():''}</b><br>${x.t}</p>`).join('')};

/* prezzi: c è il listino dell'allenatore */
/* la marca: nome, colore (uno di questi, tutti leggibili con il bianco) e logo. Verde e rosso di significato non cambiano mai */
const COLORI=[['Rosso','#d32f2f','#111111'],['Blu','#1259c3','#0b1f3f'],['Petrolio','#0b7285','#062b33'],['Viola','#6a35b5','#21103d'],['Rosa','#c2185b','#3a0a1e'],['Arancio','#b8500a','#2d1505'],['Oro','#8a6100','#2a1f05'],['Nero','#33333b','#111111']];
const okMarca=b=>{if(!b||typeof b!=='object')return null;const n=String(b.n||'').trim().slice(0,30),c=Number.isInteger(b.c)&&COLORI[b.c]?b.c:0,l=typeof b.l==='string'&&b.l.length<12e3&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(b.l)?b.l:'';return n||c||l?{n,c,l}:null};
/* chi ha messo la sua marca vede le guide senza il bufalo; con TATANKA restano quelle col bufalo */
let NEUTRO=false;
function vesti(b){b=okMarca(b);NEUTRO=!!b&&(!!b.l||!!b.n&&!/tatanka/i.test(b.n));const[,a,t]=COLORI[b?b.c:0],s=document.documentElement.style;s.setProperty('--marca',a);s.setProperty('--testa',t);b&&b.l?s.setProperty('--logo','url('+b.l+')'):s.removeProperty('--logo');const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t}
/* il logo viaggia dentro i messaggi cifrati: si fa piccolo, senza tagliarlo */
async function fai_logo(f){const u=URL.createObjectURL(f);try{const i=await new Promise((ok,no)=>{const x=new Image();x.onload=()=>ok(x);x.onerror=no;x.src=u}),w=i.naturalWidth||300,h=i.naturalHeight||300;
  for(const[lato,tipo,q]of[[144,'image/png'],[112,'image/png'],[144,'image/webp',.85],[144,'image/jpeg',.85],[112,'image/jpeg',.8],[96,'image/jpeg',.6],[72,'image/jpeg',.5]]){const c=document.createElement('canvas');c.width=c.height=lato;const g=c.getContext('2d'),k=Math.min(lato/w,lato/h);if(tipo==='image/jpeg'){g.fillStyle='#fff';g.fillRect(0,0,lato,lato)}g.imageSmoothingQuality='high';g.drawImage(i,(lato-w*k)/2,(lato-h*k)/2,w*k,h*k);const d=c.toDataURL(tipo,q);if(d.startsWith('data:'+tipo)&&d.length<9e3)return d}return''}catch{return''}finally{URL.revokeObjectURL(u)}}
const cfgOn=c=>c.promo.on&&c.promo.to>=today();
const cost=(c,plan,n,promo)=>Math.round(c.single*(PLANS[plan].m?n*PLANS[plan].m:1)*(1-(c.disc[plan]||0)/100)*(promo&&cfgOn(c)?1-c.promo.pct/100:1));
const money=v=>Math.max(0,Math.min(1000,+v||0));
/* listino compatto che viaggia nel link */
const packCfg=(c,w,tel,pay)=>({w,m:tel,h:pay,g:c.gl,s:c.single,d:[c.disc.mensile,c.disc.trimestrale,c.disc.annuale],p:cfgOn(c)?[c.promo.name,c.promo.pct,c.promo.to]:0,...(c.brand?{b:[c.brand.n,c.brand.c,c.brand.l]}:{}),...(c.ore?{o:c.ore}:{})});
const openCfg=o=>({brand:Array.isArray(o.b)?okMarca({n:o.b[0],c:o.b[1],l:o.b[2]}):null,w:String(o.w||'Il tuo allenatore').slice(0,40),m:String(o.m||'').slice(0,20),h:String(o.h||'').slice(0,200),gl:o.g.filter(x=>Number.isInteger(x[0])&&x[0]>=0&&x[0]<500).map(([i,g])=>[i,String(g).slice(0,60)]),ore:okOre(o.o),single:money(o.s),disc:{mensile:money(o.d[0]),trimestrale:money(o.d[1]),annuale:money(o.d[2])},promo:o.p&&/^\d{4}-\d\d-\d\d$/.test(o.p[2])?{on:true,name:String(o.p[0]).slice(0,40),pct:money(o.p[1]),to:o.p[2]}:{on:false,name:'',pct:0,to:'0'}});

/* modulo: f è la bozza, c il listino, me=true quando lo compila il cliente */
const blankForm=()=>({name:'',tel:'',group:'0',plan:'mensile',n:'8',avail:[],gyms:[]});
/* giorno aperto nel modulo: se quel giorno non si allena, il primo utile */
const dayF=(f,c)=>{const g=giorni(c.ore);return g.includes(+f.day)?+f.day:g[0]??1};
const formHTML=(f,c,me)=>{const fd=dayF(f,c),gg=giorni(c.ore),av=f.avail.filter(x=>apreC(c.ore,x)),via=f.avail.length-av.length;const seg=(k,o)=>`<div class="seg">${o.map(([v,t])=>`<button class="${f[k]===v?'on':''}" aria-pressed="${f[k]===v}" data-a="set:${k}:${v}">${t}</button>`).join('')}</div>`;return`${me&&f.inv?'':`<label for="fn">${me?'Come ti chiami?':'Nome'}</label><input id="fn" autocomplete="${me?'name':'off'}" value="${E(f.name)}">`}${me?'':`<label for="ft">Telefono</label><input id="ft" type="tel" autocomplete="off" value="${E(f.tel)}">`}
  <label>In quale palestra?</label><p class="mut" style="margin-bottom:8px">Anche più di una</p><div class="seg">${c.gl.map(([i,g])=>`<button class="${f.gyms.includes(i)?'on':''}" aria-pressed="${f.gyms.includes(i)}" data-a="gym:${i}">${E(g)}</button>`).join('')}</div>
  <label>${me?'Come ti vuoi allenare?':'Come si allena?'}</label>${seg('group',[['0','Da solo'],['1','Va bene anche in gruppo']])}
  <label>Quante lezioni al mese?</label><div class="card row" style="justify-content:center"><div class="step"><button data-a="less:-1" aria-label="Una in meno">−</button><b style="font-size:26px">${f.n==='1'?8:+f.n}</b><button data-a="less:1" aria-label="Una in più">+</button></div></div>
  <label>${me?'Scegli il tuo pacchetto':'Quale pacchetto?'}</label>${cfgOn(c)?`<p class="mut">${E(c.promo.name)}: −${c.promo.pct}% già tolto, fino al ${short(c.promo.to)}. ${me?'Vale adesso: poi, al rinnovo, paghi il prezzo normale.':'Al rinnovo torna il prezzo normale.'}</p>`:''}${Object.keys(PLANS).map(k=>{const m=PLANS[k].m,n=f.n==='1'?8:+f.n,a=cost(c,k,n,true),z=cost(c,k,n);return`<button class="opt ${f.plan===k?'on':''}" aria-pressed="${f.plan===k}" data-a="set:plan:${k}"><span class="g"><b>${PLANS[k].t}</b><span>${m?n*m+' lezioni, '+eurc(a/(n*m))+' l’una':'Paghi ogni volta'}</span></span>${a<z?`<s class="mut">${eur(z)}</s>`:''}<b>${eur(a)}</b></button>`}).join('')}
  <label>Quando ${me?'puoi':'può'} venire?</label><p class="mut" style="margin-bottom:8px">Scegli un giorno, poi tocca gli orari. Ripeti per gli altri giorni.${me?(c.ore?' Vedi solo le ore in cui '+E(c.w)+' allena.':''):' Restano salvati anche se sparisce per mesi.'}</p>${via?`<p class="no" style="margin-bottom:8px">${me?`${via===1?'Un orario che avevi scelto non c’è':'Alcuni orari che avevi scelto non ci sono'} più: ${E(c.w)} non allena a quell’ora. Scegline altri.`:'Alcuni suoi orari sono fuori da quando alleni, quindi qui non li vedi.'}</p>`:''}
  <div class="seg dd" style="grid-template-columns:repeat(${gg.length},minmax(0,1fr))" role="group" aria-label="Giorno">${gg.map(d=>{const n=av.filter(c=>c[0]==d).length;return`<button class="${fd===d?'on':''}" data-a="set:day:${d}" aria-pressed="${fd===d}">${G[d].slice(0,3)}<small>${n?n+(gg.length>6?'':n===1?' orario':' orari'):'–'}</small></button>`}).join('')}</div>
  <p class="dt"><b>${G[fd]}</b>: a che ora ${me?'puoi':'può'} iniziare?</p>${[['Mattina',0,12],['Pomeriggio',12,18],['Sera',18,24]].filter(([,a,z])=>HOURS.some(h=>h>=a&&h<z&&apre(c.ore,fd,h))).map(([t,a,z])=>`<p class="mut" style="margin-top:10px">${t}</p><div class="hh">${HOURS.filter(h=>h>=a&&h<z&&apre(c.ore,fd,h)).map(h=>{const k=fd+'-'+h,on=f.avail.includes(k);return`<button class="${on?'on':''}" data-a="cell:${k}" aria-pressed="${on}" aria-label="${cell(k)}">${hm(h)}</button>`}).join('')}</div>`).join('')}
  ${av.some(c=>c[0]==fd)?B('allDays','Stessi orari tutti i giorni','wide'):''}
  ${av.length?`<div class="card"><b>${me?'Hai scelto':'Può venire'}</b>${WK.map(d=>[d,sortC(av).filter(c=>c[0]==d)]).filter(x=>x[1].length).map(([d,l])=>`<p>${G[d]}: ${l.map(c=>hm(c.slice(2))).join(', ')}</p>`).join('')}</div>`:''}
  <p id="err" role="alert" style="color:#a81f1f;font-weight:600;margin-top:12px"></p>${me?`<p class="mut">È una richiesta, non un acquisto: poi ti accordi con ${E(c.w)}. Se hai meno di 18 anni, falla con un genitore.</p>`:''}${B('saveP',me?'Invia a '+E(c.w):f.id?'Salva':'Salva e trova il turno','r wide')}${me?B('dati','Come usiamo i tuoi dati','wide'):''}`};
const formOps=(get,redraw,cfg)=>{const rd=()=>{if($('fn'))get().name=$('fn').value;if($('ft'))get().tel=$('ft').value},flip=(k,v)=>{rd();const a=get()[k];get()[k]=a.includes(v)?a.filter(x=>x!==v):[...a,v];redraw()};return{
_read:rd,gym(i){flip('gyms',+i)},cell(c){flip('avail',c)},allDays(){rd();const f=get(),o=cfg().ore,d=dayF(f,cfg()),l=f.avail.filter(c=>c[0]==d).map(c=>c.slice(2));f.avail=WK.flatMap(x=>l.map(h=>x+'-'+h)).filter(c=>apreC(o,c));redraw()},
set(k,v){rd();get()[k]=v;if(k==='plan'&&v!=='singola'&&get().n==='1')get().n='8';redraw()},
less(v){rd();const f=get();f.n=String(Math.min(30,Math.max(2,(f.n==='1'?8:+f.n)+ +v)));if(f.plan==='singola')f.plan='mensile';redraw()}}};
function readForm(f,me,o){
  /* il cliente manda solo ore in cui si allena davvero */
  const avail=me?f.avail.filter(c=>apreC(o,c)):f.avail;
  const bad=t=>{$('err').textContent=t;return null},name=f.name.trim();
  if(!name)return bad('Scrivi il nome.');if(!f.gyms.length)return bad('Scegli almeno una palestra.');if(!avail.length)return bad('Scegli almeno un orario.');
  return{name,tel:f.tel.trim(),group:f.group==='1',plan:f.plan,n:f.plan==='singola'?1:+f.n,avail,gyms:f.gyms};
}

/* ---------- posta cifrata ----------
   Nessun account: quattro server pubblici (rete Nostr) fanno da postino, basta che uno funzioni.
   Ogni app ha una casella (t) e una chiave. Il contenuto lo legge solo chi ha la chiave. I messaggi scadono dopo 30 giorni. */
const RELAYS=['wss://nos.lol','wss://relay.primal.net','wss://offchain.pub','wss://relay.snort.social'],MONTH=30*86400,sec=()=>Math.floor(Date.now()/1000);
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''),un=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const EC={name:'ECDH',namedCurve:'P-256'},sub=globalThis.crypto&&crypto.subtle,rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join('');
const okBox=t=>/^[0-9a-f]{64}$/.test(t),okKey=k=>/^[\w-]{87}$/.test(k),okId=i=>/^[0-9a-f]{32}$/.test(i);
const aes=(priv,pub,u)=>sub.deriveKey({name:'ECDH',public:pub},priv,{name:'AES-GCM',length:256},false,[u]);
async function newBox(){const k=await sub.generateKey(EC,true,['deriveKey']),j=await sub.exportKey('jwk',k.privateKey);return{t:rnd(32),priv:{kty:'EC',crv:'P-256',d:j.d,x:j.x,y:j.y,ext:true},pub:b64(await sub.exportKey('raw',k.publicKey))}}
const lib=()=>globalThis.NostrTools?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement('script');e.src='https://cdn.jsdelivr.net/npm/nostr-tools@2.7.2/lib/nostr.bundle.js';e.integrity='sha384-YUdjSvJQpzJUf1TiIR0LmkbTEGWdiZTiXN67W157lg3vEmBHg+LEkaJ5J0AI9BG7';e.crossOrigin='anonymous';e.onload=ok;e.onerror=no;document.head.append(e)});
const post=(u,ev)=>new Promise((ok,no)=>{const w=new WebSocket(u),t=setTimeout(()=>{w.close();no()},12000);w.onopen=()=>w.send(JSON.stringify(['EVENT',ev]));w.onerror=()=>{clearTimeout(t);no()};w.onmessage=m=>{const d=JSON.parse(m.data);if(d[0]==='OK'&&d[1]===ev.id){clearTimeout(t);w.close();d[2]?ok():no()}}});
async function send(o,t,key){
  if(!sub)throw 0;await lib();
  const k=await sub.generateKey(EC,false,['deriveKey']),iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await sub.encrypt({name:'AES-GCM',iv},await aes(k.privateKey,await sub.importKey('raw',un(key),EC,false,[]),'encrypt'),new TextEncoder().encode(JSON.stringify(o)));
  const N=NostrTools,ev=N.finalizeEvent({kind:4,created_at:sec(),tags:[['p',t],['expiration',String(sec()+MONTH)]],content:[b64(await sub.exportKey('raw',k.publicKey)),b64(iv),b64(ct)].join('.')},N.generateSecretKey());
  await Promise.any(RELAYS.map(u=>post(u,ev)));
}
async function unlock(content,priv){const[e,iv,ct]=content.split('.'),key=await aes(await sub.importKey('jwk',priv,EC,false,['deriveKey']),await sub.importKey('raw',un(e),EC,false,[]),'decrypt');return JSON.parse(new TextDecoder().decode(await sub.decrypt({name:'AES-GCM',iv:un(iv)},key,un(ct))))}
/* ascolta una casella: onMsg(evento), onState(in linea sì/no) */
function tune(t,onMsg,onState){
  let ws=[],off=false;
  const go=()=>{if(off)return;const old=ws;ws=[];old.forEach(w=>w.close());
    ws=RELAYS.map(u=>{const w=new WebSocket(u);
      w.onopen=()=>{w.send(JSON.stringify(['REQ','a',{kinds:[4],'#p':[t],since:sec()-MONTH,limit:200}]));onState(true)};
      w.onmessage=m=>{try{const d=JSON.parse(m.data);if(d[0]==='EVENT')onMsg(d[2])}catch{}};
      w.onclose=()=>{if(!ws.includes(w))return;onState(ws.some(x=>x.readyState===1));if(!ws.some(x=>x.readyState<2))setTimeout(()=>!document.hidden&&ws.includes(w)&&go(),5000)};return w})};
  go();return{go,stop(){off=true;const o=ws;ws=[];o.forEach(w=>w.close())}};
}

/* ---------- memoria ----------
   Doppia copia: TATANKA Nutrition sta sullo stesso indirizzo e il suo "ricomincia da capo" svuota localStorage. La seconda copia resta. */
const store=globalThis.indexedDB?new Promise(ok=>{const r=indexedDB.open('tatanka-agenda',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}).catch(()=>null):Promise.resolve(null);
const MEM={},leggi=k=>{if(k in MEM)return MEM[k];try{return localStorage.getItem(k)}catch{return null}};
/* memoria piena: resta la seconda copia, e la prima (vecchia) si toglie solo quando la seconda è al sicuro. Se non c'è posto da nessuna parte si avvisa. */
const keep=(k,v)=>{let ok=true;try{localStorage.setItem(k,v);delete MEM[k]}catch{ok=false;MEM[k]=v}
  const no=()=>{if(!ok)document.dispatchEvent(new Event('pieno'))};
  store.then(d=>{if(!d)return no();const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.onabort=t.onerror=no;t.oncomplete=()=>{if(!ok&&MEM[k]===v)try{localStorage.removeItem(k)}catch{}}}).catch(no);return ok};
const drop=k=>{delete MEM[k];try{localStorage.removeItem(k)}catch{}return store.then(d=>d&&new Promise(ok=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=t.onerror=t.onabort=()=>ok()})).catch(()=>{})};
const recover=()=>Promise.race([new Promise(ok=>setTimeout(ok,2000)),store.then(d=>d&&new Promise(ok=>{const r=d.transaction('kv').objectStore('kv').openCursor();r.onerror=()=>ok();r.onsuccess=()=>{const c=r.result;if(!c)return ok();try{if(localStorage.getItem(c.key)===null)localStorage.setItem(c.key,c.value)}catch{MEM[c.key]=c.value}c.continue()}}))]).catch(()=>{});

/* come si paga: un tocco scrive la riga, l'allenatore completa */
const PAYS=[['Contanti','Contanti, a mano'],['Postepay','Postepay, numero carta: '],['Bonifico','Bonifico, IBAN: '],['PayPal','PayPal: '],['Satispay','Satispay: ']];
const payBox=v=>`<div class="seg">${PAYS.map((x,i)=>`<button type="button" data-a="payAdd:${i}">+ ${x[0]}</button>`).join('')}</div><textarea id="how" maxlength="200" aria-label="Come ti pagano" placeholder="Tocca qui sopra, poi completa">${E(v)}</textarea>`;

/* ---------- link corto ----------
   Nel link c'è solo un codice di 10 lettere. Apre il biglietto cifrato (nome, palestre, prezzi) lasciato ai postini.
   Il codice è l'impronta della firma dell'allenatore più un segreto chiuso nel biglietto: un biglietto con un'altra firma non torna e viene scartato.
   I primi link avevano 38 lettere (22 di chiave e 16 di firma): si aprono ancora. */
const CODE=/^([\w-]{10}|[\w-]{38})$/,unhex=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16)),sha=async t=>new Uint8Array(await sub.digest('SHA-256',new TextEncoder().encode(t)));
const cardBox=async seed=>[...await sha('casella:'+seed)].map(x=>x.toString(16).padStart(2,'0')).join(''),cardKey=async(seed,u)=>sub.importKey('raw',await sha('chiave:'+seed),'AES-GCM',false,[u]);
const sign10=async(pub,salt)=>b64(await sha('firma:'+pub+':'+salt)).slice(0,10);
async function putCard(o,salt,sk){
  await lib();const N=NostrTools,k=unhex(sk),code=await sign10(N.getPublicKey(k),salt),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await sub.encrypt({name:'AES-GCM',iv},await cardKey(code,'encrypt'),new TextEncoder().encode(JSON.stringify({...o,salt})));
  const ev=N.finalizeEvent({kind:4,created_at:sec(),tags:[['p',await cardBox(code)],['expiration',String(sec()+365*86400)]],content:b64(iv)+'.'+b64(ct)},k);
  await Promise.any(RELAYS.map(u=>post(u,ev)));return code;
}
async function getCard(code){
  await lib();const old=code.length===38,seed=old?code.slice(0,22):code,box=await cardBox(seed),key=await cardKey(seed,'decrypt'),evs=new Map();let ws=[];
  await new Promise(ok=>{let left=RELAYS.length,t=setTimeout(ok,10000);const end=()=>{if(evs.size||!left){clearTimeout(t);t=setTimeout(ok,left?700:0)}};
    ws=RELAYS.map(u=>{const w=new WebSocket(u);let on=true;const fin=()=>{if(on){on=false;left--;end()}};
      w.onopen=()=>w.send(JSON.stringify(['REQ','c',{kinds:[4],'#p':[box],limit:50}]));w.onerror=w.onclose=fin;
      w.onmessage=m=>{try{const d=JSON.parse(m.data);if(d[0]==='EVENT')evs.set(d[2].id,d[2]);else if(d[0]==='EOSE'||d[0]==='CLOSED')fin()}catch{}};return w})});
  ws.forEach(w=>w.close());
  for(const e of[...evs.values()].sort((a,b)=>b.created_at-a.created_at))try{
    if(!NostrTools.verifyEvent(e))continue;const[iv,ct]=e.content.split('.'),o=JSON.parse(new TextDecoder().decode(await sub.decrypt({name:'AES-GCM',iv:un(iv)},key,un(ct))));
    if((old?b64(unhex(e.pubkey.slice(0,24))):await sign10(e.pubkey,o.salt))===code.slice(old?22:0))return o}catch{}
  throw 0;
}
/* ---- installazione: la stessa pagina per chi allena e per chi si allena ---- */
const inApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone||/AgendaApp/.test(navigator.userAgent),ios=/iPhone|iPad/.test(navigator.userAgent);
let prompt1=null,instMsg='';
const INST={get salta(){return leggi('tatanka-inst-salta-'+INST.k)==='1'},get fatta(){return leggi('tatanka-inst-fatta-'+INST.k)==='1'},k:'',ridisegna(){}};
/* si propone solo a chi non l'ha ancora messa sul telefono e non ha detto di no */
const daInst=()=>!inApp()&&!INST.salta&&(!local()||!!window.PROVA);
/* il tasto Installa resta sempre, finché si usa dal browser: chi l'ha tolta deve poterla rimettere */
const puoInst=()=>!inApp()&&(!local()||!!window.PROVA);
const passi=l=>l.map((x,i)=>`<div class="how"><i>${i+1}</i><p>${x}</p></div>`).join('');
const PASSI=()=>ios?['Tocca <b>Condividi</b>, il quadrato con la freccia in su. Se non lo vedi, tocca prima i tre puntini.','Scorri e tocca <b>Aggiungi alla schermata Home</b>, poi <b>Aggiungi</b>.','Chiudi questa pagina e apri l’app dalla sua <b>icona</b>.']:['Tocca i <b>tre puntini</b> in alto a destra.','Tocca <b>Installa app</b> o <b>Aggiungi a schermata Home</b>.','Chiudi questa pagina e apri l’app dalla sua <b>icona</b>.'];
const TOGLI=n=>ios?['Vai alla schermata Home e tieni premuta l’icona <b>'+n+'</b>.','Tocca <b>Rimuovi app</b>, poi <b>Elimina</b>.']:['Vai tra le tue app e tieni premuta l’icona <b>'+n+'</b>.','Tocca <b>Disinstalla</b>. Se non c’è, tocca <b>Info app</b> e poi <b>Disinstalla</b>.'];
function instHTML(nome){
  const icona='<img src="icon_192.png" alt="" width="104" height="104" style="display:block;margin:22px auto 14px;border-radius:24px">';
  if(INST.fatta)return`<div class="setup" style="text-align:center">${icona}<h2 style="padding:0;margin:0 0 6px">L’app è sul telefono</h2><p>Chiudi questa pagina e tocca l’icona <b>${nome}</b>.</p><div style="height:14px"></div>${B('instDi','L’ho tolta: installala di nuovo','r wide')}${B('instNo','Continua qui','wide')}</div>`;
  return`<div class="setup"><div style="text-align:center">${icona}<h2 style="padding:0;margin:0 0 6px">Mettila sul telefono</h2><p>Così la apri dalla sua icona, come le altre app. Ci metti pochi secondi.</p></div><div style="height:16px"></div>${ios?passi(PASSI()):B('install','Installa l’app','r wide')+(instMsg?`<p class="mut" role="status" style="margin:14px 0 6px">${instMsg}</p>`+passi(PASSI()):'')}<div style="height:8px"></div>${B('instNo','Continua senza installare','wide')}</div>`}
const instOps={
  async install(){
    for(let i=0;i<8&&!prompt1;i++)await new Promise(r=>setTimeout(r,250));
    if(!prompt1&&INST.spiega&&INST.spiega())return;
    if(!prompt1){instMsg='Il telefono non l’ha proposta da solo. Fai così:';return INST.ridisegna()}
    const p=prompt1;prompt1=null;try{p.prompt();const r=await p.userChoice;if(r&&r.outcome==='accepted')keep('tatanka-inst-fatta-'+INST.k,'1')}catch{instMsg='Non è partita. Fai così:'}
    INST.ridisegna()},
  instDi(){drop('tatanka-inst-fatta-'+INST.k);drop('tatanka-inst-salta-'+INST.k);INST.ridisegna()},
  instNo(){keep('tatanka-inst-salta-'+INST.k,'1');INST.ridisegna()}};
/* se il telefono propone di installarla, vuol dire che non c'è (o che è stata tolta) */
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt1=e;if(INST.fatta){drop('tatanka-inst-fatta-'+INST.k);INST.ridisegna()}});
addEventListener('appinstalled',()=>{keep('tatanka-inst-fatta-'+INST.k,'1');if(daInst())INST.ridisegna()});
