/* Wocheneinkauf: Zustand und Oberfläche. Gespeichert wird auf dem Gerät, abgeglichen und
   mit KI-Vorschlägen versorgt über dein privates Daten-Repository (sync.js). */
'use strict';
const PFX='wocheneinkauf';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lsOk=true;
const LS={get(k,d){try{const v=localStorage.getItem(PFX+'.'+k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(PFX+'.'+k,JSON.stringify(v));lsOk=true}catch(e){lsOk=false}}};
const int=(v,a,b)=>{v=Math.round(+v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):a};
const str=(v,m)=>typeof v==='string'?v.slice(0,m):typeof v==='number'?String(v).slice(0,m):'';
const IC={b:'<path d="M19 12H5M11.500 5.500L5 12l6.500 6.500"/>',r:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',c:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
 w:'<path d="M12 9v5M12 17.500h.01M10.300 4L2.800 17.500A2 2 0 0 0 4.500 20.500h15a2 2 0 0 0 1.700-3L13.700 4a2 2 0 0 0-3.400 0z"/>',i:'<path d="M12 11v6M12 7.500h.01"/><circle cx="12" cy="12" r="9"/>',
 s:'<path d="M12 3.500l2.600 5.300 5.800.8-4.200 4.100 1 5.800L12 16.800l-5.200 2.700 1-5.800-4.200-4.100 5.800-.8z"/>',n:'<path d="M20 11a8 8 0 0 0-14.500-4.600M4 4v4h4M4 13a8 8 0 0 0 14.500 4.600M20 20v-4h-4"/>',
 k:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',e:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
 p:'<path d="M12 5v14M5 12h14"/>',d:'<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 20h14"/>',l:'<path d="M9 4h6v3H9zM6 6h12v14H6zM9 11h6M9 15h4"/>'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

/* ---------- Haushalt ----------
   Wer was isst, fragt die App am Anfang ab (S.pers, S.koch). Nichts davon steht hier (öffentlich), es liegt nur auf dem
   Gerät und im privaten Daten-Repository. haushalt.json dort liefert zusätzlich eigene Auswahllisten und Vorgaben. */
const WD=['So','Mo','Di','Mi','Do','Fr','Sa'],WDL={So:'Sonntag',Mo:'Montag',Di:'Dienstag',Mi:'Mittwoch',Do:'Donnerstag',Fr:'Freitag',Sa:'Samstag'};
const KUECHE=['Zwiebeln','Knoblauch','Ingwer','Rapsöl','Olivenöl','Salz','Pfeffer','Eier','Mehl','Margarine','Zitronensaft','Gemüsebrühe'];
let H=null;
function cleanH(h){h=ob(h);if(h.v!==1)return null;const l=(a,n=30)=>sarr(a,n,60);
 return{v:1,geraete:str(h.geraete,300),grund:l(h.grund),tier:l(h.tier),mittag:l(h.mittag),obst:l(h.obst),belag:l(h.belag).map(ohneKl),personen:(Array.isArray(h.personen)?h.personen:[]).slice(0,2).map(cleanPers)}}
function setH(h){H=cleanH(h)}
const ohneKl=x=>x.replace(/\s*\(.*/,'');
const liste=(k,d)=>H&&H[k].length?H[k]:d;
const mittagL=()=>liste('mittag',['Belegte Brötchen','Wraps','Salat','Suppe','Nudelsalat','Gemüsesticks mit Hummus',RESTE]),obstL=()=>liste('obst',['Äpfel','Bananen','Birnen','Clementinen','Kiwis','TK-Beeren']),belagL=()=>liste('belag',['Hähnchenbrust-Aufschnitt','Käse','Pflanzlicher Frischkäse','Hummus','Eier','Avocado','Marmelade','Honig']);
const RESTE='Reste vom Vorabend',MOFR=['Mo','Di','Mi','Do','Fr'];
/* Was nicht gegessen oder vertragen wird, mit Wörtern, an denen die App Verstöße selbst erkennt */
const NEIN={'Hähnchen und Pute':'hähnchen|huhn|hühn|pute|truthahn|chicken|geflügel','Rind':'rind(?!fleischlos)|(?<!fisch|lachs|kohl|tofu|sellerie|hähnchen|puten)steak|roastbeef|hackfleisch','Schwein':'schwein|speck|bacon|schinken|salami|chorizo|hackfleisch|kassler','Lamm':'lamm','Wurst und Speck':'wurst|würst|salami|speck|bacon|schinken|chorizo','Fisch':'fisch(?!sauce|soße)|lachs|kabeljau|forelle|hering|matjes|makrele|sardine|zander|dorsch|pangasius','Meeresfrüchte':'garnele|shrimp|scampi|muschel|tintenfisch|calamari|krabbe|meeresfr','Eier':'(?<![a-zäöüß])(?:ei|eier)(?![a-zäöüß])|rührei|spiegelei|omelett|frittata|eiersalat|shakshuka'};
const VERTR={'Laktose':'milch|sahne|schmand|butter(?!nut)|käse|joghurt|quark|skyr|feta|mozzarella|parmesan|halloumi|paneer(?!art)|gouda|ricotta|mascarpone|camembert|cheddar','Gluten':'weizen|dinkel|müsli|brot|brötchen|toast|nudel|pasta|spaghetti|penne|lasagne|gnocchi|couscous|bulgur|wrap|seitan|baguette|haferflocken','Nüsse':'(?<!muskat|kokos|erd)nuss|(?<!kokos|erd)nüsse|mandel|cashew|pistazie|nutella','Erdnüsse':'erdnuss|erdnüsse','Soja':'soja|tofu|tempeh|edamame|miso'};
const ERSATZ={Laktose:'(?:soja|pflanzlich[a-z]*|vegan[a-z]*|kokos|hafer|mandel|cashew|erdnuss|laktosefreie?[rsn]?)[\\s-]*[a-zäöüß]+|creme vega|[a-zäöüß]+-?(?:style|art|artige[a-z]*|alternative)(?![a-zäöüß])',Gluten:'(?:glutenfreie?[rsn]?|reis|mais|linsen|kichererbsen|glas)[\\s-]*[a-zäöüß]+'};
/* Passt etwas zu den Regeln dieser Person? Eigene Angaben („kein Koriander“) zählen wortweise mit. */
function geht(p,t){t=String(t).toLowerCase();for(const k of p.nein)if(new RegExp(NEIN[k]).test(k==='Rind'||k==='Schwein'?t.replace(/(hähnchen|puten|geflügel|soja|veganes?|veggie)[\s-]*hack\S*/g,''):t))return false;
 for(const k of p.vertr)if(new RegExp(VERTR[k]).test(ERSATZ[k]?t.replace(new RegExp(ERSATZ[k],'g'),' '):t))return false;
 return!p.txt.toLowerCase().split(/[,;\n]| und /).map(x=>x.replace(/^\s*(kein\S*|ohne)\s+/,'').trim()).some(x=>/^[a-zäöüß-]{4,}$/.test(x)&&t.includes(x.replace(/(en|n|e)$/,'')))}
const alleGeht=t=>S.pers.every(p=>geht(p,t));
/* Frühstück Mo–Fr: Bereich, Menge je Tag, Einheit, Packung, woran der Artikel zu erkennen ist, 1 = liegt im Grundvorrat */
const TR='Trockenwaren und Konserven',KR='Kühlregal',FR={'Haferflocken':[TR,80,'g',500,/haferflocken/i,1],'Müsli':[TR,80,'g',500,/müsli/i,1],'Naturjoghurt':[KR,150,'g',500,/^(?!.*(soja|pflanz|vegan)).*joghurt/i],'Sojajoghurt':[KR,150,'g',400,/(soja|pflanz|vegan).*joghurt/i],'Skyr oder Quark':[KR,200,'g',500,/skyr|quark/i],'Obst':null,'Walnusskerne':[TR,15,'g',200,/waln/i,1],'Milch':[KR,200,'ml',1000,/^(?!.*(soja|hafer|mandel|kokos)).*milch/i],'Sojamilch':[TR,200,'ml',1000,/soja(milch|drink)/i,1],'Haferdrink':[TR,200,'ml',1000,/hafer(drink|milch)/i,1],
 'Aufbackbrötchen':['Brot und Backwaren',1,'Stück',6,/brötchen/i],'Brot':['Brot und Backwaren',100,'g',500,/brot\b/i],'Toast':['Brot und Backwaren',50,'g',500,/toast/i],'Eier':[KR,1,'Stück',10,/\beier\b/i],'Aufschnitt':[KR,40,'g',100,/aufschnitt/i],'Käse':[KR,40,'g',200,/^(?!.*(pflanz|vegan|frisch)).*käse/i],'Nutella':[TR,20,'g',450,/nutella|nougat/i,1],'Marmelade':[TR,20,'g',450,/marmelade|konfitüre/i,1],'Honig':[TR,20,'g',500,/honig/i,1]};
const GERAETE=['Herd','Backofen','Airfryer','Mikrowelle','Reiskocher','Waffeleisen','Raclette','Sandwichmaker','Nudelmaschine','Grill','Mixer'];
function cleanPers(x){x=ob(x);const aus=(a,o)=>sarr(a,20,40).filter(k=>o[k]);
 return{n:str(x.n,20).trim(),nein:aus(x.nein,NEIN),vertr:aus(x.vertr,VERTR),txt:str(x.txt,200),fr:sarr(x.fr,15,60),obst:sarr(x.obst,8,40),ft:str(x.ft,200),mittag:sarr(x.mittag,10,60),mtage:Array.isArray(x.mtage)?MOFR.filter(d=>x.mtage.includes(d)):[...MOFR],belag:sarr(x.belag,10,60).map(ohneKl),eigF:sarr(x.eigF,12,60),eigM:sarr(x.eigM,12,60),dreh:int(x.dreh,0,99)}}
function cleanKoch(x){x=ob(x);const w=(v,l,d)=>l.includes(v)?v:d;return{wo:w(x.wo,[20,30,45],30),we:w(x.we,[30,60,90],60),prot:w(x.prot,[0,20,30],20),gem:!!x.gem,tk:!!x.tk,wf:x.wf!==false,ger:Array.isArray(x.ger)?GERAETE.filter(g=>x.ger.includes(g)):['Herd','Backofen'],done:!!x.done}}
/* Grundvorrat: fest, dazu was ihr frühstückt und was haushalt.json ergänzt */
function grund(){const g=[...new Set([...(H?H.grund:[]),...S.pers.flatMap(p=>p.fr).filter(x=>FR[x]&&FR[x][5])])].filter((x,i,a)=>!a.slice(0,i).some(y=>deckt(x,y)||deckt(y,x))),tier=H?H.tier:[];
 return[['Küche',[['Basics',KUECHE],...(g.length?[['Frühstück und mehr',g]]:[])]],
  ['Haushalt',[['Küche und Spülen',['Spültabs','Spülmittel','Schwämme','Küchenrolle','Mülltüten']],['Folien und Beutel',['Gefrierbeutel','Frischhaltefolie','Alufolie','Backpapier']],['Putzen und Wäsche',['Allzweckreiniger','Waschmittel']],['Bad',['Klopapier','Taschentücher']]]],
  ['Drogerie',[['Drogerie',['Zahnpasta','Duschgel','Shampoo','Deo']],...(tier.length?[['Tierbedarf',tier]]:[])]]]}
const PREFS=[['Beilagen',['Kartoffeln','Reis','Nudeln','Gnocchi','Süßkartoffeln','Couscous/Bulgur','Quinoa','Brot und Wraps','Linsen- oder Kichererbsennudeln']],['Gemüse',['Brokkoli','Paprika','Zucchini','Spinat','Karotten','Tomaten','Pilze','Blumenkohl','Rosenkohl','Kürbis','Erbsen','Grüne Bohnen','Aubergine','Lauch','Pak Choi','Spargel','Mais','Rotkohl']],['Eiweiß',['Hähnchen','Pute','Lachs','Weißfisch','Garnelen','Thunfisch','Tofu','Räuchertofu','Tempeh','Linsen','Kichererbsen','Bohnen','Eier']],['Küche',['Italienisch','Asiatisch','Indisch','Mexikanisch','Mediterran','Orientalisch','Hausmannskost']],['Geschmack',['Scharf','Cremig','Knusprig','Frisch und leicht','Deftig']]];
const FOCUS=['asiatisch','mediterran','Hausmannskost','indisch','italienisch','mexikanisch','orientalisch'];
const TN={H:'Hähnchen',F:'Fisch',M:'Fleisch',V:'Vegetarisch'},TC={H:'o',F:'x',M:'o',V:'g'};
const SYS='Du bist ein erfahrener Kochassistent für einen deutschen Haushalt. Du antwortest ausschließlich mit gültigem JSON ohne Text davor oder danach. Alle Texte auf Deutsch.';
const SCN='Einkauf übernehmen',SCURL='shortcuts://run-shortcut?name='+encodeURIComponent(SCN)+'&input=clipboard';

/* ---------- Zustand: nur bekannte Felder, begrenzt ---------- */
const ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const sarr=(a,n,m)=>(Array.isArray(a)?a:[]).filter(x=>typeof x==='string'&&x.trim()).map(x=>x.slice(0,m)).slice(0,n);
const okIso=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(new Date(d+'T12:00'));
/* Vorratsverbrauch: [Name, benötigte Menge]; Menge 0 = alles davon (alte Stände: nur Text) */
function cleanVu(a){return(Array.isArray(a)?a:[]).slice(0,10).map(x=>typeof x==='string'?[lesV(x).n,0]:Array.isArray(x)?[str(x[0],60),+x[1]]:[str(ob(x).was,60),+ob(x).menge]).map(([n,m])=>[n.trim(),Number.isFinite(m)?Math.min(99999,Math.max(0,m)):0]).filter(x=>x[0])}
/* "2 Paprika", "500 g Nudeln", "Reis 1 kg", "zwei Paprika", "Reis" -> Menge, Einheit, Name; ohne Menge m=0 */
const ZW={ein:1,eine:1,einen:1,halbe:.5,halber:.5,halbes:.5,zwei:2,drei:3,vier:4,'fünf':5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,'½':.5};
const EHN={Dose:'dosen|dose',Packung:'packungen|packung|pck|päckchen|pkg',Glas:'gläser|glas',Becher:'becher',Bund:'bund',Beutel:'beutel|tüten|tüte',Flasche:'flaschen|flasche',Kopf:'köpfe|kopf',Scheibe:'scheiben|scheibe',Zehe:'zehen|zehe',Knolle:'knollen|knolle'},EHP={Dose:'Dosen',Packung:'Packungen',Glas:'Gläser',Flasche:'Flaschen',Kopf:'Köpfe',Scheibe:'Scheiben',Zehe:'Zehen',Knolle:'Knollen'};
const EH='kg|g|gramm|ml|l|liter|stück|stk|st|el|tl|'+Object.values(EHN).join('|');
function lesV(t){const v=lesRoh(t),e=v.e.toLowerCase();if(!v.m)return v;
 if(e==='kg')return{...v,m:v.m*1000,e:'g'};if(e==='l'||e==='liter')return{...v,m:v.m*1000,e:'ml'};if(e==='gramm')return{...v,e:'g'};if(/^(stück|stk|st)$/.test(e))return{...v,e:''};for(const k in EHN)if(new RegExp('^('+EHN[k]+')$').test(e))return{...v,e:k};return{...v,e}}
function lesRoh(t){t=String(t).replace(/(\d+)\s*½/g,'$1.5').replace(/\b(\d+)\s+(\d)\/(\d)\b/g,(m,g,a,b)=>+b?String(+g+Math.round(a/b*100)/100):m).replace(/\b(\d{1,3})\.(\d{3})(?=\s*(?:g|ml)\b)/gi,'$1$2').replace(/^\s*(?:(?:ca\.?|circa|etwa|ungefähr|noch|mind\.?)\s+|ca\.|~)\s*/i,'').replace(/\(([^)]*\d[^)]*)\)/,' $1').replace(/(\d+)\s*[-–]\s*\d+/,'$1').replace(/\b(\d)\/(\d)\b/,(m,a,b)=>+b?String(Math.round(a/b*100)/100):m).replace(/\s+/g,' ').trim();const z=v=>ZW[v.toLowerCase()]||+v.replace(',','.')||0,Z='(\\d+(?:[.,]\\d+)?|½|'+Object.keys(ZW).filter(x=>x!=='½').join('|')+')';
 let m=t.match(new RegExp('^'+Z+'\\s*[x×]\\s*(.+)$','i'));if(m&&z(m[1])){const i=lesRoh(m[2]);return{...i,m:z(m[1])*(i.m||1)}} /* 2 x 400 g */
 m=t.match(new RegExp('^'+Z+'\\s*(?:('+EH+')\\.?(?=\\s))?\\s+(.+)$','i'))||t.match(new RegExp('^(\\d+(?:[.,]\\d+)?)('+EH+')\\s+(.+)$','i'));if(m&&z(m[1]))return{n:m[3].trim(),m:z(m[1]),e:m[2]||''};
 m=t.match(new RegExp('^(.+?)[\\s:]+'+Z+'\\s*('+EH+')?\\.?$','i'));if(m&&z(m[2]))return{n:m[1].trim(),m:z(m[2]),e:m[3]||''};
 return{n:t,m:0,e:''}}
function cleanDish(d){d=ob(d);const n=str(d.n,140).trim();if(!n)return null;
 return{n,t:TN[d.t]?d.t:'V',min:int(d.min,0,300),p:int(d.p,0,200),g:!!d.g,ge:str(d.ge,30),s:WD.includes(d.s)?d.s:'',vu:cleanVu(d.vu),po:int(d.po||2,1,8),gz:sarr(d.gz,15,40),
  ...(str(d.hinweis,300).trim()?{hinweis:str(d.hinweis,300)}:{}),...(d.own?{own:true}:{}),...(d.rez?{rez:cleanRez(d.rez)}:{})}}
function cleanRez(r){r=ob(r);return{zutaten:str(r.zutaten,1500),schritte:sarr(r.schritte,8,400),po:int(r.po||2,1,8)}}
function cleanRes(o){o=ob(o);if(!Array.isArray(o.listen))return null;
 const listen=o.listen.slice(0,4).map(ob).map(l=>({laden:str(l.laden,30)||'Aldi',kat:(Array.isArray(l.kat)?l.kat:[]).slice(0,15).map(ob).map(c=>({name:str(c.name,40),
  items:(Array.isArray(c.items)?c.items:[]).filter(Array.isArray).slice(0,60).map(x=>typeof x[2]==='boolean'?[str(x[0],80),str(x[1],40),str(x[3],60)]:[str(x[0],80),str(x[1],40),str(x[2],60)]).filter(x=>x[0].trim())})).filter(c=>c.items.length)})).filter(l=>l.kat.length);
 const k=ob(o.kosten);
 return{listen,kosten:{Aldi:str(k.Aldi,30),Kaufland:str(k.Kaufland,30),gesamt:str(k.gesamt,30),hinweis:str(k.hinweis,300)},haltbarkeit:sarr(o.haltbarkeit,12,300),
  rezepte:(Array.isArray(o.rezepte)?o.rezepte:[]).slice(0,10).map(ob).map(r=>({tag:WD.includes(r.tag)?r.tag:'',bis:WD.includes(r.bis)?r.bis:'',name:str(r.name,140),min:int(r.min,0,300),p:int(r.p,0,200),portionen:int(r.portionen||2,1,8),zutaten:str(r.zutaten,1500),schritte:sarr(r.schritte,8,400)})).filter(r=>r.name),
  key:str(o.key,40),at:int(o.at,0,9e15),sent:int(o.sent,0,9e15),vor:int(o.vor,0,9e15)}}
function naechsterSa(){const n=new Date(),s=new Date(n);s.setDate(n.getDate()+(6-n.getDay()+7)%7);return iso(s)}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function cleanS(s){s=ob(s);
 const o={v:1,wid:int(s.wid,0,9e15),start:okIso(s.start)?s.start:naechsterSa(),skipSa:!!s.skipSa,ab:{},sets:{},seen:{},pick:{},own:{},ideas:{},vorrat:str(s.vorrat,2000),vsets:str(s.vsets,2000),wunsch:str(s.wunsch,500),extra:str(s.extra,1000),
  pers:[],koch:cleanKoch(s.koch),fehlt:sarr(s.fehlt,80,40),res:null,prefs:{p:{},notes:'',done:false},favs:[]};
 /* alte Stände: eine gemeinsame Auswahl wird für beide übernommen */
 const alt={mittag:s.mittag,obst:s.obst,belag:s.belag,fr:sarr(s.obst,8,40).length?['Obst']:[]},pq=Array.isArray(s.pers)?s.pers:[alt,alt];o.pers=[0,1].map(i=>cleanPers(pq[i]));
 const ab=ob(s.ab),sets=ob(s.sets),seen=ob(s.seen),pick=ob(s.pick),own=ob(s.own),ideas=ob(s.ideas);
 for(const k of WD){o.ab[k]=['k','r','w'].includes(ab[k])?ab[k]:'k';const l=(Array.isArray(sets[k])?sets[k]:[]).map(cleanDish).filter(Boolean).slice(0,5);if(l.length)o.sets[k]=l;
  const z=sarr(seen[k],40,140);if(z.length)o.seen[k]=z;const p=own[k]?cleanDish(own[k]):null;if(p)o.own[k]={...p,own:true};const i=str(ideas[k],300);if(i.trim())o.ideas[k]=i;
  let pk=pick[k];if(typeof pk==='string'){pk=(o.sets[k]||[]).findIndex(d=>d.n===pk)}if(Number.isInteger(pk)&&((pk>=0&&pk<(o.sets[k]||[]).length)||(pk===5&&o.own[k])))o.pick[k]=pk}
 const pr=ob(s.prefs),pp=ob(pr.p),alle=new Set(PREFS.flatMap(g=>g[1]));for(const k of Object.keys(pp))if(alle.has(k)&&(pp[k]===1||pp[k]===-1))o.prefs.p[k]=pp[k];
 o.prefs.notes=str(pr.notes,300);o.prefs.done=!!pr.done;
 const seenF=new Set();o.favs=(Array.isArray(s.favs)?s.favs:[]).map(f=>{const d=cleanDish(f);return d&&{...d,at:int(ob(f).at,0,9e15)}}).filter(f=>f&&!seenF.has(f.n)&&seenF.add(f.n)).sort((a,b)=>b.at-a.at).slice(0,100);
 o.res=s.res?cleanRes(s.res):null;return o}
setH(LS.get('haushalt',null));
let S=cleanS(LS.get('state',null));
function save(){LS.set('state',S);head();Sync.melde();if(lsOk)save.w=0;else if(!save.w){save.w=1;toast('Speichern klappt gerade nicht. Kopiere die Sicherung unter Optionen.')}}

/* ---------- Tage ---------- */
let K=[];const setK=()=>{const d=new Date(S.start+'T12:00').getDay();K=[0,1,2,3,4,5,6].map(i=>WD[(d+i)%7])};setK();
const datum=i=>{const d=new Date(S.start+'T12:00');d.setDate(d.getDate()+i);return d};
const dlabel=i=>{const d=datum(i);return K[i]+' '+d.getDate()+'.'+(d.getMonth()+1)+'.'};
const picked=k=>S.pick[k]===5?S.own[k]:S.pick[k]!==undefined?(S.sets[k]||[])[S.pick[k]]:null;
const cookDays=()=>K.filter(k=>S.ab[k]==='k');
const chosen=()=>cookDays().filter(k=>picked(k));
const doubled=k=>{const i=K.indexOf(k);return S.ab[k]==='k'&&i<6&&S.ab[K[i+1]]==='r'};
/* Mittag Mo–Fr: Auswahl reihum auf die Tage, Reste nur, wenn am Vorabend gekocht wird */
function mplan(p,v=0){const o={},m=p.mittag.filter(x=>geht(p,x)),t=K.filter(k=>p.mtage.includes(k));t.forEach((k,j)=>{for(let n=0;n<m.length;n++){const x=m[(j+v+p.dreh+n)%m.length];if(x===RESTE&&!resteOk(k))continue;o[k]=x;break}});return o}
/* Portionen am Abend k: 2, dazu Reste für den nächsten Abend und fürs Mittagessen am nächsten Tag */
const mittagRest=k=>{const n=K[K.indexOf(k)+1];return S.ab[k]==='k'&&n?S.pers.filter((p,i)=>mplan(p,i)[n]===RESTE).length:0};
const portionen=k=>(doubled(k)?4:2)+mittagRest(k);
const pname=i=>S.pers[i].n||'Person '+(i+1);
const resteOk=k=>{const i=K.indexOf(k);return i>0&&S.ab[K[i-1]]==='k'};
const ck=n=>'https://www.chefkoch.de/rs/s0/'+encodeURIComponent(n)+'/Rezepte.html';
const bis=(d,k)=>{if(!d||!d.s)return'';const i=K.indexOf(d.s),t=k?K.indexOf(k):-1;if(i<0||i===t)return'';return i>t?'bis '+dlabel(i):d.t==='H'||d.t==='M'?'einfrieren':d.t==='F'?'als TK kaufen':'frisch nur bis '+dlabel(i)};
const isFav=n=>S.favs.some(f=>f.n===n);
/* Vorrat mit Mengen. Gleiche Einträge zusammengezählt, Kommas in Zahlen (1,5 kg) trennen nicht */
function vItems(){const o=[];for(const t of S.vorrat.replace(/([A-ZÄÖÜ][a-zäöüß]+\s+\d+),(\d+\s+)([A-ZÄÖÜ][a-zäöüß]+)/g,(m,a,b,w)=>new RegExp('^('+EH+')$','i').test(w)?m:a+', '+b+w).replace(/(\d),(\d)/g,'$1\u0001$2').split(/[,;\n]|\s+und\s+/)){const x=t.replace(/\u0001/g,',').trim();if(!x||/^(nichts|nix|weiß nicht|weiss nicht|-)$/i.test(x))continue;const v=lesV(x.slice(0,60)),g=o.find(y=>nrm(y.n)===nrm(v.n)&&y.e===v.e&&y.m&&v.m);g?g.m+=v.m:o.push(v)}return o.slice(0,30)}
const zahl=x=>String(Math.round(x*100)/100).replace('.',','),nurM=(m,v)=>m>=1000&&(v.e==='g'||v.e==='ml')?zahl(m/1000)+(v.e==='g'?' kg':' l'):zahl(m)+(v.e?' '+(m!==1&&EHP[v.e]||v.e):''),mng=(m,v)=>(m?nurM(m,v)+' ':'')+v.n;
/* Verteilt den Vorrat in Kochreihenfolge auf die gewählten Abende: je Tag, was aus dem Vorrat kommt und was fehlt */
function plan(except,statt){const it=vItems().map(v=>({...v,rest:v.m||1})),tag={};
 for(const k of K){if(k===except||S.ab[k]!=='k')continue;const d=statt&&statt.k===k?statt.d:picked(k);if(d)tag[k]=nimm(d,it,k)}return{it,tag}}
function nimm(d,it,k){const f=portionen(k)/(d.po||2);return d.vu.map(([n,m])=>{const v=it.find(x=>nrm(x.n)===nrm(n))||it.find(x=>deckt(x.n,n)||deckt(n,x.n));if(!v)return null;
  const soll=v.m?(m?m*f:v.m):1,ist=Math.min(v.rest,soll);v.rest-=ist;return{v,soll,ist,neu:soll-ist}}).filter(Boolean)}
/* Vorratsverbrauch eines Favoriten aus seinen gemerkten Zutaten, passend zum heutigen Vorrat */
const klauseln=z=>String(z||'').split(/;|,(?!\d)/).map(x=>x.replace(/\([^)]*\)/g,' ').trim()).filter(Boolean);
function vuAus(f){if(!f.rez||!f.rez.zutaten)return f.vu;const o=[];for(const v of vItems())for(const z of klauseln(f.rez.zutaten)){const q=lesV(z);if(deckt(q.n,v.n)){o.push([v.n,q.m&&q.e===v.e?q.m:0]);break}}return o}
/* eine Zeile je Abend: was aus dem Vorrat kommt, was neu gekauft wird */
const vzeile=l=>{const a=l.filter(x=>x.ist>0).map(x=>mng(x.v.m?x.ist:0,x.v)),n=l.filter(x=>x.neu>0.001).map(x=>mng(x.v.m?x.neu:0,x.v));return[a.length?'Aus Vorrat: '+a.join(', '):'',n.length?'Neu: '+n.join(', '):''].filter(Boolean).join('. ')};
const vtext=x=>!x.v.m?(x.ist?x.v.n+' aus Vorrat':x.v.n+' neu kaufen'):x.neu<=0?mng(x.ist,x.v)+' aus Vorrat':x.ist?mng(x.ist,x.v)+' aus Vorrat, '+nurM(x.neu,x.v)+' neu':mng(x.soll,x.v)+' neu kaufen';
const gzAll=()=>{const a=new Set(grund().flatMap(g=>g[1].flatMap(x=>x[1])).map(x=>x.toLowerCase())),o=[];for(const k of chosen())for(const x of picked(k).gz)if(!a.has(x.toLowerCase())&&!o.some(y=>y.toLowerCase()===x.toLowerCase())&&!vItems().some(v=>nrm(v.n)===nrm(x)))o.push(x);return o.slice(0,30)};
function listKey(){const t=JSON.stringify([S.start,S.skipSa,K.map(k=>S.ab[k]==='k'?(picked(k)||{}).n||'':S.ab[k]),S.vorrat,S.fehlt,S.extra,S.pers,S.koch.wf]);let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)}
const nItems=()=>S.res?S.res.listen.reduce((a,l)=>a+l.kat.reduce((b,c)=>b+c.items.length,0),0):0;

