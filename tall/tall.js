/* Tallsiden: logger inn mot Supabase (e-post og passord) og henter tallene fra funksjonen tall_oversikt
   (supabase/tall.sql). Funksjonen sjekker selv at det er Jakob, så siden har ingen hemmeligheter. */
const SUPA={url:'https://qfustbltxgbpwsntcrpd.supabase.co',key:'sb_publishable_tQmgTjIyvYtMLJRL3o2Vaw_o2sYYpYt'};
const LAGER='hagefugler-tall';
const $=id=>document.getElementById(id);
const skjema=$('logg-inn'),feil=$('feil');
const kr=n=>`${Number(n).toLocaleString('nb-NO')} kr`;
const tid=s=>s?new Date(s).toLocaleString('nb-NO',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Oslo'}):'–';

const hentOkt=()=>{try{return JSON.parse(localStorage.getItem(LAGER))}catch(e){return null}};
const lagreOkt=o=>localStorage.setItem(LAGER,JSON.stringify({access_token:o.access_token,refresh_token:o.refresh_token,expires_at:o.expires_at||Math.floor(Date.now()/1000)+(o.expires_in||3600)}));
async function auth(grant,body){
  const r=await fetch(`${SUPA.url}/auth/v1/token?grant_type=${grant}`,{method:'POST',headers:{apikey:SUPA.key,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error_description||j.msg||'Innloggingen feilet'),{status:r.status});return j}
async function gyldigOkt(){
  let o=hentOkt();if(!o)return null;
  if(o.expires_at-60<Date.now()/1000){try{o=await auth('refresh_token',{refresh_token:o.refresh_token});lagreOkt(o)}catch(e){localStorage.removeItem(LAGER);return null}}
  return hentOkt()}

function visInnlogging(melding){
  $('tall').hidden=true;$('logg-ut').hidden=true;skjema.hidden=false;$('hentet').textContent='Bare for Jakob.';
  feil.hidden=!melding;feil.textContent=melding||'';skjema.elements.passord.focus()}

async function last(){
  const o=await gyldigOkt();if(!o)return visInnlogging();
  const r=await fetch(`${SUPA.url}/rest/v1/rpc/tall_oversikt`,{method:'POST',headers:{apikey:SUPA.key,Authorization:`Bearer ${o.access_token}`,'Content-Type':'application/json'},body:'{}'}).catch(()=>null);
  if(!r)return visInnlogging('Fikk ikke kontakt. Sjekk nettet og prøv igjen.');
  if(!r.ok){const j=await r.json().catch(()=>({}));localStorage.removeItem(LAGER);return visInnlogging(j.code==='42501'?'Denne brukeren har ikke tilgang.':'Kunne ikke hente tallene. Logg inn på nytt.')}
  vis(await r.json());lastBesok(o)}

/* Besøkstallene: fra Edge-funksjonen besokstall (supabase/functions/besokstall), som henter dem fra GoatCounter. */
async function lastBesok(o){
  const m=$('b-melding');
  try{
    const r=await fetch(`${SUPA.url}/functions/v1/besokstall`,{headers:{apikey:SUPA.key,Authorization:`Bearer ${o.access_token}`}});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.error||`Feil ${r.status}`);
    visBesok(d);m.hidden=true;$('besok').hidden=false;tegnGraf()}
  catch(x){m.hidden=false;m.textContent=`Fikk ikke hentet besøkstallene (${x.message}).`}}
let bestPerDag={};
const rad=(navn,antall)=>{const tr=document.createElement('tr');tr.append(Object.assign(document.createElement('td'),{textContent:navn}),Object.assign(document.createElement('td'),{textContent:antall}));return tr};
/* Grafen: besøk (venstre akse, mørk) og kortstokker bestilt (høyre akse, oransje) per dag, som linjer med punkter og tall. */
let grafDager=[];
const fint=m=>{if(m<=4)return 4;const s=10**Math.floor(Math.log10(m/4)),t=[1,2,2.5,5,10].map(f=>f*s).find(f=>f*4>=m);return t*4};
function tegnGraf(){
  const el=$('b-dager'),dager=grafDager;if(!el||!dager.length)return;
  const W=Math.max(300,el.clientWidth),H=230,v=28,h=34,o=24,u=22,bw=W-v-h,bh=H-o-u;
  const mB=fint(Math.max(...dager.map(x=>x.antall))),mK=fint(Math.max(...dager.map(x=>x.best)));
  const X=i=>v+(dager.length===1?bw/2:i*bw/(dager.length-1)),YB=n=>o+bh-n/mB*bh,YK=n=>o+bh-n/mK*bh;
  const dato=s=>new Date(s+'T12:00').toLocaleDateString('nb-NO',{day:'numeric',month:'short'});
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Besøk og kortstokker bestilt per dag, siste 30 dager');
  const ny=(tag,a,tekst)=>{const e=document.createElementNS(ns,tag);for(const k in a)e.setAttribute(k,a[k]);if(tekst!=null)e.textContent=tekst;svg.append(e);return e};
  for(let i=0;i<=4;i++){const y=o+bh-i*bh/4;
    ny('line',{x1:v,x2:W-h,y1:y,y2:y,class:i?'rutenett':'grunn'});
    ny('text',{x:v-5,y:y+3,'text-anchor':'end',class:'akse-b'},mB*i/4);
    ny('text',{x:W-h+5,y:y+3,class:'akse-k'},mK*i/4)}
  ny('text',{x:v,y:H-5,class:'akse-x'},dato(dager[0].dag));
  ny('text',{x:W-h,y:H-5,'text-anchor':'end',class:'akse-x'},'I dag');
  const steg=dager.length>1?bw/(dager.length-1):bw;
  const serie=(Y,felt,kl)=>{let forrige=null;ny('polyline',{points:dager.map((x,i)=>`${X(i)},${Y(x[felt])}`).join(' '),class:`linje-${kl}`});
    dager.forEach((x,i)=>{const p=ny('circle',{cx:X(i),cy:Y(x[felt]),r:x[felt]?3:1.5,class:`punkt-${kl}`});
      p.append(Object.assign(document.createElementNS(ns,'title'),{textContent:`${dato(x.dag)}: ${x.antall} besøk, ${x.best} kortstokker`}));
      const yA=YB(x.antall),yK=YK(x.best),y=Y(x[felt]),under=x.antall&&x.best&&Math.abs(yA-yK)<16&&y>=Math.max(yA,yK)&&!(yA===yK&&kl==='b');
      let ty=under?y+15:y-7;
      if(x[felt]&&steg<18&&forrige&&forrige.i===i-1&&Math.abs(forrige.y-ty)<12&&!forrige.hevet){ty=Math.min(forrige.y,ty)-12;forrige={i,y:ty,hevet:true}}
      else if(x[felt])forrige={i,y:ty,hevet:false};
      if(x[felt])ny('text',{x:X(i),y:ty,'text-anchor':i===dager.length-1?'end':i===0?'start':'middle',class:`tall-${kl}`},x[felt])})};
  serie(YB,'antall','b');serie(YK,'best','k');
  el.replaceChildren(svg)}
addEventListener('resize',()=>{clearTimeout(tegnGraf.t);tegnGraf.t=setTimeout(tegnGraf,150)});

function visBesok(d){
  const h=d.hendelser||{};
  $('b-idag').textContent=d.i_dag??0;$('b-7').textContent=d.siste_7??0;$('b-30').textContent=d.siste_30??0;
  $('b-bestill').textContent=`${h['bestill-apnet']??0} / ${h['bestilling-sendt']??0}`;
  $('b-iphone').textContent=(h['app-iphone']??0)+(h['app-iphone-apne']??0);$('b-play').textContent=h['app-google-play']??0;
  grafDager=(d.dager||[]).map(x=>({...x,best:bestPerDag[x.dag]??0}));tegnGraf();
  const navn={'/':'Forsiden','/vilkar/':'Vilkår','/personvern/':'Personvern'};
  $('b-sider').replaceChildren(...(d.sider||[]).map(x=>rad(navn[x.sti]||x.sti,x.antall)));
  $('b-kilder').replaceChildren(...(d.kilder||[]).map(x=>rad(x.navn,x.antall)))}

function vis(d){
  const t=d.oversikt||{};
  bestPerDag=Object.fromEntries((d.per_dag||[]).map(x=>[x.dag,x.antall]));
  $('t-kortstokker').textContent=t.kortstokker??0;
  const igjen=Math.max(0,t.igjen_til_100_foto??100);
  $('t-igjen').textContent=igjen?`${igjen} igjen til 100 foto-kortstokker`:'Målet på 100 er nådd';
  $('t-linje').style.width=`${Math.min(100,(t.foto??0))}%`;
  $('t-pameldinger').textContent=t.pameldinger??0;
  $('t-nye').textContent=t.nye_siste_7_dager??0;
  $('t-nye-kortstokker').textContent=`${t.kortstokker_siste_7_dager??0} kortstokker`;
  $('t-belop').textContent=kr(t.belop_totalt??0);
  $('t-siste').textContent=tid(d.siste);
  $('t-post').textContent=t.post??0;$('t-hent').textContent=t.hente_selv??0;$('t-adresse').textContent=t.mangler_adresse??0;
  $('t-versjoner').textContent=`${t.foto??0} / ${t.illustrasjoner??0}`;$('t-status').textContent=`${t.betalt??0} / ${t.sendt??0}`;
  const uker=d.per_uke||[],maks=Math.max(1,...uker.map(u=>u.kortstokker));
  $('t-uker').replaceChildren(...(uker.length?uker.map(u=>{const r=document.createElement('div');r.className='uke';
    r.innerHTML=`<span></span><span><b style="width:${u.kortstokker/maks*100}%"></b></span><em></em>`;
    r.firstChild.textContent=u.uke;r.lastChild.textContent=u.kortstokker;return r}):[Object.assign(document.createElement('p'),{className:'liten',textContent:'Ingen bestillinger ennå.'})]));
  $('hentet').textContent=`Oppdatert ${tid(d.hentet)}`;
  skjema.hidden=true;$('tall').hidden=false;$('logg-ut').hidden=false}

skjema.addEventListener('submit',async e=>{e.preventDefault();const b=skjema.querySelector('button');b.disabled=true;feil.hidden=true;
  try{lagreOkt(await auth('password',{email:skjema.elements.epost.value.trim(),password:skjema.elements.passord.value}));skjema.elements.passord.value='';await last()}
  catch(x){visInnlogging(x.status===400?'Feil e-post eller passord.':'Fikk ikke logget inn. Prøv igjen.')}
  finally{b.disabled=false}});
$('logg-ut').addEventListener('click',()=>{const o=hentOkt();localStorage.removeItem(LAGER);
  if(o)fetch(`${SUPA.url}/auth/v1/logout`,{method:'POST',headers:{apikey:SUPA.key,Authorization:`Bearer ${o.access_token}`}}).catch(()=>{});visInnlogging()});
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!$('tall').hidden)last()});
last();
