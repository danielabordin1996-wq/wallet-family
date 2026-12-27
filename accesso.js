// Wallet Family: accesso con Google, gruppi e link di invito. Poi avvia app.js.
import {initializeApp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,getAdditionalUserInfo} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,terminate,clearIndexedDbPersistence,doc,collection,getDoc,getDocs,setDoc,updateDoc,deleteDoc,writeBatch,onSnapshot,query,where,orderBy,limit,Timestamp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import {firebaseConfig} from "./config.js";
import {startApp} from "./app.js";

const $=id=>document.getElementById(id);
const pulito=s=>s.trim().replace(/\s+/g," ");
const GIORNI=7;
let auth,fs,user=null,profilo=null,daGoogle={};

// ---- schermate prima dell'app
const VISTE=["gLoad","gLogin","gProf","gJoin","gNew"];
function vista(id){
  document.documentElement.dataset.gate="";
  VISTE.forEach(v=>$(v).hidden=v!==id);$("gErr").textContent="";
  $("gOut").hidden=!user||id==="gLoad";scrollTo(0,0);
}
const ERR={
  "auth/popup-blocked":"Il browser ha bloccato la finestra di Google. Consenti i popup e riprova.",
  "auth/unauthorized-domain":"Questo indirizzo non è ancora autorizzato in Firebase (Authentication, Impostazioni, Domini autorizzati).",
  "auth/operation-not-allowed":"L'accesso con Google non è ancora attivo in Firebase (Authentication, Metodo di accesso).",
  "auth/network-request-failed":"Manca la connessione. Riprova tra poco.",
  "unavailable":"Manca la connessione. Riprova tra poco.",
  "permission-denied":"Non hai il permesso, oppure le regole del database non sono ancora pubblicate."};
const spiega=e=>ERR[e?.code]||"Qualcosa non ha funzionato. Riprova.";
// un solo tocco alla volta, con l'errore scritto dove serve
async function prova(btn,box,fn){
  if(btn)btn.disabled=true;box.textContent="";
  try{await fn()}catch(e){console.error(e);if(!["auth/popup-closed-by-user","auth/cancelled-popup-request"].includes(e?.code))box.textContent=spiega(e)}
  finally{if(btn)btn.disabled=false}
}

// ---- invito: arriva come #invito=CODICE e resta in attesa finché non si è entrati
const INV="wf-invito";
const invitoInAttesa=()=>sessionStorage.getItem(INV);
const scordaInvito=()=>sessionStorage.removeItem(INV);
function leggiLink(){
  const m=/^#invito=([A-Za-z0-9]{24})$/.exec(location.hash);if(!m)return false;
  sessionStorage.setItem(INV,m[1]);history.replaceState(null,"",location.pathname+location.search);return true;
}
function codice(){
  const A="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789",out=[];
  while(out.length<24)for(const b of crypto.getRandomValues(new Uint8Array(32)))if(b<A.length*4&&out.length<24)out.push(A[b%A.length]);
  return out.join("");
}

