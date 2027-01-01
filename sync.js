/* Abgleich und KI über dein privates GitHub-Repository "wocheneinkauf-daten".
   Zweig "sync": haushalt.json (Essensregeln, nur gelesen), state.json (dein Stand) und ki/ (Aufträge an ChatGPT, erledigt von einer Action).
   Zusammengeführt wird je Eintrag: "basis" ist der zuletzt abgeglichene Stand, was lokal davon abweicht,
   ist eine eigene Änderung und gewinnt; der Rest kommt vom Server. */
'use strict';
const RL={'api.github.com':{max:5,per:1000}};
const Sync=(()=>{
 const BR='sync',TAGE=['ab','sets','seen','pick','own','ideas'],DAUER=/^(favs|vorliebe|prefs)\/|^koch$|^pers\//;
 const okUser=u=>/^[a-z0-9](?:[a-z0-9-]{0,38})$/i.test(u||''),okRepo=r=>/^[\w.-]{1,100}$/.test(r||''),okTok=t=>/^(github_pat_|ghp_)[A-Za-z0-9_]{20,250}$/.test(t||'');
 let C={},basis=null,sha=null,zust={cls:'',txt:'Nicht verbunden: speichert nur auf diesem Gerät'},timer=0,spaet=false,kette=Promise.resolve();
 const an=()=>okUser(C.user)&&okRepo(C.repo)&&okTok(C.tok);
 const ui=(cls,txt)=>{zust={cls,txt};const e=$('#oSync');if(e){e.className='sync '+cls;e.lastElementChild.textContent=txt}};

 /* Zustand <-> flache Einträge (Tage einzeln, damit zwei Geräte verschiedene Tage ändern können) */
 const ord=x=>Array.isArray(x)?x.map(ord):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,ord(x[k])])):x;
 /* Favoriten, Vorlieben und Fehlendes einzeln, damit beim Abgleich nichts verschwindet. Auswahl als Name, nicht als Platz. */
 function flach(s){const f={},j=x=>JSON.stringify(ord(x));for(const[k,v]of Object.entries(s)){
   if(k==='pick')for(const d in v)f['pick/'+d]=j(v[d]===5?5:((s.sets[d]||[])[v[d]]||{}).n);
   else if(TAGE.includes(k))for(const d in v)f[k+'/'+d]=j(v[d]);
   else if(k==='pers')v.forEach((x,i)=>f['pers/'+i]=j(x));
   else if(k==='favs')for(const x of v)f['favs/'+x.n]=j(x);
   else if(k==='fehlt')for(const x of v)f['fehlt/'+x]='1';
   else if(k==='prefs'){for(const x in v.p)f['vorliebe/'+x]=j(v.p[x]);f['prefs/notes']=j(v.notes);f['prefs/done']=j(v.done)}
   else f[k]=j(v)}return f}
 function tief(f){const s={favs:[],fehlt:[],pers:[],prefs:{p:{}}};for(const m of TAGE)s[m]={};for(const[p,v]of Object.entries(f)){const i=p.indexOf('/');try{const w=JSON.parse(v);if(i<0){s[p]=w;continue}const m=p.slice(0,i),r=p.slice(i+1);
   if(TAGE.includes(m)){if(WD.includes(r))s[m][r]=w}else if(m==='pers'){if(r==='0'||r==='1')s.pers[+r]=w}else if(m==='favs')s.favs.push(w);else if(m==='fehlt')s.fehlt.push(r);else if(m==='vorliebe')s.prefs.p[r]=w;else if(m==='prefs'&&/^(notes|done)$/.test(r))s.prefs[r]=w}catch(e){}}return s}
 const leer=()=>flach(cleanS({}));
 const offen=()=>{const a=flach(S);return Object.keys({...a,...basis}).filter(k=>a[k]!==basis[k])};
 function misch(remote){const R=cleanS(remote),alt=S,r=flach(R),a=flach(S),n={...r};for(const k of offen())a[k]===undefined?delete n[k]:n[k]=a[k];
  /* Ein Gerät mit alter App-Version kennt die Essensregeln nicht und lässt sie weg: dann gelten die hiesigen */
  if(!ob(remote).pers&&S.koch.done)for(const k in a)if(/^koch$|^pers\//.test(k))n[k]=a[k];
  /* Hat nur eine Seite eine neue Woche begonnen, gilt deren Woche ganz. Sonst rutschen Reste der alten Woche hinein.
     Vorlieben, Favoriten und das feste Frühstück werden weiter je Eintrag zusammengeführt. */
  const l=leer(),lok=a.wid!==basis.wid,fern=r.wid!==basis.wid;
  if(lok!==fern&&Object.keys({...basis,...l}).some(k=>k!=='start'&&basis[k]!==l[k])){const q=lok?a:r;for(const k of Object.keys({...a,...r}))if(!DAUER.test(k))q[k]===undefined?delete n[k]:n[k]=q[k]}
  const neu=cleanS(tief(n));
  /* Ein Gerät wählt, das andere holt neue Vorschläge: die Wahl bleibt als eigene Karte */
  for(const k of WD){const w=n['pick/'+k]&&JSON.parse(n['pick/'+k]);if(typeof w!=='string'||neu.pick[k]!==undefined)continue;const d=[...(alt.sets[k]||[]),...(R.sets[k]||[])].find(x=>x.n===w);if(d&&alt.wid===R.wid){neu.own[k]={...d,own:true};neu.pick[k]=5}}
  const b=flach(neu),gleich=Object.keys({...a,...b}).every(k=>a[k]===b[k]);setzBasis(r);if(gleich)return;S=neu;setK();LS.set('state',S);
  /* offene Eingaben nicht unter den Fingern neu zeichnen */
  const e=document.activeElement;if(!sheet&&!(e&&/INPUT|TEXTAREA/.test(e.tagName)))draw();else{head();spaet=true;if(sheet&&sheet.kiRedraw&&!(e&&/INPUT|TEXTAREA/.test(e.tagName)))sheet.kiRedraw()}}
 const setzBasis=b=>{basis=b;LS.set('basis',b)};

 /* Anfragen: höchstens 5 je Sekunde, bei Überlast höchstens 3 Wiederholungen */
 const q=[];
 async function warte(){const r=RL['api.github.com'];for(;;){const n=Date.now();while(q.length&&n-q[0]>=r.per)q.shift();if(q.length<r.max){q.push(n);return}await new Promise(z=>setTimeout(z,r.per-(n-q[0])+5))}}
 const text=s=>s===401?'Schlüssel ungültig oder abgelaufen':s===403?'Keine Berechtigung (Contents: Read and write?)':s===404?'Repository nicht gefunden oder nicht freigegeben':s===429?'GitHub bremst gerade, später geht es weiter':'GitHub-Fehler '+s;
 const fehler=s=>Object.assign(new Error(text(s)),{status:s});
 async function gh(p,o={}){for(let a=0;;a++){await warte();const ab=new AbortController(),t=setTimeout(()=>ab.abort(),45000);let r,j=null;
   /* Das Zeitlimit gilt auch für den Inhalt, sonst hängt der Abgleich bei schlechtem Netz für immer */
   try{r=await fetch(`https://api.github.com/repos/${C.user}/${C.repo}${p}`,{cache:'no-store',signal:ab.signal,...o,headers:{Authorization:'Bearer '+C.tok,Accept:'application/vnd.github+json'}});try{j=await r.json()}catch(e){if(ab.signal.aborted)throw e}}catch(e){throw new Error('keine Verbindung zu GitHub')}finally{clearTimeout(t)}
   if((r.status===429||r.status===503)&&a<3){const w=(+r.headers.get('retry-after')||0)*1000||800*2**a;if(w<=20000){await new Promise(z=>setTimeout(z,w));continue}}
   return{ok:r.ok,status:r.status===403&&r.headers.get('x-ratelimit-remaining')==='0'?429:r.status,j}}}
 const b64e=s=>{let o='';for(const b of new TextEncoder().encode(s))o+=String.fromCharCode(b);return btoa(o)},b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
 async function lies(){const r=await gh(`/contents/state.json?ref=${BR}`);if(r.status===404)return null;if(!r.ok)throw fehler(r.status);sha=r.j.sha;let d;try{d=JSON.parse(b64d(r.j.content))}catch(e){}
  if(!d||d.v!==1)throw new Error('state.json im Daten-Repository ist beschädigt');return d}
 /* Haushaltsregeln: nur lesen, einmal je Öffnen */
 let hGeladen=0;async function haushalt(){if(H&&Date.now()-hGeladen<6e5)return;const r=await gh(`/contents/haushalt.json?ref=${BR}`);if(r.status===404)return;if(!r.ok)throw fehler(r.status);
  let d=null;try{d=JSON.parse(b64d(r.j.content))}catch(e){}if(!cleanH(d))throw new Error('haushalt.json im Daten-Repository ist beschädigt');hGeladen=Date.now();const neu=JSON.stringify(cleanH(d))!==JSON.stringify(H);if(!neu)return;setH(d);LS.set('haushalt',H);
  const e=document.activeElement;if(!sheet&&!(e&&/INPUT|TEXTAREA/.test(e.tagName)))draw();else spaet=true}
 async function zweig(){const b=await gh('/branches/'+BR);if(b.ok)return;if(b.status!==404)throw fehler(b.status);
  const r=await gh('');if(!r.ok)throw fehler(r.status);const h=await gh('/git/ref/heads/'+encodeURIComponent(r.j.default_branch));if(!h.ok)throw fehler(h.status);
  const n=await gh('/git/refs',{method:'POST',body:JSON.stringify({ref:'refs/heads/'+BR,sha:h.j.object.sha})});if(!n.ok&&n.status!==422)throw fehler(n.status)}
 async function schreib(){for(let t=0;t<4;t++){if(!offen().length&&sha)return;const f=flach(S);
   const r=await gh('/contents/state.json',{method:'PUT',body:JSON.stringify({message:'Wocheneinkauf aktualisiert',branch:BR,content:b64e(JSON.stringify({...tief(f),v:1,at:new Date().toISOString()})),...(sha?{sha}:{})})});
   if(r.ok){sha=r.j.content.sha;setzBasis(f);if(offen().length)continue;return}
   if(r.status!==409&&r.status!==422)throw fehler(r.status);
   sha=null;const d=await lies();if(d)misch(d)}
  if(offen().length)throw new Error('zu viele gleichzeitige Änderungen')}
 const nach=fn=>kette=kette.then(async()=>{if(!an())return;try{await fn();ui('ok','Verbunden und abgeglichen')}catch(e){ui('err','Nicht abgeglichen: '+e.message)}});

 /* KI: Auftrag ablegen, die Action im Daten-Repository antwortet in ki/r-<id>.json */
 const KI={
  async auftrag(calls){if(!an())throw new Error('Erst unter Optionen mit GitHub verbinden.');await zweig();
   const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
   let r;for(let t=0;t<4;t++){r=await gh(`/contents/ki/a-${id}.json`,{method:'PUT',body:JSON.stringify({message:'KI-Auftrag '+id,branch:BR,content:b64e(JSON.stringify({v:1,id,calls}))})});if(r.status!==409)break;await new Promise(z=>setTimeout(z,700*(t+1)))}
   if(!r.ok)throw fehler(r.status);return id},
  /* null = noch nicht fertig */
  async abholen(id){if(!/^[a-z0-9]{6,32}$/.test(id))throw new Error('ungültiger Auftrag');const r=await gh(`/contents/ki/r-${id}.json?ref=${BR}`);if(r.status===404)return null;if(!r.ok)throw fehler(r.status);
   let d=null;try{d=JSON.parse(b64d(r.j.content))}catch(e){}if(!d||d.v!==1||d.id!==id||!d.results||typeof d.results!=='object')throw new Error('Die Antwort war unlesbar.');
   return{d,weg:()=>gh(`/contents/ki/r-${id}.json`,{method:'DELETE',body:JSON.stringify({message:'KI-Antwort abgeholt',branch:BR,sha:r.j.sha})}).catch(()=>{})}}};

 return{
  an,KI,flach,tief,stand:()=>zust,cfg:()=>({user:C.user,repo:C.repo}),
  melde(){if(!an()||!offen().length)return;ui('busy','Wird gleich abgeglichen');clearTimeout(timer);timer=setTimeout(()=>nach(()=>sha?schreib():lies().then(d=>{if(d)misch(d);return schreib()})),1500)},
  hole(neu){if(!an())return;ui('busy','Wird abgeglichen');return nach(async()=>{if(neu)await zweig();sha=null;const d=await lies();if(d)misch(d);await schreib();await haushalt()})},
  verbinde(user,repo,tok){tok=tok||C.tok;if(!okUser(user))return'Prüfe den Benutzernamen.';if(!okRepo(repo))return'Prüfe den Namen des Repositorys.';if(!okTok(tok)||/^ghp_/.test(tok))return'Der Schlüssel beginnt mit github_pat_. Alte Schlüssel (ghp_) gelten für alle Repositorys und sind hier nicht erlaubt.';
   if(user!==C.user||repo!==C.repo)setzBasis(leer());C={user,repo,tok};LS.set('cfg',C);sha=null;this.hole(true);return''},
  trenne(){C={};clearTimeout(timer);LS.set('cfg',{});LS.set('haushalt',null);setH(null);setzBasis(leer());sha=null;ui('','Nicht verbunden: speichert nur auf diesem Gerät')},
  start(){let p;const c=LS.get('cfg',{})||{};C={user:c.user,repo:c.repo,tok:c.tok};const b=LS.get('basis',null);basis=b&&typeof b==='object'?b:leer();if(an())p=this.hole();
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')this.hole()});addEventListener('focusout',()=>setTimeout(()=>{const e=document.activeElement;if(spaet&&!sheet&&!(e&&/INPUT|TEXTAREA/.test(e.tagName))){spaet=false;draw()}},150));addEventListener('online',()=>this.hole());return p}}
})();