/* ---------- Toast, Halten, Rückgängig ---------- */
let tt;function toast(m){toastAct(m)}
function toastAct(m,b,fn){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${b?`<button>${esc(b)}</button>`:''}`;if(b)$('button',t).onclick=()=>{t.classList.remove('on');fn()};t.classList.add('on');t.onclick=()=>t.classList.remove('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),b?7000:3200)}
function undo(m,fn){const v=Sync.flach(S);fn();S=cleanS(S);setK();const n=Sync.flach(S);save();draw();toastAct(m,'Rückgängig',()=>{const f=Sync.flach(S);for(const k of Object.keys({...v,...n}))if(v[k]!==n[k])v[k]===undefined?delete f[k]:f[k]=v[k];S=cleanS(Sync.tief(f));setK();save();draw()})}
function hold(b,fn){let t;const up=()=>{clearTimeout(t);b.classList.remove('down')};
 b.addEventListener('pointerdown',()=>{b.classList.add('down');t=setTimeout(()=>{up();fn()},1000)});
 ['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,up));
 b.addEventListener('click',e=>{if(e.detail===0)fn();else toast('Eine Sekunde gedrückt halten')})}

/* ---------- Blätter ---------- */
const stage=$('#stage');let sheet=null;
function openSheet(title,html,init,sub){
 const vor=document.activeElement;closeSheet(true);$$('.sh').forEach(x=>x.remove());const el=document.createElement('div');el.className='sh';el.vor=vor;
 el.innerHTML=`<div class="pn" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd"><h2>${esc(title)}${sub?`<small>${esc(sub)}</small>`:''}</h2><button class="ib sq xb" data-x aria-label="Schließen">${ic('x')}</button></div><div class="bd">${html}</div></div>`;
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-x]'))closeSheet()});
 document.body.append(el);sheet=el;el.offsetWidth;el.classList.add('on');BASIS.forEach(x=>x.inert=true);$('.pn',el).focus({preventScroll:true});griff(el);init&&init(el);return el}
/* Inhalt eines offenen Blatts neu zeichnen, Scrollstand bleibt */
function redrawSheet(html,init){if(!sheet)return;const p=$('.pn',sheet),y=p.scrollTop;$('.bd',sheet).innerHTML=html;init&&init(sheet);p.scrollTop=y}
const BASIS=[$('header.top'),stage,$('#nav')];
function closeSheet(now,weg){const e=sheet;if(!e)return;sheet=null;e.classList.remove('on');e.inert=true;e.addEventListener('click',x=>x.stopImmediatePropagation(),true);BASIS.forEach(x=>x.inert=false);if(e.vor&&e.vor.isConnected)e.vor.focus({preventScroll:true});if(now){e.remove();return}
 const p=$('.pn',e);p.style.transition='';e.style.opacity='';p.style.transform=weg==='x'?'translateX(110%)':weg==='y'?`translateY(${innerHeight}px)`:'';setTimeout(()=>e.remove(),320);draw()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet)closeSheet()});