// ---- percorso: accesso, profilo, invito, gruppo, app
async function avanti(){
  if(!user){$("gLoginP").textContent=invitoInAttesa()?"Ti hanno invitato in un gruppo. Accedi per entrare.":"Le spese e le entrate di famiglia, insieme.";return vista("gLogin")}
  vista("gLoad");
  try{
    const s=await getDoc(doc(fs,"utenti",user.uid));profilo=s.exists()?s.data():null;
    if(!profilo)return chiediProfilo();
    if(invitoInAttesa())return await mostraInvito();
    if(profilo.attivo)return await entra(profilo.attivo);
    scegliGruppo();
  }catch(e){console.error(e);vista("gLoad");$("gErr").textContent=spiega(e);$("gOut").hidden=false}
}
function chiediProfilo(){
  const p=(user.displayName||"").split(" ");
  $("gNome").value=daGoogle.given_name||p[0]||"";$("gCogn").value=daGoogle.family_name||p.slice(1).join(" ");$("gMail").value=user.email||"";
  vista("gProf");
}
async function mostraInvito(){
  const s=await getDoc(doc(fs,"inviti",invitoInAttesa())),i=s.exists()?s.data():null;
  if(!i||i.scade.toMillis()<Date.now()){
    scordaInvito();if(profilo.attivo)await entra(profilo.attivo);else scegliGruppo();
    avviso("Questo invito è scaduto o è stato annullato. Chiedi un nuovo link.");return;
  }
  const m=await getDoc(doc(fs,"gruppi",i.gruppo,"membri",user.uid));
  if(m.exists()&&m.data().attivo){scordaInvito();await usaGruppo(i.gruppo,i.nomeGruppo);return entra(i.gruppo)}
  $("gJoinT").textContent="Entra in “"+i.nomeGruppo+"”";$("gJoinP").textContent=i.daNome+" ti ha invitato. Vedrai i movimenti del gruppo e potrai aggiungere i tuoi.";
  $("gJoinB").onclick=()=>prova($("gJoinB"),$("gErr"),async()=>{
    const dati={nome:profilo.nome,cognome:profilo.cognome,email:user.email,attivo:true,ts:m.exists()?m.data().ts:Date.now(),invito:s.id};
    await setDoc(doc(fs,"gruppi",i.gruppo,"membri",user.uid),dati);
    scordaInvito();await usaGruppo(i.gruppo,i.nomeGruppo);await entra(i.gruppo);
  });
  $("gJoinN").onclick=()=>{scordaInvito();avanti()};
  vista("gJoin");
}
function avviso(t){
  if("gate" in document.documentElement.dataset){$("gErr").textContent=t;return}
  $("infT").textContent="Invito";$("infP").textContent=t;$("infGo").hidden=true;$("inf").classList.add("on");
}
async function usaGruppo(gid,nome){
  profilo={...profilo,attivo:gid,gruppi:{...(profilo.gruppi||{}),[gid]:nome}};
  await setDoc(doc(fs,"utenti",user.uid),profilo);
}
async function togliGruppo(gid){
  const g={...(profilo.gruppi||{})};delete g[gid];
  profilo={...profilo,gruppi:g,attivo:profilo.attivo===gid?null:profilo.attivo};
  await setDoc(doc(fs,"utenti",user.uid),profilo);
}
function scegliGruppo(){
  const l=Object.entries(profilo.gruppi||{}),ul=$("gList");ul.textContent="";
  l.forEach(([gid,nome])=>{
    const li=document.createElement("li"),n=document.createElement("span"),b=document.createElement("button");
    n.className="n";n.textContent=nome;b.type="button";b.textContent="Apri";
    b.onclick=()=>prova(b,$("gErr"),async()=>{await usaGruppo(gid,nome);await entra(gid)});li.append(n,b);ul.append(li);
  });
  $("gNewP").hidden=l.length>0;$("gName").value="";vista("gNew");
}

// ---- dentro l'app
// archivio limitato al gruppo aperto, con i pochi comandi che usa app.js
function archivio(gid){
  const base="gruppi/"+gid+"/";
  // senza rete Firestore salva sul telefono e conferma solo al ritorno online: non si resta in attesa
  const scrivi=p=>{p.catch(()=>{});return navigator.onLine?Promise.race([p,new Promise(r=>setTimeout(r,6000))]):Promise.resolve()};
  const foto=s=>({docs:s.docs.map(d=>({id:d.id,data:()=>d.data()})),metadata:s.metadata});
  const elenco=(rif,vincoli=[])=>({
    orderBy:(c,v)=>elenco(rif,[...vincoli,orderBy(c,v)]),limit:n=>elenco(rif,[...vincoli,limit(n)]),where:(c,o,v)=>elenco(rif,[...vincoli,where(c,o,v)]),
    get:async()=>foto(await getDocs(query(rif,...vincoli))),
    onSnapshot:(ok,no)=>onSnapshot(query(rif,...vincoli),s=>ok(foto(s)),no)});
  return{
    collection:n=>elenco(collection(fs,base+n)),
    doc:p=>{const rif=doc(fs,base+p);return{
      set:d=>scrivi(setDoc(rif,d)),delete:()=>scrivi(deleteDoc(rif)),
      onSnapshot:(ok,no)=>onSnapshot(rif,s=>ok({exists:s.exists(),data:()=>s.data()}),no)}}};
}
let G=null; // gruppo aperto: {gid,nome,creatoDa}
async function entra(gid){
  vista("gLoad");
  let g,mm,pp;
  try{
    const io=await getDoc(doc(fs,"gruppi",gid,"membri",user.uid));
    if(!io.exists()||!io.data().attivo)throw{code:"fuori"};
    [g,mm,pp]=await Promise.all([getDoc(doc(fs,"gruppi",gid)),getDocs(collection(fs,"gruppi",gid,"membri")),getDocs(collection(fs,"gruppi",gid,"persone"))]);
  }catch(e){
    if(e?.code!=="fuori")throw e;
    await togliGruppo(gid);scegliGruppo();$("gErr").textContent="Non fai più parte di quel gruppo.";return;
  }
  G={gid,nome:g.data().nome,creatoDa:g.data().creatoDa};
  const lista=s=>s.docs.map(d=>({id:d.id,...d.data()}));
  delete document.documentElement.dataset.gate;
  startApp({db:archivio(gid),gid,nomeGruppo:G.nome,uid:user.uid,membri:lista(mm),persone:lista(pp).sort((a,b)=>(a.ts||0)-(b.ts||0)),invita,gruppo});
  // se qualcuno mi fa uscire mentre l'app è aperta, si torna alla scelta del gruppo
  onSnapshot(doc(fs,"gruppi",gid,"membri",user.uid),s=>{if(!s.metadata.fromCache&&!s.data()?.attivo)location.reload()},()=>{});
}

