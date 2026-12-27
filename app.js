// Wallet Family: inserimento, elenchi, categorie, ricorrenze, statistiche.
// Parte solo dopo l'accesso: accesso.js passa in ctx archivio, gruppo e persone.
export function startApp(ctx){
// ---- icone al tratto, tutte con lo stesso spessore
const IC={
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
chart:'<path d="M4 20h16"/><path d="M7 16v-4M12 16V5M17 16V9"/>',
tag:'<path d="M20.6 13.4l-7.200 7.200a2 2 0 0 1-2.800 0L3 13V3h10l7.600 7.600a2 2 0 0 1 0 2.800z"/><circle cx="8" cy="8" r="1.500"/>',
eye:'<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
eyeoff:'<path d="M10.600 5.100A10.400 10.400 0 0 1 12 5c6.400 0 10 7 10 7a17 17 0 0 1-2.600 3.500M6.600 6.600C3.700 8.400 2 12 2 12s3.600 7 10 7a10 10 0 0 0 5.400-1.600"/><path d="M9.900 9.900a3 3 0 0 0 4.200 4.200M3 3l18 18"/>',
cal:'<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
pen:'<path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4"/>',
invite:'<circle cx="9.500" cy="8" r="3.800"/><path d="M2.500 20c.600-3.900 3.400-6 7-6s6.400 2.100 7 6M19 8v6M16 11h6"/>',
group:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.500-3.700 3-5.600 6.500-5.600s6 1.900 6.500 5.600M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.800c2 .800 3.200 2.600 3.500 5.200"/>',
share:'<circle cx="18" cy="5" r="2.800"/><circle cx="6" cy="12" r="2.800"/><circle cx="18" cy="19" r="2.800"/><path d="M8.500 10.600l7-4.200M8.500 13.400l7 4.200"/>',
back:'<path d="M20 12H4M11 5l-7 7 7 7"/>',
down2:'<path d="M12 4v11M7 10.500l5 5 5-5M4 20h16"/>',
recent:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
repeat:'<path d="M17 2.500l4 4-4 4M3 11.500v-1a4 4 0 0 1 4-4h14M7 21.500l-4-4 4-4M21 12.500v1a4 4 0 0 1-4 4H3"/>',
compare:'<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>',
plus:'<path d="M12 4v16M4 12h16"/>',
minus:'<path d="M4 12h16"/>',
x:'<path d="M5 5l14 14M19 5L5 19"/>',next:'<path d="M9 5l7 7-7 7"/>',down:'<path d="M5 9l7 7 7-7"/>',check:'<path d="M4 13l5 5L20 6"/>',
loop:'<path d="M20 11a8 8 0 0 0-14.500-4L3 9M3 4v5h5M4 13a8 8 0 0 0 14.500 4L21 15M21 20v-5h-5"/>',
add:'<path d="M12 5v14M5 12h14"/>',sub:'<path d="M5 12h14"/>'};
const SMALL=new Set(["x","next","down","check","loop","add","sub"]);
const ico=(n,col="currentColor")=>`<svg xmlns="http://www.w3.org/2000/svg" class="${SMALL.has(n)?"sm":"md"}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="${SMALL.has(n)?2.6:2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
// le stesse icone per il CSS: frecce delle righe, tendine e calendario
for(const[k,f]of[["next","#000"],["x","#000"],["down","#a2a9bb"],["cal","#f3f5fb"]])document.documentElement.style.setProperty("--ic-"+k,`url("data:image/svg+xml,${encodeURIComponent(ico(k,f))}")`);
document.querySelectorAll("[data-i]").forEach(e=>e.innerHTML=ico(e.dataset.i));
// i puntini dei bottoni si accendono sotto il dito o il mouse
for(const ev of["pointermove","pointerdown"])addEventListener(ev,e=>{const b=e.target.closest?.(".btn-out,.btn-in,.go");if(!b)return;const r=b.getBoundingClientRect();b.style.setProperty("--mx",e.clientX-r.left+"px");b.style.setProperty("--my",e.clientY-r.top+"px")},{passive:true});
// categorie, gruppi e colori con cui parte un nuovo archivio
const PRESET={
 out:["Affitto/mutuo", "WiFi", "Amazon", "Netflix", "Luce", "Gas", "Acqua", "Rifiuti", "Benzina", "Caselli", "Extra", "Spesa", "Ristorante", "Delivery", "Vacanze", "Amici e regali", "Altro"],
 in:["Stipendio", "Altro"],
 gruppi:{"out": {"Spese fisse": ["Affitto/mutuo", "WiFi", "Amazon", "Netflix"], "Bollette": ["Luce", "Gas", "Acqua", "Rifiuti"], "Auto": ["Benzina", "Caselli", "Extra"]}, "in": {}},
 colori:{"out|#Spese fisse": "#9a6bff", "out|#Bollette": "#ffe14d", "out|#Auto": "#4cc3ff", "out|Spesa": "#ffb02e", "out|Ristorante": "#ff8552", "out|Delivery": "#ff5fa8", "out|Vacanze": "#35e0e6", "out|Amici e regali": "#ff6bf0", "out|Altro": "#c9a27a"},tetti:{}};
const preset=()=>JSON.parse(JSON.stringify(PRESET));
const KEY="wf-"+ctx.gid;
// Persone: chi è entrato con il proprio account (membri) e chi è stato aggiunto solo per nome (extra).
// Chi è uscito dal gruppo resta in EX, così i suoi vecchi movimenti mostrano ancora il nome.
const COLS=["#ffb02e","#5cc8ff","#b79bff","#ff9f6b","#7fe0b0","#ff8fc7","#9fb4ff","#e6e36b","#6be0e6"];
const ME=ctx.uid;
let membri=ctx.membri,extra=ctx.persone,USERS=[],EX=[];
function setPeople(){
  const l=[...membri].sort((a,b)=>(a.ts||0)-(b.ts||0)),nomi=l.map(m=>(m.nome||"").toLowerCase());
  const all=l.map((m,i)=>({id:m.id,attivo:m.attivo,col:COLS[i%COLS.length],nome:(m.nome||"?")+(nomi.filter(n=>n===nomi[i]).length>1&&m.cognome?" "+m.cognome[0]+".":"")}));
  USERS=[...all.filter(u=>u.attivo).sort((a,b)=>(b.id===ME)-(a.id===ME)),...extra];EX=all.filter(u=>!u.attivo);
}
setPeople();
const $=id=>document.getElementById(id);
const eur=n=>n.toLocaleString("it-IT",{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:"always"});
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();

let state={view:"home",tipo:"out",importo:null,data:null};
let rows=[];          // movimenti noti, più recenti prima
const db=ctx.db;let lastSaved=null,undoFn=null,toastT=null,monthRows=null;
let CATS=preset();
try{const c=JSON.parse(localStorage.getItem(KEY+"-cat")||"null");if(c&&Array.isArray(c.out)&&Array.isArray(c.in))CATS={...c,gruppi:c.gruppi||preset().gruppi}}catch(e){}

let catTipo="out";
let RULES=[];try{RULES=JSON.parse(localStorage.getItem(KEY+"-ric")||"[]")}catch(e){}
let rulesRan=false;
const monthStart=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1).getTime()};
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const today=()=>ymd(new Date());
const yest=()=>{const d=new Date();d.setDate(d.getDate()-1);return ymd(d)};
const curMonth=()=>today().slice(0,7);
const monthOf=r=>r.mese||(r.data||ymd(new Date(r.ts))).slice(0,7);
const dayLabel=v=>v===today()?"oggi":v===yest()?"ieri":new Date(v+"T12:00").toLocaleDateString("it-IT",{weekday:"short",day:"numeric",month:"short"});
let cur=ME;try{cur=sessionStorage.getItem(KEY+"-user")||ME}catch(e){}
const avOf=u=>{const av=document.createElement("span");av.className="av";av.textContent=u.nome[0];av.style.background=u.col;return av};
const userOf=id=>USERS.find(u=>u.id===id)||EX.find(u=>u.id===id)||{id,nome:"?",col:"#888"};
if(!USERS.some(u=>u.id===cur))cur=ME;
let shown=false;try{shown=sessionStorage.getItem(KEY+"-tot")==="1"}catch(e){}

// ---- archivio: db condiviso se disponibile, altrimenti memoria del browser
function loadLocal(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}}
function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(rows.slice(0,500)))}catch(e){}}
rows=loadLocal();

function connect(){
  $("store").textContent="Gruppo "+ctx.nomeGruppo+" · salvato online.";
  db.collection("movimenti").orderBy("ts","desc").limit(400).onSnapshot(snap=>{
    rows=snap.docs.map(d=>({id:d.id,...d.data()}));
    renderTot();
  },()=>{$("store").textContent="Archivio non raggiungibile: riprova tra poco."});
  db.doc("impostazioni/categorie").onSnapshot(snap=>{
    if(snap.exists){const c=snap.data();if(Array.isArray(c.out)&&Array.isArray(c.in)){CATS={out:[...c.out],in:[...c.in],colori:{...(c.colori||{})},tetti:{...(c.tetti||{})},gruppi:c.gruppi?JSON.parse(JSON.stringify(c.gruppi)):preset().gruppi};if(state.view==="cats")renderCats();if(state.view==="step2")renderChips()}}
  },()=>{});
  db.collection("ricorrenze").onSnapshot(snap=>{
    RULES=snap.docs.map(d=>({id:d.id,...d.data()}));
    if(state.view==="cats")renderCats();if(state.view==="recs")renderRecs();
    if(!rulesRan&&!snap.metadata?.fromCache){rulesRan=true;runRules()}
  },()=>{});
  db.collection("persone").onSnapshot(snap=>{
    extra=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.ts||0)-(b.ts||0));
    setPeople();renderWho();if($("sheet").classList.contains("on"))fillList();
  },()=>{});
  db.collection("membri").onSnapshot(snap=>{
    const l=snap.docs.map(d=>({id:d.id,...d.data()}));if(!l.some(m=>m.id===ME))return;
    membri=l;setPeople();if(!USERS.some(u=>u.id===cur))cur=ME;renderWho();if($("sheet").classList.contains("on"))fillList();
  },()=>{});
  db.collection("movimenti").where("mese","==",curMonth()).onSnapshot(snap=>{
    monthRows=snap.docs.map(d=>({id:d.id,...d.data()}));renderTot();
  },()=>{});
}

// tiene allineata anche la copia completa usata da statistiche e ricerca
function syncAll(r,id){if(!allRows||allRows===rows)return;allRows=allRows.filter(x=>x.id!==(r?r.id:id));if(r)allRows.push(r)}
async function addRow(r){
  syncAll(r);
  rows.unshift(r);if(monthRows)monthRows.unshift(r);renderTot();
  if(db){try{await db.doc("movimenti/"+r.id).set(r)}catch(e){toast("Non salvato, riprova",false);rows=rows.filter(x=>x.id!==r.id);syncAll(null,r.id);if(monthRows)monthRows=monthRows.filter(x=>x.id!==r.id);renderTot();return false}}
  else saveLocal();
  return true;
}
async function writeRow(r){
  syncAll(r);
  rows=[r,...rows.filter(x=>x.id!==r.id)].sort((a,b)=>b.ts-a.ts);
  if(monthRows&&r.mese===curMonth())monthRows=[r,...monthRows.filter(x=>x.id!==r.id)];
  if(db){try{await db.doc("movimenti/"+r.id).set(r)}catch(e){}}else saveLocal();
}
async function delRow(id){
  syncAll(null,id);
  rows=rows.filter(x=>x.id!==id);if(monthRows)monthRows=monthRows.filter(x=>x.id!==id);renderTot();
  if(db){try{await db.doc("movimenti/"+id).delete()}catch(e){}}else saveLocal();
}

// ---- navigazione
function show(v){
  state.view=v;document.body.dataset.v=v;document.body.style.removeProperty("--a1");
  document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id===v));
  document.body.className=v==="home"||v==="cats"||v==="stats"||v==="det"||v==="movs"||v==="log"||v==="recs"||v==="cmp"?"":state.tipo;
  renderWhoE();
  if(v==="det"&&(!detStack.length||!main)){v="stats";state.view=v;document.body.dataset.v=v;document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id===v))}
  if(v==="stats"&&!main)loadStats();else if(v==="stats")renderStats();
  if(v==="det")renderDet();
  if(v==="movs"){if(!mv)return show("cats");renderMovs()}
  if(v==="cats")renderCats();
  if(v==="log")renderLog();
  if(v==="cmp")renderCmp();
  if(v==="recs")renderRecs();
  if(v==="step1"){$("t1").textContent=state.tipo==="out"?"Nuova uscita":"Nuova entrata";$("amount").value=state.importo!=null?eur(state.importo):"";amtFit();$("err1").textContent="";$("memo").value=state.memo||"";renderWhen();setTimeout(()=>$("amount").focus(),50)}
  if(v==="step2"){$("t2").textContent=state.tipo==="out"?"Dove hai speso?":"Da dove arriva?";{const p=$("sum"),b=document.createElement("b"),d=document.createElement("span");b.textContent=(state.tipo==="out"?"− ":"+ ")+eur(state.importo)+" €";d.textContent=state.data==null?mLabel(state.mese||curMonth(),true):dayLabel(state.data);p.replaceChildren(b,d)}$("q").value="";renderChips()}
  scrollTo(0,0);
}
function start(tipo){state.tipo=tipo;state.importo=null;state.memo="";state.data=today();state.mese=curMonth();state.utente=cur;show("step1")}
// ---- data: oggi di default, modificabile, oppure solo il mese
// tre mesi indietro e tre avanti, più quello già scelto se è fuori
function monthOpts(sel,val,short){const cm=curMonth(),l=Array.from({length:7},(_,i)=>mAdd(cm,3-i));if(!l.includes(val))l.push(val);l.sort().reverse();
  if(sel.dataset.l!==l.join()){sel.dataset.l=l.join();sel.textContent="";l.forEach(m=>sel.appendChild(new Option(cap(short?mLabelX(m):mLabel(m,true)),m)))}sel.value=val}
function renderWhen(){
  const v=state.data;monthOpts($("dMon"),v==null?state.mese||curMonth():curMonth());
  $("dToday").classList.toggle("sel",v===today());
  $("dYest").classList.toggle("sel",v===yest());
  $("dMon").classList.toggle("sel",v==null);
  $("day").value=v||"";$("day").classList.toggle("off",v==null);
  $("day").classList.toggle("sel",v!=null&&v!==today()&&v!==yest());
  [["dToday",v===today()],["dYest",v===yest()]].forEach(([i,on])=>$(i).setAttribute("aria-pressed",String(on)));
}
const setDay=v=>{state.data=v;if(v!=null)state.mese=curMonth();renderWhen();};
$("dToday").onclick=()=>setDay(today());
$("dYest").onclick=()=>setDay(yest());
// toccarlo basta a scegliere il mese mostrato; dalla tendina se ne sceglie un altro
for(const ev of["click","change"])$("dMon").addEventListener(ev,e=>{state.mese=e.target.value;setDay(null)});
$("day").addEventListener("change",e=>setDay(e.target.value||today()));
$("memo").addEventListener("input",e=>{state.memo=e.target.value;});
$("goOut").onclick=()=>start("out");
$("goIn").onclick=()=>start("in");
$("back1").onclick=()=>show("home");
$("back2").onclick=()=>show("step1");

// ---- passo 1: importo
function parseAmt(s){
  s=s.replace(/\s|€/g,"");
  if(s.includes(",")) s=s.replace(/\./g,"").replace(",",".");
  const n=Number(s);
  return Number.isFinite(n)&&n>0?Math.round(n*100)/100:null;
}
// la cifra resta al centro con l'euro accanto, e si rimpicciolisce se è lunga
function amtFit(){const v=$("amount").value||"0,00",n=[...v].reduce((a,c)=>a+(/\d/.test(c)?.64:.3),.12),fs=Math.min(72,250/n);$("amount").style.fontSize=fs+"px";$("amount").style.width=n*fs+"px"}
$("amount").addEventListener("input",e=>{e.target.value=e.target.value.replace(/[^\d.,]/g,"");$("err1").textContent="";amtFit()});
$("f1").addEventListener("submit",e=>{
  e.preventDefault();
  const n=parseAmt($("amount").value);
  if(n==null){$("err1").textContent="Scrivi un importo, per esempio 12,50";$("amount").focus();return}
  state.importo=n;show("step2");
});

// ---- passo 2: categoria
const G=t=>{CATS.gruppi=CATS.gruppi||{out:{},in:{}};return CATS.gruppi[t]=CATS.gruppi[t]||{}};
const groupOf=(t,c)=>{const g=G(t);return Object.keys(g).find(k=>g[k].includes(c))||null};
const rowGroup=r=>CATS[r.tipo].includes(r.categoria)?groupOf(r.tipo,r.categoria):r.gruppo||null;
function usage(t){const u={};rows.filter(r=>r.tipo===t).forEach(r=>u[r.categoria]=(u[r.categoria]||0)+1);return u}
function cats(){
  const all=CATS[state.tipo],use=usage(state.tipo);
  return all.map((c,i)=>({c,i,u:use[c]||0})).sort((a,b)=>b.u-a.u||a.i-b.i).map(x=>x.c);
}
function chip(label,dotCol,cls,fn,pre,post){
  const b=document.createElement("button");b.type="button";if(cls)b.className=cls;
  if(dotCol){const dt=document.createElement("span");dt.className="dot";dt.style.background=dotCol;b.style.setProperty("--c",dotCol);b.appendChild(dt)}
  if(pre){const sm=document.createElement("small");sm.textContent=pre;b.appendChild(sm)}
  b.append(label);
  if(post){const i=document.createElement("i");i.textContent=post;b.appendChild(i)}
  b.onclick=fn;$("chips").appendChild(b);return b;
}
function renderChips(){
  const t=state.tipo,q=norm($("q").value),list=cats(),g=G(t),use=usage(t);
  $("chips").textContent="";
  if(q){
    const hits=list.filter(c=>norm(c).includes(q)||norm(groupOf(t,c)||"").includes(q)).sort((a,b)=>norm(b).startsWith(q)-norm(a).startsWith(q));
    hits.forEach((c,i)=>{const gr=groupOf(t,c);chip(c,colorOf(t,c),i===0?"hit":"",()=>pick(c),gr?gr+" ·":"")});
  }else{
    // solo categorie: i gruppi non si possono scegliere
    list.forEach(c=>chip(c,colorOf(t,c),"",()=>pick(c)));
  }
  const raw=$("q").value.trim();
  if(raw&&!list.some(c=>norm(c)===q))chip("Nuova: "+raw,null,"new",()=>pick(raw)).insertAdjacentHTML("afterbegin",ico("add"));
}
$("q").addEventListener("input",renderChips);
$("f2").addEventListener("submit",e=>{e.preventDefault();const f=$("chips").querySelector("button");if(f)f.click()});

async function pick(cat){
  const d=new Date();
  const r={id:d.getTime().toString(36)+Math.random().toString(36).slice(2,7),utente:state.utente||cur,tipo:state.tipo,importo:state.importo,categoria:cat,ts:d.getTime(),data:state.data??null,senzaData:state.data==null,mese:state.data?state.data.slice(0,7):state.mese||curMonth()};
  const memo=(state.memo||"").trim();if(memo)r.memo=memo;
  const tipo=state.tipo,imp=state.importo;
  if(!CATS[tipo].some(c=>norm(c)===norm(cat))){CATS[tipo]=[...CATS[tipo],cat];newColor(tipo,cat);saveCats()}
  r.gruppo=groupOf(tipo,cat);
  state.importo=null;state.memo="";show("home");
  if(await addRow(r)){lastSaved=r.id;undoFn=()=>delRow(r.id);toast(`${tipo==="out"?"−":"+"} ${eur(imp)} € · ${cat}${tipo==="out"&&r.mese===curMonth()?tettoLeft(cat):""}`,true)}
}

// ---- resoconto del mese (tutti i movimenti del gruppo)
const EYE=ico('eye');
const EYE_OFF=ico('eyeoff');
function renderTot(){
  const box=$("sumbox"),eye=$("eye");
  box.classList.toggle("hid",!shown);
  eye.innerHTML=shown?EYE_OFF:EYE;eye.setAttribute("aria-pressed",String(shown));eye.setAttribute("aria-label",shown?"Nascondi i totali del mese":"Mostra i totali del mese");
  const cm=curMonth(),src=(monthRows||rows).filter(r=>monthOf(r)===cm);
  let tin=0,tout=0;src.forEach(r=>{if(r.tipo==="in")tin+=r.importo;else tout+=r.importo});
  const bal=Math.round((tin-tout)*100)/100;
  if(!shown){["tIn","tOut","tBal"].forEach(i=>$(i).textContent="•••• €");$("tBal").className="";return}
  $("tIn").textContent=sgn(tin);
  $("tOut").textContent=sgn(-tout);
  $("tBal").textContent=sgn(bal);
  $("tBal").className=bal<0?"neg":bal>0?"pos":"";
}
$("eye").onclick=()=>{shown=!shown;try{sessionStorage.setItem(KEY+"-tot",shown?"1":"0")}catch(e){}renderTot()};
function toast(msg,canUndo){
  $("tmsg").textContent=msg;$("undo").style.display=canUndo?"":"none";
  $("toast").classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>$("toast").classList.remove("on"),5000);
}
$("undo").onclick=()=>{if(undoFn){undoFn();undoFn=null}$("toast").classList.remove("on")};

// ---- chi ha fatto la spesa / chi ha guadagnato (vale solo per questo inserimento)
let sheetMode="session";
function renderWhoE(){
  const u=userOf(state.utente||cur);
  ["as1","as2"].forEach(id=>{const b=$(id);b.textContent="";
    const sm=document.createElement("small");sm.textContent=payL(state.tipo);
    const sp=document.createElement("span"),av=document.createElement("span");av.className="av";av.textContent=u.nome[0];av.style.background=u.col;sp.append(av,u.nome);
    b.append(sm,sp);b.setAttribute("aria-label",sm.textContent+": "+u.nome+". Tocca per cambiare");});
}
$("as1").onclick=$("as2").onclick=()=>{sheetMode="entry";openSheet()};
// ---- utente attivo e cambio utente (vale per questa sessione)
function renderWho(){const u=userOf(cur);$("whoAv").textContent=u.nome[0];$("whoAv").style.background=u.col;$("whoName").textContent=u.nome}
function openSheet(){$("shT").textContent=sheetMode==="entry"?payL(state.tipo):"Chi sta inserendo?";fillList();$("addF").classList.remove("on");$("addN").value="";$("sheet").classList.add("on");setTimeout(()=>$("ulist").querySelector('[aria-current="true"]')?.focus(),30)}
function fillList(){
  const ul=$("ulist");ul.textContent="";
  USERS.forEach(u=>{
    const li=document.createElement("li"),b=document.createElement("button");
    const av=document.createElement("span");av.className="av";av.textContent=u.nome[0];av.style.background=u.col;
    const n=document.createElement("span");n.textContent=u.nome+(u.id===ME?" (tu)":"");
    const sel=sheetMode==="entry"?(state.utente||cur):cur;
    const ck=document.createElement("i");ck.innerHTML=u.id===sel?ico("check"):"";
    b.append(av,n,ck);b.setAttribute("aria-current",String(u.id===sel));
    b.onclick=()=>{if(sheetMode==="entry"){state.utente=u.id;renderWhoE();closeSheet();return}
      cur=u.id;try{sessionStorage.setItem(KEY+"-user",cur)}catch(e){}renderWho();closeSheet();toast("Ora inserisci come "+u.nome,false)};
    li.appendChild(b);ul.appendChild(li);
  });
  const li=document.createElement("li"),b=document.createElement("button");b.className="add";
  b.innerHTML='<span class="av">'+ico("invite")+'</span><span>Invita nel gruppo</span><i></i>';
  b.onclick=()=>{closeSheet();openInvite(sheetMode)};
  li.appendChild(b);ul.appendChild(li);
}
$("addF").addEventListener("submit",async e=>{
  e.preventDefault();
  const nome=$("addN").value.trim().replace(/\s+/g," ");if(!nome)return;
  if(USERS.some(u=>u.nome.toLowerCase()===nome.toLowerCase())){toast(nome+" c'è già",false);return}
  const u={id:"u"+Date.now().toString(36),nome,col:COLS[(membri.length+extra.length)%COLS.length],ts:Date.now()};
  extra=[...extra,u];setPeople();fillList();
  $("addN").value="";$("addF").classList.remove("on");toast(nome+" aggiunto al gruppo",false);
  if(db){try{await db.doc("persone/"+u.id).set(u)}catch(err){toast("Non salvato, riprova",false)}}
  else try{localStorage.setItem(KEY+"-utenti",JSON.stringify(extra))}catch(err){}
});
function closeSheet(){$("sheet").classList.remove("on")}
$("who").onclick=()=>{sheetMode="session";openSheet()};$("shX").onclick=closeSheet;
$("sheet").addEventListener("click",e=>{if(e.target.id==="sheet")closeSheet()});
addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet()});
renderWho();
// ---- menu in alto: invita nel gruppo, condividi l'app
const APP_URL=location.origin+location.pathname;
const menuOpen=on=>{$("menu").hidden=!on;$("menuB").setAttribute("aria-expanded",String(on))};
const closeInf=()=>$("inf").classList.remove("on");
function openInf(t,p,go,fn){menuOpen(false);$("infT").textContent=t;$("infP").textContent=p;$("infGo").hidden=!go;$("infGo").textContent=go||"";$("infGo").onclick=fn||null;$("inf").classList.add("on")}
$("menuB").onclick=()=>menuOpen($("menu").hidden);
addEventListener("click",e=>{if(!e.target.closest(".mwrap"))menuOpen(false)});
addEventListener("keydown",e=>{if(e.key==="Escape"){menuOpen(false);closeInf()}});
$("infX").onclick=closeInf;
$("inf").addEventListener("click",e=>{if(e.target.id==="inf")closeInf()});
// persona senza account (per esempio un figlio): si aggiunge solo il nome
const addNamed=()=>{openSheet();$("addF").classList.add("on");setTimeout(()=>$("addN").focus(),60)};
const openInvite=mode=>{menuOpen(false);sheetMode=mode;ctx.invita(addNamed)};
$("mGrp").onclick=()=>{menuOpen(false);ctx.gruppo()};
$("mInv").onclick=()=>openInvite("session");
$("mShare").onclick=()=>{
  menuOpen(false);
  if(navigator.share)navigator.share({title:"Wallet Family",url:APP_URL}).catch(()=>{});
  else navigator.clipboard.writeText(APP_URL).then(()=>toast("Link copiato",false),()=>openInf("Condividi l'app",APP_URL));
};
// ---- gestione categorie
// colori: ognuno diverso, assegnato una volta e poi tenuto
const hue=n=>`hsl(${Math.round((n*137.508)%360)} 75% 62%)`;
function ensureColors(){
  CATS.colori={...(CATS.colori||{})};
  let n=Object.keys(CATS.colori).length;
  ["out","in"].forEach(t=>{CATS[t].forEach(c=>{const k=t+"|"+c;if(!CATS.colori[k])CATS.colori[k]=hue(n++)});Object.keys(G(t)).forEach(gn=>{const k=t+"|#"+gn;if(!CATS.colori[k])CATS.colori[k]=hue(n++)})});
}
// le sottocategorie prendono il colore del gruppo, dal più scuro al più chiaro
function colorOf(t,c){
  const own=colorOfRaw(t,c);if(c[0]==="#"&&G(t)[c.slice(1)]||own[0]==="#")return own;
  const g=groupOf(t,c);if(!g)return own;
  const base=colorOfRaw(t,"#"+g),kids=G(t)[g].filter(x=>CATS[t].includes(x)),i=kids.indexOf(c),n=kids.length;
  let H,S,L;const m=/hsl\((\d+)\s+(\d+)%\s+(\d+)%\)/.exec(base);
  if(m)[,H,S,L]=m;else{const q=toHsv(base),l=q.v*(1-q.s/2);H=Math.round(q.h);L=Math.round(l*100);S=Math.round(l<=0||l>=1?0:(q.v-l)/Math.min(l,1-l)*100)}
  return i<0?own:`hsl(${H} ${S}% ${n<2?L:Math.round(44+i*(36/(n-1)))}%)`}
function colorOfRaw(t,c){const k=t+"|"+c;if(!CATS.colori?.[k])ensureColors();return neon(CATS.colori[k]||"#888")}
// tinte più accese, che saltano il rosso delle uscite e il verde delle entrate
function neon(c){const m=/^hsl\((\d+)/.exec(c);if(!m)return c;let h=18+m[1]/360*232;if(h>92)h+=85;return `hsl(${Math.round(h)} 88% ${[62,72,56][m[1]%3]}%)`}
function newColor(t,c){ensureColors();const k=t+"|"+c;if(!CATS.colori[k])CATS.colori[k]=hue(Object.keys(CATS.colori).length)}
async function saveCats(){
  try{localStorage.setItem(KEY+"-cat",JSON.stringify(CATS))}catch(e){}
  if(db){try{await db.doc("impostazioni/categorie").set({out:CATS.out,in:CATS.in,colori:CATS.colori,gruppi:CATS.gruppi,tetti:CATS.tetti||{}})}catch(e){toast("Categorie non salvate, riprova",false)}}
}
function catRow(c,sub){
  const t=catTipo,li=document.createElement("li"),x=document.createElement("button"),dt=document.createElement("span");
  if(sub)li.className="sub";
  dt.className="dot";dt.style.background=colorOf(t,c);
  const n=document.createElement("div");n.className="nm";const nb=document.createElement("button");nb.className="open";nb.textContent=c;nb.onclick=()=>openMovs(t,c);nb.setAttribute("aria-label","Movimenti di "+c);
  n.append(nb);const tb=t==="out"&&tettoBar(tettoKey(t,c));if(tb)n.append(tb);
  const nr=rulesOf(t,c).filter(r=>!ended(r)).length;if(nr){const q=document.createElement("span");q.className="rq";q.innerHTML=ico("loop");if(nr>1)q.append(String(nr));q.title=nr===1?"1 ricorrenza attiva":nr+" ricorrenze attive";nb.appendChild(q)}
  x.className="x";x.innerHTML=ico("x");x.setAttribute("aria-label","Elimina "+c);
  let tm=null;x.onclick=()=>{
    if(x.classList.contains("arm")){clearTimeout(tm);delCat(t,c);return}
    x.classList.add("arm");x.textContent="Elimina";tm=setTimeout(()=>{x.classList.remove("arm");x.innerHTML=ico("x")},3000)};
  const ed=document.createElement("button");ed.className="ed";ed.innerHTML=PEN;ed.setAttribute("aria-label","Modifica "+c);ed.onclick=()=>openRename(t,c,false);
  li.append(dt,n,ed,x);$("clist").appendChild(li);return li;
}
// gruppi chiusi finché non si tocca la linea colorata a sinistra (o il nome)
const openG=new Set();
function renderCats(){
  const t=catTipo,g=G(t);
  $("segOut").setAttribute("aria-pressed",String(t==="out"));$("segIn").setAttribute("aria-pressed",String(t==="in"));
  const ul=$("clist");ul.textContent="";
  Object.keys(g).forEach(k=>{
    const li=document.createElement("li");li.className="gh";
    const gk=t+"|"+k,col=colorOf(t,"#"+k),subs=[];li.style.setProperty("--g",col);
    const dt=document.createElement("button");dt.className="gl";dt.appendChild(document.createElement("span"));
    const n=document.createElement("button");n.className="nm";const b=document.createElement("b");b.textContent=k;
    const sync=an=>{const on=openG.has(gk);li.classList.toggle("open",on);subs.forEach(x=>{x.hidden=!on;x.classList.toggle("an",an)});
      dt.setAttribute("aria-expanded",String(on));n.setAttribute("aria-expanded",String(on));dt.setAttribute("aria-label",(on?"Chiudi ":"Apri ")+"il gruppo "+k)};
    dt.onclick=n.onclick=()=>{openG.has(gk)?openG.delete(gk):openG.add(gk);sync(true)};
    const sm=document.createElement("small");sm.textContent=g[k].length===1?"1 voce":g[k].length+" voci";b.appendChild(sm);n.appendChild(b);const tb=t==="out"&&tettoBar(tettoKey(t,k,true));if(tb)n.appendChild(tb);
    const x=document.createElement("button");x.className="x";x.innerHTML=ico("x");x.setAttribute("aria-label","Elimina il gruppo "+k);
    let tm=null;x.onclick=()=>{
      if(x.classList.contains("arm")){clearTimeout(tm);delGroup(t,k);return}
      x.classList.add("arm");x.textContent="Elimina gruppo";tm=setTimeout(()=>{x.classList.remove("arm");x.innerHTML=ico("x")},3000)};
    const ed=document.createElement("button");ed.className="ed";ed.innerHTML=PEN;ed.setAttribute("aria-label","Modifica il gruppo "+k);ed.onclick=()=>openRename(t,k,true);
    li.append(dt,n,ed,x);ul.appendChild(li);
    CATS[t].filter(c=>g[k].includes(c)).forEach(c=>{const s=catRow(c,true);s.style.setProperty("--g",col);subs.push(s)});sync(false);
  });
  const free=CATS[t].filter(c=>!groupOf(t,c));
  if(Object.keys(g).length&&free.length){const li=document.createElement("li");li.className="lab";li.textContent="Senza gruppo";ul.appendChild(li)}
  free.forEach(c=>catRow(c,false));
}
function delGroup(t,k){
  const prev=JSON.parse(JSON.stringify(CATS.gruppi));
  delete G(t)[k];saveCats();renderCats();
  undoFn=()=>{CATS.gruppi=prev;saveCats();if(state.view==="cats")renderCats()};
  toast("Gruppo "+k+" eliminato, le sottocategorie restano",true);
}
function delCat(tipo,c){
  const prev=[...CATS[tipo]],ru=rulesOf(tipo,c),pg=JSON.parse(JSON.stringify(CATS.gruppi||{}));
  CATS[tipo]=CATS[tipo].filter(x=>x!==c);const g=G(tipo);Object.keys(g).forEach(k=>g[k]=g[k].filter(x=>x!==c));saveCats();ru.forEach(x=>delRule(x.id));renderCats();
  undoFn=()=>{CATS[tipo]=prev;CATS.gruppi=pg;saveCats();ru.forEach(saveRule);if(state.view==="cats")renderCats()};
  toast(c+" eliminata",true);
}
$("aCats").onclick=()=>{openG.clear();catTipo="out";show("cats")};
$("backC").onclick=()=>show("home");
$("segOut").onclick=()=>{catTipo="out";renderCats()};
$("segIn").onclick=()=>{catTipo="in";renderCats()};
const PEN=ico('pen');
// ---- crea o modifica una categoria o un gruppo, con il colore
// colore salvato: "hsl(...)" = automatico, "#rrggbb" = scelto a mano
const SW=["#ff8552","#ffb02e","#ffe14d","#d2f04a","#a3bf3c","#35e0e6","#4cc3ff","#7ba4ff","#5a5cff","#9a6bff","#c65cff","#ff6bf0","#ff5fa8","#ffb3d9","#c9a27a"];
const hex2=v=>Math.round(v).toString(16).padStart(2,"0");
function hsv2hex(h,s,v){const f=n=>{const k=(n+h/60)%6;return 255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))};return "#"+hex2(f(5))+hex2(f(3))+hex2(f(1))}
function toHsv(c){const el=document.createElement("i");el.style.color=c;const[r,g,b]=(el.style.color.match(/[\d.]+/g)||[136,136,136]).map(n=>n/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);
  let h=!d?0:v===r?(g-b)/d:v===g?2+(b-r)/d:4+(r-g)/d;return{h:(h*60+360)%360,s:v?d/v:0,v}}
function freeHue(){const u=new Set(Object.values(CATS.colori||{}));let n=0;while(n<400&&u.has(hue(n)))n++;return hue(n)}
function setColor(t,key,pick){ensureColors();const k=t+"|"+key,old=CATS.colori[k];if(pick)CATS.colori[k]=pick;else if(!old||old[0]==="#"){delete CATS.colori[k];CATS.colori[k]=freeHue()}}
let rn=null,pickC=null,hsv={h:0,s:1,v:1};
const rnGroup=()=>rn.isGroup?"":$("catG").value;
function shownCol(){
  if(pickC)return pickC;
  const raw=!rn.create&&CATS.colori[rn.t+"|"+(rn.isGroup?"#":"")+rn.name],g=rnGroup();
  if(raw&&raw[0]!=="#"&&(rn.isGroup||g===(groupOf(rn.t,rn.name)||"")))return colorOf(rn.t,(rn.isGroup?"#":"")+rn.name);
  return g?colorOf(rn.t,"#"+g):raw&&raw[0]!=="#"?neon(raw):neon(freeHue());
}
function pickUI(moveWheel=true){
  const c=shownCol(),g=rnGroup();
  $("rnDot").style.background=c;
  $("swA").setAttribute("aria-pressed",String(!pickC));
  $("sws").querySelectorAll("[data-c]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.c===pickC)));
  $("rnH").textContent=rn.isGroup?"Le sottocategorie prendono le sfumature di questo colore.":g?"Auto usa una sfumatura del gruppo "+g+".":"Auto sceglie un colore diverso dagli altri.";
  if(moveWheel)hsv=toHsv(c);
  const a=hsv.h*Math.PI/180,k=$("whK");k.style.left=50+50*hsv.s*Math.sin(a)+"%";k.style.top=50-50*hsv.s*Math.cos(a)+"%";k.style.background=c;
  $("whV").value=Math.round(hsv.v*100);$("whV").style.setProperty("--c",hsv2hex(hsv.h,hsv.s,1));
  $("wheel").setAttribute("aria-valuenow",String(Math.round(hsv.h)));$("wheel").setAttribute("aria-valuetext",c);
}
const fromWheel=()=>{hsv.v=Math.max(.4,hsv.v);pickC=hsv2hex(hsv.h,hsv.s,hsv.v);pickUI(false)};
function wheelAt(e){const r=$("wheel").getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;
  hsv.h=(Math.atan2(x,-y)*180/Math.PI+360)%360;hsv.s=Math.min(1,Math.hypot(x,y));fromWheel()}
$("wheel").addEventListener("pointerdown",e=>{e.preventDefault();$("wheel").focus({focusVisible:false});$("wheel").setPointerCapture(e.pointerId);wheelAt(e)});
$("wheel").addEventListener("pointermove",e=>{if($("wheel").hasPointerCapture(e.pointerId))wheelAt(e)});
$("wheel").addEventListener("keydown",e=>{const d={ArrowRight:[6,0],ArrowLeft:[-6,0],ArrowUp:[0,.06],ArrowDown:[0,-.06]}[e.key];if(!d)return;e.preventDefault();hsv.h=(hsv.h+d[0]+360)%360;hsv.s=Math.max(0,Math.min(1,hsv.s+d[1]));fromWheel()});
$("whV").addEventListener("input",e=>{hsv.v=e.target.value/100;fromWheel()});
SW.forEach(c=>{const b=document.createElement("button");b.type="button";b.dataset.c=c;b.style.background=c;b.setAttribute("aria-label","Colore "+c);b.onclick=()=>{pickC=c;pickUI()};$("sws").appendChild(b)});
$("swA").onclick=()=>{pickC=null;pickUI()};
const wheelOpen=on=>{$("whBox").hidden=!on;$("whB").setAttribute("aria-expanded",String(on))};
$("whB").onclick=()=>{const on=$("whBox").hidden;wheelOpen(on);if(on){pickUI();$("whBox").scrollIntoView({block:"nearest"})}};
$("catG").addEventListener("change",()=>{if($("catG").value&&pickC&&presetCol(rn.t,rn.name)&&pickC===PRESET.colori[rn.t+"|"+rn.name])pickC=null;pickUI()});
function openForm(t,name,isGroup,create){
  ensureColors();rn={t,name,isGroup,create,add:[]};$("rnKN").value="";
  const raw=create?null:CATS.colori[t+"|"+(isGroup?"#":"")+name];pickC=raw&&raw[0]==="#"?raw:null;
  $("rnT").textContent=create?(isGroup?"Nuovo gruppo":"Nuova categoria"):isGroup?"Modifica il gruppo":"Modifica la categoria";
  $("rnI").value=name;$("rnI").placeholder=isGroup?"es. auto":"es. palestra";
  const gs=Object.keys(G(t)),sel=$("catG");sel.textContent="";sel.appendChild(new Option("Nessun gruppo",""));gs.forEach(k=>sel.appendChild(new Option("in: "+k,k)));
  sel.value=!create&&!isGroup&&groupOf(t,name)||"";$("rnGB").hidden=isGroup||!gs.length;
  const te=!create&&CATS.tetti?.[tettoKey(t,name,isGroup)];$("rnTB").hidden=t!=="out";$("rnB").value=te?eur(te):"";
  $("rnRB").hidden=create||isGroup;rnRules();rnKids();
  $("rnS").textContent=create?(isGroup?"Crea":"Aggiungi"):"Salva";
  $("toast").classList.remove("on");wheelOpen(false);pickUI();$("rn").classList.add("on");$("rn").firstElementChild.scrollTop=0;
  if(create)setTimeout(()=>$("rnI").focus(),40);
}
// categorie da mettere nel gruppo: restano in attesa finché non si salva
function rnKids(){
  $("rnKB").hidden=!rn.isGroup;if(!rn.isGroup)return;const t=rn.t,g=G(t),old=rn.create?[]:(g[rn.name]||[]).filter(c=>CATS[t].includes(c));
  const mk=(box,c,cls,col,fn,lab)=>{const b=document.createElement(fn?"button":"span"),dt=document.createElement("span");if(fn){b.type="button";b.onclick=fn;b.setAttribute("aria-label",lab)}b.className=cls;dt.className="dot";dt.style.background=col;b.append(dt,c);if(cls==="new")b.insertAdjacentHTML("beforeend",ico("x"));box.appendChild(b)};
  const a=$("rnK"),f=$("rnF2");a.textContent=f.textContent="";
  old.forEach(c=>mk(a,c,"",colorOf(t,c)));rn.add.forEach(c=>mk(a,c,"new",shownCol(),()=>{rn.add=rn.add.filter(x=>x!==c);rnKids()},"Togli "+c));
  if(!old.length&&!rn.add.length)a.textContent="Ancora nessuna.";
  const free=CATS[t].filter(c=>!groupOf(t,c)&&!rn.add.includes(c));free.forEach(c=>mk(f,c,"",colorOf(t,c),()=>{rn.add.push(c);rnKids()},"Aggiungi "+c+" al gruppo"));$("rnFB").hidden=!free.length;
}
function rnAddTyped(){
  const n=$("rnKN").value.trim().replace(/\s+/g," ");if(!n)return true;const t=rn.t,hit=CATS[t].find(c=>norm(c)===norm(n)),c=hit||n;
  if(rn.add.some(x=>norm(x)===norm(c))||!rn.create&&(G(t)[rn.name]||[]).includes(c)){toast(c+" c'è già",false);return false}
  rn.add.push(c);$("rnKN").value="";rnKids();return true;
}
$("rnKA").onclick=()=>{rnAddTyped();$("rnKN").focus()};
$("rnKN").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();rnAddTyped()}});
// un colore del preset non è una scelta a mano: entrando in un gruppo la voce prende la sfumatura del gruppo
const presetCol=(t,c)=>!!PRESET.colori[t+"|"+c]&&CATS.colori[t+"|"+c]===PRESET.colori[t+"|"+c];
function putKids(t,k){
  const g=G(t);rn.add.forEach(c=>{if(!CATS[t].includes(c))CATS[t]=[...CATS[t],c];Object.keys(g).forEach(x=>g[x]=g[x].filter(y=>y!==c));g[k].push(c);setColor(t,c,!presetCol(t,c)&&CATS.colori[t+"|"+c]?.[0]==="#"?CATS.colori[t+"|"+c]:null)});
  if(rn.add.length)openG.add(t+"|"+k);
}
function rnRules(){if(!rn||rn.create||rn.isGroup)return;const b=$("rnRL");b.textContent="";rulesOf(rn.t,rn.name).forEach(ru=>b.appendChild(ruleRow(ru,true)))}
$("rnRA").onclick=()=>openRec(rn.t,rn.name,null,false);
$("rnB").addEventListener("input",e=>{e.target.value=e.target.value.replace(/[^\d.,]/g,"")});
function setTetto(t,key){if(t!=="out")return;CATS.tetti={...(CATS.tetti||{})};const v=parseAmt($("rnB").value);if(v)CATS.tetti[t+"|"+key]=v;else delete CATS.tetti[t+"|"+key]}
const openRename=(t,name,isGroup)=>openForm(t,name,isGroup,false);
$("cAdd").onclick=()=>openForm(catTipo,"",false,true);
$("gAdd").onclick=()=>openForm(catTipo,"",true,true);
$("rnX").onclick=()=>$("rn").classList.remove("on");
$("rn").addEventListener("click",e=>{if(e.target.id==="rn")$("rn").classList.remove("on")});
$("rnF").addEventListener("submit",async e=>{
  e.preventDefault();
  const{t,name,isGroup,create}=rn,nw=$("rnI").value.trim().replace(/\s+/g," "),g=G(t);
  if(!nw){$("rnI").focus();return}
  if(isGroup?Object.keys(g).some(k=>(create||k!==name)&&norm(k)===norm(nw)):CATS[t].some(c=>(create||c!==name)&&norm(c)===norm(nw))){toast(nw+" c'è già",false);return}
  if(isGroup&&!rnAddTyped())return;
  const key=(isGroup?"#":"")+nw;
  if(create){
    if(isGroup){g[nw]=[];putKids(t,nw)}else{CATS[t]=[nw,...CATS[t]];const gs=$("catG").value;if(gs&&g[gs]){g[gs].push(nw);openG.add(t+"|"+gs)}}
    setColor(t,key,pickC);setTetto(t,key);saveCats();$("rn").classList.remove("on");renderCats();
    toast(isGroup?"Gruppo "+nw+" creato"+(rn.add.length?"":": aggiungi le categorie con la matita"):nw+" aggiunta",false);return;
  }
  ensureColors();
  if(nw!==name){
    if(isGroup){const ng={};Object.keys(g).forEach(k=>ng[k===name?nw:k]=g[k]);CATS.gruppi[t]=ng;if(openG.delete(t+"|"+name))openG.add(t+"|"+nw)}
    else{
      CATS[t]=CATS[t].map(c=>c===name?nw:c);
      Object.keys(g).forEach(k=>g[k]=g[k].map(c=>c===name?nw:c));
      rulesOf(t,name).forEach(ru=>saveRule({...ru,categoria:nw}));
    }
    const ok=t+"|"+(isGroup?"#":"")+name;CATS.colori[t+"|"+key]=CATS.colori[ok];delete CATS.colori[ok];if(CATS.tetti)delete CATS.tetti[ok];
  }
  if(isGroup)putKids(t,nw);
  if(!isGroup){const to=$("catG").value,g2=G(t);if(to!==(groupOf(t,nw)||"")){Object.keys(g2).forEach(k=>g2[k]=g2[k].filter(c=>c!==nw));if(g2[to]){g2[to].push(nw);openG.add(t+"|"+to)}}}
  setColor(t,key,pickC);setTetto(t,key);saveCats();$("rn").classList.remove("on");renderCats();
  if(nw===name){toast("Modifica salvata",false);return}
  // aggiorna anche i movimenti già salvati
  const field=isGroup?"gruppo":"categoria";let n=0;
  const fix=r=>r.tipo===t&&r[field]===name;
  const ren=r=>fix(r)?{...r,[field]:nw}:r;rows=rows.map(ren);if(allRows)allRows=allRows.map(ren);if(monthRows)monthRows=monthRows.map(ren);
  if(db){try{const snap=await db.collection("movimenti").where(field,"==",name).get();
    for(const d of snap.docs){const r=d.data();if(r.tipo!==t)continue;await db.doc("movimenti/"+d.id).set({...r,[field]:nw});n++}}catch(err){toast("Alcuni movimenti non sono stati aggiornati",false);return}}
  else saveLocal();
  toast((isGroup?"Gruppo":"Categoria")+" rinominata in "+nw,false);
});
// ---- movimenti di una categoria: elenco, modifica, cancella
let mv=null,mvRows=[];
async function openMovs(t,c){mv={t,c};mvRows=rows.filter(r=>r.tipo===t&&r.categoria===c);show("movs");
  if(db){try{const snap=await db.collection("movimenti").where("categoria","==",c).get();mvRows=snap.docs.map(d=>({id:d.id,...d.data()})).filter(r=>r.tipo===t);if(state.view==="movs")renderMovs()}catch(e){}}}
// la nota scritta a mano sta in "memo"; "nota" è il nome che arriva dalle ricorrenze
function noteBtn(r){const b=document.createElement("button");b.type="button";b.className="nb";b.textContent="NOTA";b.setAttribute("aria-label","Leggi la nota di "+r.categoria+", "+eur(r.importo)+" €");
  b.onclick=()=>openInf("Nota",r.memo,"Modifica",()=>{closeInf();openEdit(r)});return b}
const refreshLists=()=>{if(state.view==="movs"&&mv)renderMovs();if(state.view==="log")renderLog()};
const movDate=r=>r.data?new Date(r.data+"T12:00").toLocaleDateString("it-IT",{day:"numeric",month:"short",year:"numeric"}):mLabelX(monthOf(r));
const mLabelX=m=>{const[y,mo]=m.split("-").map(Number);return new Date(y,mo-1,1).toLocaleDateString("it-IT",{month:"short",year:"numeric"})};
const sortKey=r=>(r.data||monthOf(r)+"-15")+String(r.ts).padStart(15,"0");
function renderMovs(){
  const{t,c}=mv;$("mvDot").style.background=colorOf(t,c);document.body.style.setProperty("--a1",colorOf(t,c));$("mvT").textContent=c;
  const list=[...mvRows].sort((a,b)=>sortKey(b).localeCompare(sortKey(a)));
  const tot=list.reduce((s,r)=>s+r.importo,0);
  $("mvSum").textContent=list.length?(list.length===1?"1 movimento":list.length+" movimenti")+" · totale "+eur(tot)+" €":"Nessun movimento in questa categoria.";
  const ul=$("mvl");ul.textContent="";
  list.forEach(r=>{
    const li=document.createElement("li"),i=document.createElement("div");i.className="i";
    const b=document.createElement("b");b.textContent=(r.tipo==="out"?"− ":"+ ")+eur(r.importo)+" €";b.className=r.tipo==="out"?"neg":"pos";
    const sm=document.createElement("small"),u=userOf(r.utente||ME),av=document.createElement("span");av.className="av";av.textContent=u.nome[0];av.style.background=u.col;
    sm.append(movDate(r)+" · ",av,u.nome+(r.nota?" · "+r.nota:"")+(r.ricorrente?" · ricorrente":"")+(r.prova?" · prova":""));
    i.append(b,sm);
    const ed=document.createElement("button");ed.className="ed";ed.innerHTML=PEN;ed.setAttribute("aria-label","Modifica");ed.onclick=()=>openEdit(r);
    const x=document.createElement("button");x.className="x";x.innerHTML=ico("x");x.setAttribute("aria-label","Elimina");
    let tm=null;x.onclick=()=>{if(x.classList.contains("arm")){clearTimeout(tm);delMov(r);return}x.classList.add("arm");x.textContent="Elimina";tm=setTimeout(()=>{x.classList.remove("arm");x.innerHTML=ico("x")},3000)};
    li.append(i,...(r.memo?[noteBtn(r)]:[]),ed,x);ul.appendChild(li);
  });
}
async function delMov(r){
  mvRows=mvRows.filter(x=>x.id!==r.id);const p=delRow(r.id);refreshLists();await p;
  undoFn=()=>{if(mv&&mv.c===r.categoria)mvRows.push(r);writeRow(r);refreshLists();renderTot()};toast("Movimento eliminato",true);
}
let edR=null,edNo=false;
function openEdit(r){
  edR=r;edNo=!r.data;
  $("edT").textContent=r.tipo==="out"?"Modifica uscita":"Modifica entrata";
  $("edA").value=eur(r.importo);$("edD").value=r.data||"";$("edN").value=r.memo||"";
  const sel=$("edU");sel.textContent="";USERS.forEach(u=>sel.appendChild(new Option(u.nome,u.id)));sel.value=r.utente||ME;$("edUL").textContent=payL(r.tipo);monthOpts($("edM"),monthOf(r),true);edArm(false);
  const cs=$("edC");cs.textContent="";CATS[r.tipo].forEach(c=>cs.appendChild(new Option(c,c)));if(!CATS[r.tipo].includes(r.categoria))cs.appendChild(new Option(r.categoria,r.categoria));cs.value=r.categoria;
  edUI();$("ed").classList.add("on");
}
let edT=null;
function edArm(on){clearTimeout(edT);const b=$("edDel");b.classList.toggle("arm",on);b.textContent=on?"Conferma":"Elimina";if(on)edT=setTimeout(()=>edArm(false),3000)}
$("edDel").onclick=()=>{if(!$("edDel").classList.contains("arm"))return edArm(true);edArm(false);$("ed").classList.remove("on");delMov(edR)};
function edUI(){$("edM").classList.toggle("on",edNo);$("edD").classList.toggle("on",!edNo)}
for(const ev of["click","change"])$("edM").addEventListener(ev,()=>{edNo=true;edUI()});
$("edD").addEventListener("click",()=>{if($("edD").value){edNo=false;edUI()}});
$("edD").addEventListener("change",()=>{if($("edD").value){edNo=false;edUI()}});
$("edX").onclick=()=>$("ed").classList.remove("on");
$("ed").addEventListener("click",e=>{if(e.target.id==="ed")$("ed").classList.remove("on")});
$("edA").addEventListener("input",e=>{e.target.value=e.target.value.replace(/[^\d.,]/g,"")});
$("edF").addEventListener("submit",async e=>{
  e.preventDefault();
  const imp=parseAmt($("edA").value);if(imp==null){$("edA").focus();return}
  const d=edNo?null:($("edD").value||null),oldCat=edR.categoria,cat=$("edC").value;
  const r={...edR,importo:imp,data:d,senzaData:!d,mese:d?d.slice(0,7):$("edM").value,utente:$("edU").value,categoria:cat,gruppo:groupOf(edR.tipo,cat)};
  const memo=$("edN").value.trim();if(memo)r.memo=memo;else delete r.memo;
  if(d)r.ts=pd(d).getTime()+43200000;
  $("ed").classList.remove("on");
  mvRows=mvRows.filter(x=>x.id!==r.id);if(cat===mv?.c)mvRows.push(r);
  const p=writeRow(r);refreshLists();await p;
  if(rows.some(x=>x.id===r.id)&&r.mese!==curMonth()&&monthRows)monthRows=monthRows.filter(x=>x.id!==r.id);
  renderTot();toast("Modifica salvata"+(cat!==oldCat?" in "+cat:""),false);
});
$("backM").onclick=()=>show("cats");
// ---- tutti i movimenti: ricerca e filtri (si apre dal resoconto del mese)
let lg={q:"",t:"",u:"",n:80};
async function loadAll(){if(!db)return;try{const snap=await db.collection("movimenti").get();allRows=snap.docs.map(d=>({id:d.id,...d.data()}))}catch(e){}}
async function openLog(){lg={q:"",t:"",u:"",n:80};$("lq").value="";show("log");await loadAll();if(state.view==="log")renderLog()}
function renderLog(){
  [["lAll",""],["lOut","out"],["lIn","in"]].forEach(([i,t])=>$(i).setAttribute("aria-pressed",String(lg.t===t)));
  const us=$("lu");us.textContent="";
  [{id:"",nome:"Tutti"},...USERS].forEach(u=>{const b=document.createElement("button");b.type="button";if(u.id)b.append(avOf(u));b.append(u.nome);b.setAttribute("aria-pressed",String(lg.u===u.id));b.onclick=()=>{lg.u=u.id;lg.n=80;renderLog()};us.appendChild(b)});
  const w=norm(lg.q).split(/\s+/).filter(Boolean);
  const hit=r=>{if(lg.t&&r.tipo!==lg.t||lg.u&&(r.utente||ME)!==lg.u)return false;if(!w.length)return true;
    const h=norm([r.categoria,rowGroup(r)||"",r.nota||"",r.memo||"",userOf(r.utente||ME).nome,eur(r.importo),String(r.importo).replace(".",","),movDate(r),mLabel(monthOf(r),true),r.ricorrente?"ricorrente":""].join(" "));return w.every(x=>h.includes(x))};
  const list=(allRows||rows).filter(hit).map(r=>[sortKey(r),r]).sort((a,b)=>b[0]<a[0]?-1:1).map(x=>x[1]);
  let a=0,b=0;list.forEach(r=>r.tipo==="in"?a+=r.importo:b+=r.importo);
  $("lSum").textContent=list.length?(list.length===1?"1 movimento":list.length+" movimenti")+(b?" · uscite "+eur(b)+" €":"")+(a?" · entrate "+eur(a)+" €":""):"Nessun movimento trovato.";
  const ul=$("ll");ul.textContent="";let last="";
  list.slice(0,lg.n).forEach(r=>{
    const m=monthOf(r);if(m!==last){last=m;const h=document.createElement("li");h.className="mh";h.textContent=mLabel(m,true);ul.appendChild(h)}
    const li=document.createElement("li"),bt=document.createElement("button"),dt=document.createElement("span"),i=document.createElement("span"),n=document.createElement("b"),sm=document.createElement("small"),e=document.createElement("span"),u=userOf(r.utente||ME);
    dt.className="dot";dt.style.background=colorOf(r.tipo,r.categoria);i.className="i";n.textContent=r.nota||r.categoria;
    sm.append(avOf(u),u.nome+" · "+(r.data?dayLabel(r.data):mLabelX(monthOf(r)))+(r.nota?" · "+r.categoria:"")+(r.ricorrente?" · ricorrente":""));
    e.className="e "+(r.tipo==="out"?"neg":"pos");e.textContent=(r.tipo==="out"?"− ":"+ ")+eur(r.importo)+" €";
    i.append(n,sm);bt.append(dt,i,e);bt.onclick=()=>openEdit(r);li.appendChild(bt);if(r.memo){li.className="hn";li.appendChild(noteBtn(r))}ul.appendChild(li);
  });
  $("lMore").hidden=list.length<=lg.n;
}
$("goLog").onclick=openLog;
$("backL").onclick=()=>show("home");
$("lq").addEventListener("input",e=>{lg.q=e.target.value;lg.n=80;renderLog()});
$("lqF").addEventListener("submit",e=>{e.preventDefault();$("lq").blur()});
$("lAll").onclick=()=>{lg.t="";renderLog()};$("lOut").onclick=()=>{lg.t="out";renderLog()};$("lIn").onclick=()=>{lg.t="in";renderLog()};
$("lMore").onclick=()=>{lg.n+=120;renderLog()};
// ---- pagina delle ricorrenze
let recBack="home";
const perMonth=ru=>ru.unita==="mesi"?ru.importo/ru.ogni:ru.importo*365.25/12/7/ru.ogni;
function ruleRow(ru,short){
  const b=document.createElement("button"),dt=document.createElement("span"),i=document.createElement("span"),n=document.createElement("b"),sm=document.createElement("small"),e=document.createElement("span");b.type="button";
  const end=ended(ru),u=userOf(ru.utente||ME);
  dt.className="dot";dt.style.background=colorOf(ru.tipo,ru.categoria);i.className="i";n.textContent=ru.nome||(short?everyText(ru):ru.categoria);
  const bits=[];if(ru.nome&&!short)bits.push(ru.categoria);if(!short||ru.nome)bits.push(everyText(ru));bits.push(end?"terminata il "+dNum(ru.fine):"prossima "+dayLabel(occ(ru,ru.k||0)));if(ru.fine&&!end)bits.push("fino al "+dNum(ru.fine));bits.push(u.nome);
  sm.textContent=bits.join(" · ");e.className="e "+(end?"":ru.tipo==="out"?"neg":"pos");e.textContent=eur(ru.importo)+" €";
  i.append(n,sm);if(!short)b.append(dt);b.append(i,e);b.onclick=()=>openRec(ru.tipo,ru.categoria,ru,!short);return b;
}
function renderRecs(){
  const on=RULES.filter(r=>!ended(r)).sort((a,b)=>occ(a,a.k||0)<occ(b,b.k||0)?-1:1),off=RULES.filter(ended);
  const tot=t=>on.filter(r=>r.tipo===t).reduce((s,r)=>s+perMonth(r),0);
  $("rcO").textContent=eur(tot("out"))+" €";$("rcI").textContent=eur(tot("in"))+" €";
  const ul=$("rcl");ul.textContent="";
  const lab=t=>{const li=document.createElement("li");li.className="mh";li.textContent=t;ul.appendChild(li)},add=ru=>{const li=document.createElement("li");li.appendChild(ruleRow(ru));ul.appendChild(li)};
  if(!RULES.length)lab("Nessuna ricorrenza: aggiungi affitto, abbonamenti, stipendio…");
  if(on.length){lab("Attive");on.forEach(add)}if(off.length){lab("Terminate");off.forEach(add)}
}
const openRecs=from=>{recBack=from;menuOpen(false);show("recs")};
$("hRec").onclick=()=>openRecs("home");$("cRec").onclick=()=>openRecs("cats");
$("backR").onclick=()=>show(recBack);
$("rAdd").onclick=()=>openRec("out",CATS.out[0],null,true);
// ---- tetti di spesa del mese in corso
const tettoKey=(t,n,g)=>t+"|"+(g?"#":"")+n;
function spentOf(key){const n=key.slice(4),cm=curMonth();return (monthRows||rows).reduce((s,r)=>s+(r.tipo==="out"&&monthOf(r)===cm&&(n[0]==="#"?rowGroup(r)===n.slice(1):r.categoria===n)?r.importo:0),0)}
function tettoBar(key){
  const max=CATS.tetti?.[key];if(!max)return null;
  const s=spentOf(key),left=Math.round((max-s)*100)/100,d=document.createElement("span"),bar=document.createElement("span"),f=document.createElement("i"),t=document.createElement("small");
  d.className="tb "+(left<0?"over":s>=max*.8?"near":"ok");bar.className="tbb";f.style.width=Math.min(100,s/max*100)+"%";bar.appendChild(f);
  t.textContent=left<0?"oltre di "+eur(-left)+" € su "+eur(max)+" €":"restano "+eur(left)+" € su "+eur(max)+" €";d.append(bar,t);return d;
}
function tettoLeft(cat){
  const g=groupOf("out",cat),key=[tettoKey("out",cat),g&&tettoKey("out",g,true)].find(k=>k&&CATS.tetti?.[k]);if(!key)return"";
  const l=Math.round((CATS.tetti[key]-spentOf(key))*100)/100;return l<0?" · oltre il tetto di "+eur(-l)+" €":" · restano "+eur(l)+" €";
}
function renderTetti(){
  const ks=Object.keys(CATS.tetti||{}).filter(k=>CATS.tetti[k]&&k.startsWith("out|")&&(k[4]==="#"?G("out")[k.slice(5)]:CATS.out.includes(k.slice(4))));
  $("tetBox").hidden=!ks.length;$("tetT").textContent=mLabel(curMonth(),true);const ul=$("tetL");ul.textContent="";
  ks.map(k=>[spentOf(k)/CATS.tetti[k],k]).sort((a,b)=>b[0]-a[0]).forEach(([,k])=>{const li=document.createElement("li"),n=document.createElement("span"),dt=document.createElement("span");n.className="tn";dt.className="dot";dt.style.background=keyCol(k.slice(4));n.append(dt,keyName(k.slice(4)));li.append(n,tettoBar(k));ul.appendChild(li)});
}
// ---- confronto tra due mesi a scelta: all'inizio il mese scorso e quello in corso
let cp={a:null,b:null,same:false};
const cap=t=>t[0].toUpperCase()+t.slice(1);
function openCmp(){cp={a:mAdd(curMonth(),-1),b:curMonth(),same:false};show("cmp")}
function renderCmp(){
  const cm=curMonth(),all=allRows||rows,ms=all.map(monthOf),lo=[...ms,cp.a,cp.b].sort()[0],hi=[...ms,cp.a,cp.b,cm].sort().pop(),list=[];
  for(let m=hi;m>=lo&&list.length<240;m=mAdd(m,-1))list.push(m);
  [["cpA",cp.a],["cpB",cp.b]].forEach(([i,v])=>{const s=$(i);s.textContent="";list.forEach(m=>s.appendChild(new Option(cap(mLabelX(m)),m)));s.value=v});
  // se uno dei due è il mese in corso si può chiedere di guardare gli stessi giorni
  const part=cp.a!==cp.b&&(cp.a===cm||cp.b===cm),gg=today().slice(8),same=part&&cp.same;
  $("cpS").hidden=!part;$("cpS").setAttribute("aria-pressed",String(same));$("cpS").textContent="Solo i giorni da 1 a "+(+gg);
  $("cpN").textContent=!part?"":same?"Contano solo i movimenti con una data, fino al giorno "+(+gg)+" di entrambi i mesi.":cap(mLabel(cm,true))+" è ancora in corso: è normale che sia più basso.";
  const ok=r=>!same||r.data&&r.data.slice(8)<=gg,A={in:0,out:0,by:{}},B={in:0,out:0,by:{}};
  all.forEach(r=>{const k=monthOf(r);if(!ok(r))return;[[cp.a,A],[cp.b,B]].forEach(([m,o])=>{if(k!==m)return;o[r.tipo]+=r.importo;if(r.tipo==="out"){const g=groupKey(r);o.by[g]=(o.by[g]||0)+r.importo}})});
  const delta=(x,y,upGood)=>{const d=x-y,e=document.createElement("b");e.textContent=Math.abs(d)<.005?"uguale":!y?"da zero":!x?"− 100%":(d>0?"+ ":"− ")+(Math.abs(d)/Math.abs(y)<.005?"<1":Math.round(Math.abs(d)/Math.abs(y)*100).toLocaleString("it-IT"))+"%";e.className=Math.abs(d)<.005?"":(d>0)===upGood?"pos":"neg";return e};
  const T=$("cpT");T.textContent="";
  [["Uscite",A.out,B.out,false],["Entrate",A.in,B.in,true],["Bilancio",A.in-A.out,B.in-B.out,true]].forEach(([n,y,x,g])=>{const li=document.createElement("li"),s=document.createElement("span"),a=document.createElement("span"),b=document.createElement("b");s.textContent=n;
    const f=v=>n==="Bilancio"?sgn(v):eur(v)+" €";a.textContent=f(y);b.textContent=f(x);let e;if(n==="Bilancio"){e=document.createElement("b");const d=Math.round((x-y)*100)/100;e.textContent=sgn(d);e.className=d<0?"neg":d>0?"pos":""}else e=delta(x,y,g);li.append(s,a,b,e);T.appendChild(li)});
  const rowsC=[...new Set([...Object.keys(A.by),...Object.keys(B.by)])].map(k=>[k,A.by[k]||0,B.by[k]||0]).sort((p,q)=>Math.abs(q[2]-q[1])-Math.abs(p[2]-p[1])),mx=Math.max(1,...rowsC.flatMap(r=>[r[1],r[2]]));
  $("cpE").hidden=!!rowsC.length;$("cpH").hidden=!rowsC.length;
  const ul=$("cpL");ul.textContent="";
  rowsC.forEach(([k,y,x])=>{const li=document.createElement("li"),h=document.createElement("div"),dt=document.createElement("span"),n=document.createElement("span");h.className="ch";dt.className="dot";dt.style.background=keyCol(k);n.className="n";n.textContent=keyName(k);h.append(dt,n,delta(x,y,false));li.appendChild(h);
    [[y,"old"],[x,"new"]].forEach(([v,c])=>{const l=document.createElement("div"),w=document.createElement("span"),i=document.createElement("i"),t=document.createElement("small");l.className="cb "+c;i.style.width=v/mx*100+"%";if(c==="new")i.style.background=keyCol(k);w.appendChild(i);t.textContent=eur(v)+" €";l.append(w,t);li.appendChild(l)});ul.appendChild(li)});
}
$("cmpB").onclick=openCmp;$("backK").onclick=()=>show("stats");
$("cpA").addEventListener("change",e=>{cp.a=e.target.value;renderCmp()});$("cpB").addEventListener("change",e=>{cp.b=e.target.value;renderCmp()});
$("cpX").onclick=()=>{[cp.a,cp.b]=[cp.b,cp.a];renderCmp()};$("cpS").onclick=()=>{cp.same=!cp.same;renderCmp()};
// mesi su cui fare la media: dal primo all'ultimo con dati, senza quello ancora in corso
function avgSpan(src){
  const cm=curMonth(),ms=src.map(monthOf).sort(),done=ms.filter(m=>m<cm);
  if(per.mode==="month"||!done.length)return{n:per.mode==="month"?1:mSpan(ms[0],ms[ms.length-1]),last:"9999-12",cut:false};
  const last=done[done.length-1];return{n:mSpan(done[0],last),last,cut:ms[ms.length-1]>=cm};
}

addEventListener("keydown",e=>{if(e.key==="Escape"){$("ed").classList.remove("on");$("rn").classList.remove("on")}});
// ---- ricorrenze
const pd=v=>{const[y,m,d]=v.split("-").map(Number);return new Date(y,m-1,d)};
function occ(ru,k){
  const d=pd(ru.inizio);
  if(ru.unita==="settimane"){d.setDate(d.getDate()+7*ru.ogni*k);return ymd(d)}
  const day=d.getDate(),t=new Date(d.getFullYear(),d.getMonth()+ru.ogni*k,1);
  t.setDate(Math.min(day,new Date(t.getFullYear(),t.getMonth()+1,0).getDate()));return ymd(t);
}
const everyText=ru=>ru.ogni===1?(ru.unita==="settimane"?"ogni settimana":"ogni mese"):`ogni ${ru.ogni} ${ru.unita}`;
const rulesOf=(t,c)=>RULES.filter(r=>r.tipo===t&&r.categoria===c);
const payL=t=>t==="in"?"Ricevuto da":"Pagato da";
async function saveRule(ru){
  RULES=[...RULES.filter(r=>r.id!==ru.id),ru];
  if(db){try{await db.doc("ricorrenze/"+ru.id).set(ru)}catch(e){toast("Ricorrenza non salvata, riprova",false)}}
  else try{localStorage.setItem(KEY+"-ric",JSON.stringify(RULES))}catch(e){}
}
async function delRule(id){
  RULES=RULES.filter(r=>r.id!==id);
  if(db){try{await db.doc("ricorrenze/"+id).delete()}catch(e){}}
  else try{localStorage.setItem(KEY+"-ric",JSON.stringify(RULES))}catch(e){}
}
// crea i movimenti ricorrenti arrivati a scadenza (id fissi: due telefoni non li doppiano)
const dNum=v=>v.split("-").reverse().join("/");
const ended=ru=>!!ru.fine&&occ(ru,ru.k||0)>ru.fine;
async function runRules(){
  const td=today();
  for(const ru of [...RULES]){
    let k=ru.k||0,n=0;
    while(occ(ru,k)<=td&&(!ru.fine||occ(ru,k)<=ru.fine)&&n<120){
      const day=occ(ru,k);
      await writeRow({id:"r_"+ru.id+"_"+day,utente:ru.utente||ME,tipo:ru.tipo,importo:ru.importo,categoria:ru.categoria,ts:pd(day).getTime()+43200000,data:day,senzaData:false,mese:day.slice(0,7),ricorrente:ru.id,...(ru.nome?{nota:ru.nome}:{})});
      k++;n++;
    }
    if(k!==(ru.k||0))await saveRule({...ru,k});
  }
  renderTot();
}
let rec={tipo:"out",cat:"",unita:"mesi",utente:ME};
const recNum=()=>Math.min(60,Math.max(1,parseInt($("recN").value,10)||1));
function recInfo(){
  const n=recNum(),u=rec.unita,f=$("recFrom").value||today();
  $("recW").setAttribute("aria-pressed",String(u==="settimane"));$("recM").setAttribute("aria-pressed",String(u==="mesi"));
  $("recW").textContent=n===1?"settimana":"settimane";$("recM").textContent=n===1?"mese":"mesi";
  const ru={inizio:f,ogni:n,unita:u},td=today(),fine=$("recTo").value||null;let k=0;while(occ(ru,k)<td&&k<500)k++;
  const nx=occ(ru,k),box=$("recInfo");
  $("recToX").hidden=!fine;$("recTo").min=f;
  const bad=fine&&fine<f?"La data di fine viene prima di quella di inizio.":"";box.classList.toggle("bad",!!bad);
  if(bad){box.textContent=bad;return false}
  let many="";if(fine){let c=0;while(c<500&&occ(ru,c)<=fine)c++;many=" fino al "+dNum(fine)+(c===1?", cioè una volta sola":", "+c+" volte in tutto")}
  box.textContent=(f<td?"Parte dal "+dNum(f)+" e segna anche le scadenze passate":nx===td?"Viene segnata già oggi":"Prossima volta: "+dayLabel(nx))+", poi "+everyText(ru)+many+". Ogni volta si aggiunge da sola, a nome di "+userOf(rec.utente).nome+".";
  return true;
}
function recWho(){
  const box=$("recU");box.textContent="";
  USERS.forEach(u=>{const b=document.createElement("button"),av=document.createElement("span"),n=document.createElement("span");b.type="button";
    av.className="av";av.textContent=u.nome[0];av.style.background=u.col;n.textContent=u.nome;b.append(av,n);
    b.setAttribute("aria-pressed",String(u.id===rec.utente));b.onclick=()=>{rec.utente=u.id;recWho();recInfo()};box.appendChild(b)});
}
// ru: ricorrenza da modificare, o null per una nuova; free: si può scegliere la categoria
function openRec(tipo,c,ru,free){
  rec={tipo,cat:c,unita:ru?ru.unita:"mesi",utente:ru?.utente||cur,ru:ru||null,free};
  $("recCB").hidden=!free;$("recTS").hidden=!!ru;recCats();
  $("recNm").value=ru?.nome||"";$("recAmt").value=ru?eur(ru.importo):"";
  $("recN").value=ru?ru.ogni:1;
  $("recFrom").value=ru?occ(ru,ru.k||0):today();$("recTo").value=ru?.fine||"";
  $("recOff").style.display=ru?"":"none";
  recWho();recInfo();$("toast").classList.remove("on");$("rec").classList.add("on");$("rec").firstElementChild.scrollTop=0;if(!ru&&!free)setTimeout(()=>$("recAmt").focus(),40);
}
function recCats(){
  const s=$("recC"),l=[...CATS[rec.tipo]].sort((a,b)=>a.localeCompare(b,"it"));if(rec.ru&&!l.includes(rec.cat))l.push(rec.cat);if(!l.includes(rec.cat))rec.cat=l[0]||"";
  s.textContent="";l.forEach(c=>s.appendChild(new Option(c,c)));s.value=rec.cat;
  $("recTO").setAttribute("aria-pressed",String(rec.tipo==="out"));$("recTI").setAttribute("aria-pressed",String(rec.tipo==="in"));
  $("recUL").textContent=payL(rec.tipo);$("recDot").style.background=rec.cat?colorOf(rec.tipo,rec.cat):"#888";
  $("recCat").textContent=rec.ru?rec.ru.nome||rec.cat:rec.free?"Nuova ricorrenza":rec.cat;
}
$("recC").addEventListener("change",e=>{rec.cat=e.target.value;recCats()});
$("recTO").onclick=()=>{rec.tipo="out";recCats()};$("recTI").onclick=()=>{rec.tipo="in";recCats()};
const recRefresh=()=>{if(state.view==="cats")renderCats();if(state.view==="recs")renderRecs();if($("rn").classList.contains("on"))rnRules()};
const closeRec=()=>$("rec").classList.remove("on");
$("recW").onclick=()=>{rec.unita="settimane";recInfo()};
$("recM").onclick=()=>{rec.unita="mesi";recInfo()};
$("recN").addEventListener("input",e=>{e.target.value=e.target.value.replace(/\D/g,"");recInfo()});
$("recN").addEventListener("blur",()=>{$("recN").value=recNum()});
$("recN").addEventListener("focus",()=>$("recN").select());
$("recDn").onclick=()=>{$("recN").value=Math.max(1,recNum()-1);recInfo()};
$("recUp").onclick=()=>{$("recN").value=Math.min(60,recNum()+1);recInfo()};
$("recFrom").addEventListener("change",recInfo);$("recTo").addEventListener("change",recInfo);
$("recToX").onclick=()=>{$("recTo").value="";recInfo()};
$("recAmt").addEventListener("input",e=>{e.target.value=e.target.value.replace(/[^\d.,]/g,"")});
$("recX").onclick=closeRec;
$("rec").addEventListener("click",e=>{if(e.target.id==="rec")closeRec()});
$("recOff").onclick=()=>{const ru=rec.ru;closeRec();if(!ru)return;delRule(ru.id);recRefresh();undoFn=()=>{saveRule(ru);recRefresh()};toast("Ricorrenza tolta",true)};
$("recF").addEventListener("submit",async e=>{
  e.preventDefault();
  const imp=parseAmt($("recAmt").value);
  if(imp==null){$("recAmt").focus();$("recAmt").style.borderColor="var(--red)";setTimeout(()=>$("recAmt").style.borderColor="",1500);return}
  if(!recInfo()){$("recTo").focus();return}
  if(!rec.cat){toast("Prima crea una categoria",false);return}
  const ru={id:rec.ru?.id||"q"+Date.now().toString(36),nome:$("recNm").value.trim().replace(/\s+/g," ")||null,tipo:rec.tipo,categoria:rec.cat,importo:imp,ogni:recNum(),unita:rec.unita,inizio:$("recFrom").value||today(),k:0,utente:rec.utente,fine:$("recTo").value||null};
  closeRec();await saveRule(ru);recRefresh();
  await runRules();recRefresh();
  toast((ru.nome||ru.categoria)+": "+eur(imp)+" € "+everyText(ru)+(ru.fine?" fino al "+dNum(ru.fine):""),false);
});
addEventListener("keydown",e=>{if(e.key==="Escape")closeRec()});
// ---- statistiche
let allRows=null,per={mode:"all",m:null,from:null,to:null},statBal=0;
const MESI=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"];
const mLabel=(m,long)=>{const[y,mo]=m.split("-").map(Number);return long?new Date(y,mo-1,1).toLocaleDateString("it-IT",{month:"long",year:"numeric"}):MESI[mo-1]+" "+String(y).slice(2)};
const mAdd=(m,k)=>{const[y,mo]=m.split("-").map(Number);const d=new Date(y,mo-1+k,1);return ymd(d).slice(0,7)};
const mSpan=(a,b)=>{const[y1,m1]=a.split("-").map(Number),[y2,m2]=b.split("-").map(Number);return (y2-y1)*12+(m2-m1)+1};
const pct=(v,s)=>(v/s*100).toLocaleString("it-IT",{maximumFractionDigits:v/s<0.1?1:0})+"%";
const kfmt=v=>v>=1000?(v/1000).toLocaleString("it-IT",{maximumFractionDigits:1})+"k":Math.round(v)+"";
const sgn=n=>(n<0?"− ":n>0?"+ ":"")+eur(Math.abs(n))+" €";
const shares=r=>[[r.utente||ME,1]];
async function loadStats(){
  renderStats();
  if(db){try{const snap=await db.collection("movimenti").get();allRows=snap.docs.map(d=>({id:d.id,...d.data()}))}catch(e){allRows=null}}
  else allRows=null;
  renderStats();
}
function months(){const src=allRows||rows;return [...new Set(src.map(monthOf))].sort()}
function inPeriod(r){const m=monthOf(r);if(per.mode==="month")return m===per.m;if(per.mode==="range")return m>=per.from&&m<=per.to;return true}
function perText(){if(per.mode==="month")return mLabel(per.m,true);if(per.mode==="range")return per.from===per.to?mLabel(per.from,true):mLabel(per.from)+" – "+mLabel(per.to);return "Da sempre"}
function monthRange(src){const ms=src.map(monthOf).sort(),out=[];if(ms.length){let m=ms[0];const last=ms[ms.length-1];while(m<=last&&out.length<240){out.push(m);m=mAdd(m,1)}}return out}
const groupKey=r=>{const g=rowGroup(r);return g?"#"+g:r.categoria};
const keyName=k=>k==="_altre"?"Altre sotto l'1%":k.startsWith("#")?k.slice(1):k;
const keyCol=k=>k==="_altre"?"#5d6670":colorOf("out",k);
// raggruppa righe di uscita per chiave, con le voci sotto l'1% insieme
function slicesBy(outRows,keyFn,groupSmall){
  const by={};
  outRows.forEach(r=>{const k=keyFn(r);const o=by[k]||(by[k]={key:k,nome:keyName(k),grp:k.startsWith("#"),tot:0,voci:new Set()});o.tot+=r.importo;o.voci.add(r.categoria)});
  const items=Object.values(by).filter(x=>x.tot>0).sort((a,b)=>b.tot-a.tot),sum=items.reduce((s,x)=>s+x.tot,0);
  let sl=items.map(x=>({...x,col:keyCol(x.key)}));
  if(groupSmall){const small=sl.filter(x=>x.tot/sum<0.01);if(small.length>1){sl=sl.filter(x=>x.tot/sum>=0.01);sl.push({key:"_altre",nome:keyName("_altre"),grp:false,tot:small.reduce((s,x)=>s+x.tot,0),col:keyCol("_altre"),rest:small})}}
  return{sl,sum};
}
let main=null,trendSt=null,pctSt=null;
function renderStats(){
  $("perL").textContent=cap(perText());$("perB").setAttribute("aria-label","Scegli il periodo, ora: "+perText());
  const src=(allRows||rows).filter(inPeriod);
  $("stEmpty").hidden=!!src.length;$("stBody").hidden=!src.length;
  $("stNote").textContent=allRows||!db?"":"Caricamento di tutti i movimenti…";
  if(!src.length)return;
  let tin=0,tout=0;src.forEach(r=>{if(r.tipo==="in")tin+=r.importo;else tout+=r.importo});
  const bal=tin-tout;statBal=bal;
  $("sBal").textContent=sgn(bal);document.body.dataset.bal=bal<0?"neg":"pos";$("sBal").className=bal<0?"neg":"pos";
  $("sIn").textContent=eur(tin)+" €";$("sOut").textContent=eur(tout)+" €";
  const av=avgSpan(src),n=av.n,avgOk=r=>monthOf(r)<=av.last;let ain=0,aout=0;src.filter(avgOk).forEach(r=>{if(r.tipo==="in")ain+=r.importo;else aout+=r.importo});const abal=ain-aout;
  $("avgT").textContent="Quanto entra, esce e resta in un mese tipo, calcolato su "+n+(n===1?" mese":" mesi")+(av.cut?", senza quello in corso":"")+".";
  const pm=(el,t)=>{el.textContent=t;const sm=document.createElement("small");sm.textContent="/mese";el.appendChild(sm)};
  pm($("aIn"),eur(ain/n)+" €");pm($("aOut"),eur(aout/n)+" €");
  pm($("aBal"),sgn(abal/n));$("aBal").className=abal<0?"neg":"pos";renderTetti();
  const outR=src.filter(r=>r.tipo==="out");
  const{sl,sum}=slicesBy(outR,groupKey,true);
  const restKeys=new Set((sl.find(x=>x.rest)?.rest||[]).map(x=>x.key));
  const mainKey=r=>{const k=groupKey(r);return restKeys.has(k)?"_altre":k};
  const mlist=monthRange(src);
  main={src,outR,sl,sum,restKeys,mainKey,mlist,nMonths:n,avgOk,tout};
  pieChart($("pieS"),$("leg"),sl,sum,[ "Bilancio",sgn(bal),bal<0?"var(--redk)":"var(--greenk)","tocca una voce"],openDetail);
  const tm={};mlist.forEach(m=>tm[m]={inc:0,out:0,by:{}});
  src.forEach(r=>{const t=tm[monthOf(r)];if(!t)return;if(r.tipo==="in")t.inc+=r.importo;else{const k=mainKey(r);t.by[k]=(t.by[k]||0)+r.importo;t.out+=r.importo}});
  trendSt={svg:$("trS"),tip:$("trTip"),mlist,tm,slices:sl,showInc,sel:null,onArea:openDetail,withInc:true};
  areaChart(trendSt);
  // stesse voci e colori, ma ogni mese vale 100: si saltano i mesi senza uscite
  const pm2=mlist.filter(m=>tm[m].out>0),tp={};pm2.forEach(m=>{const by={};for(const k in tm[m].by)by[k]=tm[m].by[k]/tm[m].out*100;tp[m]={inc:0,out:100,by}});
  $("pcT").textContent="Ogni mese vale 100%: così vedi quali spese crescono rispetto alle altre."+(pm2.length<mlist.length?" I mesi senza uscite sono saltati.":"");
  $("pcB").hidden=pm2.length<2;
  pctSt={svg:$("pcS"),tip:$("pcTip"),mlist:pm2,tm:tp,slices:sl,sel:null,onArea:null,withInc:false,pct:true};
  areaChart(pctSt);
  if(state.view==="det")renderDet();
}
function arc(a0,a1,R,r){
  const p=(a,rr)=>[Math.sin(a)*rr,-Math.cos(a)*rr].map(v=>v.toFixed(2)).join(" ");
  const big=a1-a0>Math.PI?1:0;
  return `M${p(a0,R)}A${R} ${R} 0 ${big} 1 ${p(a1,R)}L${p(a1,r)}A${r} ${r} 0 ${big} 0 ${p(a0,r)}Z`;
}
function pieChart(svg,ul,sl,sum,center,onPick){
  const R=100,r=62,NS="http://www.w3.org/2000/svg";svg.textContent="";let a=0;const gap=sl.length>1?0.012:0;
  sl.forEach(x=>{
    const a1=a+(x.tot/sum)*Math.PI*2,p=document.createElementNS(NS,"path");
    p.setAttribute("d",sl.length===1?arc(0,Math.PI*2-0.0001,R,r):arc(a+gap/2,Math.max(a+gap/2+0.001,a1-gap/2),R,r));
    p.setAttribute("fill",x.col);p.onclick=()=>onPick(x.key);svg.appendChild(p);a=a1;
  });
  [["-14","12",".7"],["8","15",""],["27","12",".7"]].forEach(([y,fs,op],i)=>{const t=document.createElementNS(NS,"text");t.setAttribute("y",y);t.setAttribute("font-size",fs);if(op)t.setAttribute("fill-opacity",op);if(i===1){t.setAttribute("font-weight","700");if(center[2])t.style.fill=center[2]}t.textContent=[center[0],center[1],center[3]][i];svg.appendChild(t)});
  ul.textContent="";
  sl.forEach(x=>{
    const li=document.createElement("li");
    const dt=document.createElement("span");dt.className="dot";dt.style.background=x.col;
    const n=document.createElement("div");n.className="n";n.textContent=x.nome;
    const sub=x.rest?x.rest.map(y=>y.nome+" "+eur(y.tot)+" €").join(", "):x.grp?[...x.voci].join(", "):"";
    if(sub){const sm=document.createElement("small");sm.textContent=sub;n.appendChild(sm)}
    const pc=document.createElement("span");pc.className="p";pc.textContent=pct(x.tot,sum);
    const e=document.createElement("span");e.className="e";e.textContent=eur(x.tot)+" €";
    li.append(dt,n,pc,e);li.onclick=()=>onPick(x.key);ul.appendChild(li);
  });
}
// grafico ad aree impilate, mese per mese
function areaChart(st){
  const svg=st.svg;if(!st||!svg.clientWidth)return;
  const NS="http://www.w3.org/2000/svg",W=svg.clientWidth,H=230,L=34,R=6,T=10,B=24;
  const{mlist,tm,slices}=st,n=mlist.length,inc=st.withInc&&showInc;svg.textContent="";svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
  if(!n){tipFor(st);return}
  const max=Math.max(1,...mlist.map(m=>inc?Math.max(tm[m].out,tm[m].inc):tm[m].out));
  const step=[10,20,25,50,100,200,250,500,1000,2000,2500,5000,10000,20000].find(s=>max/s<=5)||Math.ceil(max/5);
  const top=Math.ceil(max/step)*step,y=v=>T+(H-T-B)*(1-v/top);
  const x=i=>n===1?(i?W-R:L):L+(W-L-R)*i/(n-1),pts=n===1?[0,0]:mlist.map((_,i)=>i),mi=k=>n===1?0:k;
  const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);svg.appendChild(e);return e};
  for(let v=0;v<=top+1e-6;v+=step){el("line",{x1:L,x2:W-R,y1:y(v),y2:y(v),class:"grid"});const t=el("text",{x:L-6,y:y(v)+4,"text-anchor":"end"});t.textContent=st.pct?v+"%":kfmt(v)}
  // zone da toccare (sotto le aree): un mese ciascuna
  mlist.forEach((m,i)=>{const w=n===1?W-L-R:(W-L-R)/(n-1),x0=n===1?L:Math.max(L,x(i)-w/2),x1=n===1?W-R:Math.min(W-R,x(i)+w/2);
    const h=el("rect",{x:x0,y:T,width:x1-x0,height:H-T-B,class:"hit"});h.onclick=e=>{e.stopPropagation();st.sel=st.sel===m?null:m;areaChart(st)}});
  const base=pts.map(()=>0);
  slices.forEach(s=>{
    const vals=pts.map((_,j)=>tm[mlist[mi(j)]].by[s.key]||0);if(!vals.some(v=>v>0))return;
    const lo=base.slice(),hi=base.map((b,j)=>b+vals[j]);
    const up=hi.map((v,j)=>`${x(j).toFixed(1)},${y(v).toFixed(1)}`),dn=lo.map((v,j)=>`${x(j).toFixed(1)},${y(v).toFixed(1)}`).reverse();
    const p=el("path",{d:"M"+up.join("L")+"L"+dn.join("L")+"Z",fill:s.col,class:"area"});
    if(st.onArea)p.onclick=e=>{e.stopPropagation();st.onArea(s.key)};else p.style.pointerEvents="none";
    hi.forEach((v,j)=>base[j]=v);
  });
  const every=Math.ceil(n/Math.max(1,Math.floor((W-L-R)/44)));
  mlist.forEach((m,i)=>{if(i%every===0||n===1){const xx=n===1?(L+W-R)/2:x(i);const t=el("text",{x:Math.min(W-R-14,Math.max(L+14,xx)),y:H-6,"text-anchor":"middle"});t.textContent=n>14?MESI[+m.slice(5)-1][0].toUpperCase()+m.slice(2,4):mLabel(m)}});
  if(inc){const ip=pts.map((_,j)=>[x(j),y(tm[mlist[mi(j)]].inc)]);el("polyline",{points:ip.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" "),class:"inc"})}
  if(st.sel&&tm[st.sel]){const i=mlist.indexOf(st.sel),xx=n===1?(L+W-R)/2:x(i);
    el("line",{x1:xx,x2:xx,y1:T,y2:H-B,class:"cross"});
    if(n>1&&!st.pct)el("circle",{cx:xx,cy:y(tm[st.sel].out),r:4.5,class:"incd"});
    if(n>1&&inc)el("circle",{cx:xx,cy:y(tm[st.sel].inc),r:5,class:"incd"});}
  tipFor(st);
}
function tipFor(st){
  const box=st.tip;box.textContent="";
  if(!st.sel||!st.tm[st.sel]){box.textContent=st.onArea?"Tocca un'area per il dettaglio della voce, o lo spazio sopra per i numeri del mese.":st.pct?"Tocca un mese per vedere le percentuali.":"Tocca un mese per vedere i numeri.";return}
  const t=st.tm[st.sel];
  const add=(lab,val,cls)=>{const sp=document.createElement("span");sp.textContent=lab+" ";const bb=document.createElement("b");bb.textContent=val;if(cls)bb.className=cls;sp.appendChild(bb);box.append(sp,"   ")};
  const h=document.createElement("b");h.textContent=mLabel(st.sel,true)+": ";h.style.textTransform="capitalize";box.appendChild(h);
  if(st.pct){h.textContent=mLabel(st.sel,true);const l=document.createElement("div");l.className="pcl";
    st.slices.filter(s=>t.by[s.key]>0).sort((a,b)=>t.by[b.key]-t.by[a.key]).forEach(s=>{const i=document.createElement("span"),d=document.createElement("i"),p=document.createElement("b");d.className="dot";d.style.background=s.col;p.textContent=pct(t.by[s.key],100);i.append(d,s.nome,p);l.appendChild(i)});box.appendChild(l);return}
  if(st.withInc){const b=t.inc-t.out;add("entrate",eur(t.inc)+" €","pos");add("· uscite",eur(t.out)+" €","neg");add("· bilancio",sgn(b),b<0?"neg":"pos")}
  else{add("speso",eur(t.out)+" €","neg");const parts=st.slices.filter(s=>t.by[s.key]>0);if(parts.length>1)box.append(parts.map(s=>s.nome+" "+eur(t.by[s.key])+" €").join(" · "))}
}
let showInc=false;
$("incB").onclick=e=>{e.stopPropagation();showInc=!showInc;$("incB").setAttribute("aria-pressed",String(showInc));$("incB").firstElementChild.innerHTML=ico(showInc?"sub":"add");$("incK").hidden=!showInc;if(trendSt)areaChart(trendSt)};
// ---- dettaglio di una voce
let detStack=[],detSt=null;
function openDetail(k){detStack.push(k);show("det")}
function rowsFor(k){
  if(!main)return[];
  if(k==="_altre")return main.outR.filter(r=>main.mainKey(r)==="_altre");
  if(k.startsWith("#"))return main.outR.filter(r=>groupKey(r)===k);
  return main.outR.filter(r=>r.categoria===k);
}
function renderDet(){
  const k=detStack[detStack.length-1];if(!k||!main)return;
  const rs=rowsFor(k),tot=rs.reduce((s,r)=>s+r.importo,0);
  $("dDot").style.background=keyCol(k);$("dT").textContent=keyName(k);$("dPer").textContent=perText();
  $("dTot").textContent=eur(tot)+" €";document.body.style.setProperty("--a1",keyCol(k));$("dPct").textContent=main.tout?pct(tot,main.tout):"–";
  $("dAvg").textContent=eur(rs.filter(main.avgOk).reduce((s,r)=>s+r.importo,0)/main.nMonths)+" €";
  // sottocategorie
  const hasSub=k==="_altre"||k.startsWith("#");
  let sub=null;
  if(hasSub){
    sub=slicesBy(rs,k==="_altre"?groupKey:r=>r.categoria,false);
    $("dSubSec").hidden=sub.sl.length<1;
    pieChart($("dPie"),$("dLeg"),sub.sl,sub.sum,[keyName(k),eur(tot)+" €","","tocca una voce"],openDetail);
  }else $("dSubSec").hidden=true;
  // chi spende
  const by={};rs.forEach(r=>shares(r).forEach(([u,f])=>by[u]=(by[u]||0)+r.importo*f));
  const us=[...USERS.filter(u=>by[u.id]!=null||u.attivo),...Object.keys(by).filter(id=>!USERS.some(u=>u.id===id)).map(id=>({id,nome:id,col:"#888"}))];
  const mx=Math.max(1,...us.map(u=>by[u.id]||0));
  const cols=$("dCols"),nm=$("dNames");cols.textContent="";nm.textContent="";
  us.forEach(u=>{
    const v=by[u.id]||0,c=document.createElement("div");c.className="col";
    const t=document.createElement("div");t.className="v";t.textContent=eur(v)+" €";const sm=document.createElement("small");sm.textContent=tot?pct(v,tot):"0%";t.appendChild(sm);
    const b=document.createElement("div");b.className="bar";b.style.background=u.col;b.style.height=(v/mx*150)+"px";
    c.append(t,b);cols.appendChild(c);
    const sp=document.createElement("span");const av=document.createElement("span");av.className="av";av.textContent=u.nome[0];av.style.background=u.col;sp.append(av,u.nome);nm.appendChild(sp);
  });
  $("dUNote").textContent=rs.some(r=>r.prova)?"Dati di prova: ogni uscita è divisa 2/3 Marito e 1/3 Moglie.":"";
  // nel tempo
  const slices=hasSub?sub.sl:[{key:k,nome:keyName(k),col:keyCol(k)}];
  const mk=hasSub?(k==="_altre"?groupKey:r=>r.categoria):()=>k;
  const tm={};main.mlist.forEach(m=>tm[m]={inc:0,out:0,by:{}});
  rs.forEach(r=>{const t=tm[monthOf(r)];if(!t)return;const kk=mk(r);t.by[kk]=(t.by[kk]||0)+r.importo;t.out+=r.importo});
  detSt={svg:$("dTr"),tip:$("dTip"),mlist:main.mlist,tm,slices,sel:null,onArea:null,withInc:false};
  areaChart(detSt);
}
$("backD").onclick=()=>{detStack.pop();if(detStack.length)renderDet(),scrollTo(0,0);else show("stats")};
const chRO=new ResizeObserver(()=>{if(state.view==="stats"){if(trendSt)areaChart(trendSt);if(pctSt)areaChart(pctSt)}if(detSt&&state.view==="det")areaChart(detSt)});
chRO.observe($("trS"));chRO.observe($("pcS"));chRO.observe($("dTr"));
// ---- scarica in Excel: un .xlsx scritto qui, senza librerie
const CRC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return t})();
function zip(files){
  const te=new TextEncoder(),parts=[],dir=[];let off=0;
  const head=(sig,len)=>{const b=new Uint8Array(len),v=new DataView(b.buffer);v.setUint32(0,sig,true);return[b,v]};
  for(const[name,txt]of files){
    const n=te.encode(name),d=te.encode(txt);let c=~0;for(const x of d)c=CRC[(c^x)&255]^(c>>>8);c=~c>>>0;
    const[l,v]=head(0x04034b50,30);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,0x21,true);v.setUint32(14,c,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true);
    parts.push(l,n,d);
    const[e,w]=head(0x02014b50,46);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,0x21,true);w.setUint32(16,c,true);w.setUint32(20,d.length,true);w.setUint32(24,d.length,true);w.setUint16(28,n.length,true);w.setUint32(42,off,true);
    dir.push(e,n);off+=30+n.length+d.length;
  }
  const size=dir.reduce((a,b)=>a+b.length,0),[z,y]=head(0x06054b50,22);y.setUint16(8,files.length,true);y.setUint16(10,files.length,true);y.setUint32(12,size,true);y.setUint32(16,off,true);
  return new Blob([...parts,...dir,z],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}
const xe=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const colN=i=>{let s="";for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};
// cella: testo, numero, oppure {v,s,f} con stile e formula. Stili: 1 intestazione, 2 euro, 3 data, 4 euro grassetto, 5 grassetto
function sheetXml(rows,widths,filter){
  const body=rows.map((r,y)=>`<row r="${y+1}">`+r.map((c,x)=>{
    if(c==null||c==="")return"";const o=typeof c==="object"?c:{v:c},ref=colN(x)+(y+1),st=o.s?` s="${o.s}"`:"";
    return typeof o.v==="number"?`<c r="${ref}"${st}>${o.f?`<f>${o.f}</f>`:""}<v>${Math.round(o.v*100)/100}</v></c>`:`<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${xe(o.v)}</t></is></c>`}).join("")+"</row>").join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${body}</sheetData>${filter?`<autoFilter ref="A1:${colN(rows[0].length-1)}${rows.length}"/>`:""}</worksheet>`;
}
function workbook(sheets){
  const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',R="http://schemas.openxmlformats.org/officeDocument/2006/relationships",M="http://schemas.openxmlformats.org/spreadsheetml/2006/main",P="http://schemas.openxmlformats.org/package/2006/";
  return zip([
    ["[Content_Types].xml",X+`<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels",X+`<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml",X+`<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${sheets.map((s,i)=>`<sheet name="${xe(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ["xl/_rels/workbook.xml.rels",X+`<Relationships xmlns="${P}relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length+1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml",X+`<styleSheet xmlns="${M}"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;€&quot;"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1B1D26"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf xfId="0"/><xf xfId="0" fontId="2" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/><xf xfId="0" numFmtId="165" applyNumberFormat="1"/><xf xfId="0" numFmtId="164" fontId="1" applyNumberFormat="1" applyFont="1"/><xf xfId="0" fontId="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,sheetXml(s.rows,s.widths,s.filter)])]);
}
function excelData(src){
  const H=a=>a.map(v=>({v,s:1})),E=(v,f)=>({v,s:f?4:2,f}),B=v=>({v,s:5});
  const serial=d=>{const[y,m,g]=d.split("-").map(Number);return Date.UTC(y,m-1,g)/864e5+25569},mm=m=>m.slice(5)+"/"+m.slice(0,4);
  const list=[...src].sort((a,b)=>sortKey(a).localeCompare(sortKey(b))),ms=monthRange(src);
  const mov=[H(["Data","Mese","Tipo","Gruppo","Categoria","Pagato / ricevuto da","Importo","Note","Dettagli"]),...list.map(r=>[r.data?{v:serial(r.data),s:3}:"",mm(monthOf(r)),r.tipo==="in"?"Entrata":"Uscita",rowGroup(r)||"",r.categoria,userOf(r.utente||ME).nome,E(r.importo),r.memo||"",[r.nota,!r.data&&"senza giorno",r.ricorrente&&"ricorrente",r.prova&&"prova"].filter(Boolean).join(", ")])];
  const sum=(t,m,c)=>src.reduce((a,r)=>a+(r.tipo===t&&(!m||monthOf(r)===m)&&(c==null||r.categoria===c)?r.importo:0),0),n=ms.length;
  const mesi=[H(["Mese","Entrate","Uscite","Bilancio"]),...ms.map((m,i)=>{const a=sum("in",m),b=sum("out",m);return[mm(m),E(a),E(b),{v:a-b,s:2,f:`B${i+2}-C${i+2}`}]})];
  const ti=sum("in"),to=sum("out"),av=avgSpan(src);
  mesi.push([B("Totale"),E(ti,`SUM(B2:B${n+1})`),E(to,`SUM(C2:C${n+1})`),E(ti-to,`B${n+2}-C${n+2}`)],[B("Media al mese"),...["in","out"].map((t,i)=>E(src.filter(r=>r.tipo===t&&monthOf(r)<=av.last).reduce((a,r)=>a+r.importo,0)/av.n,`SUM(${"BC"[i]}2:${"BC"[i]}${av.n+1})/${av.n}`)),E(src.filter(r=>monthOf(r)<=av.last).reduce((a,r)=>a+(r.tipo==="in"?r.importo:-r.importo),0)/av.n,`B${n+3}-C${n+3}`)]);
  if(av.cut)mesi.push(["La media non conta il mese in corso."]);
  const cat=[H(["Tipo","Gruppo","Categoria",...ms.map(mm),"Totale"])],L=colN(n+2);
  for(const t of["out","in"]){
    const cs=[...new Set(src.filter(r=>r.tipo===t).map(r=>r.categoria))].map(c=>[groupOf(t,c)||"",c]).sort((a,b)=>(a[0]?0:1)-(b[0]?0:1)||a[0].localeCompare(b[0],"it")||a[1].localeCompare(b[1],"it"));
    if(!cs.length)continue;const from=cat.length+1;
    cs.forEach(([g,c])=>{const y=cat.length+1;cat.push([t==="in"?"Entrata":"Uscita",g,c,...ms.map(m=>{const v=sum(t,m,c);return v?E(v):""}),E(sum(t,null,c),`SUM(D${y}:${L}${y})`)])});
    const to2=cat.length;cat.push([B(t==="in"?"Totale entrate":"Totale uscite"),"","",...ms.map((m,i)=>E(sum(t,m),`SUM(${colN(i+3)}${from}:${colN(i+3)}${to2})`)),E(sum(t),`SUM(${colN(n+3)}${from}:${colN(n+3)}${to2})`)],[]);
  }
  return[{name:"Movimenti",rows:mov,widths:[12,10,10,14,44,22,14,40,30],filter:true},{name:"Mese per mese",rows:mesi,widths:[16,14,14,14]},{name:"Categorie",rows:cat,widths:[16,14,44,...ms.map(()=>12),14]}];
}
$("xlB").onclick=async()=>{
  const src=(allRows||rows).filter(inPeriod);
  if(!src.length){toast("Nessun movimento da scaricare",false);return}
  const nome="Wallet Family "+(per.mode==="month"?per.m:per.mode==="range"?per.from+" "+per.to:"completo")+".xlsx",file=workbook(excelData(src));
  const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast("Excel scaricato",false);
};
// scelta del periodo
let perMode="all";
function perUI(){
  [["pAll","all"],["pMon","month"],["pRng","range"]].forEach(([i,m])=>$(i).setAttribute("aria-pressed",String(perMode===m)));
  $("pMonBox").hidden=perMode!=="month";$("pRngBox").hidden=perMode!=="range";
}
function openPer(){
  const ms=months().reverse();
  [$("pM"),$("pF"),$("pT")].forEach(s=>{s.textContent="";ms.forEach(m=>s.appendChild(new Option(mLabel(m,true),m)))});
  $("pM").value=per.m||ms[0];$("pT").value=per.to||ms[0];$("pF").value=per.from||ms[Math.min(ms.length-1,11)];
  perMode=per.mode;perUI();$("per").classList.add("on");
}
$("pAll").onclick=()=>{perMode="all";perUI()};$("pMon").onclick=()=>{perMode="month";perUI()};$("pRng").onclick=()=>{perMode="range";perUI()};
$("perB").onclick=openPer;$("perX").onclick=()=>$("per").classList.remove("on");
$("per").addEventListener("click",e=>{if(e.target.id==="per")$("per").classList.remove("on")});
$("perGo").onclick=()=>{
  if(perMode==="month")per={mode:"month",m:$("pM").value};
  else if(perMode==="range"){let f=$("pF").value,t=$("pT").value;if(f>t)[f,t]=[t,f];per={mode:"range",from:f,to:t}}
  else per={mode:"all"};
  $("per").classList.remove("on");renderStats();
};
addEventListener("keydown",e=>{if(e.key==="Escape")$("per").classList.remove("on")});
$("aReport").onclick=()=>{detStack=[];main=null;show("stats")};
// tocco fuori dal grafico: toglie il mese selezionato
for(const [v,stf] of [["stats",()=>trendSt],["stats",()=>pctSt],["det",()=>detSt]])$(v).addEventListener("click",e=>{const st=stf();if(st&&st.sel&&e.target.closest(".ach")!==st.svg){st.sel=null;areaChart(st)}});
$("backS").onclick=()=>show("home");
$("month").textContent=new Date().toLocaleDateString("it-IT",{month:"long",year:"numeric"});
renderTot();
connect();
}