/* Ziehen am Kopf des Blatts nach unten oder vom linken Rand nach rechts: 1:1 am Finger, oben federnd,
   beim Loslassen zählt der Schwung (Ziel = Weg + v/1000 · d/(1−d), d = 0,998) */
function ziehen(el,achse,e0){const p=$('.pn',el),x=achse==='x',m=new DOMMatrixReadOnly(getComputedStyle(p).transform),ab=x?m.m41:m.m42,g=x?p.offsetWidth:p.offsetHeight,pos=e=>x?e.clientX:e.clientY,s0=pos(e0);let w=ab,sp=[[performance.now(),s0]];
 p.style.transition='none';p.style.transform=`translate${x?'X':'Y'}(${ab}px)`;
 return{zu(e){const n=pos(e);w=ab+n-s0;if(w<0)w=-(1-1/(-w*.55/g+1))*g;p.style.transform=`translate${x?'X':'Y'}(${w}px)`;el.style.opacity=Math.max(.2,1-Math.max(0,w)/g*.8);sp.push([performance.now(),n]);if(sp.length>6)sp.shift()},
  los(ab){const a=sp[0],z=sp[sp.length-1],dt=performance.now()-a[0],v=dt>0&&performance.now()-z[0]<80?(z[1]-a[1])/dt*1000:0;p.style.transition='';el.style.opacity='';
   if(!ab&&w+v/1000*.998/(1-.998)>g*.45)closeSheet(false,x?'x':'y');else p.style.transform=''}}}
function griff(el){const h=$('.hd',el);let z=null;
 h.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;h.setPointerCapture(e.pointerId);z=ziehen(el,'y',e)});
 h.addEventListener('pointermove',e=>z&&z.zu(e));h.addEventListener('pointerup',()=>{if(z)z.los();z=null});h.addEventListener('pointercancel',()=>{if(z)z.los(true);z=null})}
let rand=null;
addEventListener('touchstart',e=>{const t=e.touches[0];rand=sheet&&e.touches.length===1&&t.clientX<22?{t0:t,z:null}:null},{passive:true});
addEventListener('touchmove',e=>{if(!rand||!sheet)return;const t=e.touches[0],dx=t.clientX-rand.t0.clientX,dy=Math.abs(t.clientY-rand.t0.clientY);
 if(!rand.z){if(dy>10&&dy>dx){rand=null;return}if(dx<10)return;rand.z=ziehen(sheet,'x',t)}e.preventDefault();rand.z.zu(t)},{passive:false});
for(const n of['touchend','touchcancel'])addEventListener(n,()=>{if(rand&&rand.z&&sheet)rand.z.los(n==='touchcancel');rand=null},{passive:true});