// ---- link di invito
const chiudi=id=>$(id).classList.remove("on");
let senzaAccount=null;
async function creaInvito(vecchio){
  const c=codice(),scade=Timestamp.fromMillis(Date.now()+GIORNI*864e5),b=writeBatch(fs);
  b.set(doc(fs,"inviti",c),{gruppo:G.gid,nomeGruppo:G.nome,da:user.uid,daNome:profilo.nome,scade});
  b.set(doc(fs,"gruppi",G.gid,"impostazioni","invito"),{codice:c,scade});
  if(vecchio)b.delete(doc(fs,"inviti",vecchio));
  await b.commit();return{codice:c,scade};
}
async function invitoAttuale(){const s=await getDoc(doc(fs,"gruppi",G.gid,"impostazioni","invito"));return s.exists()?s.data():null}
function mostraLink(i){
  $("invL").value=location.origin+location.pathname+"#invito="+i.codice;
  $("invP").textContent="Manda questo link a chi vuoi far entrare in “"+G.nome+"”. Vale fino al "+i.scade.toDate().toLocaleDateString("it-IT",{day:"numeric",month:"long"})+" e lo possono usare più persone. Chi entra vede tutti i movimenti del gruppo.";
  $("invL").hidden=$("invC").hidden=$("invR").hidden=false;$("invS").hidden=!navigator.share;$("invC").textContent="Copia il link";
}
function invita(aggiungiNome){
  senzaAccount=aggiungiNome;$("invL").hidden=$("invC").hidden=$("invR").hidden=$("invS").hidden=true;$("inv").classList.add("on");
  prova(null,$("invP"),async()=>{
    $("invP").textContent="Preparo il link…";
    let i=await invitoAttuale();
    if(!i||i.scade.toMillis()<Date.now()+36e5)i=await creaInvito(i?.codice);
    mostraLink(i);
  });
}
$("invC").onclick=async()=>{
  try{await navigator.clipboard.writeText($("invL").value)}catch(e){$("invL").select();document.execCommand("copy")}
  $("invC").textContent="Link copiato";setTimeout(()=>$("invC").textContent="Copia il link",2500);
};
$("invS").onclick=()=>navigator.share({title:"Wallet Family",text:"Entra nel gruppo “"+G.nome+"” su Wallet Family",url:$("invL").value}).catch(()=>{});
$("invR").onclick=()=>prova($("invR"),$("invP"),async()=>{mostraLink(await creaInvito((await invitoAttuale())?.codice))});
$("invA").onclick=()=>{chiudi("inv");senzaAccount?.()};

// ---- gruppo e account
// le azioni che non si annullano chiedono un secondo tocco
function dueTocchi(b,testo,fn){
  let t;b.textContent=testo;b.classList.remove("arm");
  b.onclick=()=>{if(b.classList.contains("arm")){clearTimeout(t);b.classList.remove("arm");b.textContent=testo;return fn()}
    b.classList.add("arm");b.textContent=testo.length<10?"Confermi?":"Tocca ancora per confermare";t=setTimeout(()=>{b.classList.remove("arm");b.textContent=testo},3500)};
}
function gruppo(){
  $("grpT").textContent=G.nome;$("grpMe").textContent="Sei "+profilo.nome+" "+profilo.cognome+", "+user.email;$("grpE").textContent="";$("grpM").textContent="";
  dueTocchi($("grpL"),"Lascia questo gruppo",()=>prova($("grpL"),$("grpE"),async()=>{
    await updateDoc(doc(fs,"gruppi",G.gid,"membri",user.uid),{attivo:false});await togliGruppo(G.gid);location.reload()}));
  $("grp").classList.add("on");prova(null,$("grpE"),persone);
}
async function persone(){
  const s=await getDocs(collection(fs,"gruppi",G.gid,"membri")),ul=$("grpM");ul.textContent="";
  s.docs.map(d=>({id:d.id,...d.data()})).filter(m=>m.attivo).sort((a,b)=>a.ts-b.ts).forEach(m=>{
    const li=document.createElement("li"),n=document.createElement("span"),sm=document.createElement("small");n.className="n";
    n.textContent=m.nome+" "+m.cognome+(m.id===user.uid?" (tu)":"");sm.textContent=m.email+(m.id===G.creatoDa?" · ha creato il gruppo":"");n.append(sm);li.append(n);
    if(G.creatoDa===user.uid&&m.id!==user.uid){
      const b=document.createElement("button");b.type="button";
      dueTocchi(b,"Rimuovi",()=>prova(b,$("grpE"),async()=>{
        // anche il link in giro smette di valere, altrimenti potrebbe rientrare subito
        const i=await invitoAttuale(),w=writeBatch(fs);w.update(doc(fs,"gruppi",G.gid,"membri",m.id),{attivo:false});
        if(i){w.delete(doc(fs,"inviti",i.codice));w.delete(doc(fs,"gruppi",G.gid,"impostazioni","invito"))}
        await w.commit();await persone()}));
      li.append(b);
    }
    ul.append(li);
  });
}
$("grpS").onclick=()=>prova($("grpS"),$("grpE"),async()=>{profilo={...profilo,attivo:null};await setDoc(doc(fs,"utenti",user.uid),profilo);location.reload()});
async function esci(){
  await signOut(auth);
  // su un telefono condiviso non deve restare niente
  Object.keys(localStorage).filter(k=>k.startsWith("wf-")).forEach(k=>localStorage.removeItem(k));
  Object.keys(sessionStorage).filter(k=>k.startsWith("wf-")).forEach(k=>sessionStorage.removeItem(k));
  try{await terminate(fs);await clearIndexedDbPersistence(fs)}catch(e){}
  location.reload();
}
$("grpO").onclick=()=>prova($("grpO"),$("grpE"),esci);$("gOut").onclick=()=>prova($("gOut"),$("gErr"),esci);
for(const id of["inv","grp"]){$(id+"X").onclick=()=>chiudi(id);$(id).addEventListener("click",e=>{if(e.target.id===id)chiudi(id)})}
addEventListener("keydown",e=>{if(e.key==="Escape"){chiudi("inv");chiudi("grp")}});

// ---- avvio
$("gGoogle").onclick=()=>prova($("gGoogle"),$("gErr"),async()=>{
  const p=new GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});
  daGoogle=getAdditionalUserInfo(await signInWithPopup(auth,p))?.profile||{};
  if(profilo===null&&!$("gProf").hidden)chiediProfilo();
});
$("gProf").addEventListener("submit",e=>{e.preventDefault();prova(e.submitter,$("gErr"),async()=>{
  const nome=pulito($("gNome").value),cognome=pulito($("gCogn").value);if(!nome||!cognome){$("gErr").textContent="Scrivi nome e cognome.";return}
  await setDoc(doc(fs,"utenti",user.uid),{nome,cognome,email:user.email,gruppi:{},attivo:null});await avanti();
})});
$("gNew").addEventListener("submit",e=>{e.preventDefault();prova(e.submitter,$("gErr"),async()=>{
  const nome=pulito($("gName").value);if(!nome)return;
  const rif=doc(collection(fs,"gruppi")),b=writeBatch(fs),ts=Date.now();
  b.set(rif,{nome,creatoDa:user.uid,ts});
  b.set(doc(rif,"membri",user.uid),{nome:profilo.nome,cognome:profilo.cognome,email:user.email,attivo:true,ts});
  await b.commit();await usaGruppo(rif.id,nome);await entra(rif.id);
})});
leggiLink();
// un secondo link aperto nella stessa scheda
addEventListener("hashchange",()=>{if(leggiLink())location.reload()});
if(!firebaseConfig.apiKey){vista("gLoad");$("gErr").textContent="Manca la configurazione di Firebase nel file config.js."}
else{
  const app=initializeApp(firebaseConfig);auth=getAuth(app);auth.languageCode="it";
  fs=initializeFirestore(app,{ignoreUndefinedProperties:true,localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
  let primo=true,uid;
  onAuthStateChanged(auth,u=>{if(!primo&&uid===u?.uid)return;const era=uid;primo=false;uid=u?.uid;user=u;if(era&&!u)return;avanti()});
}