/* ---------- Tabs ---------- */
const V={Woche:$('#vWoche'),Vorrat:$('#vVorrat'),Rezepte:$('#vRezepte'),Opt:$('#vOpt')};
let tab=LS.get('tab','Vorrat');if(!V[tab])tab='Vorrat';if(!S.vorrat.trim()&&!Object.keys(S.pick).length)tab='Vorrat'; /* neue Woche beginnt mit dem Vorrat */
function glide(){const b=$(`.tb[data-t=${tab}]`),i=$('#tbi'),n=$('#nav');if(!b)return;i.style.setProperty('--l',b.offsetLeft+2+'px');i.style.setProperty('--r',n.clientWidth-b.offsetLeft-b.offsetWidth+2+'px')}
function go(t){const same=t===tab;closeSheet(true);tab=t;LS.set('tab',t);for(const k in V)V[k].hidden=k!==t;$$('.tb[data-t]').forEach(b=>b.dataset.t===t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(same)V[t].scrollTop=0;draw();glide()}
$('#nav').addEventListener('click',e=>{const b=e.target.closest('.tb[data-t]');if(b)go(b.dataset.t)});
$('#tbList').onclick=()=>hauptknopf();
document.addEventListener('click',e=>{if(e.target.closest('[data-nw]'))neueWoche();else if(e.target.closest('[data-frage]'))shFrage(0);else if(e.target.closest('[data-kix]')){jobWeg();draw();if(sheet&&sheet.kiRedraw)sheet.kiRedraw();toast('Auftrag abgebrochen')}});
const DR={Woche:()=>dWoche(),Vorrat:()=>dVorrat(),Rezepte:()=>dRez(),Opt:()=>dOpt()};
function draw(){const v=V[tab],y=v.scrollTop;DR[tab]();v.scrollTop=y;head()}

/* ---------- Kopf ---------- */
function head(){const c=cookDays(),g=chosen().length,p=c.length?Math.round(g/c.length*100):0;
 $('#pbN').textContent='Woche ab '+dlabel(0);$('#pbT').textContent=c.length?g+' / '+c.length:'';$('#pbP').textContent=c.length?p+' %':'';$('#pbI').style.width=p+'%';
 const ko=S.res&&S.res.kosten.gesamt.replace(/^(ca\.|etwa)\s*/i,'');$('#tKoV').textContent=ko||'Noch offen';$('.pb .pbx').classList.toggle('voll',p===100);
 const f=S.fehlt.length+extras().length;$('#tFeV').textContent=f?f+' Artikel':'Alles da';
 const r=S.res,aktuell=r&&r.key===listKey(),L=$('#tLiV');$('#tLiK').textContent=r&&r.sent&&aktuell?'Übernommen':'Einkaufsliste';
 L.textContent=job&&job.art==='liste'?'Wird erstellt':!r?'Erstellen':!aktuell?'Veraltet':r.sent?new Date(r.sent).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'})+', '+nItems()+' Art.':nItems()+' Artikel';L.className=r&&aktuell?'good':'';
 $('#tKo').setAttribute('aria-current',tab==='Rezepte');$('#tFe').setAttribute('aria-current',tab==='Vorrat');
 const m=$('#tbList');m.classList.toggle('busy',!!job);m.setAttribute('aria-label',job?'KI arbeitet':'Einkaufsliste erstellen und in Erinnerungen übernehmen')}
$('#tKo').onclick=()=>go('Rezepte');$('#tFe').onclick=()=>go('Vorrat');$('#tLi').onclick=()=>hauptknopf();$('#pbx').onclick=()=>shStart();

/* ---------- Bausteine ---------- */
const warn=(t,cls='')=>`<div class="warn ${cls}">${ic(cls?'w':'i')}<div>${t}</div></div>`;
const ext=(u,t,c='ib')=>`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const seg=(o,v)=>`<div class="seg" role="group">${o.map(([k,n])=>`<button data-s="${k}" aria-pressed="${k===v}">${n}</button>`).join('')}</div>`;
const tags=(d,k)=>`<span class="tg ${TC[d.t]}">${TN[d.t]}</span>${d.min?`<span class="tg">${d.min} Min</span>`:''}${d.p?`<span class="tg">${d.p} g Protein</span>`:''}${d.g?'<span class="tg g">Gemüse+</span>':''}${k?(plan(null,{k,d}).tag[k]||[]).map(x=>`<span class="tg ${x.ist?'g':'x'}">${esc(vtext(x))}</span>`).join(''):''}${bis(d,k)?`<span class="tg au">${ic('k')}${esc(bis(d,k))}</span>`:''}`;
const knapp=(d,k)=>[TN[d.t],d.min?d.min+' Min':'',bis(d,k)].filter(Boolean).join(' · ');
const kurz=(d,k)=>[TN[d.t],d.min?d.min+' Min':'',d.p?d.p+' g Protein':'',d.g?'Gemüse+':'',bis(d,k)].filter(Boolean).join(' · ');
const chips=(list,sel,attr,cls='')=>`<div class="chips">${list.map(t=>`<button class="chip ${cls}" ${attr}="${esc(t)}" aria-pressed="${sel.includes(t)}">${esc(t)}</button>`).join('')}</div>`;
function toggle(arr,t){const i=arr.indexOf(t);i<0?arr.push(t):arr.splice(i,1)}
const kiBox=()=>job?`<div class="kib" role="status" aria-live="polite"><div class="bl"><span>${esc(job.label)}</span><b class="kpc">${Math.round(fortschritt()*100)} %</b></div><span class="pbx"><i class="kpb" style="width:${Math.round(fortschritt()*100)}%"></i></span><small class="kst">${esc(stufe())}</small><button class="ib kix" data-kix${lange()?'':' hidden'}>Abbrechen</button></div>`:'';

/* ---------- Woche ---------- */
function dWoche(){const P=plan(),c=cookDays(),leer=c.filter(k=>!S.sets[k]);
 let h='<div class="in">'+altBox()+frageBox()+kiBox();
 if(!Sync.an())h+=warn('Für Gerichtsvorschläge einmal mit deinem Daten-Repository verbinden.<button class="ib" id="wCon">Verbinden</button>');
 else if(S.koch.done&&!S.prefs.done)h+=warn('Sag einmal, was ihr mögt. Daran richten sich alle Vorschläge.<button class="ib" id="wPr">Vorlieben festlegen</button>');
 const alt=c.filter(k=>S.sets[k]&&S.pick[k]===undefined);
 if(!S.vorrat.trim())h+=warn('Trag zuerst ein, was noch da ist. Die Vorschläge bauen darauf auf.<button class="ib" id="wVo">Zum Vorrat</button>');
 else if(alt.length&&!job&&S.vsets!==S.vorrat)h+=warn(`Dein Vorrat hat sich seit den Vorschlägen geändert.<button class="ib" id="wAlt">Offene Tage neu vorschlagen</button>`);
 if(Sync.an()&&c.length&&leer.length&&!job)h+=`<button class="ib acc w" id="wGen" style="margin-top:10px">${ic('n')}<span>${leer.length===c.length?'Gerichte für die Woche vorschlagen':'Vorschläge für '+leer.join(', ')+' holen'}</span></button>`;
 h+=`<h3 class="g">Abendessen</h3><div class="box">`+K.map((k,i)=>{const d=picked(k),a=S.ab[k],dt=datum(i);
  const t=a==='r'?(resteOk(k)?'<b class="mu">Reste vom Vortag</b>':'<b class="mu">Reste</b><small class="au">Am Vortag wird nichts gekocht</small>'):a==='w'?'<b class="mu">Auswärts, nichts kochen</b>':d?`<b>${esc(d.n)}</b><small>${esc(knapp(d,k))}${portionen(k)!==2?' · für\u00a0'+portionen(k):''}</small>${(P.tag[k]||[]).length?`<small class="vo">${esc(vzeile(P.tag[k]))}</small>`:''}`:S.sets[k]?'<b class="mu">Noch wählen</b><small>5 Vorschläge bereit</small>':'<b class="mu">Noch keine Vorschläge</b>';
  return`<button class="li dy${d||a!=='k'?' on':''}" data-d="${k}"><span class="dl"><b>${k}</b><small>${dt.getDate()}.${dt.getMonth()+1}.</small></span><span class="t">${t}</span>${ic('r')}</button>`}).join('')+'</div>';
 h+=`<h3 class="g">Frühstück und Mittag</h3><div class="box">${S.pers.map((p,i)=>{const m=mplan(p,i),w=Object.values(m),mt=[...new Set(w)].map(x=>w.filter(y=>y===x).length+'×\u00a0'+x).join(', ');return`<button class="li dy" data-pe="${i}"><span class="dl"><b>${esc(pname(i)[0].toUpperCase())}</b></span><span class="t"><b>${esc(pname(i))}</b><small>Früh: ${esc(p.fr.filter(x=>geht(p,x)).join(', ')||'noch offen')}</small><small>Mittag: ${esc(mt||'noch offen')}</small></span>${ic('r')}</button>`}).join('')}</div></div>`;
 V.Woche.innerHTML=h;
 $$('[data-d]',V.Woche).forEach(b=>b.onclick=()=>shTag(b.dataset.d));
 const q=(id,f)=>{const e=$(id,V.Woche);if(e)e.onclick=f};q('#wCon',shSync);q('#wPr',shPrefs);q('#wGen',()=>kiWoche(leer));q('#wVo',()=>go('Vorrat'));q('#wAlt',()=>kiWoche(alt));$$('[data-pe]',V.Woche).forEach(b=>b.onclick=()=>shEssen(+b.dataset.pe))}

function shTag(k){const i=K.indexOf(k);
 const html=()=>{const a=S.ab[k],l=S.sets[k]||[],own=S.own[k],pk=S.pick[k];
  let h=seg([['k','Kochen'],['r','Reste'],['w','Auswärts']],a);
  if(a==='r')return h+`<p class="hint" style="margin-top:12px">${resteOk(k)?'Am '+WDL[K[i-1]]+' wird die doppelte Menge gekocht.':i>0?'Am '+WDL[K[i-1]]+' wird nichts gekocht, es bleiben also keine Reste. Wähle lieber Kochen.':'Am ersten Tag gibt es keinen Vortag. Wähle lieber Kochen.'}</p>`;
  if(a==='w')return h+'<p class="hint" style="margin-top:12px">Für diesen Abend wird nichts eingekauft.</p>';
  if(job&&(job.tag===k||job.art==='woche'))h+='<div style="margin-top:12px">'+kiBox()+'</div>';
  const row=(d,n)=>`<div class="li row${pk===n?' on sel':''}"><button class="pk" data-p="${n}" aria-pressed="${pk===n}"><span class="ck">${ic('c')}</span><span class="t"><b>${esc(d.n)}</b><span>${tags(d,k)}</span>${d.hinweis?`<small>${esc(d.hinweis)}</small>`:''}</span></button><button class="star${isFav(d.n)?' on':''}" data-f="${n}" aria-label="${isFav(d.n)?'Aus Favoriten entfernen':'Als Favorit merken'}">${ic('s')}</button></div>`;
  h+=l.length||own?`<div class="box" style="margin-top:12px">${l.map(row).join('')}${own?row(own,5):''}</div>`:`<div class="empty"><b>Noch keine Vorschläge</b>Hol dir 5 Gerichte oder schreib unten deine eigene Idee.</div>`;
  const d=picked(k);
  h+=`<div class="btns${d||S.favs.length?'':' eins'}"><button class="ib" id="tNeu"${job?' disabled':''}>${ic('n')}<span>${l.length?'Neue Vorschläge':'Vorschläge holen'}</span></button>${d?ext(ck(d.n),ic('e')+'<span>Chefkoch</span>'):S.favs.length?'<button class="ib" id="tFav">'+ic('s')+'<span>Favorit nehmen</span></button>':''}</div>`;
  h+=`<label class="f" for="tIdee">Eigene Idee</label><div style="display:flex;gap:8px"><input id="tIdee" maxlength="300" autocomplete="off" placeholder="z. B. Pizza mit Thunfisch" value="${esc(S.ideas[k]||'')}"><button class="ib acc" id="tFind"${job?' disabled':''}>Finden</button></div>`;
  if(portionen(k)!==2)h+='<p class="hint" style="margin-top:10px">'+portionen(k)+' Portionen: '+[doubled(k)?'2 als Reste für den nächsten Abend':'',mittagRest(k)?mittagRest(k)+' fürs Mittagessen am nächsten Tag':''].filter(Boolean).join(', ')+'.</p>';
  return h};
 const init=el=>{$$('.seg button',el).forEach(b=>b.onclick=()=>{S.ab[k]=b.dataset.s;save();redrawSheet(html(),init);draw()});
  $$('[data-p]',el).forEach(b=>b.onclick=()=>{const n=+b.dataset.p;S.pick[k]===n?delete S.pick[k]:S.pick[k]=n;save();redrawSheet(html(),init);draw();if(S.pick[k]===n)pop(`[data-p="${n}"] .ck`)});
  $$('[data-f]',el).forEach(b=>b.onclick=()=>{const n=+b.dataset.f,d=n===5?S.own[k]:S.sets[k][n];favUm(d);redrawSheet(html(),init);if(isFav(d.n))pop(`[data-f="${n}"] svg`)});
  const n=$('#tNeu',el);if(n)n.onclick=()=>kiTag(k);const f=$('#tFav',el);if(f)f.onclick=()=>shFavWahl(k);
  const inp=$('#tIdee',el);if(inp){inp.oninput=()=>{S.ideas[k]=inp.value;LS.set('state',S)};inp.onchange=()=>save();inp.onkeydown=e=>{if(e.key==='Enter')$('#tFind',el).click()}}
  const fi=$('#tFind',el);if(fi)fi.onclick=()=>{const t=inp.value.trim();if(!t){inp.focus();toast('Schreib zuerst eine Idee hinein');return}S.ideas[k]=t;save();kiIdee(k)}};
 openSheet(WDL[k]+', '+datum(i).getDate()+'.'+(datum(i).getMonth()+1)+'.',html(),init,'Abendessen');sheet.kiTag=k;sheet.kiRedraw=()=>redrawSheet(html(),init)}
const pop=q=>{const e=sheet&&$(q,sheet);if(e)e.classList.add('pop')};
function favUm(d){if(!d)return;const i=S.favs.findIndex(f=>f.n===d.n);if(i>=0){S.favs.splice(i,1);toast('Aus Favoriten entfernt')}else{const r=S.res&&S.res.rezepte.find(r=>r.name===d.n);S.favs.unshift({...d,own:undefined,at:Date.now(),...(r?{rez:{zutaten:r.zutaten,schritte:r.schritte,po:r.portionen}}:{})});toast('Als Favorit gemerkt')}S=cleanS(S);save();draw()}
function shFavWahl(k){openSheet('Favorit für '+WDL[k],`<div class="box">${S.favs.map((f,i)=>!erlaubt(f)?'':`<button class="li" data-i="${i}"><span class="t"><b>${esc(f.n)}</b><small>${esc(kurz({...f,s:''}))}</small></span>${ic('r')}</button>`).join('')}</div>`,el=>$$('[data-i]',el).forEach(b=>b.onclick=()=>{const f=S.favs[+b.dataset.i];S.own[k]={...f,own:true,s:frist(K[/Pilz|Champignon|Spinat/i.test(f.n)?3:6],f),vu:vuAus(f),po:f.rez&&f.rez.zutaten?(f.rez.po>2?4:2):f.po};delete S.own[k].rez;S.pick[k]=5;save();draw();shTag(k)}))}
/* ---------- Essensregeln, Frühstück und Mittag je Person ---------- */
const regelKurz=p=>{const n=[...p.nein,...p.vertr,p.txt.trim()].filter(Boolean);return n.length?'Ohne '+n.join(', '):''};
const neinChips=(l,sel,a)=>`<div class="chips">${l.map(t=>`<button class="chip${sel.includes(t)?' no':''}" ${a}="${esc(t)}" aria-pressed="${sel.includes(t)}">${esc(t)}</button>`).join('')}</div>`;
const segF=(t,a,o,v)=>`<label class="f">${t}</label><div class="seg" role="group" aria-label="${t}">${o.map(([k,n])=>`<button data-${a}="${k}" aria-pressed="${k===v}">${n}</button>`).join('')}</div>`;
const eigen=(a,ph)=>`<div class="eig"><input data-ei="${a}" maxlength="60" autocomplete="off" enterkeyhint="done" aria-label="${ph}" placeholder="${ph}"><button class="ib sq" data-ea="${a}" aria-label="Hinzufügen">${ic('p')}</button></div>`;
const B={ /* Bausteine: [Inhalt, Verhalten]. neu() zeichnet das Blatt neu */
 regeln:i=>{const p=S.pers[i];return[`<label class="f" for="pNa" style="margin-top:0">Name</label><input id="pNa" maxlength="20" autocomplete="off" placeholder="Vorname" value="${esc(p.n)}">
  <label class="f">Isst nicht</label>${neinChips(Object.keys(NEIN),p.nein,'data-ne')}
  <label class="f">Verträgt nicht</label>${neinChips(Object.keys(VERTR),p.vertr,'data-ve')}
  <label class="f" for="pTx">Sonst noch nicht, durch Komma getrennt</label><input id="pTx" maxlength="200" autocomplete="off" placeholder="z. B. Koriander, Oliven" value="${esc(p.txt)}">
  <p class="hint" style="margin-top:8px">Abends gilt das für euch beide, morgens und mittags nur für diese Person.</p>`,
  (el,neu)=>{const n=$('#pNa',el),x=$('#pTx',el);n.oninput=()=>{S.pers[i].n=n.value.trim();LS.set('state',S)};x.oninput=()=>{S.pers[i].txt=x.value;LS.set('state',S)};n.onchange=x.onchange=()=>save();
   for(const[a,k]of[['ne','nein'],['ve','vertr']])$$(`[data-${a}]`,el).forEach(b=>b.onclick=()=>{toggle(S.pers[i][k],b.getAttribute('data-'+a));save();neu()})}]},
 essen:i=>{const p=S.pers[i],m=mplan(p,i),uni=(...l)=>[...new Set(l.flat())].filter(x=>geht(p,x));return[`<label class="f" style="margin-top:0">Frühstück Mo–Fr</label>${chips(uni(Object.keys(FR),p.eigF,p.fr),p.fr,'data-fr')}${eigen('eigF','Eigenes, z. B. Porridge')}
  ${p.fr.includes('Obst')?`<label class="f">Welches Obst?</label>${chips(uni(obstL(),p.obst),p.obst,'data-ob')}`:''}
  <label class="f" for="pFt">Genauer zum Frühstück</label><input id="pFt" maxlength="200" autocomplete="off" placeholder="z. B. doppelte Menge Joghurt" value="${esc(p.ft)}">
  <label class="f">Mittag an diesen Tagen</label><div class="seg tage" role="group" aria-label="Mittag an diesen Tagen">${MOFR.map(d=>`<button data-mt="${d}" aria-label="${WDL[d]}" aria-pressed="${p.mtage.includes(d)}">${d}</button>`).join('')}</div>
  ${p.mtage.length?`<label class="f">Was gibt es mittags?</label>${chips(uni(mittagL(),RESTE,p.eigM,p.mittag),p.mittag,'data-mi')}${eigen('eigM','Eigenes, z. B. Kantine')}
  ${Object.keys(m).length?`<div class="box" style="margin-top:12px">${Object.keys(m).map(k=>`<div class="kv"><span>${WDL[k]}</span><b>${esc(m[k])}</b></div>`).join('')}</div>${new Set(Object.values(m)).size>1?`<button class="ib w" id="pDr" style="margin-top:8px">${ic('n')}<span>Anders verteilen</span></button>`:''}`:''}${p.mittag.includes(RESTE)?'<p class="hint" style="margin-top:8px">Für Reste kocht ihr am Vorabend eine Portion mehr.</p>':''}`:''}
  ${S.koch.wf?`<label class="f">Belag am Wochenende</label>${chips(uni(belagL(),p.belag),p.belag,'data-be')}`:''}`,
  (el,neu)=>{for(const[a,k]of[['fr','fr'],['ob','obst'],['mi','mittag'],['be','belag'],['mt','mtage']])$$(`[data-${a}]`,el).forEach(b=>b.onclick=()=>{toggle(S.pers[i][k],b.getAttribute('data-'+a));S=cleanS(S);save();neu()});
   const dr=$('#pDr',el);if(dr)dr.onclick=()=>{const q=S.pers[i];q.dreh=(q.dreh+1)%q.mittag.length;save();neu()};
   const f=$('#pFt',el);f.oninput=()=>{S.pers[i].ft=f.value;LS.set('state',S)};f.onchange=()=>save();
   $$('[data-ea]',el).forEach(b=>{const k=b.dataset.ea,n=$(`[data-ei=${k}]`,el),zu=k==='eigF'?'fr':'mittag';b.onclick=()=>{const t=n.value.trim(),q=S.pers[i];if(!t){n.focus();return}if(!geht(q,t)){toast('Das passt nicht zu den Essensregeln von '+pname(i));return}if(!q[k].includes(t))q[k].push(t);if(!q[zu].includes(t))q[zu].push(t);S=cleanS(S);save();neu()};n.onkeydown=e=>{if(e.key==='Enter')b.click()}})}]},
 koch:()=>{const c=S.koch;return[`${segF('Kochzeit Mo–Fr höchstens','wo',[[20,'20 Min'],[30,'30 Min'],[45,'45 Min']],c.wo)}${segF('Kochzeit am Wochenende höchstens','we',[[30,'30 Min'],[60,'60 Min'],[90,'90 Min']],c.we)}${segF('Protein pro Portion','pr',[[0,'Egal'],[20,'Ab 20 g'],[30,'Ab 30 g']],c.prot)}
  <label class="f">Was ist euch wichtig?</label><div class="chips">${[['gem','Viel Gemüse'],['tk','Fisch Mo–Fr nur TK'],['wf','Wochenende zusammen Brötchen']].filter(x=>x[0]!=='tk'||arten().includes('F')).map(([k,t])=>`<button class="chip" data-ko="${k}" aria-pressed="${c[k]}">${t}</button>`).join('')}</div>
  <label class="f">Küchengeräte</label>${chips(GERAETE,c.ger,'data-ge')}`,
  (el,neu)=>{for(const[a,k]of[['wo','wo'],['we','we'],['pr','prot']])$$(`[data-${a}]`,el).forEach(b=>b.onclick=()=>{S.koch[k]=+b.getAttribute('data-'+a);save();neu()});
   $$('[data-ko]',el).forEach(b=>b.onclick=()=>{S.koch[b.dataset.ko]=!S.koch[b.dataset.ko];save();neu()});$$('[data-ge]',el).forEach(b=>b.onclick=()=>{toggle(S.koch.ger,b.dataset.ge);save();neu()})}]}};
function blatt(t,f,sub){const auf=()=>f()[0],init=el=>f()[1](el,()=>redrawSheet(auf(),init));openSheet(t,auf(),init,sub);sheet.kiRedraw=()=>redrawSheet(auf(),init)}
const shRegeln=i=>blatt(pname(i),()=>B.regeln(i),'Essensregeln'),shEssen=i=>S.koch.done?blatt(pname(i),()=>B.essen(i),'Frühstück und Mittag'):shFrage(0),shKoch=()=>blatt('Gemeinsam kochen',B.koch);
/* Abfrage am Anfang: fünf kurze Schritte, jeder Tipp ist sofort gespeichert */
const FRAGE=[['Wer isst mit?',()=>B.regeln(0),'Erste Person'],[()=>'Was isst '+pname(0)+'?',()=>B.essen(0),'Morgens und mittags'],['Und wer noch?',()=>B.regeln(1),'Zweite Person'],[()=>'Was isst '+pname(1)+'?',()=>B.essen(1),'Morgens und mittags'],['Gemeinsam kochen',B.koch,'Abends für euch beide']];
function shFrage(n){if(!S.koch.done&&!S.pers[0].n&&!S.pers[1].n&&H&&H.personen.length===2){S.pers=S.pers.map((p,i)=>{const v=H.personen[i];return cleanPers({...v,...Object.fromEntries(['mittag','obst','belag'].filter(k=>p[k].length&&!v[k].length).map(k=>[k,p[k]]))})});S.koch=cleanKoch({...S.koch,wo:30,we:90,prot:30,gem:true,tk:true,ger:GERAETE.filter(g=>H.geraete.includes(g))});save()}
 const[t,f,sub]=FRAGE[n],ti=typeof t==='function'?t():t,ende=n===FRAGE.length-1;
 const auf=()=>`<div class="schr" role="img" aria-label="Schritt ${n+1} von ${FRAGE.length}">${FRAGE.map((x,i)=>`<i${i<=n?' class="on"':''}></i>`).join('')}</div>${f()[0]}<div class="wnav">${n?'<button class="ib" id="fZ">Zurück</button>':''}<button class="ib acc" id="fW">${ende?'Fertig':'Weiter'}</button></div>`;
 const init=el=>{f()[1](el,()=>redrawSheet(auf(),init));const z=$('#fZ',el);if(z)z.onclick=()=>shFrage(n-1);
  $('#fW',el).onclick=()=>{if(n%2===0&&!ende&&!S.pers[n/2].n){const e=$('#pNa',el);e.focus();toast('Trag zuerst einen Namen ein');return}
   if(!ende)return shFrage(n+1);S.koch.done=true;save();closeSheet();toast('Gespeichert. Damit wird ab jetzt geplant.')}};
 $('#toast').classList.remove('on');
 if(sheet&&sheet.frage){$('.hd h2',sheet).innerHTML=`${esc(ti)}<small>${esc(sub)}</small>`;$('.pn',sheet).setAttribute('aria-label',ti);redrawSheet(auf(),init);$('.pn',sheet).scrollTop=0}else{openSheet(ti,auf(),init,sub);sheet.frage=true}
 sheet.kiRedraw=()=>redrawSheet(auf(),init)}
const frageBox=()=>S.koch.done?'':warn('Wer von euch isst was? Einmal beantworten, danach richten sich alle Vorschläge und die Liste danach.<button class="ib" data-frage>Essensregeln festlegen</button>');

/* ---------- Vorrat ---------- */
function dVorrat(){const P=plan(),it=P.it,GR=grund(),fest=new Set(GR.flatMap(g=>g[1].flatMap(x=>x[1]))),gz=[...new Set([...gzAll(),...S.fehlt.filter(x=>!fest.has(x))])],leer=cookDays().filter(k=>!S.sets[k]);
 const grp=(name,subs)=>{const all=subs.flatMap(x=>x[1]),n=all.filter(x=>S.fehlt.includes(x)).length;
  return`<details${LS.get('auf_'+name,name==='Küche')?' open':''} data-g="${esc(name)}"><summary>${esc(name)}<small>${n?n+(n===1?' fehlt':' fehlen'):'alles da'}</small></summary><div>${subs.map(([s,l])=>(subs.length>1?`<p class="sub">${esc(s)}</p>`:'')+chips(l,S.fehlt,'data-fe','fe')).join('')}</div></details>`};
 V.Vorrat.innerHTML=`<div class="in">${altBox()}${frageBox()}<h3 class="g" style="margin-top:4px">Was ist noch da?</h3><div class="box pad"><label class="f" for="vV" style="margin-top:0">Reste und Vorräte, durch Komma getrennt</label><textarea id="vV" maxlength="2000" placeholder="z. B. 500 g Nudeln, 2 Paprika, Camembert. Oder: nichts">${esc(S.vorrat)}</textarea>
  <p class="hint" style="margin-top:8px">Mit Menge rechnet die App mit: Verbrauchtes kommt fürs nächste Gericht auf die Liste.</p></div>
  ${it.length?`<div class="box">${it.map(v=>{const w=K.flatMap(k=>(P.tag[k]||[]).filter(x=>x.v===v).map(x=>k+(v.m?': '+nurM(x.soll,v):''))),r=v.rest>0.001;return`<div class="kv"><b style="text-align:left">${esc(mng(v.m,v))}${w.length?`<small style="display:block;color:var(--mute);font-weight:400">${esc(w.join(', '))}</small>`:''}</b><span${r?'':' style="color:var(--gold)"'}>${r?(v.m?esc(nurM(v.rest,v))+' frei':'frei'):'aufgebraucht'}</span></div>`}).join('')}</div>`:''}
  <h3 class="g">Grundvorrat<span>Tippe an, was fehlt</span></h3>
  ${grp('Küche',GR[0][1])}${gz.length?grp('Für eure Gerichte',[['',gz]]):''}${grp('Haushalt',GR[1][1])}${grp('Drogerie',GR[2][1])}
  <h3 class="g">Sonst noch kaufen</h3><div class="box pad"><textarea id="vE" maxlength="1000" placeholder="z. B. Seife, Batterien">${esc(S.extra)}</textarea></div>${leer.length&&!job?`<button class="ib acc w" id="vGen" style="margin-top:16px">${ic('n')}<span>Weiter: Gerichte vorschlagen</span></button>`:`<button class="ib w" id="vWo" style="margin-top:16px"><span>Weiter zur Woche</span></button>`}</div>`;
 const G=$('#vGen'),W=$('#vWo');if(G)G.onclick=()=>{if(!S.vorrat.trim()){S.vorrat='nichts';save()}go('Woche');kiWoche(leer)};if(W)W.onclick=()=>go('Woche');
 $$('[data-fe]',V.Vorrat).forEach(b=>b.onclick=()=>{toggle(S.fehlt,b.dataset.fe);b.setAttribute('aria-pressed',S.fehlt.includes(b.dataset.fe));save();const d=b.closest('details'),all=$$('[data-fe]',d).map(x=>x.dataset.fe),n=all.filter(x=>S.fehlt.includes(x)).length;$('summary small',d).textContent=n?n+(n===1?' fehlt':' fehlen'):'alles da'});
 $$('details[data-g]',V.Vorrat).forEach(d=>d.ontoggle=()=>LS.set('auf_'+d.dataset.g,d.open));
 const v=$('#vV'),e=$('#vE');v.oninput=()=>{S.vorrat=v.value;LS.set('state',S)};v.onchange=()=>{save();setTimeout(()=>{const a=document.activeElement;if(tab==='Vorrat'&&!sheet&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))draw()},350)}; /* erst nach dem Tipp neu zeichnen, sonst geht er verloren */e.oninput=()=>{S.extra=e.value;LS.set('state',S)};e.onchange=()=>save()}

/* ---------- Rezepte ---------- */
function dRez(){const r=S.res;let h='<div class="in">'+(job&&job.art==='liste'?kiBox():'');
 if(!r||!r.rezepte.length)h+=`<div class="empty" style="margin-top:20px"><b>Noch keine Rezepte</b>Wähle die Abendessen und tippe unten auf den Einkaufswagen. Dann kommen Liste, Rezepte und Kosten.</div>`;
 else{const ak=r.key===listKey();if(!ak)h+=warn('Seit dieser Liste hat sich die Woche geändert. Tipp auf den Einkaufswagen, um sie neu zu erstellen.');
  if(r.kosten.gesamt)h+=`<h3 class="g"${ak?' style="margin-top:4px"':''}>Kosten, grob geschätzt</h3><div class="box">${['Aldi','Kaufland'].filter(x=>r.kosten[x]).map(x=>`<div class="kv"><span>${x}</span><b class="num">${esc(r.kosten[x])}</b></div>`).join('')}<div class="kv sum"><span>Gesamt</span><b class="num">${esc(r.kosten.gesamt)}</b></div></div>${r.kosten.hinweis?`<p class="hint" style="margin:8px 4px 0">${esc(r.kosten.hinweis)}</p>`:''}`;
  h+='<h3 class="g">Rezepte</h3>'+r.rezepte.map((x,i)=>`<details data-r="${i}"><summary><span style="flex:1">${esc(x.tag)} · ${esc(x.name)}</span><small>${x.min?x.min+' Min':''}</small></summary><div>
   <p class="hint" style="color:var(--ink)">${x.portionen} Portionen${x.p?' · '+x.p+' g Protein':''}${x.bis&&x.bis!==x.tag?(K.indexOf(x.bis)>K.indexOf(x.tag)?' · spätestens ':' · Zutaten frisch nur bis ')+esc(dlabel(Math.max(K.indexOf(x.bis),0))):''}</p><p class="hint" style="margin-top:8px">${esc(x.zutaten)}</p><ol class="st" style="margin-top:10px">${x.schritte.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
   <div class="btns"><button class="ib" data-fr="${i}">${ic('s')}<span>${isFav(x.name)?'Favorit ✓':'Favorit'}</span></button>${ext(ck(x.name),ic('e')+'<span>Chefkoch</span>')}</div></div></details>`).join('');
  if(r.haltbarkeit.length)h+=`<details><summary>Haltbarkeit</summary><div><ul class="bul">${r.haltbarkeit.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></details>`;
  h+=`<button class="ib w" id="rPdf" style="margin-top:16px">${ic('d')}<span>Liste und Rezepte als PDF</span></button>`}
 h+=`<h3 class="g">Favoriten<span>${S.favs.length}</span></h3>`+(S.favs.length?`<div class="box">${S.favs.map((f,i)=>`<button class="li" data-fv="${i}"><span class="t"><b>${esc(f.n)}</b><small>${esc(kurz({...f,s:''}))}</small></span>${ic('r')}</button>`).join('')}</div>`:`<p class="hint" style="margin:0 4px">Tipp bei einem Gericht auf den Stern. Favoriten bleiben auch in der nächsten Woche, und die Vorschläge lernen daraus.</p>`);
 V.Rezepte.innerHTML=h+'</div>';
 $$('[data-fr]',V.Rezepte).forEach(b=>b.onclick=()=>{const x=r.rezepte[+b.dataset.fr],d=Object.values(S.sets).flat().concat(Object.values(S.own)).find(d=>d.n===x.name)||{n:x.name,t:'V',min:x.min,p:x.p};favUm({...d,rez:{zutaten:x.zutaten,schritte:x.schritte,po:x.portionen}})});
 $$('[data-fv]',V.Rezepte).forEach(b=>b.onclick=()=>shFav(+b.dataset.fv));
 const p=$('#rPdf');if(p)p.onclick=pdf}
function shFav(i){const f=S.favs[i];if(!f)return;openSheet(f.n,`<div>${tags({...f,s:''})}</div>${f.rez?`<p class="hint" style="margin-top:12px">${esc(f.rez.zutaten)}</p><ol class="st" style="margin-top:10px">${f.rez.schritte.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:'<p class="hint" style="margin-top:12px">Das Rezept kommt dazu, sobald das Gericht einmal in einer Einkaufsliste war.</p>'}
 <div class="btns">${ext(ck(f.n),ic('e')+'<span>Chefkoch</span>')}<button class="ib red hold" id="fX"><span>Halten: Entfernen</span></button></div>`,el=>hold($('#fX',el),()=>{closeSheet();undo('Favorit entfernt',()=>S.favs.splice(i,1))}))}

/* ---------- Optionen ---------- */
function dOpt(){const p=Object.values(S.prefs.p),st=Sync.stand();
 V.Opt.innerHTML=`<div class="in"><p style="margin:6px 4px 0"><span class="sync ${st.cls}" id="oSync"><i></i><span>${esc(st.txt)}</span></span></p>
 <h3 class="g">Diese Woche</h3><div class="box">
  <button class="li" id="o1"><span class="t"><b>Woche beginnt</b><small>${esc(WDL[K[0]])}, ${datum(0).toLocaleDateString('de-DE')}${S.skipSa?' · Frühstück am ersten Tag entfällt':''}</small></span>${ic('r')}</button>
  <button class="li" id="o2"><span class="t"><b>Wünsche für die Vorschläge</b><small>${esc(S.wunsch||'Keine')}</small></span>${ic('r')}</button></div>
 <h3 class="g">Essensregeln</h3><div class="box">
  ${S.pers.map((x,i)=>`<button class="li" data-re="${i}"><span class="t"><b>${esc(pname(i))}</b><small>${esc(regelKurz(x)||(S.koch.done?'Isst alles':'Noch nicht ausgefüllt'))}</small></span>${ic('r')}</button>`).join('')}
  <button class="li" id="o4"><span class="t"><b>Gemeinsam kochen</b><small>${esc(`Mo–Fr bis ${S.koch.wo} Min, Wochenende bis ${S.koch.we} Min · ${S.koch.ger.join(', ')}`)}</small></span>${ic('r')}</button>
  <button class="li" id="o3"><span class="t"><b>Vorlieben</b><small>${p.filter(x=>x>0).length} mögt ihr, ${p.filter(x=>x<0).length} lieber nicht${S.prefs.notes?' · '+esc(S.prefs.notes):''}</small></span>${ic('r')}</button></div>
 <h3 class="g">Erinnerungen</h3><div class="box"><button class="li" id="o5"><span class="t"><b>Kurzbefehl „${SCN}“</b><small>Schreibt die Liste in „Gemeinsam Einkaufen“</small></span>${ic('r')}</button></div>
 <h3 class="g">Daten</h3><div class="box"><button class="li" id="o6"><span class="t"><b>Verbindung zu GitHub</b><small>${Sync.an()?esc(Sync.cfg().repo):'Für KI-Vorschläge und Abgleich nötig'}</small></span>${ic('r')}</button></div>
 <details><summary>Datensicherung und Technik</summary><div><div class="btns" style="margin-top:0"><button class="ib" id="o7">Sicherung kopieren</button><button class="ib" id="o8">Sicherung einfügen</button></div>
 <p class="hint" style="margin-top:12px">Vorschläge, Rezepte, Mengen und Preise schreibt eine KI (ChatGPT, gpt-6-luna) und können falsch sein. Die App legt dafür einen Auftrag in deinem privaten Repository ab, eine GitHub Action holt die Antwort. Dein OpenAI-Schlüssel liegt dort als Secret, die App sieht ihn nie.</p></div></details>
 <button class="ib red w hold" id="o9" style="margin-top:22px"><span>Halten: Neue Woche starten</span></button>
 <p class="hint" style="margin:8px 4px 0">Löscht Auswahl, Vorrat und Liste. Essensregeln, Frühstück, Mittag, Vorlieben und Favoriten bleiben.</p></div>`;
 $$('[data-re]',V.Opt).forEach(b=>b.onclick=()=>shRegeln(+b.dataset.re));$('#o4').onclick=shKoch;$('#o1').onclick=shStart;$('#o2').onclick=shWunsch;$('#o3').onclick=shPrefs;$('#o5').onclick=shKurz;$('#o6').onclick=shSync;
 $('#o7').onclick=async()=>{const t=JSON.stringify(S);try{await navigator.clipboard.writeText(t);toast('Sicherung kopiert. In Notizen einfügen und aufheben.')}catch(e){openSheet('Sicherung',`<p class="hint">Text markieren und kopieren.</p><textarea class="sel" id="bT" readonly style="min-height:180px;margin-top:8px">${esc(t)}</textarea>`,()=>$('#bT').select())}};
 $('#o8').onclick=()=>openSheet('Sicherung einfügen',`<label class="f" for="bI" style="margin-top:0">Kopierten Text hier einfügen</label><textarea id="bI" style="min-height:140px"></textarea><p class="hint" style="margin-top:8px">Ersetzt alles auf diesem Gerät.</p><button class="ib w hold" id="bO" style="margin-top:12px"><span>Halten: Übernehmen</span></button>`,()=>{hold($('#bO'),()=>{let j;try{j=JSON.parse($('#bI').value)}catch(e){}if(!j||typeof j!=='object'||!j.start){toast('Das ist keine Sicherung dieser App');return}closeSheet();undo('Sicherung geladen',()=>{S=cleanS(j)})})});
 hold($('#o9'),neueWoche)}
function neueWoche(){undo('Neue Woche gestartet',()=>{S=cleanS({wid:Date.now(),prefs:S.prefs,favs:S.favs,pers:S.pers,koch:S.koch})});go('Vorrat')}
const vorbei=()=>iso(datum(6))<iso(new Date());
const altBox=()=>vorbei()?warn('Diese Woche ist vorbei. Vorlieben und Favoriten bleiben. <button class="ib" data-nw>Neue Woche starten</button>'):'';
function shStart(){const n=new Date();let h='<div class="chips">';for(let i=0;i<8;i++){const d=new Date(n);d.setDate(n.getDate()+i);const v=iso(d);h+=`<button class="chip" data-v="${v}" aria-pressed="${S.start===v}">${i===0?'Heute':i===1?'Morgen':WD[d.getDay()]} ${d.getDate()}.${d.getMonth()+1}.</button>`}
 openSheet('Woche beginnt am',h+`</div><label class="f" for="sD">Anderes Datum</label><input type="date" id="sD" value="${esc(S.start)}"><p class="hint" style="margin-top:10px">Am ersten Tag ist der Großeinkauf. Die Abende bleiben den Wochentagen zugeordnet.</p>`,el=>{
  const set=v=>{if(!okIso(v)||v===S.start)return;const vor=[...K];S.start=v;const n=new Date();S.skipSa=v===iso(n)&&n.getHours()>=11;setK();
   for(const d of Object.values(S.sets).flat().concat(Object.values(S.own)))if(d.s)d.s=K[vor.indexOf(d.s)]; /* Haltbarkeit zählt ab dem Einkaufstag */
   save();draw();closeSheet();toast('Woche beginnt am '+dlabel(0))};
  $$('[data-v]',el).forEach(b=>b.onclick=()=>set(b.dataset.v));$('#sD',el).onchange=e=>set(e.target.value)})}
function shWunsch(){openSheet('Wünsche für die Vorschläge',`<label class="f" for="wW" style="margin-top:0">Gilt nur für diese Woche</label><input id="wW" maxlength="500" autocomplete="off" placeholder="z. B. mal wieder Lachs, einmal Suppe" value="${esc(S.wunsch)}"><button class="ib acc w" id="wO" style="margin-top:12px">Übernehmen</button>`,el=>{$('#wO',el).onclick=()=>{S.wunsch=$('#wW',el).value.trim();save();draw();closeSheet()}})}
function shPrefs(){const html=()=>`<p class="hint">Einmal tippen: mögt ihr. Zweimal: lieber nicht. Dreimal: egal.</p>${PREFS.map(([g,l])=>[g,l.filter(alleGeht)]).filter(x=>x[1].length).map(([g,l])=>`<label class="f">${g}</label><div class="chips">${l.map(t=>{const v=S.prefs.p[t]||0;return`<button class="chip${v<0?' no':''}" data-t="${esc(t)}" aria-pressed="${v>0}">${esc(t)}</button>`}).join('')}</div>`).join('')}
 <label class="f" for="pN">Sonst noch was?</label><input id="pN" maxlength="300" autocomplete="off" placeholder="z. B. lieber Ofengerichte, kein Koriander" value="${esc(S.prefs.notes)}"><button class="ib acc w" id="pO" style="margin-top:14px">Fertig</button>`;
 openSheet('Vorlieben',html(),el=>{$$('[data-t]',el).forEach(b=>b.onclick=()=>{const t=b.dataset.t,v=S.prefs.p[t]||0,n=v===0?1:v===1?-1:0;n?S.prefs.p[t]=n:delete S.prefs.p[t];b.setAttribute('aria-pressed',n>0);b.classList.toggle('no',n<0);save()});
  const pn=$('#pN',el);pn.oninput=()=>{S.prefs.notes=pn.value;LS.set('state',S)};pn.onchange=()=>save();
  $('#pO',el).onclick=()=>{S.prefs.notes=$('#pN',el).value.trim();S.prefs.done=true;save();draw();closeSheet()}})}
function shKurz(){openSheet('Kurzbefehl einrichten',`<p class="hint">Einmal in der Shortcuts-App anlegen. Danach schreibt die App jede Liste mit einem Tipp in deine Erinnerungen.</p>
 <ol class="st" style="margin-top:10px"><li>Shortcuts öffnen, oben auf <b>+</b>, Name: <b>${SCN}</b></li><li>Aktion <b>Get Clipboard</b></li><li><b>Split Text</b> by <b>New Lines</b></li><li><b>Repeat with Each</b>, darin:</li><li><b>Split Text</b> (Repeat Item) by <b>Custom</b>, als Zeichen <b>|</b> eintippen</li><li><b>Get Item from List</b>: First Item, dann noch einmal mit Last Item</li><li><b>Add New Reminder</b>: Titel = First Item, List = <b>Gemeinsam Einkaufen</b>, unter Show More: Notes = Last Item</li></ol>
 <p class="hint" style="margin-top:10px">Hast du den Kurzbefehl schon von der alten Version, passt er weiter.</p>`)}
function shSync(){const c=Sync.cfg();openSheet('Verbindung zu GitHub',`<p><span class="sync ${Sync.stand().cls}" id="oSync"><i></i><span>${esc(Sync.stand().txt)}</span></span></p>
 <p class="hint" style="margin-top:8px">Dein Stand und die KI-Aufträge landen in deinem privaten Repository. Den Schlüssel gibst du auf jedem Gerät einmal ein. Er bleibt dort.</p>
 <label class="f" for="ghUser">GitHub-Benutzer</label><input id="ghUser" maxlength="39" autocomplete="off" autocapitalize="off" value="${esc(c.user||'BenediktCohaupt')}">
 <label class="f" for="ghRepo">Daten-Repository</label><input id="ghRepo" maxlength="100" autocomplete="off" autocapitalize="off" value="${esc(c.repo||'wocheneinkauf-daten')}">
 <label class="f" for="ghTok">Zugangsschlüssel (beginnt mit github_pat_)</label><input id="ghTok" type="password" maxlength="255" autocomplete="off" placeholder="${Sync.an()?'Gespeichert':'github_pat_…'}">
 <div class="err" id="ghErr" role="alert"></div><button class="ib acc w" id="ghGo" style="margin-top:12px">${Sync.an()?'Neu verbinden':'Verbinden'}</button>
 ${Sync.an()?'<div class="btns"><button class="ib" id="ghNow">Jetzt abgleichen</button><button class="ib" id="ghOff">Trennen</button></div>':''}
 <details><summary>1. Zugangsschlüssel für GitHub</summary><div>${ext('https://github.com/settings/personal-access-tokens/new','GitHub öffnen','ib w')}<ul class="bul" style="margin-top:8px"><li>Token name: wocheneinkauf</li><li>Expiration: zum Beispiel ein Jahr</li><li>Repository access: Only select repositories, dann wocheneinkauf-daten</li><li>Permissions: Contents auf Read and write. Sonst nichts.</li></ul></div></details>
 <details><summary>2. ChatGPT-Schlüssel für die Vorschläge</summary><div><p class="hint">Kommt nur ins Daten-Repository, nie in diese App.</p><ul class="bul" style="margin-top:8px"><li>Bei OpenAI Guthaben aufladen (mindestens 5 $) und Auto recharge ausgeschaltet lassen</li><li>Dort einen API key anlegen und kopieren</li><li>Auf GitHub als Secret mit dem Namen <b class="sel">OPENAI_API_KEY</b> einfügen</li></ul><div class="btns">${ext('https://platform.openai.com/api-keys','OpenAI öffnen')}${ext('https://github.com/BenediktCohaupt/wocheneinkauf-daten/settings/secrets/actions/new','Secret anlegen')}</div></div></details>`,()=>{
 $('#ghGo').onclick=()=>{const e=Sync.verbinde($('#ghUser').value.trim(),$('#ghRepo').value.trim(),$('#ghTok').value.trim());$('#ghErr').textContent=e||'';if(!e){closeSheet();draw()}};
 if($('#ghNow'))$('#ghNow').onclick=()=>Sync.hole();
 if($('#ghOff'))$('#ghOff').onclick=()=>{jobWeg();Sync.trenne();closeSheet();draw();toast('Getrennt. Ohne Verbindung gibt es keine Vorschläge.')}})}

/* ---------- KI-Aufträge ---------- */
const jobWeg=()=>{job=null;LS.set('job',null);warten();$('#tbList').style.removeProperty('--p')};
let job=LS.get('job',null);if(!job||!/^[a-z0-9]{6,32}$/.test(job.id||'')||Date.now()-job.t0>864e5||!['woche','tag','idee','liste'].includes(job.art))job=null; /* Antworten liegen einen Tag bereit */
const fortschritt=()=>{if(!job)return 0;const t=(Date.now()-job.t0)/1000;return Math.min(.97,1-Math.exp(-t/job.exp*1.6))};
const lange=()=>!!job&&Date.now()-job.t0>Math.max(18e4,job.exp*3000);
const stufe=()=>{const t=(Date.now()-job.t0)/1000;return job.halt||(t>720?'Noch keine Antwort. Du kannst warten oder abbrechen und es neu versuchen.':t<6?'Auftrag geht an GitHub …':t<25?'Die Action startet …':t<job.exp*1.5?'Die KI schreibt …':'Dauert heute etwas länger …')};
function prefText(){const p=S.prefs.p,a=Object.keys(p).filter(k=>p[k]>0),n=Object.keys(p).filter(k=>p[k]<0);
 return(a.length?'\nMögen wir: '+a.join(', ')+'.':'')+(n.length?'\nMögen wir nicht, darf in keinem Gericht vorkommen, auch nicht als Beilage: '+n.join(', ')+'. Erwähne das nie im Namen (kein „-frei“).':'')+(S.prefs.notes?'\nSonst: '+S.prefs.notes+'.':'')+(S.favs.length?'\nFavoriten (Richtung, nicht wiederholen): '+S.favs.slice(0,12).map(f=>f.n).join('; ')+'.':'')+'\nKüchengeräte: '+(S.koch.ger.join(', ')||'Herd')+'. Nutze nur diese.'}
function vctx(k){const it=plan(k).it,frei=it.filter(v=>v.rest>0.001),weg=it.filter(v=>v.rest<=0.001);
 return'\nVorrat zuhause, noch frei: '+(frei.length?frei.map(v=>'"'+v.n+'" ('+(v.m?zahl(v.rest)+' '+(v.e||'Stück'):'Menge unbekannt')+')').join(', '):'nichts')+'.'+(weg.length?' Schon verplant und aufgebraucht, müsste neu gekauft werden: '+weg.map(v=>v.n).join(', ')+'.':'')
 +(frei.length?' Plane freien Vorrat zuerst ein. Trag in "vu" jede Zutat ein, die auch im Vorrat ist: "was" = Name genau wie in Anführungszeichen, "menge" = gesamte Menge, die das Gericht davon braucht, als Zahl in der Einheit aus der Klammer (bei unbekannter Menge 0). Sonst bleibt "vu" leer.':' "vu" bleibt leer.')}
const vNamen=()=>[...new Set(vItems().map(v=>v.n))];
const FORM=d=>`{"n":"Gerichtname","t":"H","min":25,"p":40,"g":true,"ge":"Herd","s":"${d}","vu":[],"gz":["Sojasoße"]}`;
/* erlaubte Gerichtarten nach euren Regeln */
const arten=()=>{const n=new Set(S.pers.flatMap(p=>p.nein));return[n.has('Hähnchen und Pute')?'':'H',n.has('Fisch')&&n.has('Meeresfrüchte')?'':'F',n.has('Rind')&&n.has('Schwein')&&n.has('Lamm')?'':'M','V'].filter(Boolean)};
const FELD=()=>`t = ${arten().map(x=>({H:'H (Hähnchen/Pute)',F:'F (Fisch/Meeresfrüchte)',M:'M (anderes Fleisch)',V:'V (vegetarisch)'}[x])).join(', ')}; min = Kochzeit; p = Protein pro Portion in g; g = gemüsereich; ge = Hauptgerät; gz = 2 bis 6 lange haltbare Grundzutaten dieses Gerichts aus dem Vorratsschrank (Gewürze, Saucen, Reis, Nudeln, Mehl), nie Frisches, nie Öl, Salz oder Pfeffer; s = letzter Wochentag (Reihenfolge ${K.join(', ')}), bis zu dem die am ${K[0]} gekauften Zutaten ohne Einfrieren gut bleiben. s richtet sich nur nach der empfindlichsten Zutat, nicht nach dem Abend: frischer Fisch ${K[1]}, frisches Hähnchen und Fleisch ${K[2]}, Pilze und Spinat ${K[3]}, sonst (TK, Tofu, Eier, Konserven, festes Gemüse) ${K[6]}. Schreib das Küchengerät nicht in den Namen. Name höchstens 55 Zeichen.`;
/* Feste Antwortformate: ChatGPT muss sich daran halten */
const T_={type:'string'},N_={type:'integer'},A_=(items,x={})=>({type:'array',items,...x}),O_=p=>({type:'object',properties:p,required:Object.keys(p),additionalProperties:false});
const sTag=()=>({type:'string',enum:[...K]});
const sDish=x=>O_({n:T_,t:{type:'string',enum:arten()},min:N_,p:N_,g:{type:'boolean'},ge:T_,s:sTag(),vu:A_(O_({was:vNamen().length?{type:'string',enum:vNamen()}:T_,menge:{type:'number'}})),gz:A_(T_),...x});
const sTage=t=>O_(Object.fromEntries(t.map(k=>[k,A_(sDish(),{minItems:5,maxItems:5})])));
const BEREICH=['Obst und Gemüse','Brot und Backwaren','Kühlregal','Fleisch und Fisch','Tiefkühl','Trockenwaren und Konserven','Gewürze und Saucen','Snacks und Getränke','Haushalt und Drogerie'];
const sListe=()=>O_({artikel:A_(O_({laden:{type:'string',enum:['Aldi','Kaufland']},bereich:{type:'string',enum:BEREICH},name:T_,menge:T_,fuer:T_})),kosten:O_({Aldi:T_,Kaufland:T_,gesamt:T_,hinweis:T_}),haltbarkeit:A_(T_)});
const sRez=()=>O_({rezepte:A_(O_({tag:sTag(),bis:sTag(),name:T_,min:N_,p:N_,portionen:N_,zutaten:T_,schritte:A_(T_)}))});
/* Sicherheitsnetz: Vorhandenes streichen, Fehlendes ergänzen, egal was die KI vergisst */
const nrm=x=>String(x||'').toLowerCase().replace(/ß/g,'ss').replace(/-/g,'').trim();
/* Ganze Wörter vergleichen, Ein-/Mehrzahl und Umlaute egal. Zusammengesetzte Wörter und Zusätze zählen nur,
   wenn sie dasselbe Lebensmittel meinen (Basmatireis = Reis, aber nicht Kokosmilch = Milch, passierte Tomaten = Tomaten). */
const stamm=w=>{w=w.replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u');return w.length>3?w.replace(/(en|er|n|e)$/,'').replace(/([^is])s$/,w.length>4?'$1':'$1s'):w};
const VOR=/^(basmati|jasmin|langkorn|rundkorn|parboiled|vollkorn|hartweizen|weizen|dinkel|natur|raucher|cherry|kirsch|strauch|rispen|roma|fleisch|spitz|speise|haushalt|gemuse|baby|mini|bio|tk|tafel|meer|jod|freiland|bodenhaltung|voll|color|hunde|spul|topf|papier|geschirr|kuchen)s?$/,NACH=/^(filet|schot|knoll|wurfel|scheib|stuck|spray|dorant|roll|kern|alternativ)$/;
const ZUSATZ=new RegExp('^('+['rot','gelb','grun','bunt','weiss','frisch','bio','tk','tiefgekuhlt','gross','klein','mittel','mittelgross','mild','zart','kernig','fein','fest','festkochend','vorwiegend','mehligkochend','natur','ungesusst','reif','jung','los','laktosefrei','pflanzlich','klassisch','zum','brat','kocht','fur','im','netz','aus','der','ein','ca','etwa','stuck','g','kg','ml','l','el','tl','bund','kopf','packung','beutel','und','oder','alternativ','extra','nativ','mager','geschalt','entkernt','freiland','bodenhaltung'].map(stamm).join('|')+')$');
const worte=x=>nrm(x).split(/[^a-zäöü]+/).filter(Boolean).map(stamm);
const ALIAS=[['klopapier','toilettenpapier'],['mülltüten','müllbeutel'],['spültabs','spülmaschinentabs','geschirrspültabs','geschirrspülertabs'],['walnusskerne','walnüsse'],['zahnpasta','zahncreme'],['sojamilch','sojadrink'],['küchenrolle','küchentücher'],['karotten','möhren'],['kotbeutel','hundekotbeutel'],['sojajoghurt','sojajoghurtalternative'],['frühlingszwiebeln','lauchzwiebeln']].map(a=>a.map(stamm));
const wGleich=(x,w)=>x===w||x===w+'s'||x+'s'===w||ALIAS.some(a=>a.includes(x)&&a.includes(w))||(x.length>w.length&&w.length>1&&((x.endsWith(w)&&!(w==='lach'&&/^rauch/.test(x))&&VOR.test(x.slice(0,-w.length)))||(x.startsWith(w)&&NACH.test(x.slice(w.length)))));
function deckt(name,soll){if(/^zwiebeln?$/i.test(String(soll).trim())&&/rote|frühling/i.test(name))return false;const n=worte(name);let q=worte(soll).filter(w=>!ZUSATZ.test(w));if(!q.length)q=worte(soll);
 return q.length>0&&q.every(w=>n.some(x=>wGleich(x,w)))&&n.every(x=>ZUSATZ.test(x)||q.some(w=>wGleich(x,w)))}
const extras=()=>S.extra.split(/[,;\n]+/).map(x=>x.trim()).filter(x=>x&&!/^(nichts|-)$/i.test(x)).slice(0,30);
const daheim=()=>grund().flatMap(g=>g[1].flatMap(x=>x[1])).concat(gzAll()).filter(x=>!S.fehlt.includes(x));
const kern=x=>String(x||'').split(/[,(]/)[0];
function pruefListe(a,rez){const da=daheim(),ex=extras();
 a=(Array.isArray(a)?a:[]).map(ob).filter(x=>x.name&&(!da.some(e=>deckt(kern(x.name),e))||S.fehlt.concat(ex).some(e=>deckt(kern(x.name),e))));
 const haus=new Set(grund().slice(1).flatMap(g=>g[1].flatMap(x=>x[1])));
 for(const f of new Set([...S.fehlt,...ex]))if(!a.some(x=>deckt(kern(x.name),f)))a.push({laden:'Aldi',bereich:haus.has(f)?'Haushalt und Drogerie':/^(Zwiebeln|Knoblauch|Ingwer)$/.test(f)?'Obst und Gemüse':'Trockenwaren und Konserven',name:f[0].toUpperCase()+f.slice(1),menge:f==='Zwiebeln'?'1 kg':'1 Packung',fuer:haus.has(f)?'Haushalt':S.fehlt.includes(f)?'Grundvorrat':'Extra'});
 return pruefFest(pruefVorrat(a,rez))}
/* Vorrat, der reicht, kommt nicht auf die Liste; was darüber hinaus gebraucht wird, sicher schon */
function pruefVorrat(a,rez){const P=plan();for(const v of P.it){const w=K.flatMap(k=>(P.tag[k]||[]).filter(x=>x.v===v).map(x=>({k,...x}))),neu=w.reduce((n,x)=>n+Math.max(0,x.neu),0);if(!w.length)continue;
  if(neu>0.001){if(!a.some(x=>deckt(kern(x.name),v.n)&&/[A-Z][a-z]/.test(String(x.fuer).replace(/(Frühstück|Mittag|Wochenende|Haushalt|Person [AB])[^,]*/g,''))))a.push({laden:'Aldi',bereich:/tofu|joghurt|käse|milch|eier|vega|tempeh/i.test(v.n)?'Kühlregal':/hähnchen|pute|fisch|lachs/i.test(v.n)?'Fleisch und Fisch':/nudel|pasta|reis|dose|mais|bohnen|linsen|mehl|gnocchi/i.test(v.n)?'Trockenwaren und Konserven':'Obst und Gemüse',name:v.n,menge:v.m?nurM(neu,v)+(v.e?'':' Stück'):'1 Packung',fuer:w.filter(x=>x.neu>0.001).map(x=>x.k).join(', ')})}
  else{const tage=new Set(w.map(x=>x.k)),sonst=(rez||[]).some(r=>!tage.has(ob(r).tag)&&klauseln(ob(r).zutaten).some(z=>deckt(lesV(z).n,v.n)));
   if(!sonst)a=a.filter(x=>!deckt(kern(x.name),v.n)||/Früh|Mittag|Woche|Sa.?So/.test(x.fuer)||S.fehlt.some(f=>deckt(kern(x.name),f))||extras().some(e=>deckt(kern(x.name),e)))}}
 return a}
const SYN={Pilze:['champignon','pfifferling','steinpilz','shiitake','austernpilz'],Karotten:['möhre'],Nudeln:['pasta','spaghetti','penne','fusilli','tagliatelle','linguine','rigatoni','makkaroni','lasagne','ramen','udon'],Garnelen:['shrimp','scampi'],'Hähnchen':['huhn','hühn','chicken'],Pute:['truthahn'],'Weißfisch':['kabeljau','seelachs','pangasius','zander','dorsch']};
/* Essensregeln gelten ohne Ausnahme, auch wenn dann kein Gericht übrig bleibt */
const erlaubt=d=>arten().includes(d.t)&&alleGeht(d.n+', '+d.gz.join(', '));
/* Abneigungen gelten sicher: Gerichte mit solchen Zutaten fallen heraus, außer es bliebe nichts übrig */
function ohneAbneigung(l){const w=Object.keys(S.prefs.p).filter(k=>S.prefs.p[k]<0).flatMap(k=>k==='Linsen- oder Kichererbsennudeln'?['linsennudel','kichererbsennudel']:k==='Brot und Wraps'?['brot','wrap']:k.split('/')).map(x=>x.toLowerCase().replace(/(en|n)$/,''));
 for(const k in SYN)if(S.prefs.p[k]<0)w.push(...SYN[k]);
 const r=l.filter(d=>{const t=(d.n+' '+d.gz.join(' ')).toLowerCase();return!w.some(x=>new RegExp('(^|[^a-zäöüß])'+x.replace(/[^a-zäöüß ]/g,'.')).test(t))});return r.length?r:l}
/* Frühstück, Obst und Belag jeder Person stehen immer auf der Liste, wenn sie nicht da sind */
function pruefFest(a){const da=x=>vItems().some(v=>deckt(v.n,x))||daheim().some(v=>deckt(v,x)),soll=(name,test,bereich,menge,fuer)=>{if(!da(name)&&!a.some(test))a.push({laden:'Aldi',bereich,name,menge,fuer})};
 const gramm=m=>{const z=String(m).match(/(?:(\d+)\s*[x×]\s*)?(\d+(?:,\d+)?)\s*(kg|g|l|ml)\b/);return z?(+z[1]||1)*+z[2].replace(',','.')*(/^(kg|l)$/.test(z[3])?1000:1):0},w=wend().length,bro='Aufbackbrötchen';
 const wer=f=>{const l=[0,1].filter(i=>f(S.pers[i]));return l.length===1?' Person '+'AB'[l[0]]:''},isst=(p,x)=>p.fr.includes(x)&&geht(p,x);
 for(const x in FR){const f=FR[x];if(!f)continue;const n=S.pers.filter(p=>isst(p,x)).length*5*f[1]+(x===bro?w*4:0);if(!n)continue;const st=f[2]==='Stück',pk=Math.ceil(n/f[3]);
  soll(x,y=>f[4].test(y.name)&&(st||/Früh/.test(y.fuer)||gramm(y.menge)>=n),f[0],st?(x===bro?pk+' × '+f[3]:n)+' Stück':pk+' × '+(f[3]>=1000?f[3]/1000+(f[2]==='g'?' kg':' l'):f[3]+' '+f[2]),'Frühstück'+(x===bro&&w?'':wer(p=>isst(p,x))))}
 const ob={};for(const p of S.pers)if(p.fr.includes('Obst'))for(const o of p.obst)ob[o]=(ob[o]||0)+5/p.obst.length;
 for(const o in ob)soll(o,x=>deckt(kern(x.name),o.replace('TK-','')),o.startsWith('TK')?'Tiefkühl':'Obst und Gemüse',o.startsWith('TK')?'1 Packung':Math.ceil(ob[o])+' Stück','Frühstück'+wer(p=>p.fr.includes('Obst')&&p.obst.includes(o)));
 if(w)for(const n of new Set(S.pers.flatMap(p=>p.belag.filter(x=>geht(p,x)))))soll(n,x=>deckt(kern(x.name),n)||(n==='Käse'&&FR['Käse'][4].test(x.name)),n==='Avocado'?'Obst und Gemüse':/Marmelade|Honig|Nutella/.test(n)?TR:KR,n==='Avocado'?'2 Stück':'1 Packung','Frühstück Wochenende'+wer(p=>p.belag.includes(n)&&geht(p,n)));
 return a}
/* Haltbarkeit nie zu großzügig: frisches Hähnchen höchstens 2 Tage, frischer Fisch 1 Tag */
function frist(tag,d){const max=d&&!/\bTK\b|tiefgek|Dose|Thunfisch/i.test(d.n)?d.t==='H'||d.t==='M'?2:d.t==='F'?1:6:6;return K[Math.min(max,Math.max(0,K.indexOf(tag)))]}
/* An die KI gehen nur „Person A“ und „Person B“, eure Namen setzt die App wieder ein */
const mitNamen=t=>str(t,60).replace(/Person ([AB])/g,(m,x)=>pname(x==='A'?0:1));
/* flache Artikel nach Laden und Bereich ordnen */
function ordne(a){return['Aldi','Kaufland'].map(l=>({laden:l,kat:BEREICH.map(b=>({name:b,items:(Array.isArray(a)?a:[]).map(ob).filter(x=>x.laden===l&&x.bereich===b).map(x=>[x.name,x.menge,mitNamen(x.fuer)])})).filter(c=>c.items.length)})).filter(l=>l.kat.length)}
function dishPrompt(days,ex){return regeln()+prefText()+vctx(days.length===1?days[0]:null)+(S.wunsch?'\nWünsche diese Woche: '+S.wunsch+'.':'')
 +(plan(days.length===1?days[0]:null).it.some(v=>v.rest>0.001)?'\nJe Abend verwenden 2 bis 3 der 5 Gerichte freien Vorrat, sofern er in ein stimmiges Gericht passt. Verteile verschiedene Vorräte auf die Tage, Verderbliches (frisches Gemüse, Milchprodukte) zuerst. Es ist in Ordnung, wenn ein Gericht etwas mehr braucht als da ist.':'')
 +'\nJe Abend höchstens 2 Gerichte mit Fleisch (H oder M) und höchstens 1 mit Fisch (F), der Rest vegetarisch.\nSchlage je 5 Abendessen vor für: '+days.map(k=>k+' ('+WDL[k]+(['Sa','So'].includes(k)?', Wochenende':', schnell')+', Schwerpunkt '+FOCUS[(K.indexOf(k)+datum(0).getDate())%7]+' aber nicht nur'+', '+portionen(k)+' Portionen'+(portionen(k)>2?', muss sich aufwärmen lassen':'')+')').join('; ')+'.'
 +' Kein Gericht doppelt'+(ex.length?'; nicht diese: '+ex.slice(-40).join('; '):'')+'.\n'+FELD()+'\nAntworte als JSON-Objekt mit genau diesen Schlüsseln: '+days.map(k=>`"${k}":[5 Gerichte]`).join(', ')+'. Ein Gericht sieht so aus: '+FORM(days[0])}
let sendet=false;
/* Ohne eure Regeln keine Vorschläge: lieber fragen als etwas Unverträgliches vorschlagen */
function regelnDa(){if(S.koch.done)return true;shFrage(0);return false}
const wend=()=>S.koch.wf?['Sa','So'].filter(d=>!(S.skipSa&&K[0]===d)):[];
const nichtFuer=p=>[...p.nein,...p.vertr.map(x=>x==='Laktose'?'Laktose (Milchprodukte)':x),p.txt.trim()].filter(Boolean).join(', ');
function regeln(){const alle=f=>[...new Set(S.pers.flatMap(f))],n=alle(p=>p.nein),v=alle(p=>p.vertr),x=S.pers.map(p=>p.txt.trim()).filter(Boolean),c=S.koch,soja=!v.includes('Soja');
 return'Haushalt mit 2 Personen, die abends zusammen dasselbe essen. Regeln für alle gemeinsamen Gerichte, ohne Ausnahme:'+(n.length?' Nicht erlaubt: '+n.join(', ')+'.':'')
 +(v.includes('Laktose')?` Laktosefrei über pflanzliche Alternativen (${soja?'ungesüßte Sojamilch, Sojajoghurt':'Haferdrink, Kokosjoghurt'}, pflanzliche Kochcreme statt Sahne/Schmand, pflanzlicher Käse/Frischkäse, Margarine statt Butter; kein Käse aus Milch). Schreib dann „pflanzlich“ oder „Soja“ in Namen und Zutaten dazu.`:'')
 +v.filter(y=>y!=='Laktose').map(y=>y==='Gluten'?' Glutenfrei.':' Frei von '+y+'.').join('')+(x.length?' Außerdem: '+x.join('; ')+'.':'')
 +(c.prot?` Jedes Abendessen mit mindestens ${c.prot} g Protein pro Portion.`:'')+` Mo–Fr höchstens ${c.wo} Minuten, Sa/So höchstens ${c.we} Minuten.`+(c.tk&&arten().includes('F')?' Fisch unter der Woche nur als TK-Ware.':'')
 +(c.gem?' Unter je 5 Vorschlägen mindestens 2 gemüsereiche Gerichte (mindestens 300 g Gemüse pro Portion, g=true).':'')+' Pro Tag verschiedene Proteinquellen und Küchen. Großeinkauf am ersten Tag der Woche bei Aldi, was es dort nicht sicher gibt bei Kaufland.'}
/* Frühstück und Mittag je Person, mit Mengen und Tagen */
function festText(){const w=wend();return'Frühstück und Mittag isst jede Person für sich, hier gelten nur ihre eigenen Regeln.'+S.pers.map((p,i)=>{const P='Person '+'AB'[i],m=mplan(p,i),z={},no=nichtFuer(p);for(const k in m)(z[m[k]]=z[m[k]]||[]).push(k);
  return`\n${P}${no?' (isst nicht: '+no+')':''}: Frühstück an 5 Tagen (Mo–Fr): `+(p.fr.filter(x=>geht(p,x)).map(x=>x==='Obst'?'Obst ('+(p.obst.join(', ')||'saisonal')+')':FR[x]?`${FR[x][1]} ${FR[x][2]} ${x} je Tag`:x).join(', ')||'keins planen')+(p.ft.trim()?'. Genauer: '+p.ft.trim():'')+'. Mittag: '+(Object.entries(z).map(([x,d])=>d.length+'× '+x+(x===RESTE?' (schon in den Abendessen enthalten, nichts extra kaufen)':'')+' ('+d.join(', ')+')').join(', ')||'keins planen')+'.'+(w.length?` Belag am Wochenende: ${p.belag.filter(x=>geht(p,x)).join(', ')||'nach Wahl'}.`:'')}).join('')
 +(w.length?`\n${w.join(' und ')} gemeinsames Frühstück mit 2 Aufbackbrötchen pro Person und Tag, das ersetzt das Mittagessen.`:'')}
/* Vor der Liste: Gewürze, Saucen, Reis usw. der gewählten Gerichte kurz abfragen */
function vorListe(){const gz=gzAll();if(!gz.length||!Sync.an()){closeSheet();kiListe();return}
 openSheet('Kurz prüfen: Fehlt davon etwas?',`<p class="hint" style="margin-bottom:12px">Das brauchen eure Gerichte aus dem Schrank. Tippe an, was fehlt.</p>${chips(gz,S.fehlt,'data-gz','fe')}<button class="ib acc w" id="gzO" style="margin-top:16px">Liste erstellen</button>`,el=>{
  $$('[data-gz]',el).forEach(b=>b.onclick=()=>{toggle(S.fehlt,b.dataset.gz);b.setAttribute('aria-pressed',S.fehlt.includes(b.dataset.gz));save()});$('#gzO',el).onclick=()=>{closeSheet();kiListe()}})}
async function kiStart(art,label,calls,exp,meta={}){if(job||sendet){toast('Warte kurz, die KI arbeitet noch');return false}if(!Sync.an()){shSync();return false}
 sendet=true;toast('Auftrag wird gesendet …');try{const id=await Sync.KI.auftrag(calls);job={id,art,label,exp,t0:Date.now(),wid:S.wid,po:Object.fromEntries(K.map(k=>[k,portionen(k)])),...meta};LS.set('job',job);draw();if(sheet&&sheet.kiRedraw)sheet.kiRedraw();warten();return true}
 catch(e){toast(e.message||'Der Auftrag kam nicht an');return false}finally{sendet=false}}
let wt=0,pt=0;
function warten(){clearTimeout(wt);clearInterval(pt);if(!job)return;
 pt=setInterval(()=>{if(!job)return clearInterval(pt);const v=Math.round(fortschritt()*100);$$('.kpc').forEach(e=>e.textContent=v+' %');$$('.kpb').forEach(e=>e.style.width=v+'%');$$('.kst').forEach(e=>e.textContent=stufe());$$('.kix').forEach(e=>e.hidden=!lange()&&!job.halt);$('#tbList').style.setProperty('--p',fortschritt())},500);
 /* Der Auftrag bleibt bis zu einem Tag bestehen: Störungen halten ihn nur an, gelöscht wird erst nach dem Speichern */
 job.halt='';const tick=async()=>{if(!job)return;const j=job;let a=null;
  try{a=await Sync.KI.abholen(j.id);j.halt=''}catch(e){if(job!==j)return;j.halt='Angehalten: '+(e.message||'keine Verbindung')+'. Geht von selbst weiter.';if(e.status===401||e.status===403)toast(e.message)}
  if(job!==j)return;if(a){fertig(a.d);a.weg();return}
  const alt=Date.now()-j.t0;wt=setTimeout(tick,j.halt||alt>6*6e4?20000:alt<15000?6000:3000)};
 wt=setTimeout(tick,Math.max(0,8000-(Date.now()-job.t0)))}
const pj=t=>{const a=t.indexOf('{'),b=t.lastIndexOf('}');return JSON.parse(t.slice(a,b+1))};
function fertig(d,fehler){const j=job;job=null;LS.set('job',null);clearInterval(pt);$('#tbList').style.removeProperty('--p');
 if(!d){toast(fehler||'Da ist etwas schiefgelaufen');draw();if(sheet&&sheet.kiRedraw)sheet.kiRedraw();return}
 const R=d.results||{},fail=Object.values(R).find(x=>!x.ok),get=k=>{const x=R[k];if(!x||!x.ok)return null;try{return pj(x.text)}catch(e){return null}};
 let msg='';if((j.wid||0)!==S.wid){draw();toast('Eine KI-Antwort gehörte zur vorigen Woche und wurde verworfen.');return}
 try{msg=AUF[j.art](get,j)||''}catch(e){msg='Die Antwort der KI war unvollständig. Bitte nochmal versuchen.'}
 if(fail)msg=KIF[/form-kein-sk/.test(fail.err)?'kein-sk':String(fail.err).split(' ')[0]]||msg||'Ein Teil kam nicht zurück. Bitte nochmal versuchen.';
 S=cleanS(S);save();draw();if(sheet&&sheet.kiRedraw)sheet.kiRedraw();if(msg)toast(msg);else if(j.art==='liste'){const auf=()=>S.res&&S.res.key===listKey()?shListe():hauptknopf();if(sheet)toastAct('Die Einkaufsliste ist fertig','Öffnen',auf);else auf()}}
const KIF={'kein-zugriff':'Der OpenAI-Schlüssel darf dieses Modell nicht nutzen. Leg ihn mit vollen Rechten (All) neu an.','kein-sk':'Im Secret OPENAI_API_KEY steht kein OpenAI-Schlüssel. Er beginnt mit sk-.','kein-schluessel':'Im Daten-Repository fehlt das Secret OPENAI_API_KEY.','schluessel-ungueltig':'Der OpenAI-Schlüssel ist ungültig. Leg im Daten-Repository einen neuen an.','tageslimit':'Für heute sind genug Vorschläge geholt. Morgen geht es weiter.','guthaben-leer':'Das OpenAI-Guthaben ist aufgebraucht.','zeitlimit':'ChatGPT hat zu lange gebraucht. Bitte nochmal versuchen.','zu-lang':'Die Antwort war zu lang. Bitte nochmal versuchen.'};
const AUF={
 woche(get,j){const ok=[],no=[];for(const k of j.tage){if(S.sets[k]&&S.pick[k]!==undefined){ok.push(k);continue} /* inzwischen gewählt: nicht überschreiben */
   const o=get(j.teil[k]),l=o&&Array.isArray(o[k])?ohneAbneigung(o[k].map(cleanDish).filter(d=>d&&erlaubt(d))).slice(0,5).map(d=>({...d,s:frist(d.s,d),po:(j.po||{})[k]||2})):[];
   if(l.length){S.sets[k]=l;S.seen[k]=(S.seen[k]||[]).concat(l.map(d=>d.n));if(S.pick[k]!==5)delete S.pick[k];ok.push(k)}else no.push(k)}
  if(!ok.length)throw 0;S.vsets=str(j.vorrat,2000);return no.length?'Für '+no.join(', ')+' kam nichts. Dort auf „Neue Vorschläge“ tippen.':''},
 tag(get,j){const o=get('d'),k=j.tag,l=o&&Array.isArray(o[k])?ohneAbneigung(o[k].map(cleanDish).filter(d=>d&&erlaubt(d))).slice(0,5).map(d=>({...d,s:frist(d.s,d),po:(j.po||{})[k]||2})):[];if(!l.length)throw 0;const g=picked(k);if(g&&S.pick[k]!==5){S.own[k]={...g,own:true};S.pick[k]=5} /* bisherige Wahl bleibt als sechste Karte */
  S.sets[k]=l;S.seen[k]=(S.seen[k]||[]).concat(l.map(d=>d.n));if(S.pick[k]!==5)delete S.pick[k];return''},
 idee(get,j){const o=cleanDish(get('i'));if(!o)throw 0;if(!erlaubt(o))return'Dazu fand die KI nichts, das zu euren Essensregeln passt.';S.own[j.tag]={...o,s:frist(o.s,o),po:(j.po||{})[j.tag]||2,own:true};S.pick[j.tag]=5;return''},
 liste(get,j){const a=get('l'),b=get('r');if(!a)throw 0;const r=cleanRes({...a,listen:ordne(pruefListe(a.artikel,b&&b.rezepte)),rezepte:b&&b.rezepte,key:j.key,at:Date.now()});if(!r||!r.listen.length)throw 0;if(S.res)r.vor=S.res.sent||S.res.vor;
  for(const x of r.rezepte){const d=(j.namen||{})[x.tag];if(d){x.name=d.n;x.bis=frist(x.bis,d)}}
  for(const x of r.rezepte){const f=S.favs.find(f=>f.n===x.name);if(f)f.rez={zutaten:x.zutaten,schritte:x.schritte,po:x.portionen}}S.res=r;if(j.rez&&nItems()<8)return'Die Liste ist sehr kurz. Schau sie durch, bevor du sie übernimmst.';return b||!j.rez?'':'Die Liste ist da, die Rezepte fehlen. Erstell sie bei Bedarf nochmal.'}};
function kiWoche(tage){if(!regelnDa())return;tage=tage.filter(k=>S.ab[k]==='k');if(!tage.length)return;const h=Math.ceil(tage.length/2),A=tage.slice(0,h),B=tage.slice(h),ex=Object.values(S.seen).flat(),teil={};
 const calls=[{key:'w1',system:SYS,prompt:dishPrompt(A,ex),max:8000,schema:sTage(A)}];A.forEach(k=>teil[k]='w1');
 if(B.length){calls.push({key:'w2',system:SYS,prompt:dishPrompt(B,ex.concat(['Vermeide außerdem Gerichte, die zu '+A.join(', ')+' passen würden, nimm andere Küchen'])),max:8000,schema:sTage(B)});B.forEach(k=>teil[k]='w2')}
 kiStart('woche','Die KI sucht Gerichte für eure Woche',calls,40,{tage,teil,vorrat:S.vorrat})}
function kiTag(k){if(!regelnDa())return;kiStart('tag','Neue Vorschläge für '+WDL[k],[{key:'d',system:SYS,prompt:dishPrompt([k],Object.values(S.seen).flat()),max:5000,schema:sTage([k])}],30,{tag:k})}
function kiIdee(k){if(!regelnDa())return;const p=regeln()+prefText()+vctx(k)+'\nFür '+WDL[k]+' ('+portionen(k)+' Portionen'+(portionen(k)>2?', muss sich aufwärmen lassen':'')+') gibt es diese eigene Idee: "'+S.ideas[k]+'". Mach daraus genau ein konkretes Abendessen nur für diesen einen Tag, das alle Regeln erfüllt. Verstößt die Idee gegen eine Regel, ersetze die Zutat durch eine erlaubte und schreib das kurz in "hinweis", sonst bleibt "hinweis" leer.\n'+FELD()+'\nAntworte als JSON-Objekt: '+FORM(k).slice(0,-1)+',"hinweis":""}';
 kiStart('idee','Die KI sucht ein Rezept zu deiner Idee',[{key:'i',system:SYS,prompt:p,max:3000,schema:sDish({hinweis:T_})}],25,{tag:k})}
function kiListe(){if(!regelnDa())return;const ab=K.map(k=>S.ab[k]==='w'?k+': auswärts, nichts kochen':S.ab[k]==='r'?k+': Reste vom Vortag':picked(k)?k+': '+picked(k).n+' ('+portionen(k)+' Portionen)':k+': kein Abendessen planen').join('\n');
 const P=plan(),zu=K.filter(k=>(P.tag[k]||[]).length).map(k=>k+': '+P.tag[k].map(x=>x.v.m?mng(x.soll,x.v)+(x.neu<=0?' (alles aus Vorrat, nichts kaufen)':' ('+nurM(x.ist,x.v)+' aus Vorrat, '+nurM(x.neu,x.v)+' kaufen)'):x.v.n+(x.ist?' (aus Vorrat, nichts kaufen)':' (neu kaufen)')).join(', ')).join('; ')||'nichts';
 const rest=P.it.filter(v=>v.rest>0.001).map(v=>mng(v.m?v.rest:0,v)).join(', ')||'nichts';
 const base=regeln()+'\n\nWoche ab '+dlabel(0)+'.\nAbendessen:\n'+ab+'\n\n'+festText()
  +'\nVorrat für die Abendessen: '+zu+'. Kaufe davon nur, was hier als „kaufen“ steht. Übriger Vorrat: '+rest+'; zieh ihn nur ab, wenn er für Frühstück, Mittag oder ein anderes Rezept gebraucht wird.'
  +'\nGrundvorrat und Haushalt: alles ist da AUSSER '+(S.fehlt.join(', ')||'nichts')+'. Das ist da und kommt NICHT auf die Liste, auch wenn ein Rezept es braucht: '+daheim().join(', ')+'. Zusätzlich auf die Liste: '+(S.extra||'nichts')+'.';
 const pL=base+'\n\nEinkaufsliste: Mengen über alle Mahlzeiten addieren, Vorrat abziehen, auf übliche Packungsgrößen runden, bei Brötchen den Zweck dazuschreiben, kein Artikel doppelt, Mengen kurz (z. B. "2 × 400 g"). Läden: "Aldi" für alles, was es dort üblicherweise gibt; "Kaufland" nur für Artikel, die es bei Aldi nicht sicher gibt. Frisches Hähnchen für den dritten Tag ('+K[2]+') und später direkt einfrieren.\nSchreib in "fuer" ganz kurz wofür, z. B. "Sa, Mi", "Frühstück Mo–Fr", "Mittag", "Grundvorrat", "Haushalt"; ist etwas nur für eine Person, mit Zusatz, z. B. "Mittag Person A". Geh nacheinander durch: jede Zutat jedes Rezepts, Frühstück Mo–Fr, Wochenende, Mittag, alles unter „AUSSER“, und die Zusatzwünsche. Nichts davon darf fehlen, außer es ist vorhanden. Kosten als Spanne in Euro nach Aldi- und Kaufland-Preisen, höchstens 5 Hinweise zur Haltbarkeit. Antworte als JSON.'+(chosen().length?'\n\nDie Rezepte dieser Woche, aus deren Zutaten die Liste entsteht:':'')+'';
 const pR=regeln()+'\nAbendessen:\n'+ab+'\nZutaten, die im Vorrat sind, mit der Menge, die das Rezept genau so verwenden soll: '+zu+'.\n\nSchreib für jedes geplante Abendessen ein Kurzrezept mit genauen Mengen für die angegebenen Portionen, 3–4 knappe Schritte. Übernimm den Gerichtnamen wörtlich. Schreib im Rezept nichts über Vorrat oder Kaufen. Antworte als JSON-Objekt: {"rezepte":[{"tag":"'+K[0]+'","bis":"'+K[1]+'","name":"Gerichtname","min":45,"p":42,"portionen":2,"zutaten":"Zutaten mit Mengen in einer Zeile","schritte":["Schritt"]}]}; bis = spätester Wochentag ('+K.join(', ')+'), an dem man es mit am Einkaufstag gekauften frischen Zutaten ohne Einfrieren kochen sollte.';
 kiStart('liste','Die KI schreibt Rezepte und Liste',[{key:'l',system:SYS,prompt:pL,max:12000,denk:'medium',schema:sListe(),...(chosen().length?{nach:'r'}:{})},...(chosen().length?[{key:'r',system:SYS,prompt:pR,max:10000,schema:sRez()}]:[])],85,{key:listKey(),rez:!!chosen().length,namen:Object.fromEntries(chosen().map(k=>[k,{n:picked(k).n,t:picked(k).t}]))})}

/* ---------- Hauptknopf: Liste erstellen und in Erinnerungen ---------- */
function hauptknopf(){if(job){toast(job.label+' …');return}
 if(!chosen().length&&!S.fehlt.length&&!S.extra.trim()){toast('Wähl zuerst mindestens ein Abendessen');go('Woche');return}
 const r=S.res;if(r&&r.key===listKey()){shListe();return}
 if(!r){vorListe();return}
 openSheet('Woche hat sich geändert',`<p class="hint">Seit der letzten Liste wurde etwas an Gerichten, Vorrat oder Grundvorrat geändert.</p><button class="ib acc w" id="lN" style="margin-top:14px">Liste neu erstellen</button><button class="ib w" id="lA" style="margin-top:8px">Alte Liste nehmen</button>`,el=>{$('#lN',el).onclick=vorListe;$('#lA',el).onclick=()=>shListe()})}
function remLines(){const c=v=>String(v||'').replace(/[|\n\r]+/g,' ').trim();return S.res.listen.flatMap(l=>l.kat.flatMap(k=>k.items.map(x=>c(x[0])+(x[1]?' – '+c(x[1]):'')+'|'+[c(l.laden),c(k.name),x[2]?'für '+c(x[2]):''].filter(Boolean).join(' · '))))}
const APPLE=/iPhone|iPad|Macintosh/.test(navigator.userAgent); /* am Windows-PC gibt es keine Kurzbefehle */
function shListe(){const r=S.res;if(!r)return;const n=nItems();
 openSheet('In Erinnerungen übernehmen',`<div class="box">${r.listen.map(l=>`<div class="kv"><span>${esc(l.laden)}</span><b>${l.kat.reduce((b,c)=>b+c.items.length,0)} Artikel</b></div>`).join('')}${r.kosten.gesamt?`<div class="kv"><span>Kosten etwa</span><b>${esc(r.kosten.gesamt)}</b></div>`:''}</div>
  <details style="margin-top:10px"><summary>Artikel ansehen<small>${n}</small></summary><div>${r.listen.map(l=>l.kat.map(c=>`<p class="sub">${esc(l.laden)} · ${esc(c.name)}</p><div class="box">${c.items.map(x=>`<div class="vrow"><b style="font-weight:500">${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('')}</div>`).join('')).join('')}</div></details>
  ${!r.sent&&r.vor?warn(`Am ${new Date(r.vor).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'})} hast du schon eine Liste dieser Woche übernommen. Lösche die alten Einträge in Erinnerungen, sonst steht alles doppelt da.`).replace('class="warn','style="margin-top:12px" class="warn'):''}${r.sent?`<p class="hint" style="margin-top:12px">Schon übernommen am ${new Date(r.sent).toLocaleString('de-DE',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}. Ein zweites Mal legt alles doppelt an.</p>`:'<p class="hint" style="margin-top:12px">Kommt in „Gemeinsam Einkaufen“: Titel mit Menge, in der Notiz Laden, Bereich und wofür. Bestehende Erinnerungen bleiben.</p>'}
  <button class="ib acc w" id="lGo" style="margin-top:12px">${ic('l')}<span>${APPLE?'Kopieren und Kurzbefehl starten':'Liste kopieren'}</span></button>
  <div class="btns"><button class="ib" id="lNeu">${ic('n')}<span>Neu erstellen</span></button><button class="ib" id="lHilfe">Kurzbefehl?</button></div>`,el=>{
  $('#lGo',el).onclick=async()=>{const t=remLines().join('\n');let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
   if(!ok){openSheet('Liste kopieren',`<p class="hint">Text markieren, kopieren und danach den Kurzbefehl „${SCN}“ starten.</p><textarea class="sel" id="lT" readonly style="min-height:200px;margin-top:8px">${esc(t)}</textarea>`,()=>$('#lT').select());return}
   if(!APPLE){toast('Liste kopiert. In die Erinnerungen übernimmst du sie am iPhone.');return}
   S.res.sent=Date.now();save();closeSheet();draw();location.href=SCURL};
  $('#lNeu',el).onclick=vorListe;$('#lHilfe',el).onclick=shKurz})}

/* ---------- PDF (jsPDF liegt im Repository, kein CDN) ---------- */
let pdfLib=null;
function ladePdf(){return pdfLib||(pdfLib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/jspdf.umd.min.js';s.onload=()=>ok(window.jspdf.jsPDF);s.onerror=()=>{pdfLib=null;no(new Error('PDF-Baustein lädt nicht. Einmal online öffnen.'))};document.head.append(s)}))}
async function pdf(){const b=$('#rPdf');b.disabled=true;try{const J=await ladePdf(),r=S.res,d=new J({unit:'mm',format:'a4'}),W=210,M=16;let y=M;
  const t=s=>String(s||'').replace(/[≈]/g,'~').replace(/[^\x20-\x7e\xa0-\xff–—„“”‘’…€•×]/g,'');
  const neu=h=>{if(y+h>297-M){d.addPage();y=M}};
  const txt=(s,size,style='normal',x=M,w=W-2*M,col=[20,20,20])=>{d.setFont('helvetica',style);d.setFontSize(size);d.setTextColor(...col);const l=d.splitTextToSize(t(s),w),h=l.length*size*.42;neu(h);d.text(l,x,y+size*.33);y+=h+1.2};
  txt('Wocheneinkauf ab '+dlabel(0),18,'bold');txt([r.kosten.gesamt?'Kosten etwa '+r.kosten.gesamt:'',nItems()+' Artikel'].filter(Boolean).join(' · '),10,'normal',M,W-2*M,[100,100,100]);y+=3;
  for(const l of r.listen){txt(l.laden,14,'bold');for(const c of l.kat){y+=1;txt(c.name,10.5,'bold',M,W-2*M,[40,110,70]);for(const x of c.items){neu(6);d.setDrawColor(150);d.rect(M,y+.6,3.2,3.2);txt(x[0]+(x[1]?' – '+x[1]:'')+(x[2]?'   ('+x[2]+')':''),10,'normal',M+6,W-2*M-6)}}y+=3}
  if(r.rezepte.length){d.addPage();y=M;txt('Rezepte',16,'bold');for(const x of r.rezepte){y+=2;txt(x.tag+' · '+x.name,12,'bold');txt([x.portionen+' Portionen',x.min?x.min+' Min':'',x.p?x.p+' g Protein':''].filter(Boolean).join(' · '),9.5,'normal',M,W-2*M,[100,100,100]);txt(x.zutaten,10);x.schritte.forEach((s,i)=>txt((i+1)+'. '+s,10))}}
  const name='Wocheneinkauf-'+S.start+'.pdf',blob=d.output('blob'),f=new File([blob],name,{type:'application/pdf'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:name});return}catch(e){if(e.name==='AbortError')return}} /* abgelehnt: stattdessen speichern */
  {const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('PDF gespeichert')}}
 catch(e){toast(e.message||'PDF ging nicht')}finally{b.disabled=false}}

/* ---------- Start ---------- */
function fixH(){document.documentElement.style.setProperty('--app-h',(document.documentElement.clientHeight||innerHeight)+'px');glide()}
addEventListener('resize',fixH);addEventListener('orientationchange',()=>setTimeout(fixH,300));
const da=Sync.start();go(tab);fixH();if(job)warten();
/* Erst abgleichen, dann fragen: vielleicht hat das andere Gerät schon alles ausgefüllt */
Promise.race([Promise.resolve(da),new Promise(z=>setTimeout(z,8000))]).then(()=>{if(!S.koch.done&&!sheet&&!job&&(!Sync.an()||Sync.stand().cls==='ok'))shFrage(0)});
if('serviceWorker'in navigator){const sw=navigator.serviceWorker,alt=!!sw.controller;let frisch=Date.now(),lud=false;
 const neu=()=>{if(!lud){lud=true;location.reload()}};
 addEventListener('load',()=>sw.register('sw.js').catch(()=>{}));
 /* Neue Version: direkt nach dem Öffnen still übernehmen, mitten in der Bedienung nur anbieten */
 sw.addEventListener('controllerchange',()=>{if(!alt)return;const e=document.activeElement;Date.now()-frisch<8000&&!sheet&&!(e&&/INPUT|TEXTAREA/.test(e.tagName))?neu():toastAct('Neue Version ist da','Laden',neu)});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')return;frisch=Date.now();if(job)warten();sw.getRegistration().then(r=>r&&r.update()).catch(()=>{})})}
