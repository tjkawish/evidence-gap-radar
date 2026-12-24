/* ================= 7. State ================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>n==null?"":Number(n).toLocaleString("en-US");
const near=n=>n<10?(Math.round(n*10)/10).toString():fmt(Math.round(n));
const plural=(n,one,many)=>`${fmt(n)} ${n===1?one:many||one+"s"}`;
const low=s=>/^[A-Z][a-z]+(?:['’]s)?(?:[\s-][a-z]|$)/.test(s)&&!COUNTRIES.concat(PAKISTAN,CITIES).some(x=>x.l===s)?s[0].toLowerCase()+s.slice(1):s;
const MAXN=12;
const DEFAULT={text:"",typed:"",topic:[],raw:"",own:false,place:null,probes:[],rows:GROUPS[0].sets[0][1],cols:GROUPS[1].sets[0][1],dbs:["pubmed","epmc","doaj"],lo:"",hi:"",noAnimals:true};
let cfg,run=null,page=null,side="papers",tab="all",view="simple",running=false,stop=false,ai=null,saver=null;
const saved=new Map(store.get("saved",[]).map(p=>[p.k,p]));
/* Anything loaded from a link or from storage is checked before use. */
function okItem(x){
  if(!x||typeof x.l!=="string"||!x.l.trim())return null;
  const s=(a,n)=>Array.isArray(a)?a.filter(y=>typeof y==="string"&&y.trim()).slice(0,n).map(y=>y.slice(0,120)):[];
  const it={l:x.l.slice(0,80),w:s(x.w,40),m:s(x.m,8),p:s(x.p,5),a:s(x.a,12)};
  if(Array.isArray(x.y)&&x.y.length===2&&x.y.every(Number.isFinite))it.y=x.y.map(Math.round);if(x.soft)it.soft=true;if(x.ctx)it.ctx=true;if(x.near&&x.near.length)it.near=s(x.near,30);if(x.loose&&x.loose.length)it.loose=s(x.loose,12);
  return it.w.length||it.m.length||it.p.length||it.y?it:null;
}
function okCfg(c,blank){
  if(!c||typeof c!=="object")return null;
  const list=(a,n)=>(Array.isArray(a)?a:[]).map(okItem).filter(Boolean).slice(0,n);
  const o={text:String(c.text||"").slice(0,160),typed:String(c.typed||"").slice(0,160),own:!!c.own,place:c.place&&COUNTRY.has(c.place.c)?{c:c.place.c,r:typeof c.place.r==="string"&&(regionsOf(c.place.c).concat(citiesOf(c.place.c)).includes(c.place.r))?c.place.r:"",auto:!!c.place.auto}:null,probes:list(c.probes,12),raw:String(c.raw||"").slice(0,3000),topic:(Array.isArray(c.topic)?c.topic:[]).map(x=>okItem({...x,l:(x&&x.l)||"idea"})).filter(Boolean).slice(0,6),rows:list(c.rows,MAXN),cols:list(c.cols,MAXN),
    dbs:(Array.isArray(c.dbs)?c.dbs:[]).filter(d=>DB[d]),lo:/^\d{4}$/.test(c.lo)?String(c.lo):"",hi:/^\d{4}$/.test(c.hi)?String(c.hi):"",noAnimals:c.noAnimals!==false};
  if(!o.dbs.length)o.dbs=[...DEFAULT.dbs];
  return (blank||o.topic.length||o.raw)&&o.rows.length&&o.cols.length?o:null;
}
const hasMap=r=>!!(r&&okCfg(r.cfg)&&r.res&&Object.keys(r.res).length&&Object.values(r.res).every(d=>d&&Array.isArray(d.R)&&Array.isArray(d.C)&&Array.isArray(d.O))&&Object.values(r.res).some(d=>d.T>0&&d.O.flat().some(n=>typeof n==="number")));
const same=(a,b)=>JSON.stringify([a.w,a.m,a.p,a.a,a.y||0])===JSON.stringify([b.w,b.m,b.p,b.a,b.y||0]);
function packCfg(c){const it=x=>{const f=findItem(x.l);return f&&same(f,x)?x.l:x;};return {...c,rows:c.rows.map(it),cols:c.cols.map(it)};}
function unpackCfg(c){const it=x=>typeof x==="string"?findItem(x):x;return okCfg({...c,rows:(c.rows||[]).map(it),cols:(c.cols||[]).map(it)});}
const b64={en:s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""),de:s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)))};
const groupOf=items=>{if(items.length&&items.every(isPlace))return GROUPS[0];const g=GROUPS.find(g=>items.every(i=>g.items.some(x=>x.l===i.l)||g.sets.some(s=>s[1].some(x=>x.l===i.l))));return g||{name:"Choices",one:"choice"};};
const andList=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const placeName=c=>!c.place?"":c.place.r?`${c.place.r}, ${c.place.c}`:c.place.c;
/* The topic without the place ("dengue in Lahore" -> "dengue"), and with it. */
const bareTopic=c=>{let s=c.text.trim();if(c.place)[c.place.r,c.place.c].filter(Boolean).forEach(p=>{s=s.replace(new RegExp("[\\s,]*(\\b(in|of|from|at|across|within)\\s+)?\\b"+p.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b","ig"),"");});return s.trim()||"health";};
const topicName=c=>c.text.trim()?bareTopic(c)+(c.place?" in "+placeName(c):""):"this topic";
const topicLow=c=>low(topicName(c));

/* One step up in the subject headings, e.g. heat stroke -> heat stress disorders. */
async function wider(it){
  const t=clean(bare(it.m[0]||"")||it.w[0]||"");if(!t||conn)return null;
  try{
    const ids=((await ncbi("esearch.fcgi",{db:"mesh",term:`"${t}"`,retmax:60})).esearchresult||{}).idlist||[];if(!ids.length)return null;
    const m=(await ncbi("esummary.fcgi",{db:"mesh",id:ids.join(",")})).result||{};
    const hit=ids.map(i=>m[i]).find(r=>r&&/^68/.test(r.uid)&&(r.ds_meshterms||[]).some(x=>x.toLowerCase()===t.toLowerCase()));
    const up=((hit||{}).ds_idxlinks||[]).filter(l=>(l.treenum||"").split(".").length>2)[0];if(!up)return null; // stops before headings as broad as "Wounds and Injuries"
    const p=((await ncbi("esummary.fcgi",{db:"mesh",id:String(up.parent)})).result||{})[up.parent];if(!p||!(p.ds_meshterms||[]).length)return null;
    const words=p.ds_meshterms.filter(x=>!x.includes(",")&&x.split(" ").length<=4).map(x=>/^[A-Z][a-z]/.test(x)?x.toLowerCase():x);
    const f=/^[A-Z][a-z]/.test(p.ds_meshterms[0])?p.ds_meshterms[0].toLowerCase():p.ds_meshterms[0];return {l:f[0].toUpperCase()+f.slice(1),w:[...new Set([f,...it.w,...words])].slice(0,18),m:[p.ds_meshterms[0]],p:[],a:[]};
  }catch(e){return null;}
}
async function offerWider(){
  const b=$("wide");b.innerHTML="";const me=run;if(!run||running||run.cfg.raw||!thin()||gapList().length)return;
  if(thin().total>=BIG){const had=run.cfg.rows.map(x=>x.l).join(),sets=[["Large lower-income countries","places"],["Life stages","people"]].map(([n,g])=>GROUPS.find(x=>x.id===g).sets.find(s=>s[0]===n)).filter(s=>s&&s[1].map(x=>x.l).join()!==had);
    sets.forEach(([n,l])=>{const x=document.createElement("button");x.type="button";x.className="btn";x.textContent=`Compare ${low(n)}`;x.onclick=()=>{cfg.rows=copyOf(l);cfg.own=true;keep();drawAsk();page.c=copyOf(cfg);runMap();};b.append(x);});return;}
  const got=(await Promise.all(run.cfg.topic.map(async(t,i)=>({i,x:await wider(t)})))).filter(o=>o.x);if(run!==me||running)return;
  run.cfg.topic.forEach((t,i)=>{const f=(t.w[0]||"").toLowerCase().split(/[\s-]+/)[0];if(f.length<4||FILLER.test(f)||VAGUE.test(f))return;
    const x=[...ENVIRON,...DISEASE,...MENTAL,...MATERNAL].find(y=>y.w.concat(y.l).some(w=>w.toLowerCase().split(/[\s-]+/).includes(f))&&!y.w.some(w=>t.w.some(v=>v.toLowerCase()===w.toLowerCase())));
    if(x)got.push({i,x:{...copyOf(x),w:[...new Set([...x.w,...t.w])].slice(0,24),m:[...new Set([...x.m,...t.m])]}});});
  got.slice(0,3).forEach(({i,x})=>{const n=document.createElement("button");n.type="button";n.className="btn";n.textContent=`Search wider: ${low(x.l)}`;
    n.onclick=()=>{cfg=copyOf(me.cfg);const old=cfg.topic[i];cfg.topic[i]=x;const re=new RegExp(old.w[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i");cfg.text=cfg.topic.length===1?x.l:re.test(cfg.text)?cfg.text.replace(re,low(x.l)):cfg.topic.map(t=>t.w[0]).join(" and ");cfg.typed="";$("topic").value=cfg.text;keep();search(true);};b.append(n);});
}
let topicJob=0;
/* A topic that already names a place can't usefully be compared across places, so the map compares something else, unless the user chose. */
function fitCompare(){
  if(cfg.own)return;const at=!!cfg.place||cfg.topic.some(t=>PLACE.has(t.l)),who=cfg.topic.some(t=>WHO.has(t.l));
  cfg.rows=copyOf(!at?DEFAULT.rows:who?GROUPS.find(g=>g.id==="action").sets[0][1]:GROUPS.find(g=>g.id==="people").sets[0][1]);
}
/* A country or city typed in the topic sets the place box, so "dengue in Lahore" and "dengue" + Lahore are the same search. */
function takePlace(){
  const hit=cfg.topic.find(t=>PLACE.has(t.l));
  if(!hit||cfg.topic.length<2){if(cfg.place&&cfg.place.auto&&!hit)cfg.place=null;return;}
  cfg.topic=cfg.topic.filter(t=>!PLACE.has(t.l));if(!cfg.topic.length){cfg.topic=[hit];return;}
  cfg.place=COUNTRY.has(hit.l)?{c:hit.l,r:"",auto:true}:{c:"Pakistan",r:hit.l.replace(/ city$/,""),auto:true};
}
/* When hardly any paper mentions every idea, the one that matters least only ranks the results. The place is never relaxed. */
const ENOUGH=15;
async function loosen(live){
  cfg.topic.forEach(t=>delete t.soft);if(conn||cfg.raw||cfg.topic.length<2)return;
  const count=async l=>{const o=build("pubmed",{...cfg,topic:l,place:null});try{const n=await DB.pubmed.count(o);counts.set("pubmed|"+o.q+"|",n);return n;}catch(e){return null;}};
  let hard=cfg.topic.filter(t=>!t.ctx);
  while(hard.length>1){const n=await count(hard);if(!live()||n===null||n>=ENOUGH)break; // the counts are kept, so the gap search doesn't ask again
    const o=await Promise.all(hard.map(async x=>({x,n:await count(hard.filter(y=>y!==x))})));if(!live())return;
    o.sort((a,b)=>(a.x.m.length>0)-(b.x.m.length>0)||a.n-b.n);o[0].x.soft=true;hard=hard.filter(x=>!x.soft);}
}
const plain=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
async function setTopic(text,asTyped){
  const me=++topicJob,live=()=>me===topicJob;cfg.text=text.trim();cfg.typed="";cfg.raw="";
  const done=async()=>{takePlace();placeSettings(cfg.topic);fitCompare();keep();drawAsk();await loosen(live);if(live()){keep();drawAsk();}};
  let u=understand(cfg.text);cfg.topic=u.ideas;
  if(ai&&await askAI(cfg.text,live)){if(live())await done();return;}
  if(!live())return;
  if(conn||!(u.unknown.length||u.parts.some(p=>p.whole)))return done();
  let r=await deepen(u);if(!live())return;
  if(r.lost.length&&!asTyped){ // words no subject heading knows may be misspelt
    const c=await spell(cfg.text);if(!live())return;
    if(c&&plain(c)!==plain(cfg.text)){let n=0;try{n=await DB.pubmed.count({q:LANG.pubmed([r.lost[0]])});}catch(e){}if(!live())return;
      if(n<20){u=understand(c);r=await deepen(u);if(!live())return;cfg.typed=cfg.text;cfg.text=c;$("topic").value=c;}}}
  cfg.topic=r.ideas;return done();
}
/* Inside an AI assistant, the assistant itself reads the question. The website can't do this: a key placed in a public page could be copied by anyone. */
async function askAI(text,live){
  try{const d=await Promise.race([ai.json(`A researcher typed this into a search box for papers: "${text}".
Split it into the ideas a paper must be about. For each idea give the words researchers use for it in titles and abstracts, including synonyms and both British and American spellings, and official MeSH headings if you are sure of them.
Leave out filler words. Put a country, or a region or city, in "country" and "region" and not in the ideas. Mark an idea "optional" if it only narrows the main subject.
Reply with ONLY JSON: {"ideas":[{"name":string,"words":[string],"mesh":[string],"optional":boolean}],"country":string,"region":string}`),sleep(12000)]);
    if(!live()||!d||!Array.isArray(d.ideas)||!d.ideas.length)return false;
    const l=d.ideas.slice(0,5).map(x=>okItem({l:String(x.name||"idea"),w:[x.name,...(x.words||[])].filter((w,n,a)=>typeof w==="string"&&w.trim()&&a.findIndex(y=>String(y).toLowerCase()===w.toLowerCase())===n).slice(0,14),m:x.mesh||[],soft:!!x.optional})).filter(Boolean);
    if(!l.length)return false;if(l.every(x=>x.soft))delete l[0].soft;cfg.topic=l;
    if(COUNTRY.has(d.country))cfg.place={c:d.country,r:regionsOf(d.country).concat(citiesOf(d.country)).includes(d.region)?d.region:"",auto:true};return true;}catch(e){return false;}
}
let topicReady=Promise.resolve();

/* ================= 8. The question form ================= */
const keep=()=>store.set("cfg",cfg);
const listOf=a=>a.slice(0,3).map(x=>x.l).join(", ")+(a.length>3?` and ${a.length-3} more`:"");
const usable=()=>{if(conn)return ["pubmed"];const l=cfg.dbs.filter(d=>d!=="openalex"||keys.openalex);return l.length?l:[...DEFAULT.dbs];};
function drawAsk(){
  if(document.activeElement!==$("topic")&&!$("topic").value)$("topic").value=cfg.text;
  const pickText=a=>{const g=groupOf(a);return `${esc(g.name==="Choices"?plural(a.length,"choice"):`${g.name} (${a.length})`)}<small>${esc(listOf(a))}</small>`;};
  $("rowBtn").innerHTML=pickText(cfg.rows);$("colBtn").innerHTML=pickText(cfg.cols);
  const d=usable();$("dbBtn").innerHTML=`${d.length===1?esc(DB[d[0]].name):plural(d.length,"database")}<small>${d.length===1?"1 database":esc(d.map(x=>DB[x].name).join(", "))}</small>`;
  $("uses").innerHTML=(cfg.typed?`Spelling corrected. <button type="button" id="asTyped">Search for “${esc(cfg.typed)}” instead</button><br>`:"")+(cfg.raw?`Using your own PubMed search. <button type="button" id="wordsBtn">Change it</button>`:cfg.topic.length?`Looks for papers that mention ${cfg.topic.filter(t=>!soft(t)).map(t=>`<b>${esc(t.w[0]||t.m[0]||"")}</b>${t.w.length>1?` (or ${t.w.length-1} similar ${t.w.length===2?"word":"words"})`:""}`).join(" and ")}${cfg.place?`, in <b>${esc(placeName(cfg))}</b> only`:""}.${cfg.topic.some(t=>t.ctx)?` Papers that also mention ${esc(andList(cfg.topic.filter(t=>t.ctx).map(t=>"“"+t.w[0]+"”")))} come first.`:""}${cfg.topic.some(t=>t.soft)?` Too few papers also mention ${esc(andList(cfg.topic.filter(t=>t.soft).map(t=>"“"+t.w[0]+"”")))}, so those come first but aren't required.`:""} <button type="button" id="wordsBtn">Change words</button>`:"");
  if($("asTyped"))$("asTyped").onclick=()=>{const w=cfg.typed;$("topic").value=w;topicReady=setTopic(w,true);search();};
  if($("wordsBtn"))$("wordsBtn").onclick=()=>openWords();
  $("lo").value=cfg.lo;$("hi").value=cfg.hi;savedCount();
  const p=cfg.place;$("country").value=p?p.c:"";$("region").hidden=!p;
  if(p){if($("region").dataset.c!==p.c){const o=x=>`<option value="${esc(x)}">${esc(x)}</option>`,a=regionsOf(p.c),b=citiesOf(p.c);$("region").dataset.c=p.c;
      $("region").innerHTML=`<option value="">All of ${esc(p.c)}</option>${a.length?`<optgroup label="Regions">${a.map(o).join("")}</optgroup>`:""}${b.length?`<optgroup label="Cities">${b.map(o).join("")}</optgroup>`:""}`;}
    $("region").value=p.r;}
}
const savedCount=()=>{$("savedN").textContent=saved.size+savedGaps.size;};
function setupAsk(){
  const ys=['<option value="">any year</option>'];for(let y=NOW;y>=1950;y--)ys.push(`<option>${y}</option>`);
  $("lo").innerHTML=ys.join("");$("hi").innerHTML=ys.join("").replace("any year","today");
  $("lo").onchange=$("hi").onchange=()=>{let a=$("lo").value,b=$("hi").value;if(a&&b&&+a>+b)[a,b]=[b,a];cfg.lo=a;cfg.hi=b;keep();drawAsk();again();};
  $("topics").innerHTML=[...new Set([...EXAMPLES.map(e=>e.t),...subjects.filter(x=>!PLACE.has(x.l)).map(x=>x.l)])].map(x=>`<option value="${esc(x)}">`).join("");
  $("try").innerHTML="Try "+["Dengue in Lahore","Early career doctor brain drain","Air pollution and asthma in children","Breast cancer screening","Screen time and sleep"].map(x=>`<button type="button">${x}</button>`).join("");
  $("try").onclick=e=>{const b=e.target.closest("button");if(!b)return;$("topic").value=b.textContent;search();};
  $("topic").oninput=()=>{const v=$("topic").value.trim(),old=page&&v&&plain(v)!==plain(page.c.text)&&plain(v)!==plain(page.c.typed||"");$("results").classList.toggle("old",!!old);note(old?`Still showing results for “${esc(topicName(page.c))}”. Press Search to look for “${esc(v)}”.`:"");};
  $("country").innerHTML=`<option value="">All countries</option>${COUNTRIES.map(c=>`<option value="${esc(c.l)}">${esc(c.l)}</option>`).join("")}`;
  const moved=()=>{const c=$("country").value;cfg.place=c?{c,r:$("region").dataset.c===c?$("region").value:"",auto:false}:null;
    if(!c||cfg.text)cfg.text=stripPlaces(cfg.text);if($("topic").value.trim())$("topic").value=stripPlaces($("topic").value);cfg.topic=cfg.topic.filter((t,n,a)=>!PLACE.has(t.l)||a.length<2);
    fitCompare();keep();drawAsk();if(page)search(plain($("topic").value)===plain(cfg.text));};
  $("country").onchange=()=>{$("region").dataset.c="";moved();};$("region").onchange=moved;
  $("ask").onsubmit=e=>{e.preventDefault();$("topic").blur();search();};
  $("stopBtn").onclick=()=>{stop=true;};
  $("rowBtn").onclick=()=>openPick("rows");$("colBtn").onclick=()=>openPick("cols");$("dbBtn").onclick=openDbs;
  $("helpBtn").onclick=openHelp;$("savedBtn").onclick=openSaved;
  /* Light or dark: the device decides until the reader chooses. */
  const root=document.documentElement,sys=matchMedia("(prefers-color-scheme:dark)"),now=()=>root.dataset.theme||(sys.matches?"dark":"light"),paintTheme=()=>{root.dataset.now=now();const to=now()==="dark"?"Light mode":"Dark mode";$("themeTo").textContent=to;$("themeBtn").setAttribute("aria-label",to);};
  if(HOST)$("themeBtn").hidden=true;$("themeBtn").onclick=()=>{const t=now()==="dark"?"light":"dark";root.dataset.theme=t;store.set("theme",t);paintTheme();};sys.addEventListener("change",paintTheme);paintTheme();
}
function topicOK(){if(cfg.topic.length||cfg.raw.trim())return true;note("Type a topic first, such as “asthma in children”.");$("topic").focus();return false;}
const again=()=>{if(page)search(true);}; // a changed choice shows its effect straight away
/* One search does both jobs: the list of papers comes first, and the gap map fills in behind it. */
let searchJob=0;
async function search(sameWords){
  const v=$("topic").value.trim(),me=++searchJob;note("");$("results").classList.remove("old");
  if(!sameWords&&v!==cfg.text&&v!==cfg.typed)topicReady=setTopic(v);
  if(!v&&!cfg.raw){page=run=gaps=null;mapJob++;gapJob++;running=false;draw();return topicOK();}
  page=null;run=null;gaps=null;gapAt=null;mapJob++;gapJob++;running=false;$("start").hidden=true;$("results").hidden=false;$("shown").textContent=`Searching for “${v||topicName(cfg)}”…`;$("paperList")._s=null;$("paperList").innerHTML=$("paperMore").innerHTML="";$("paperN").textContent=$("mapN").textContent=$("gapN").textContent="";$("gapHint").hidden=true;$("gapList").innerHTML=$("gapPane").innerHTML=$("gapSay").innerHTML="";$("mapNote").innerHTML="";draw();
  if($("results").getBoundingClientRect().top>innerHeight*.6)$("results").scrollIntoView({block:"start",behavior:"smooth"}); // on a phone the results start below the form
  await topicReady;if(me!==searchJob)return;
  if(!topicOK()){$("results").hidden=true;$("start").hidden=false;return;}
  page={c:copyOf(cfg),r:null,k:null,dbs:paperDbs(usable())};store.set("last",packCfg(cfg));
  $("shown").textContent=`Results for “${topicName(cfg)}”`;
  papersInto(page,$("paperList"));$("paperMore").innerHTML=otherPlaces(page);wireCopy($("paperMore"));
  runGaps();if(side==="map")runMap();
}
const paperDbs=l=>conn||l.includes("openalex")?[...l]:[...l,"openalex"];
function showSide(s){side=s;$("papersView").hidden=s!=="papers";$("mapView").hidden=s!=="map";$("gapView").hidden=s!=="gaps";if(s==="gaps"&&page)drawGaps(true);if(s==="map"&&page&&!run&&!running)runMap();$("views").querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",b.dataset.view===s));}
$("views").onclick=e=>{const b=e.target.closest("[data-view]");if(b)showSide(b.dataset.view);};
/* The place box wins over a place left in the text. */
function stripPlaces(s){for(const c of COUNTRIES.map(x=>x.l).concat([...PAKISTAN,...CITIES].map(x=>x.l.replace(/ city$/,"")))){const re=new RegExp("\\s+(in|of|from|at)\\s+"+c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s*$","i");if(re.test(s))return s.replace(re,"").trim();}return s.trim();}
let noteT=0;
function note(t){$("notes").innerHTML=t?`<p class="note" style="margin-bottom:20px">${t}</p>`:"";}
function toast(t){const b=$("toast"),top=[...document.querySelectorAll("dialog[open]")].pop();(top||document.body).append(b);b.textContent=t;b.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>b.hidden=true,2600);}
async function copyText(t,msg){try{await navigator.clipboard.writeText(t);toast(msg||"Copied");}catch(e){const a=document.createElement("textarea");a.value=t;(document.querySelector("dialog[open]")||document.body).append(a);a.select();let ok=false;try{ok=document.execCommand("copy");}catch(_){}a.remove();toast(ok?msg||"Copied":"Your browser blocked copying");}}

/* ---- dialogs ---- */
function show(id,html,head,foot){const d=$(id);if(d.contains($("toast")))document.body.append($("toast"));d.innerHTML=`<div class="dh"><h2 id="${id}T">${head}</h2><button class="x" type="button" aria-label="Close" data-x>×</button></div><div class="db">${html}</div>${foot?`<div class="df">${foot}</div>`:""}`;if(!d.open)d.showModal();return d;}
document.querySelectorAll("dialog").forEach(d=>{d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))d.close();});d.addEventListener("close",()=>{if(d.contains($("toast")))document.body.append($("toast"));});});
let pick={side:"rows",cat:"places",find:"",list:[]};
function openPick(side){const l=cfg[side],g=groupOf(l);pick={side,cat:g.id||"places",of:cfg.place?cfg.place.c:"",find:"",list:copyOf(l)};drawPick();}
function drawPick(){
  const g=GROUPS.find(x=>x.id===pick.cat),f=pick.find.trim().toLowerCase(),has=l=>pick.list.some(x=>x.l===l);
  const match=f?GROUPS.flatMap(x=>x.items).filter((i,n,a)=>(i.l+" "+i.w.join(" ")).toLowerCase().includes(f)&&a.findIndex(y=>y.l===i.l)===n):g.items;
  const inside=pick.cat==="places"&&pick.of?regionsOf(pick.of).map(r=>placeItem({c:pick.of,r})):null,extra=f?[...REGIONS].flatMap(([c,l])=>l.filter(r=>r.toLowerCase().includes(f)).map(r=>placeItem({c,r}))).slice(0,30):[];
  const shown=f?match.slice(0,60).concat(extra.filter(x=>!match.some(y=>y.l===x.l))):inside||(pick.cat==="places"?COUNTRIES:match.slice(0,60));
  const chip=i=>`<button type="button" class="chip" data-item="${esc(i.l)}" aria-pressed="${has(i.l)}">${esc(inside?i.l.replace(", "+pick.of,""):i.l)}</button>`;
  const d=show("pick",`
    <input class="field" id="pickFind" type="search" placeholder="Search, or type your own" value="${esc(pick.find)}" aria-label="Search the choices or type your own">
    ${f?`<h3>Results</h3><div class="chips">${shown.map(chip).join("")}${match.some(i=>i.l.toLowerCase()===f)?"":`<button type="button" class="chip add" id="pickOwn">Add “${esc(pick.find.trim())}”</button>`}</div>`
    :`<div class="cats" style="margin-top:12px" role="tablist">${GROUPS.map(x=>`<button type="button" role="tab" aria-selected="${x.id===pick.cat}" data-cat="${x.id}">${x.name}</button>`).join("")}</div>
      <h3>Ready-made sets</h3><div class="chips">${g.sets.map((s,n)=>`<button type="button" class="chip" data-set="${n}" aria-pressed="${s[1].length===pick.list.length&&s[1].every(i=>has(i.l))}">${esc(s[0])}</button>`).join("")}</div>
      <h3>${g.id==="places"?`<label for="pickOf">Or pick one by one</label> <select class="field" id="pickOf" style="width:auto;min-height:42px;font-weight:400;font-size:1rem"><option value="">All countries</option>${COUNTRIES.filter(c=>regionsOf(c.l).length).map(c=>`<option value="${esc(c.l)}" ${pick.of===c.l?"selected":""}>Regions of ${esc(c.l)}</option>`).join("")}</select>`:"Or pick one by one"}</h3><div class="chips">${shown.map(chip).join("")+pick.list.filter(x=>!isPlace(x)&&!GROUPS.some(q=>q.items.some(i=>i.l===x.l)||q.sets.some(s=>s[1].some(i=>i.l===x.l)))).map(chip).join("")}</div>`}`,
    pick.side==="rows"?"Compare what?":"Compare it with what?",
    `<span id="pickN" class="quiet">${pick.list.length} of ${MAXN} chosen${pick.list.length?": "+esc(listOf(pick.list)):""}</span><span class="row"><button type="button" class="btn" id="pickClear">Clear</button><button type="button" class="btn main" id="pickOk" style="min-height:44px;font-size:1rem" ${pick.list.length?"":"disabled"}>Use these</button></span>`);
  const inp=$("pickFind");inp.oninput=()=>{pick.find=inp.value;const at=inp.selectionStart;drawPick();const n=$("pickFind");n.focus();try{n.setSelectionRange(at,at);}catch(e){}};
  inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();const b=d.querySelector('.chips .chip[aria-pressed="false"], #pickOwn');if(b&&pick.find.trim())b.click();}};
  const toggle=i=>{const at=pick.list.findIndex(x=>x.l===i.l);if(at>=0)pick.list.splice(at,1);else if(pick.list.length>=MAXN){toast(`You can compare up to ${MAXN} at once`);return;}else pick.list.push(copyOf(i));const y=d.querySelector(".db").scrollTop;drawPick();d.querySelector(".db").scrollTop=y;};
  d.querySelectorAll("[data-item]").forEach(b=>b.onclick=()=>{const i=findItem(b.dataset.item)||pick.list.find(x=>x.l===b.dataset.item);if(f)pick.find="";toggle(i);if(f)$("pickFind").focus();});
  d.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{pick.list=copyOf(g.sets[+b.dataset.set][1]);drawPick();});
  if($("pickOf"))$("pickOf").onchange=e=>{pick.of=e.target.value;drawPick();};
  d.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{pick.cat=b.dataset.cat;drawPick();});
  if($("pickOwn"))$("pickOwn").onclick=async()=>{const w=pick.find.trim().slice(0,80),known=DICT.get(w.toLowerCase());pick.find="";const it=known?{...copyOf(known),l:w}:idea(w,[w]);if(!known){$("pickOwn").disabled=true;$("pickOwn").textContent="Looking up similar words…";await enrich(it);}toggle(it);};
  $("pickClear").onclick=()=>{pick.list=[];drawPick();};
  $("pickOk").onclick=()=>{cfg[pick.side]=pick.list;cfg.own=true;keep();drawAsk();d.close();if(page){page.c=copyOf(cfg);run=null;mapJob++;running=false;showSide("map");}};
}
let ed=null;
function openWords(){ed={ideas:copyOf(cfg.topic),raw:cfg.raw,own:!!cfg.raw,more:{}};drawWords();ed.ideas.forEach((x,n)=>suggest(n));}
async function suggest(n){const it=ed.ideas[n];if(!it||!it.w[0])return;const mine=ed,r=await lookup(it.w[0]);if(r&&ed===mine){it._more=r.words;if($("words").open)drawWords();}}
function drawWords(){
  const d=show("words",ed.own?`<p class="quiet">For experienced searchers. Write it in PubMed's own style, with tags such as [tiab] and [mh]. The other databases get a translated version.</p><textarea class="field" id="rawBox" style="margin-top:10px" aria-label="PubMed search" spellcheck="false">${esc(ed.raw)}</textarea>`
   :ed.ideas.map((t,n)=>`${n?'<p class="also">and also</p>':""}<div class="idea"><p>A paper must mention at least one of these words${ed.ideas.length>1?` <button type="button" class="btn small" data-drop="${n}" style="float:right">Remove</button>`:""}</p>
      <div class="chips">${t.w.map((w,k)=>`<span class="chip word">${esc(w)}<button type="button" aria-label="Remove ${esc(w)}" data-w="${n},${k}">×</button></span>`).join("")}</div>
      ${(t._more||[]).filter(x=>!t.w.some(w=>w.toLowerCase()===x.toLowerCase())).length?`<p style="margin:12px 0 6px">Similar words you can add</p><div class="chips">${t._more.filter(x=>!t.w.some(w=>w.toLowerCase()===x.toLowerCase())).map(x=>`<button type="button" class="chip add" data-more="${n}">${esc(x)}</button>`).join("")}</div>`:""}
      <form class="row" data-add="${n}" style="margin-top:12px"><input class="field" placeholder="Add a word or phrase" aria-label="Add a word or phrase" maxlength="80"><button class="btn">Add</button></form>
      ${t.m.length?`<p style="margin:10px 0 0">PubMed subject headings also used: ${esc(t.m.join(", "))}</p>`:""}</div>`).join("")+`<button type="button" class="btn" id="newIdea">Add another idea papers must mention</button>`,
   ed.own?"Your own PubMed search":"Words to look for",
   `<button type="button" class="btn" id="rawSwap">${ed.own?"Back to simple words":"Write my own PubMed search"}</button><button type="button" class="btn main" id="wordsOk" style="min-height:44px;font-size:1rem">Use these words</button>`);
  d.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{const [n,k]=b.dataset.w.split(",").map(Number);ed.ideas[n].w.splice(k,1);if(!ed.ideas[n].w.length&&ed.ideas.length>1)ed.ideas.splice(n,1);drawWords();});
  d.querySelectorAll("[data-more]").forEach(b=>b.onclick=()=>{ed.ideas[+b.dataset.more].w.push(b.textContent);drawWords();});
  d.querySelectorAll("[data-drop]").forEach(b=>b.onclick=()=>{ed.ideas.splice(+b.dataset.drop,1);drawWords();});
  d.querySelectorAll("[data-add]").forEach(f=>f.onsubmit=e=>{e.preventDefault();const v=f.querySelector("input").value.trim(),n=+f.dataset.add;if(!v)return;const t=ed.ideas[n],first=!t.w.length;t.w.push(v);drawWords();$("words").querySelector(`[data-add="${n}"] input`).focus();if(first)enrich(t).then(()=>{if($("words").open)drawWords();suggest(n);});});
  if($("newIdea"))$("newIdea").onclick=()=>{if(ed.ideas.length>=6)return toast("Six ideas is the most you can combine");ed.ideas.push(idea("idea",[]));drawWords();$("words").querySelector(`[data-add="${ed.ideas.length-1}"] input`).focus();};
  $("rawSwap").onclick=()=>{if(ed.own){ed.own=false;}else{ed.own=true;if(!ed.raw)ed.raw=ed.ideas.filter(x=>x.w.length||x.m.length).map(x=>clause("pubmed",x)).join(" AND ");}drawWords();};
  $("wordsOk").onclick=()=>{
    if(ed.own){const v=$("rawBox").value.trim();if(!v)return toast("Write a search first");if((v.match(/\(/g)||[]).length!==(v.match(/\)/g)||[]).length||(v.match(/"/g)||[]).length%2)return toast("Check the brackets and quote marks: one is missing its partner");cfg.raw=v;}
    else{const t=ed.ideas.filter(x=>x.w.length||x.m.length);if(!t.length)return toast("Add at least one word");t.forEach(x=>delete x._more);cfg.topic=t;cfg.raw="";}
    topicJob++;fitCompare();keep();drawAsk();d.close();again();};
}
function openDbs(){
  const d=show("dbs",`<p>Each database covers different journals, so searching several gives a fairer picture. The gap map checks each one separately and tells you how many agree. The list of papers always looks in PubMed Central and the journal publishers too.</p>
    ${Object.entries(DB).map(([k,b])=>{const lock=k==="openalex"&&!keys.openalex&&!conn,off=lock||conn&&k!=="pubmed";return `<label class="dbopt"><input type="checkbox" value="${k}" ${cfg.dbs.includes(k)&&!off?"checked":""} ${off?"disabled":""}><div><b>${b.name}</b><span>${b.about}. ${b.size}.${lock?" Already used for the paper lists. Add a free key below to count with it too.":off?" Available on the website version.":""}</span></div></label>`;}).join("")}
    <label class="dbopt"><input type="checkbox" id="noAn" ${cfg.noAnimals?"checked":""}><div><b>Leave out studies done only on animals</b><span>Works in PubMed. Topics about farms, food, germs, insects or wildlife always include them.</span></div></label>
    ${conn?"":`<details><summary>Add free access keys (optional)</summary><p class="quiet">Optional. Keys stay in this browser and are sent only to the database they belong to.</p>
      <label for="kO" style="display:block;margin-top:10px;font-weight:600">OpenAlex key</label><p class="quiet">Adds OpenAlex to the map. OpenAlex limits how many searches a key can make in a day. <a href="https://openalex.org/settings/api" target="_blank" rel="noopener">Get one free</a></p><input class="field" id="kO" autocomplete="off" spellcheck="false" value="${esc(keys.openalex)}">
      <label for="kN" style="display:block;margin-top:12px;font-weight:600">PubMed (NCBI) key</label><p class="quiet">About three times faster. <a href="https://account.ncbi.nlm.nih.gov/settings/" target="_blank" rel="noopener">Get one free</a></p><input class="field" id="kN" autocomplete="off" spellcheck="false" value="${esc(keys.ncbi)}"></details>`}
    <details><summary>What about Scopus, Web of Science and others?</summary><p class="quiet" style="padding-bottom:12px">Scopus, Web of Science, Embase, CINAHL and PsycINFO only work with a paid subscription, so no free tool can count papers there. Open any square on the map to copy a ready-made search for each of them, and paste it in through your library.</p></details>`,
    "Which databases to count in",`<button type="button" class="btn" data-journals>See the journals searched</button><button type="button" class="btn main" id="dbsOk" style="min-height:44px;font-size:1rem">Use these</button>`);
  $("dbsOk").onclick=()=>{const l=[...d.querySelectorAll('.dbopt input[value]')].filter(x=>x.checked).map(x=>x.value).filter(x=>DB[x]);if(!l.length)return toast("Choose at least one database");
    if(!conn){const had=keys.openalex;keys.openalex=$("kO").value.trim();if(keys.openalex&&!had&&!l.includes("openalex"))l.push("openalex");cfg.dbs=l;keys.ncbi=$("kN").value.trim();store.set("keys",keys);}cfg.noAnimals=$("noAn").checked;keep();drawAsk();d.close();again();};
}

/* ================= 9. Making the map ================= */
const WHY={network:"couldn't be reached",busy:"was too busy",quota:"has reached your key's limit for today",key:"didn't accept your key",query:"didn't understand the search"};
let mapJob=0;
async function runMap(){
  if(!topicOK())return;
  const job=++mapJob;$("mapNote").innerHTML="";$("wide").innerHTML="";
  const c=copyOf(page?page.c:cfg),skipped=[],dbs=usable();c.rows=copyOf(cfg.rows);c.cols=copyOf(cfg.cols);
  if([c.rows,c.cols].some(l=>l.every(isPlace))&&c.place){const inside=[c.rows,c.cols].some(l=>l.every(x=>/, /.test(x.l)?x.l.endsWith(", "+c.place.c):c.place.c==="Pakistan"&&!COUNTRY.has(x.l)));if(!inside||c.place.r)c.place=null;} // comparing countries: the place box would empty the map
  // when whole countries are compared, the totals count only studies that name a country, because reviews and laboratory work seldom do
  const lands=[c.rows,c.cols].find(l=>l.every(isPlace)),base=lands&&!c.place?{...c,yard:lands}:c;if(lands&&!c.place)c.yardOn=true;
  const need=1+c.rows.length+c.cols.length+c.rows.length*c.cols.length;
  const mine=run={cfg:c,when:new Date().toISOString().slice(0,10),res:{}};tab="all";running=true;stop=false;
  dbs.forEach(d=>run.res[d]={T:null,R:c.rows.map(()=>null),C:c.cols.map(()=>null),O:c.rows.map(()=>c.cols.map(()=>null))});
  $("progLine").hidden=false;
  $("prog").innerHTML=dbs.map(d=>`<div><span>${DB[d].name}</span><i><b id="p-${d}" style="width:0"></b></i><span id="pt-${d}">0 of ${need}</span></div>`).join("");
  draw();const total=need*dbs.length;let all=0;
  let last=0;const paint=()=>{const t=Date.now();if(t-last>500){last=t;drawMap();$("mapN").textContent=`(${Math.min(99,Math.round(all/total*100))}%)`;}};
  const fails={};
  await Promise.all(dbs.map(async d=>{
    const r=mine.res[d],jobs=[["T"]];
    c.rows.forEach((x,i)=>jobs.push(["R",i]));c.cols.forEach((x,j)=>jobs.push(["C",j]));c.rows.forEach((x,i)=>c.cols.forEach((y,j)=>jobs.push(["O",i,j])));
    let at=0,done=0,dead=null;
    const work=async()=>{while(at<jobs.length&&!stop&&!dead&&job===mapJob){
      const [k,a,b]=jobs[at++],o=build(d,k==="T"||k==="C"&&lands===c.rows||k==="R"&&lands===c.cols?base:c,k==="R"||k==="O"?c.rows[a]:null,k==="C"?c.cols[a]:k==="O"?c.cols[b]:null);
      try{let n=0;if(o){const key=d+"|"+o.q+"|"+(o.y||"");n=counts.get(key);if(n===undefined){n=await DB[d].count(o);counts.set(key,n);}}
        if(k==="T")r.T=n;else if(k==="O")r.O[a][b]=n;else r[k][a]=n;}
      catch(e){if(k==="O"&&e&&e.code==="query")r.bad=(r.bad||0)+1;else dead=e&&e.code||"network";}
      if(job!==mapJob)return;done++;all++;$("p-"+d).style.width=done/jobs.length*100+"%";$("pt-"+d).textContent=dead?"stopped":`${done} of ${jobs.length}`;paint();}};
    await Promise.all(Array.from({length:d==="pubmed"&&keys.ncbi?5:DB[d].par},work));
    if(job!==mapJob)return;if(dead)fails[d]=dead;else if(at>=jobs.length&&!stop)$("pt-"+d).textContent="done";
  }));
  if(job!==mapJob)return; // a newer search has taken over
  running=false;$("progLine").hidden=true;
  // a database that never got its totals can't be judged, so it is left out
  for(const d in run.res)if(!(run.res[d].T>0)||!run.res[d].O.flat().some(n=>typeof n==="number")){if(!fails[d]&&run.res[d].T===0)skipped.push(`${DB[d].name} has no papers on this topic.`);delete run.res[d];}
  run.partial=stop||Object.keys(fails).length>0;if(counts.size>4000)counts.clear();
  Object.entries(fails).forEach(([d,w])=>skipped.push(`${DB[d].name} ${WHY[w]||WHY.network}.${run.res[d]?" The part it finished is used.":""}${w==="quota"?" It resets at midnight UTC.":""}`));
  const say=l=>$("mapNote").innerHTML=l.length?`<p class="note" style="margin-bottom:20px">${l.map(esc).join(" ")} <button type="button" class="btn small" id="retry">${stop?"Carry on":"Try again"}</button></p>`:"";
  if(!hasMap(run)){run=null;if(stop)say(["Stopped before there was enough to show."]);else if(Object.keys(fails).length)say([...skipped,"Check your internet connection, or whether an ad blocker or office network blocks research sites."]);else $("mapNote").innerHTML=`<p class="note" style="margin-bottom:20px">No papers mention “${esc(topicName(c))}” in their title or summary, so there is nothing to map. Try fewer or more common words.</p>`;}
  else{if(stop)skipped.unshift("Stopped early, so some squares are empty.");if(run.partial)say(skipped);else $("mapNote").innerHTML=skipped.length?`<p class="note" style="margin-bottom:20px">${skipped.map(esc).join(" ")}</p>`:"";}
  if($("retry"))$("retry").onclick=runMap;
  draw();offerWider();
}

/* ================= 10. Showing the map ================= */
const SAY={big:"Big gap",gap:"Gap",maybe:"Possible gap",rare:"Rare everywhere",ok:"About right",lots:"Well studied",mixed:"Databases differ",tiny:"Too few to judge",none:"No papers"};
const KEYTEXT={big:"at most half the papers you'd expect",gap:"clearly fewer papers than expected",maybe:"fewer papers than expected, but it could be chance",ok:"no clear difference from what you'd expect",lots:"more papers than expected",mixed:"some say gap, others don't",tiny:"fewer than 5 papers expected in most databases",none:"nothing found, but fewer than 5 were expected"};
const short=n=>n>=10000?Math.round(n/1000)+"k":n>=1000?(n/1000).toFixed(1).replace(".0","")+"k":near(n);
const found=x=>!x.top.o?"no papers":`${short(x.top.o)} ${x.top.o===1?"paper":"papers"}${x.rows.length>1?" in "+DB[x.top.id].name:""}`;
const only=()=>tab==="all"?null:tab;
const pairName=(r,k)=>`${r.l} and ${low(k.l)}`;
function agreeText(x){if(only()||x.rows.length<2||!x.agree)return "";const w=x.n<x.rows.length?" with enough papers":"";return x.agree===x.n?(x.n===2?`Both databases${w} agree.`:`All ${x.n} databases${w} agree.`):`${x.agree} of ${x.n} databases${w} agree.`;}
function allCells(){const o=[];run.cfg.rows.forEach((r,i)=>run.cfg.cols.forEach((k,j)=>{const x=cell(run,i,j,only());if(x.v)o.push({i,j,r,k,...x});}));return o;}
const BIG=2000; // with this many papers, the topic is wide enough and it is the choices compared that are thin
/* Too few papers to compare square by square: the honest answer is that hardly anything exists, not that there is no gap. */
function thin(){const a=allCells(),few=a.filter(x=>x.v==="tiny"||x.v==="none").length;if(!a.length||few<=a.length/2)return null;
  const ds=only()?[only()]:Object.keys(run.res),top=ds.filter(d=>run.res[d].T>0).sort((p,q)=>run.res[q].T-run.res[p].T)[0];if(!top)return null;
  const rows=run.cfg.rows.map((r,i)=>({r,i,n:Math.max(...ds.map(d=>run.res[d].R[i]).filter(n=>typeof n==="number"),0)})).sort((p,q)=>p.n-q.n);
  return {rows,total:run.res[top].T,db:DB[top].name};}
const gapList=()=>allCells().filter(x=>x.v==="big"||x.v==="gap").sort((a,b)=>b.agree/b.n-a.agree/a.n||a.z-b.z);
function drawMap(){
  if(!run)return;const c=run.cfg,g1=groupOf(c.rows),g2=groupOf(c.cols),o=only(),ds=o?[o]:Object.keys(run.res);
  const tot=(k,i)=>{const v=ds.map(d=>run.res[d]&&run.res[d][k][i]).filter(n=>typeof n==="number");return v.length?short(Math.max(...v)):"";};
  $("map").innerHTML=`<caption class="sr">${esc(topicName(c))}: ${esc(g1.name)} compared with ${esc(g2.name)}</caption><thead><tr><td></td>${c.cols.map((k,j)=>`<th scope="col"><button type="button" data-c="${j}" title="See all papers">${esc(k.l)}</button><small>${tot("C",j)}</small></th>`).join("")}</tr></thead><tbody>${c.rows.map((r,i)=>`<tr><th scope="row"><button type="button" data-r="${i}" title="See all papers">${esc(r.l)}</button><small>${tot("R",i)}</small></th>${c.cols.map((k,j)=>{
    const x=cell(run,i,j,o);if(!x.v)return `<td><button type="button" class="c ${running?"wait":"tiny"}" ${running?"disabled":`data-i="${i}" data-j="${j}"`} aria-label="${esc(pairName(r,k))}: no count"><span>${running?"":"No count"}</span></button></td>`;
    const n=short(x.top.o);return `<td><button type="button" class="c ${x.v}" data-i="${i}" data-j="${j}" aria-label="${esc(pairName(r,k))}: ${SAY[x.v]}, ${found(x)}, about ${short(x.top.e)} expected"><b>${n}</b><span>${view==="simple"?(x.v==="tiny"?"Too few":x.v==="mixed"?"Unclear":SAY[x.v]):"of "+short(x.top.e)}</span></button></td>`;}).join("")}</tr>`).join("")}</tbody>`;
}
function draw(){
  drawAsk();$("tools").hidden=!run||running;$("mapBody").hidden=!run;
  if(!page&&$("shown").textContent.indexOf("Searching")){$("results").hidden=true;$("start").hidden=false;}
  if(!run){$("headline").textContent=$("sub").textContent="";$("mapN").textContent=page&&side==="map"&&!running?"(no result)":"";return;}
  const c=run.cfg,ds=Object.keys(run.res);if(tab!=="all"&&!run.res[tab])tab="all";const g=running?[]:gapList(),th=running||g.length?null:thin();
  $("headline").textContent=running?`Searching for ${topicLow(c)}…`:g.length?`${plural(g.length,"gap")} in research on ${topicLow(c)}`:th?`Very little research on ${topicLow(c)} here`:`No clear gaps in research on ${topicLow(c)}`;
  const when=new Date(run.when+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  $("sub").textContent=running?"The map fills in as each database answers.":`${g.length?`The clearest is ${pairName(g[0].r,g[0].k)}: ${found(g[0])} where about ${short(g[0].top.e)} would be expected. ${agreeText(g[0])} `:th?`${th.db} has ${plural(th.total,"paper")} on this topic in all, but ${th.rows[0].n?"only ":""}${andList(th.rows.slice(0,3).map(x=>`${x.n?fmt(x.n):"none"} for ${x.r.l}`))}. That is too few to compare square by square. ${th.total>=BIG?"The topic itself is well covered, so try comparing something else.":"For a full map, search a wider topic."} `:"Try other choices, or look at one database at a time. "}Counted on ${when} in ${andList(ds.map(d=>DB[d].name))}.`;
  if(!running){$("mapN").textContent=g.length?`(${plural(g.length,"gap")})`:th?"(few papers to compare)":"(no clear gaps)";
}
  $("tabs").innerHTML=(ds.length>1&&!running?[["all","All together"],...ds.map(d=>[d,DB[d].name])].map(([k,n])=>`<button type="button" aria-selected="${tab===k}" data-tab="${k}">${n}</button>`).join(""):"")+(running?"":`<label class="push"><input type="checkbox" id="viewBox" ${view==="simple"?"":"checked"} style="width:20px;height:20px;accent-color:var(--link)"> Show expected numbers</label>`);
  drawMap();
  $("key").innerHTML=Object.keys(SAY).filter(k=>k!=="rare"&&(k!=="mixed"||(ds.length>1&&tab==="all"))).map(k=>`<li><i class="sw ${k}"></i><span><b>${SAY[k]}</b>: ${KEYTEXT[k]}</span></li>`).join("");
  $("gapsT").textContent=th?"Least studied":"Clearest gaps";$("gapsP").textContent=th?"Total papers for each, fewest first. Pick one to see its papers.":"Pick one to see its papers and check whether the gap is real.";
  $("gaps").innerHTML=th?th.rows.slice(0,8).map(x=>`<li><button type="button" data-r="${x.i}"><b>${esc(x.r.l)}</b><span>${x.n?plural(x.n,"paper"):"No papers found"}</span></button></li>`).join(""):g.length?g.slice(0,8).map(x=>`<li><button type="button" data-i="${x.i}" data-j="${x.j}"><b>${esc(pairName(x.r,x.k))}</b><span class="meter"><i style="width:${Math.min(100,Math.round(x.top.o/Math.max(x.top.e,.01)*100))}%"></i></span><span>${found(x)}, about ${short(x.top.e)} expected. ${agreeText(x)}</span></button></li>`).join(""):`<li class="quiet" style="padding:10px 6px">${running?"Waiting for the counts…":"Nothing stands out as missing."}</li>`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-tab],#map button,.gaps button");if(!b||!run)return;
  if(b.dataset.tab){tab=b.dataset.tab;draw();return;}
  if(running)return;
  if(b.dataset.i)openSheet({c:run.cfg,i:+b.dataset.i,j:+b.dataset.j,dbs:Object.keys(run.res)});
  else if(b.dataset.r)openSheet({c:run.cfg,i:+b.dataset.r,dbs:Object.keys(run.res)});
  else if(b.dataset.c)openSheet({c:run.cfg,j:+b.dataset.c,dbs:Object.keys(run.res)});
});
$("tabs").addEventListener("change",e=>{if(e.target.id==="viewBox"){view=e.target.checked?"numbers":"simple";drawMap();}});

/* ================= 11. Research gaps: what has hardly been asked about this topic ================= */
/* The same rule as the map. A line on trials in Pakistan is compared with how common trials on this topic are everywhere.
   With no place chosen, it is compared with how common trials are in health research as a whole. */
let gaps=null,gapJob=0,gapAt=null;
const savedGaps=new Map(store.get("gaps",[]).filter(g=>g&&g.k&&g.q).map(g=>[g.k,g]));
const askText=(g,p)=>{const x=PROBE_TEXT[p.l],t=low(bareTopic(g.c)),at=g.c.place?" in "+placeName(g.c):"";return x?x[1].replace("{t}",t).replace("{in}",at):`What is known about ${low(p.l)} and ${t}${at}, and what is missing?`;};
async function runGaps(){
  const job=++gapJob,c=copyOf(page.c);let last=0;c.probes=copyOf(cfg.probes);
  let authors=null,asked=false;authorGaps(c,probesFor(c)).then(a=>{authors=a;asked=true;if(job===gapJob&&gaps){gaps.authors=a;gaps.asked=true;if(!gaps.busy){gapAgainPane(gaps);drawGaps(side==="gaps");}}});
  const g=await countGaps(c,usable(),()=>job===gapJob,x=>{x.authors=authors;x.asked=asked;gaps=x;const t=Date.now();if(t-last>700||!x.done){last=t;drawGaps();}});
  if(job===gapJob){g.authors=authors;g.asked=asked;gaps=g;drawGaps(side==="gaps");}
}
/* The authors' sentences can arrive after an angle was opened, so its box is filled in then. */
function gapAgainPane(g){document.querySelectorAll("[data-authors]").forEach(b=>{const p=g.list.find(x=>x.l===b.dataset.authors);if(p)fillAuthors(b,g,p);});}
const paperLink=p=>p.doi?"https://doi.org/"+p.doi:p.pmid?`https://pubmed.ncbi.nlm.nih.gov/${p.pmid}/`:p.url;
const lineHTML=x=>`<li><p>“${esc(x.s)}”</p><p class="m">${safe(paperLink(x.p))?`<a href="${esc(paperLink(x.p))}" target="_blank" rel="noopener">${esc(x.p.title)}</a>`:esc(x.p.title)}${x.p.year?` (${x.p.year})`:""}</p></li>`;
const byText=(g,b)=>g.c.place?[b.here?`${plural(b.here,"paper")} from ${esc(g.c.place.r||g.c.place.c)}`:"",b.wide?`${plural(b.wide,"review")} worldwide`:""].filter(Boolean).join(" and "):plural(b.wide,"review");
function fillAuthors(box,g,p){
  if(conn||g.c.raw){box.innerHTML="";return;}
  if(!g.asked){box.innerHTML='<h3>What authors say is missing</h3><p class="quiet">Reading summaries…</p>';return;}
  const b=authorsOn(g,p.l),n=box._all?b.list.length:4;
  box.innerHTML=`<h3>What authors say is missing</h3>${b.list.length?`<p class="quiet">${byText(g,b)} ${b.here+b.wide===1?"says":"say"} that research on this is missing. The sentences were picked out by their wording, so read the paper before you quote one.</p><ul class="lines">${b.list.slice(0,n).map(lineHTML).join("")}</ul>${b.list.length>n?`<button type="button" class="btn small" data-allsay>Show all ${b.list.length}</button>`:""}`:`<p class="quiet">No summary was found that names this as missing${g.c.place?`, from ${esc(g.c.place.r||g.c.place.c)} or in reviews worldwide`:""}.</p>`}`;
  const m=box.querySelector("[data-allsay]");if(m)m.onclick=()=>{box._all=true;fillAuthors(box,g,p);};
}
/* Every sentence that was found, by angle. */
function allLines(g){
  const a=g.authors,all=[...a.here,...a.wide],part=(t,l)=>l.length?`<h3>${esc(t)} (${papersOf(l)})</h3><ul class="lines">${l.map(lineHTML).join("")}</ul>`:"";
  show("sheet",`<p class="quiet">Sentences from paper summaries that say research is missing. They were picked out by their wording, so read the paper before you quote one.</p>${g.list.map(p=>[p.l,all.filter(x=>x.at.includes(p.l))]).sort((x,y)=>papersOf(y[1])-papersOf(x[1])).map(x=>part(x[0],x[1])).join("")}${part("Something else",all.filter(x=>!x.at.length))}`,"What authors say is missing");$("sheet").querySelector(".db").scrollTop=0;}
const RANK={big:0,gap:1,maybe:2,rare:3,none:4,mixed:5,tiny:6,ok:7,lots:8};
function gapRows(g){return g.list.map((p,j)=>{const x=gapCell(g,j),o=x.v?x.top.o:null,out=x.v?Math.max(...Object.values(g.res).map(r=>r.C[j]||0)):0;return {p,j,x,o,out,by:authorsOn(g,p.l),score:x.v&&["big","gap","maybe","ok","lots","mixed"].includes(x.v)?Math.max(0,Math.min(100,Math.round(100*(1-x.ratio)))):null};})
  .sort((a,b)=>rankOf(a)-rankOf(b)||(b.score||0)-(a.score||0)||(a.o||0)-(b.o||0)||b.out-a.out);}
const weak=y=>y.x.v==="maybe",named=y=>y.by.here>=SAID_BY,rankOf=y=>!y.x.v?9:named(y)?(RANK[y.x.v]<3?RANK[y.x.v]-.5:y.x.v==="lots"?RANK.lots:2.5):RANK[y.x.v]; // gaps that authors name too come first
const gapSays=(g,y)=>{const v=y.x.v,at=g.c.place;return !v?"Counting…":v==="none"?(at?"None here yet":"No papers yet"):v==="tiny"?"Few papers":v==="mixed"?"Unclear":SAY[v];};
/* Two different questions: how much of the topic looks at this angle here, and is that less than elsewhere? */
const sharePct=(g,y)=>{const n=y.x.top&&g.res[y.x.top.id]?g.res[y.x.top.id].R[0]:0;if(!n)return "";const p=100*y.o/n;return p>0&&p<1?"under 1%":Math.round(p)+"%";};
const gapCount=(g,y)=>!y.x.v?"":g.c.place?`${plural(y.o,"paper")} in ${esc(g.c.place.r||g.c.place.c)}${y.o?` (${sharePct(g,y)} of the topic)`:""}, about ${short(y.x.top.e)} expected`:`${plural(y.o,"paper")}${y.o?` (${sharePct(g,y)} of the topic)`:""}, about ${short(y.x.top.e)} expected`;
/* Too few papers: count what leaving out one word would find, and offer it. The place is never left out. */
async function offerFewer(g,n){
  const hard=g.c.topic.filter(t=>!soft(t));if(conn||g.c.raw)return;
  if(hard.length<2){ // one phrase that finds little: try its words separately
    if(!/\s/.test((hard[0]||{w:[""]}).w[0]))return;if(!g.apart)g.apart=(async()=>{const l=await apart(bareTopic(g.c));return l.length>1?{l,n:await DB.pubmed.count(build("pubmed",{...g.c,topic:l}))}:null;})().catch(()=>null);
    const x=await g.apart,box=$("wider");if(g!==gaps||!box||!x||x.n<=n)return;
    box.innerHTML=`<button type="button" class="btn small" id="apartBtn">Search ${esc(andList(x.l.map(t=>"“"+t.w[0]+"”")))} as separate words (${fmt(x.n)} in PubMed)</button>`;$("apartBtn").onclick=()=>{cfg.topic=copyOf(x.l);keep();search(true);};return;}
  if(!g.wider)g.wider=Promise.all(hard.slice(0,4).map(async t=>{try{return {t,n:await DB.pubmed.count(build("pubmed",{...g.c,topic:g.c.topic.filter(x=>x!==t)}))};}catch(e){return {t,n:0};}}));
  const l=(await g.wider).filter(x=>x.n>n).sort((a,b)=>b.n-a.n),box=$("wider");if(g!==gaps||!box||!l.length)return;
  box.innerHTML=l.map((x,i)=>`<button type="button" class="btn small" data-w="${i}">Search without “${esc(low(x.t.l||x.t.w[0]))}” (${fmt(x.n)} in PubMed)</button>`).join("");
  box.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{const i=g.c.topic.indexOf(l[+b.dataset.w].t);if(cfg.topic[i]){cfg.topic[i].soft=true;search(true);}});
}
function authorsLine(g,rows){if(conn||g.c.raw)return "";if(!g.asked)return '<p class="quiet">Reading what authors say is missing…</p>';const a=g.authors;if(!a||!a.here.length&&!a.wide.length)return "";
  const l=rows.filter(named).sort((x,y)=>y.by.here-x.by.here),n=papersOf([...a.here,...a.wide]);
  return `<p class="row authors"><span>${l.length?`<b>Authors ${g.c.place?`writing about ${esc(g.c.place.r||g.c.place.c)} `:""}often name as missing:</b> ${esc(andList(l.slice(0,4).map(y=>low(y.p.l))))}.`:`${plural(n,"paper")} on this topic ${n===1?"names":"name"} something as missing.`}</span> <button type="button" class="btn small" id="allSay">Read what they say</button></p>`;}
function drawGaps(open){
  const g=gaps;if(!g||!page)return;const rows=gapRows(g),clear=rows.filter(y=>y.x.v==="big"||y.x.v==="gap"),none=rows.filter(y=>y.x.v==="none"),maybe=rows.filter(weak),butMaybe=maybe.length?`, but ${plural(maybe.length,"possible gap")}`:"",n=topicTotal(g),t=low(bareTopic(g.c)),at=g.c.place?" in "+placeName(g.c):"",few=!g.busy&&n<FEWPAPERS,more=few&&g.looseR>=Math.max(FEWPAPERS,2*n)?g.looseR:0,dead=!g.busy&&!Object.keys(g.res).length;
  $("gapN").textContent=g.busy?`(${Math.min(99,Math.round(g.done/g.all*100))}%)`:dead?"(no result)":clear.length?`(${clear.length})`:few?more?"(few match)":"(hardly studied)":"";
  $("gapSay").innerHTML=dead?`<p class="note">The databases couldn't be reached. Check your internet connection, then <button type="button" class="btn small" id="gapAgain">Try again</button></p>`:g.busy?`<p class="quiet">Counting the papers on ${esc(t)}${esc(at)} in ${esc(andList(usable().map(d=>DB[d].name)))}…</p>`
    :`<h3>${few?(more?`Only ${plural(n,"paper")} ${n===1?"matches":"match"} these words, but that isn't a gap`:n?`Only ${plural(n,"paper")} on ${esc(t)}${esc(at)}`:`No papers found on ${esc(t)}${esc(at)}`):clear.length?`${plural(clear.length,"clear gap")} in research on ${esc(t)}${esc(at)}`:maybe.length?`${plural(maybe.length,"possible gap")} in research on ${esc(t)}${esc(at)}`:`No clear gaps in research on ${esc(t)}${esc(at)}`}</h3>
      <p class="quiet">${more?`A looser search of PubMed finds <b>${fmt(more)}</b> on ${esc(t)}${esc(at)}. <a href="${esc(DB.pubmed.link(buildWide(g.c,null).q))}" target="_blank" rel="noopener">Look through them</a>, note the words they use, and add those under “Change words”. `:few?`${n?"The whole topic has hardly been studied"+(at?" there":"")+", and a looser search agrees. There is too little to score most angles. ":"Before you call this a gap, check the words under the search box and try simpler ones. "}`:""}Each angle is compared with ${g.c.place?`studies of the same topic ${conn?"worldwide":`in ${YARD.length} countries`}`:"health research as a whole"}. A <b>gap</b> means clearly fewer papers than that would lead you to expect, not just a small number. The score runs from 0 (as many as expected) to 100 (none), and needs at least ${FEW} expected papers.</p>${authorsLine(g,rows)}${few?'<p class="row" id="wider"></p>':""}`;if(few&&!dead)offerFewer(g,n);
  if($("gapAgain"))$("gapAgain").onclick=runGaps;if($("allSay"))$("allSay").onclick=()=>allLines(g);
  $("gapHint").hidden=g.busy||dead;$("gapHint").innerHTML=g.busy?"":`${more?`Only ${plural(n,"paper")} ${n===1?"matches":"match"} these exact words, but a looser search finds ${fmt(more)}, so this topic isn't a gap.`:few?`Hardly studied: the databases count ${n?`only ${plural(n,"paper")}`:"no papers"}${esc(at)}.`:clear.length?`${plural(clear.length,"clear gap")} found: ${esc(andList(clear.slice(0,3).map(y=>low(y.p.l))))}.`:maybe.length?`No clear gaps${butMaybe}: ${esc(andList(maybe.slice(0,3).map(y=>low(y.p.l))))}.`:none.length?`Nothing yet on ${esc(andList(none.slice(0,3).map(y=>low(y.p.l))))}.`:"No clear gaps found."} <button type="button" class="btn small" id="toGaps">See the research gaps</button>`;
  if($("toGaps"))$("toGaps").onclick=()=>{showSide("gaps");$("views").scrollIntoView({block:"start"});};
  if(dead){$("gapList").innerHTML="";return;}
  const y0=$("gapList").scrollTop;if(gapAt===null&&!g.busy&&open&&matchMedia("(min-width:1001px)").matches&&rows.length)gapAt=rows[0].p.l;
  $("gapList").innerHTML=rows.map(y=>`<li><button type="button" class="gapc ${y.x.v||"wait"}" data-gap="${y.j}" aria-pressed="${gapAt===y.p.l}"><span class="top"><b>${esc(y.p.l)}</b>${y.score!=null&&["big","gap","maybe"].includes(y.x.v)?`<i class="score">${y.score}</i>`:""}</span><span class="d">${esc((PROBE_TEXT[y.p.l]||["Your own angle."])[0])}</span><span class="top"><span class="d">${gapCount(g,y)}</span><em>${gapSays(g,y)}</em></span>${y.by.here||y.by.wide?`<span class="by">Named as missing by ${byText(g,y.by)}</span>`:""}</button>${g.c.probes.some(p=>p.l===y.p.l)?`<button type="button" class="x" data-drop="${esc(y.p.l)}" aria-label="Remove ${esc(y.p.l)}">×</button>`:""}</li>`).join("");
  $("gapList").scrollTop=y0;
  $("gapList").querySelectorAll("[data-gap]").forEach(b=>b.onclick=()=>{gapAt=g.list[+b.dataset.gap].l;$("gapList").querySelectorAll("[data-gap]").forEach(x=>x.setAttribute("aria-pressed",x===b));openGap(g,+b.dataset.gap);});
  $("gapList").querySelectorAll("[data-drop]").forEach(b=>b.onclick=()=>{cfg.probes=cfg.probes.filter(p=>p.l!==b.dataset.drop);page.c.probes=copyOf(cfg.probes);keep();gapAt=null;$("gapPane").innerHTML="";runGaps();});
  if(open&&!g.busy&&gapAt&&matchMedia("(min-width:1001px)").matches&&$("gapPane").dataset.k!==g.c.text+placeName(g.c)+gapAt){const j=g.list.findIndex(p=>p.l===gapAt);if(j>=0)openGap(g,j);}
}
/* One angle: the verdict, a question to start from, and the papers that exist. Beside the list on a wide screen, in a panel on a phone. */
function openGap(g,j){
  const p=g.list[j],y=gapRows(g).find(r=>r.j===j),x=y.x,q=askText(g,p),wide=matchMedia("(min-width:1001px)").matches,at=g.c.place?" in "+placeName(g.c):"",k=q+"|"+g.c.text,s={c:g.c,dbs:paperDbs(Object.keys(g.res)),r:null,k:p};
  const none=x.v==="none"||x.v==="tiny",pct=n=>n<.005?"Hardly any":`Only about ${Math.max(1,Math.round(n*100))}%`,say=!x.v?"":x.v==="rare"?`<b>Rare everywhere.</b> ${pct(x.rare.all)} of the papers on this topic look at it, ${g.c.place?`and it is just as rare${esc(at)}`:"in any country"}. It could be a gap for the whole field, or a question that matters little for this topic, so check which before you build on it.`:none?`<b>${gapSays(g,y)}.</b> ${y.o?`The databases counted have ${plural(y.o,"paper")} on this${esc(at)}`:`None of the databases counted has a paper on this${esc(at)}`}${g.c.place?`, and there are ${fmt(y.out)} ${conn?"worldwide":`in the ${YARD.length} countries compared`}`:""}. ${y.out>=20&&g.c.place?"It has been studied elsewhere, so it can be done. That makes it worth a closer look.":"The numbers are too small to prove a gap, so check whether the question matters before you build on it."}`:x.wording?`<b>Possible gap.</b> The databases have about ${100-y.score}% of the papers you'd expect, but a looser search of PubMed finds ${fmt(g.loose[j].o)} where about ${near(g.loose[j].e)} would be expected. It may only be a matter of wording.`:verdict(x,null,p,g.c)+(g.loose[j]&&g.loose[j].holds?" A looser search of PubMed agrees.":"");
  const pub=build("pubmed",g.c,null,p),html=`<div class="gh"><div><h3>${esc(p.l)}</h3><p class="quiet">${y.score!=null&&["big","gap","maybe"].includes(x.v)?`Gap score ${y.score} of 100. `:""}${gapCount(g,y)}</p></div><div class="row"><button type="button" class="btn small" data-g="copy">Copy search</button><button type="button" class="btn small main" data-g="save">${savedGaps.has(k)?"Saved (remove)":"Save gap"}</button></div></div>
    <p class="verdict" style="margin-top:12px">${say} <span data-but></span></p>
    <div class="ask1"><h4>A question to start from</h4><p>${esc(q)}</p><button type="button" class="btn small" data-g="q">Copy question</button>${ai?' <button type="button" class="btn small" data-g="ai">Write a sharper one with AI</button>':""}<div data-aiout></div></div>
    ${x.v&&x.v!=="none"?`<dl class="bars" style="margin-top:16px">${(()=>{const m=Math.max(...x.rows.map(r=>Math.max(r.o,r.e)),1);return x.rows.filter(r=>r.o||r.e>=.5).map(r=>`<div><dt>${DB[r.id].name}<span>${fmt(r.o)} found, ${near(r.e)} expected</span></dt><dd><i style="width:${r.o/m*100}%"></i><i class="e" style="width:${r.e/m*100}%"></i></dd></div>`).join("");})()}</dl>`:""}
    <div data-authors="${esc(p.l)}" style="margin-top:22px"></div><h3 style="margin-top:22px">Papers that exist</h3><div data-papers></div>`;
  let box;if(wide){box=$("gapPane");box.dataset.k=g.c.text+placeName(g.c)+p.l;box.innerHTML=html;}else{show("sheet",html,esc(p.l));box=$("sheet").querySelector(".db");box.scrollTop=0;}
  fillAuthors(box.querySelector("[data-authors]"),g,p);
  const on=(n,f)=>{const b=box.querySelector(`[data-g=${n}]`);if(b)b.onclick=()=>f(b);};
  on("copy",()=>copyText(pub?pub.q:"","Search copied. Paste it into PubMed"));on("q",()=>copyText(q,"Question copied"));
  on("save",b=>{if(savedGaps.has(k))savedGaps.delete(k);else savedGaps.set(k,{k,q,l:p.l,topic:topicName(g.c),score:y.score,says:`${gapSays(g,y)}: ${gapCount(g,y).replace(/&#39;/g,"'")}${y.by.here||y.by.wide?`. Named as missing by ${byText(g,y.by)}`:""}`,when:new Date().toISOString().slice(0,10),search:pub?pub.q:"",c:packCfg(g.c)});store.set("gaps",[...savedGaps.values()]);savedCount();b.textContent=savedGaps.has(k)?"Saved (remove)":"Save gap";});
  on("ai",async b=>{b.disabled=true;const o=box.querySelector("[data-aiout]");o.innerHTML='<p class="quiet">Writing…</p>';try{const d=await ai.json(`Topic: ${topicName(g.c)}. Angle: ${p.l}. Papers found: ${y.o}. Some of them: ${((s.list||[]).slice(0,6).map(z=>z.title)).join(" | ")||"none"}.
Write one specific, answerable research question a small team could study, in plain English, and one sentence on why it matters. Don't invent papers or say the gap is proven. Reply with ONLY JSON: {"question":string,"why":string}`);o.innerHTML=`<p style="margin-top:10px"><b>${esc(d.question)}</b></p><p>${esc(d.why||"")}</p><p class="quiet">Written by AI. Check it before you use it.</p>`;}catch(e){o.innerHTML='<p class="quiet">That didn\'t come through. Try again.</p>';}b.disabled=false;});
  if(!y.o&&x.v)s.onCount=n=>{const e=box.querySelector("[data-but]");if(e)e.textContent=n?`But the wider search below found ${plural(n,"paper")} that may touch on it, so read ${n===1?"it":"them"} first.`:"";};
  papersInto(s,box.querySelector("[data-papers]"));
}
$("probeForm").onsubmit=async e=>{e.preventDefault();const w=$("probeIn").value.trim().slice(0,60);if(!w||!page)return;if(cfg.probes.length>=12)return toast("Twelve of your own is the most you can add");
  const known=DICT.get(w.toLowerCase()),it=known?{...copyOf(known),l:w[0].toUpperCase()+w.slice(1)}:idea(w[0].toUpperCase()+w.slice(1),[w.toLowerCase()]);$("probeIn").value="";if(!known)await enrich(it);
  if(cfg.probes.concat(PROBES).some(p=>p.l.toLowerCase()===it.l.toLowerCase()))return toast("That one is already in the list");cfg.probes.push(it);keep();page.c.probes=copyOf(cfg.probes);gapAt=it.l;runGaps();};

/* ================= 12. Looking inside one square ================= */
let sh=null;
const OTHER={scopus:["Scopus","https://www.scopus.com/search/form.uri?display=advanced"],wos:["Web of Science","https://www.webofscience.com/wos/woscc/advanced-search"],embase:["Embase","https://www.embase.com/"],cochrane:["Cochrane Library","https://www.cochranelibrary.com/advanced-search/search-manager"],ebsco:["CINAHL or PsycINFO (EBSCO)","https://search.ebscohost.com/"]};
function verdict(x,r,k,c){
  const pc=Math.round(x.ratio*100);
  if(x.v==="big"||x.v==="gap")return `<b>${SAY[x.v]}.</b> ${pc?`${x.rows.length>1?"Databases typically hold":"There are"} only about ${pc}% of the papers you'd expect.`:"No papers were found where some would be expected."} ${agreeText(x)}`;
  if(x.v==="maybe")return `<b>Possible gap.</b> Databases typically hold about ${pc}% of the papers you'd expect. With numbers this small, that could be chance.`;
  if(x.v==="lots")return `<b>Well studied.</b> There are more papers than you'd expect (${found(x)}, about ${short(x.top.e)} expected). A new study here needs a fresh angle. ${agreeText(x)}`;
  if(x.v==="mixed")return `<b>The databases differ.</b> Some show a gap here and others don't, so look at each one below before you decide.`;
  if(x.v==="none")return `<b>No papers found</b> in ${x.rows.length>1?`any of the ${x.rows.length} databases`:DB[x.rows[0].id].name}. Fewer than 5 would be expected here, so the numbers alone can't prove a gap. If the question matters, check the other places below: it may never have been studied.`;
  if(x.v==="tiny")return `<b>Too few to judge.</b> Even with an even spread, fewer than 5 papers would be expected in most of the databases searched. Try a broader choice, such as a whole region instead of one place.`;
  return `<b>About right.</b> The number of papers isn't clearly different from what you'd expect.`;
}
function gapSentence(x,r,k,c){const ds=x.rows.map(y=>DB[y.id].name),d=new Date(run.when+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  return `A search of ${andList(ds)} on ${d} looked for papers on ${topicLow(c)} combining “${r.l}” with “${low(k.l)}”. It found ${andList(x.rows.map(y=>`${fmt(y.o)} in ${DB[y.id].name} (about ${near(y.e)} expected)`))}. The expected numbers assume that research on this topic is spread evenly (Evidence Gap Radar 3.3; Latif, 2026).`;}
function openSheet(o){
  const {c,i,j}=o,r=i!=null?c.rows[i]:null,k=j!=null?c.cols[j]:null,x=r&&k&&run&&run.cfg===c?cell(run,i,j,null):null;
  sh={...o,dbs:paperDbs(o.dbs),r,k};
  const title=r&&k?esc(pairName(r,k)):r||k?esc((r||k).l):"Papers on "+esc(topicLow(c));
  show("sheet",`${x&&x.v?`<p class="verdict">${verdict(x,r,k,c)}</p><dl class="bars">${(()=>{const m=Math.max(...x.rows.map(y=>Math.max(y.o,y.e)),1);return x.rows.map(y=>`<div><dt>${DB[y.id].name}<span>${fmt(y.o)} found, ${near(y.e)} expected</span></dt><dd><i style="width:${y.o/m*100}%"></i><i class="e" style="width:${y.e/m*100}%"></i></dd></div>`).join("");})()}</dl>
      <p class="quiet" style="margin-top:10px">Dark bar: papers found. Light bar: papers expected if this topic's research were spread evenly.</p>
      ${x.v!=="tiny"?`<div class="row" style="margin-top:14px"><button type="button" class="btn small" id="copyGap">Copy a sentence for my proposal</button>${ai?'<button type="button" class="btn small" id="draftBtn">Draft a research question with AI</button>':""}</div><div id="draft"></div>`:""}`:""}
    <h3>Papers that exist</h3><div id="sheetPapers"></div>
    ${conn?"":`<h3>Studies already under way</h3><div id="trialBox"><p class="quiet">Checking ClinicalTrials.gov…</p></div>`}${otherPlaces(sh)}`,title);
  $("sheet").querySelector(".db").scrollTop=0;wireCopy($("sheet"));
  if($("copyGap"))$("copyGap").onclick=()=>copyText(gapSentence(x,r,k,c),"Sentence copied");
  if($("draftBtn"))$("draftBtn").onclick=()=>draft(x,r,k,c);
  papersInto(sh,$("sheetPapers"));if(!conn)loadTrials(c,r,k);
}
/* The same search, written for databases that need a subscription, and the exact searches this tool ran. */
function otherPlaces(s){return `<h3>Check other places</h3>
    <p class="quiet">These need a subscription. Copy the search and paste it in through your library.</p>
    ${Object.entries(OTHER).map(([d,[n,u]])=>str(n,build(d,s.c,s.r,s.k,true),u)).join("")}
    <h3>Exact searches used</h3>${s.dbs.map(d=>{const q=build(d,s.c,s.r,s.k,true);return str(DB[d].name,q,q&&DB[d].link(q.q));}).join("")}`;}
const wireCopy=box=>box.querySelectorAll("[data-copy]").forEach(b=>b.onclick=()=>copyText(b.closest("details").querySelector(".str").textContent,"Search copied"));
const str=(n,q,u,open)=>q?`<details><summary>${n}</summary><div class="str" tabindex="0">${esc(q.q)}${q.y?` [years ${q.y[0]} to ${q.y[1]}]`:""}</div><p class="row" style="margin:0 0 12px"><button type="button" class="btn small" data-copy>Copy search</button>${u?`<a class="btn small" style="text-decoration:none;color:inherit" href="${esc(u)}" target="_blank" rel="noopener">Open ${n.replace(/ \(.*/,"")}</a>`:""}</p></details>`:"";
/* A list of papers: used for a whole topic on the page, and for one square of the map in the side panel. */
const STEPS=[50,150,400,800];
const onShow=s=>s.root._s===s&&s.root.isConnected;
function papersInto(s,root){
  Object.assign(s,{root,n:STEPS[0],sort:"best",free:false,home:"",part:false,other:false,hid:false,team:null,list:null,errs:[],open:new Set(),extra:null,job:0});root._s=s; // the page's list is reused, so an older search must not write into it
  root.innerHTML=`<div class="filt"><label>Sort by<select class="field" data-sort><option value="best">Best match</option><option value="new">Newest</option><option value="cited">Most cited</option></select></label>
     ${conn?"":'<label>Journals<select class="field" data-home></select></label>'}<label class="tick"><input type="checkbox" data-free>Free to read only</label></div>
    <div data-srcs></div><p class="quiet" data-state role="status"></p><div data-list></div>`;
  const q=x=>root.querySelector(x);
  q("[data-sort]").onchange=e=>{s.sort=e.target.value;loadPapers(s);};q("[data-free]").onchange=e=>{s.free=e.target.checked;drawPapers(s);};
  if(q("[data-home]"))q("[data-home]").onchange=async e=>{const h=s.home=e.target.value;s.extra=null;drawPapers(s);if(!HOMES.some(x=>x.name===h))return; // ask that publisher directly for more
    s.asking=h;state(s);let l=[];try{l=await EXTRA.crossref.papers(s,100,h);}catch(_){}if(s.home!==h||!onShow(s))return;s.asking="";s.extra=l;await mix(s);};
  loadPapers(s);
}
async function loadPapers(s){
  const job=++s.job,live=()=>s.job===job&&onShow(s),first=!s.list,errs=[],lists=new Map(),names=conn?["pubmed","paperguide"]:[...s.dbs,...Object.keys(EXTRA)];
  s.wait=new Set(names);s.tally=new Map();state(s);
  let busy=false,queued=false;
  const refresh=async()=>{if(busy){queued=true;return;}busy=true;do{queued=false;s.lists=[...lists].map(([db,list])=>({db,list}));await mix(s,live);}while(queued&&live());busy=false;};
  await Promise.all(names.map(async d=>{
    const o=DB[d]?build(d,s.c,s.r,s.k,true):{};
    try{const l=!o?[]:d==="paperguide"?await conn.papers(s):EXTRA[d]?await EXTRA[d].papers(s,s.n):await DB[d].papers(o,s.n,s.sort);lists.set(d,l);s.tally.set(d,l.total);if(d==="pubmed"&&l.total!=null)s.total=l.total;}
    catch(e){if(!EXTRA[d]&&!(d==="openalex"&&!keys.openalex))errs.push(`${dbName(d)} ${WHY[e&&e.code]||WHY.network}.`);}
    if(!live())return;s.wait.delete(d);state(s);if(first&&lists.size)await refresh();}));
  if(!live())return;s.errs=errs;while(busy)await sleep(60);if(!live())return;
  s.full=s.total>s.n||["epmc","openalex"].some(d=>(lists.get(d)||[]).length>=Math.min(s.n,200));
  s.lists=[...lists].map(([db,list])=>({db,list}));await mix(s,live);
}
/* Joins what every source found into one list, and checks each title and summary against the topic. */
async function mix(s,live){
  const all=mergePapers([...(s.lists||[]),...(s.extra?[{db:"crossref",list:s.extra}]:[]),...(s.team?[{db:"aff",list:s.team}]:[])]);if(!conn)await addSummaries(all);if(live&&!live())return;
  all.forEach(p=>rate(s,p));s.list=all.filter(p=>p.fit||p.core||p.src.some(d=>d!=="crossref"&&d!=="aff"));drawPapers(s);
}
const ours=p=>!!(conn||p.home);
/* What each source holds on the same search, with a link to see it there. */
function sourcesLine(s){
  if(conn||!s.tally)return "";const at=d=>{const q=DB[d]&&build(d,s.c,s.r,s.k,true);return q?DB[d].link(q.q):d==="pmc"&&s.pmcQ?"https://pmc.ncbi.nlm.nih.gov/search/?term="+enc(s.pmcQ):d==="books"&&s.booksQ?"https://www.ncbi.nlm.nih.gov/books/?term="+enc(s.booksQ):"";};
  const one=(d,n)=>s.tally.get(d)==null||!at(d)?"":`<a href="${esc(at(d))}" target="_blank" rel="noopener">${n} <b>${fmt(s.tally.get(d))}</b></a>`;
  const l=[one("pubmed","PubMed"),one("pmc","PubMed Central")].filter(Boolean),o=[one("epmc","Europe PMC"),one("doaj","DOAJ"),one("eric","ERIC")].filter(Boolean);
  return `<p class="srcs"><b class="ncbi">NCBI</b>${l.join("")}<a href="https://www.ncbi.nlm.nih.gov/search/all/?term=${esc(enc(wantWords(s).replace(/,/g," ")))}" target="_blank" rel="noopener">All NCBI databases</a></p>${o.length?`<p class="srcs"><b class="ncbi">Also</b>${o.join("")}<button type="button" class="lnk" data-journals>${HOMES.length} publishers</button></p>`:""}`;}
function state(s,shown){
  const b=onShow(s)&&s.root.querySelector("[data-state]");if(!b)return;if(shown!=null){s.shown=shown;if(s.onCount)s.onCount(shown);}
  const w=[...(s.wait||[])];
  b.innerHTML=s.asking?`Asking ${esc(s.asking)} for more…`:w.length?`${s.shown?`${plural(s.shown,"paper")} so far. `:""}Still searching ${esc(andList(w.map(dbName)))}…`:s.list?`${s.shown?`${plural(s.shown,"paper")} that ${s.shown===1?"matches":"match"} your topic${s.c.place?` in ${esc(placeName(s.c))}`:""}${s.firm?`, ${fmt(s.firm)} of them strongly`:""}.${s.unread?` ${s.unread===s.shown?"None of them has":`${fmt(s.unread)} of them ${s.unread===1?"has":"have"} no`} ${s.unread===s.shown?"a ":""}summary to check, so only the title was read.`:""}`:""}${s.total>s.n&&!s.home?` PubMed alone has ${fmt(s.total)}: <a href="${esc(DB.pubmed.link(build("pubmed",s.c,s.r,s.k).q))}" target="_blank" rel="noopener">see them there</a>.`:""} ${s.errs.map(esc).join(" ")}`:"";
  const sl=s.root.querySelector("[data-srcs]"),h=sourcesLine(s);if(sl&&sl._h!==h){sl._h=h;sl.innerHTML=h;}
  if(s===page)$("paperN").textContent=s.shown||!w.length?`(${fmt(s.shown||0)}${s.full&&!w.length?"+":""})`:"";
}
const keyOf=p=>p.doi||p.pmid||p.title.toLowerCase().slice(0,120);
/* Papers the reader marked as not relevant, kept for each topic in this browser. */
const hiddenAll=store.get("notrel",{}),topicKey=s=>(s.c.raw||s.c.topic.map(t=>t.w[0]).join("+")).toLowerCase().slice(0,160),hiddenOf=s=>hiddenAll[topicKey(s)]||[];
function setHidden(s,p,on){const k=topicKey(s),l=hiddenOf(s).filter(x=>x!==keyOf(p));if(on)l.push(keyOf(p));delete hiddenAll[k];if(l.length)hiddenAll[k]=l.slice(-300);const ks=Object.keys(hiddenAll);if(ks.length>60)delete hiddenAll[ks[0]];store.set("notrel",hiddenAll);}
const safe=u=>/^https?:\/\//i.test(u||"")?u:"";
function paperHTML(p,n,rel){
  const a=p.authors||[],src=[...new Set((p.src||[]).map(d=>d==="aff"?"PubMed":d==="crossref"?"the publisher's records":dbName(d)))],to=p.doi?"https://doi.org/"+p.doi:p.pmid?`https://pubmed.ncbi.nlm.nih.gov/${p.pmid}/`:p.url;
  return `<li><h4>${safe(to)?`<a href="${esc(to)}" target="_blank" rel="noopener">${esc(p.title)}</a>`:esc(p.title)}</h4><p class="m">${esc(a.length>3?a.slice(0,3).join(", ")+" and others":a.join(", "))}${a.length?". ":""}${esc(p.journal||"")}${p.year?` (${p.year})`:""}${p.cited?`. Cited ${plural(p.cited,"time")}`:""}${src.length?`. Found in ${src.join(", ")}`:""}</p>
   <div class="a"><button type="button" data-save="${n}">${saved.has(keyOf(p))?"Saved (remove)":"Save"}</button>${p.abstract||p.pmid?`<button type="button" data-abs="${n}">Read summary</button>`:""}${safe(p.free)?`<a href="${esc(p.free)}" target="_blank" rel="noopener">Free full text</a>`:""}${p.pmid?`<a href="https://pubmed.ncbi.nlm.nih.gov/${esc(p.pmid)}/" target="_blank" rel="noopener">PubMed</a>`:""}${rel==null?"":`<button type="button" data-rel="${n}">${rel?"Mark as relevant":"Not relevant"}</button>`}</div>${p.retracted?'<p class="m warn"><b>Retracted.</b> The journal has withdrawn this paper, so don\'t rely on it.</p>':""}${p.unrev?`<p class="m">${p.home==="Zenodo"?"Uploaded by its authors":"Preprint"}, so it may not have been peer reviewed.</p>`:""}${p.where==="team"?`<p class="m">By researchers based in ${esc(page&&page.c.place?page.c.place.c:"this country")}. The summary doesn't say where the study was done.</p>`:p.where==="abroad"?'<p class="m">The title names another country, so the study may not be from there.</p>':""}${p.bare&&p.fit?'<p class="m">No summary to check. The title is on your topic, and a database matched the rest.</p>':""}${p.inside&&!p.fit?'<p class="m">Mentions the rest of your topic inside the paper, not in its summary.</p>':""}<p class="abs" hidden></p></li>`;}
function wirePapers(box,list,after,open){
  box.querySelectorAll("[data-save]").forEach(b=>b.onclick=()=>{const p=list[+b.dataset.save],k=keyOf(p);if(saved.has(k))saved.delete(k);else saved.set(k,{k,title:p.title,authors:p.authors,journal:p.journal,year:p.year,doi:p.doi,pmid:p.pmid,url:p.url,free:p.free,abstract:(p.abstract||"").slice(0,4000),src:p.src});store.set("saved",[...saved.values()]);savedCount();b.textContent=saved.has(k)?"Saved (remove)":"Save";if(after)after();});
  box.querySelectorAll("[data-abs]").forEach(b=>b.onclick=async()=>{const p=list[+b.dataset.abs],t=b.closest("li").querySelector(".abs");if(!t.hidden){t.hidden=true;b.textContent="Read summary";if(open)open.delete(keyOf(p));return;}t.hidden=false;b.textContent="Hide summary";if(open)open.add(keyOf(p));
    if(!p.abstract&&p.pmid&&!conn){t.textContent="Loading…";try{const j=await getJSON("epmc",130,DB.epmc.url(`EXT_ID:${p.pmid} AND SRC:MED`,{pageSize:1,resultType:"core"}));p.abstract=strip((((j.resultList||{}).result||[])[0]||{}).abstractText);}catch(e){}}
    t.textContent=p.abstract||"No summary is available for this paper.";});
  if(open)list.forEach((p,n)=>{if(open.has(keyOf(p))){const b=box.querySelector(`[data-abs="${n}"]`),t=b&&b.closest("li").querySelector(".abs");if(t){t.hidden=false;t.textContent=p.abstract||"";b.textContent="Hide summary";}}});
}
function drawPapers(s){
  if(!s.list||!onShow(s))return;const at=x=>s.root.querySelector(x),pool=s.list.filter(p=>!s.free||safe(p.free)),count=new Map();
  pool.forEach(p=>{if(p.fit&&p.home)count.set(p.home,(count.get(p.home)||0)+1);});
  const sel=at("[data-home]");if(sel){const mine=[...count].sort((a,b)=>b[1]-a[1]).map(x=>x[0]),rest=HOMES.map(h=>h.name).filter(n=>!count.has(n)).sort();
    sel.innerHTML=`<option value="">All journals</option>`+mine.map(n=>`<option value="${esc(n)}">${esc(n)} (${count.get(n)})</option>`).join("")+`<optgroup label="Nothing yet: choose one to ask it">${rest.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join("")}</optgroup>`;sel.value=s.home;}
  const gone=new Set(hiddenOf(s)),here=pool.filter(p=>!s.home||p.home===s.home),hid=here.filter(p=>p.fit&&gone.has(keyOf(p))),inHome=here.filter(p=>!gone.has(keyOf(p))),part=inHome.filter(p=>!p.fit&&ours(p)&&p.where!=="no"&&p.where!=="team"&&!p.away),away=inHome.filter(p=>p.where==="abroad"&&p.away),other=inHome.filter(p=>p.fit&&!ours(p)&&p.where!=="team");
  const by=s.sort==="new"?(a,b)=>(b.year||0)-(a.year||0):s.sort==="cited"?(a,b)=>(b.cited||0)-(a.cited||0):(a,b)=>b.score-a.score;
  const team=inHome.filter(p=>p.where==="team"&&p.fit).sort(by),fit=inHome.filter(p=>p.fit&&ours(p)&&p.where!=="team").sort(by),firm=fit.filter(p=>p.strong),split=s.sort==="best"&&!s.c.raw&&firm.length>0&&firm.length<fit.length,l=[...(split?[...firm,...fit.filter(p=>!p.strong)]:fit),...team,...(s.other?other.sort(by):[]),...(s.away?away.sort(by):[]),...(s.part?part.sort((a,b)=>(b.inside||0)-(a.inside||0)||by(a,b)):[]),...(s.hid?hid:[])],box=at("[data-list]"),wait=s.wait&&s.wait.size||s.asking;
  s.unread=fit.filter(p=>p.bare).length;s.firm=split?firm.length:0;state(s,fit.length);
  const head=(t,d)=>`<li class="grp"><h3>${t}</h3><p class="m">${d}</p></li>`,rows=l.map((p,n)=>(split&&n===0?head(`Strong matches (${fmt(firm.length)})`,"The title or summary is mainly about every part of your topic."):split&&n===firm.length?head(`Also mention it (${fmt(fit.length-firm.length)})`,"Part of your topic comes up only briefly, or in related words. Check these before you use them."):"")+paperHTML(p,n,gone.has(keyOf(p)))).join("");
  const next=STEPS.find(n=>n>s.n);
  box.innerHTML=(l.length?`<ul class="papers">${rows}</ul>`:wait?"":`<p>${s.free?"None of these are marked as free to read.":s.home?`Nothing found from ${esc(s.home)}.`:part.length?"No paper mentions everything you asked for in its title or summary.":"No papers found. Check the spelling, or try fewer or more common words."}</p>`)
    +(wait?"":`<p class="row" style="margin-top:14px">${s.full&&next&&!s.home?'<button type="button" class="btn" data-go="more">Show more papers</button>':""}${away.length&&!s.away?`<button type="button" class="btn" data-go="away">Show ${away.length} that only mention ${esc(s.c.place.c)}</button>`:""}${part.length&&!s.part?`<button type="button" class="btn" data-go="part">Show ${part.length} that match only in part</button>`:""}${hid.length&&!s.hid?`<button type="button" class="btn" data-go="hid">Show ${hid.length} marked not relevant</button>`:""}${other.length&&!s.other?`<button type="button" class="btn" data-go="other">Show ${other.length} from other journals</button>`:""}${s.c.place&&!s.team&&!conn&&!s.c.raw?`<button type="button" class="btn" data-go="team">Add papers by researchers based in ${esc(s.c.place.c)}</button>`:""}${l.length?`<button type="button" class="btn" data-go="save">Save all ${l.length}</button><button type="button" class="btn" data-go="ris">Export to Zotero, Mendeley or EndNote</button>`:""}</p>`);
  wirePapers(box,l,null,s.open);
  box.querySelectorAll("[data-rel]").forEach(b=>b.onclick=()=>{const p=l[+b.dataset.rel],on=!gone.has(keyOf(p));setHidden(s,p,on);drawPapers(s);toast(on?"Hidden from this topic":"Back in the list");});
  box.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const d=b.dataset.go;
    if(d==="part"||d==="other"||d==="away"||d==="hid"){s[d]=true;drawPapers(s);}
    else if(d==="team"){b.disabled=true;b.textContent="Looking…";teamPapers(s,150).then(x=>{if(!onShow(s))return;s.team=x;return mix(s);}).then(()=>{if(onShow(s)&&!(s.list||[]).some(p=>p.where==="team"&&p.fit))toast("No more found");}).catch(()=>{b.disabled=false;b.textContent="PubMed couldn't be reached. Try again";});}
    else if(d==="more"){b.disabled=true;b.textContent="Loading…";s.n=next;loadPapers(s);}
    else if(d==="save"){box.querySelectorAll("[data-save]").forEach(x=>{if(!saved.has(keyOf(l[+x.dataset.save])))x.click();});toast("Saved");}
    else give("papers.ris",ris(l),"application/x-research-info-systems");});
}
async function loadTrials(c,r,k){
  let t=null;const me=sh;try{t=await trialsFor(c,r,k);}catch(e){}
  if(sh!==me)return;const b=$("trialBox");if(!b)return;
  b.innerHTML=!t?'<p class="quiet">ClinicalTrials.gov couldn\'t be reached.</p>':!t.n?'<p class="quiet">No registered studies found, so nobody appears to be filling this gap through a registered trial.</p>':`<p>${plural(t.n,"registered study","registered studies")} on ClinicalTrials.gov. <a href="${esc(t.link)}" target="_blank" rel="noopener">See all</a></p><ul class="papers">${t.list.map(s=>`<li><h4><a href="https://clinicaltrials.gov/study/${esc(s.id)}" target="_blank" rel="noopener">${esc(s.title)}</a></h4><p class="m">${esc(s.by)}. ${esc(s.status)}${s.start?`, started ${esc(s.start)}`:""}</p></li>`).join("")}</ul>`;
}

/* ================= 13. Saved papers, downloads and help ================= */
function ris(l){return "\ufeff"+l.map(p=>["TY  - JOUR","TI  - "+p.title,...(p.authors||[]).map(a=>"AU  - "+a),p.journal&&"JO  - "+p.journal,p.year&&"PY  - "+p.year,p.doi&&"DO  - "+p.doi,p.pmid&&"AN  - PMID:"+p.pmid,p.url&&"UR  - "+p.url,p.abstract&&"AB  - "+p.abstract,"ER  - "].filter(Boolean).map(s=>s.replace(/[\r\n]+/g," ")).join("\r\n")).join("\r\n\r\n")+"\r\n";}
const csvRow=r=>r.map(v=>{let s=String(v==null?"":v);if(/^[=+\-@]/.test(s)&&!/^-?[\d.]+$/.test(s))s="'"+s;return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;}).join(",");
async function give(name,data,type){
  const blob=data instanceof Blob?data:new Blob([data],{type:(type||"text/plain")+";charset=utf-8"});
  if(saver){try{await saver.save({filename:name,data:blob});}catch(e){}return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},800);
}
function openSaved(){
  const l=[...saved.values()].reverse();
  const gs=[...savedGaps.values()].reverse(),gh=gs.length?`<h3>Research gaps</h3><ul class="papers">${gs.map((g,n)=>`<li><h4>${esc(g.q)}</h4><p class="m">${esc(g.topic)}. ${esc(g.says)}${g.score!=null?`. Gap score ${g.score}`:""}. Checked on ${esc(g.when)}</p><div class="a"><button type="button" data-gopen="${n}">Search it again</button><button type="button" data-gdrop="${n}">Remove</button></div></li>`).join("")}</ul><p class="row" style="margin:6px 0 20px"><button type="button" class="btn" id="gCsv">Download gaps as a spreadsheet</button></p>`:"";
  show("saved",gh+(l.length?`${gs.length?"<h3>Papers</h3>":""}<p class="row" style="margin-bottom:12px"><button type="button" class="btn" id="sRis">Export to Zotero, Mendeley or EndNote</button><button type="button" class="btn" id="sCsv">Download spreadsheet</button><button type="button" class="btn" id="sClear">Remove all</button></p><p class="quiet">Kept in this browser only.</p><ul class="papers">${l.map(paperHTML).join("")}</ul>`:gs.length?"":'<p>Nothing saved yet. Press Save under a paper, or Save gap beside a research gap, to keep it here. You can then export your list to Zotero, Mendeley, EndNote or a spreadsheet.</p>'),"Saved");
  $("saved").querySelectorAll("[data-gdrop]").forEach(b=>b.onclick=()=>{savedGaps.delete(gs[+b.dataset.gdrop].k);store.set("gaps",[...savedGaps.values()]);savedCount();openSaved();});
  $("saved").querySelectorAll("[data-gopen]").forEach(b=>b.onclick=()=>{const g=gs[+b.dataset.gopen],c=unpackCfg(g.c);if(!c)return;$("saved").close();cfg=c;$("topic").value=cfg.text;search(true);gapAt=g.l;showSide("gaps");});
  if($("gCsv"))$("gCsv").onclick=()=>give("research-gaps.csv","\ufeff"+[["Question","Topic","Angle","Result","Gap score","Checked on","PubMed search"],...gs.map(g=>[g.q,g.topic,g.l,g.says,g.score==null?"":g.score,g.when,g.search])].map(csvRow).join("\n"),"text/csv");
  if(!l.length)return;wirePapers($("saved"),l);
  $("sRis").onclick=()=>give("saved-papers.ris",ris(l),"application/x-research-info-systems");
  $("sCsv").onclick=()=>give("saved-papers.csv","\ufeff"+[["Title","Authors","Journal","Year","DOI","PubMed ID","Link","Found in"],...l.map(p=>[p.title,(p.authors||[]).join("; "),p.journal,p.year,p.doi,p.pmid,p.url,(p.src||[]).map(dbName).join("; ")])].map(csvRow).join("\n"),"text/csv");
  $("sClear").onclick=e=>{if(e.target.dataset.sure){saved.clear();store.set("saved",[]);savedCount();openSaved();}else{e.target.dataset.sure=1;e.target.textContent=`Really remove ${plural(l.length,"paper")}?`;}};
}
function mapCSV(){
  const c=run.cfg,out=[["Database",groupOf(c.rows).name,groupOf(c.cols).name,"Papers found","Expected","Percent of expected","z-score","Result","Search used"]];
  c.rows.forEach((r,i)=>c.cols.forEach((k,j)=>{const x=cell(run,i,j,null);if(!x.v)return;
    out.push(["All together",r.l,k.l,x.min===x.max?x.min:`${x.min} to ${x.max}`,x.rows.length>1?`${near(x.emin)} to ${near(x.emax)}`:near(x.emin),Math.round(x.ratio*100),x.z.toFixed(2),SAY[x.v]+(x.agree?` (${x.agree} of ${x.n} databases)`:""),""]);
    x.rows.forEach(y=>{const q=build(y.id,c,r,k);out.push([DB[y.id].name,r.l,k.l,y.o,y.e.toFixed(2),Math.round(y.o/Math.max(y.e,.01)*100),y.z.toFixed(2),y.v==="gap"&&y.o<=.5*y.e?SAY.big:SAY[y.v],q?q.q+(q.y?` [years ${q.y[0]}-${q.y[1]}]`:""):""]);});}));
  return "\ufeff"+out.map(csvRow).join("\n");
}
function methodsText(){
  const c=run.cfg,ds=Object.keys(run.res).map(d=>DB[d].name),d=new Date(run.when+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  return `We used Evidence Gap Radar 3.3 (Latif, 2026) to map research on ${topicLow(c)} by comparing ${andList(c.rows.map(x=>x.l))} with ${andList(c.cols.map(x=>low(x.l)))}. ${andList(ds)} ${ds.length===1?"was":"were"} searched on ${d}${c.lo||c.hi?`, limited to ${c.lo||"the earliest records"} to ${c.hi||"the present"}`:""}. Within each database, the expected number of papers per combination was calculated under independence (row total × column total ÷ topic total).${c.yardOn?` Topic and column totals were limited to papers naming at least one of ${YARD.length} countries or the places compared.`:""} A combination was called a gap in a database when at least ${FEW} papers were expected, the count was at most 75% of the expected count, and a count that low had a probability of 1% or less under a negative binomial distribution allowing for 20% natural variation. Combinations with fewer than ${FEW} expected papers were not judged. ${ds.length>1?"An overall gap required at least two databases that could be judged, with more than half of them agreeing. ":""}Counts are unscreened search results. The searches used are given in the supplementary file.\n\nLatif, T. (2026). Evidence Gap Radar: finding research gaps across free literature databases (Version 3.2.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25602426`;
}
function mapPNG(){
  const c=run.cfg,g=gapList(),S=2,cw=128,ch=64,lw=190,top=108,W=lw+c.cols.length*cw+48,H=top+70+c.rows.length*ch+96,cv=document.createElement("canvas");cv.width=W*S;cv.height=H*S;
  const x=cv.getContext("2d");x.scale(S,S);const F=(z,w)=>{x.font=`${w||400} ${z}px "Atkinson Hyperlegible Next",Verdana,sans-serif`;};
  const wrap=(t,X,Y,w,lh,max,al)=>{const ws=t.split(" ");let l="",n=[];ws.forEach(q=>{if(x.measureText(l+" "+q).width>w&&l){n.push(l);l=q;}else l=l?l+" "+q:q;});n.push(l);if(n.length>max){n=n.slice(0,max);n[max-1]+="…";}x.textAlign=al||"left";n.forEach((s,i)=>x.fillText(s,X,Y+i*lh));return n.length;};
  x.fillStyle="#fff";x.fillRect(0,0,W,H);x.fillStyle="#142f2c";F(25,700);const n=wrap(`${topicName(c)}: ${plural(g.length,"research gap")}`,24,44,W-48,30,2);
  F(14);x.fillStyle="#4b6460";wrap($("sub").textContent,24,44+n*30-4,W-48,19,3);
  const y0=top+66;
  F(14,700);x.fillStyle="#142f2c";c.cols.forEach((k,j)=>{wrap(k.l,24+lw+j*cw+cw/2,y0-44,cw-12,17,3,"center");});
  c.rows.forEach((r,i)=>{x.fillStyle="#142f2c";F(15,700);wrap(r.l,24,y0+i*ch+ch/2,lw-14,17,2);
    c.cols.forEach((k,j)=>{const q=cell(run,i,j,only()),X=24+lw+j*cw+2,Y=y0+i*ch+2,w=cw-4,h=ch-4;if(!q.v)return;
      x.fillStyle={big:"#ffeadb",gap:"#ffeadb",ok:"#eef4f2",lots:"#a9d8d1",maybe:"#fff6ee",mixed:"#e9e6f4",tiny:"#ffffff",none:"#ffffff"}[q.v];x.fillRect(X,Y,w,h);
      if(q.v==="big"||q.v==="gap"){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.strokeStyle=q.v==="big"?"#ff9a5c":"#ffc199";x.lineWidth=q.v==="big"?2.2:1.3;for(let z=-h;z<w;z+=11){x.beginPath();x.moveTo(X+z,Y+h);x.lineTo(X+z+h,Y);x.stroke();}x.restore();}
      if(q.v==="big"){x.strokeStyle="#b23a06";x.lineWidth=2;x.strokeRect(X+1,Y+1,w-2,h-2);}if(q.v==="tiny"||q.v==="none"){x.strokeStyle="#cfdcd9";x.lineWidth=1;x.setLineDash([4,3]);x.strokeRect(X+.5,Y+.5,w-1,h-1);x.setLineDash([]);}
      const a=short(q.top.o),b=q.v==="tiny"?"Too few":q.v==="mixed"?"Unclear":SAY[q.v];x.textAlign="center";F(17,700);
      if(q.v==="big"||q.v==="gap"){const m=x.measureText(a).width;x.fillStyle="#ffeadb";x.fillRect(X+w/2-m/2-5,Y+12,m+10,18);F(13,700);const m2=x.measureText(b).width;x.fillRect(X+w/2-m2/2-5,Y+33,m2+10,16);F(17,700);}
      x.fillStyle=q.v==="tiny"||q.v==="none"?"#4b6460":"#142f2c";x.fillText(a,X+w/2,Y+27);F(13,q.v==="big"||q.v==="gap"?700:400);x.fillStyle=q.v==="big"||q.v==="gap"?"#b23a06":"#142f2c";x.fillText(b,X+w/2,Y+46);});});
  F(13);x.fillStyle="#4b6460";wrap("Numbers are papers found in the middle database. Gap: at most 75% of the papers expected, and too few to be chance. Search results, not screened studies.",24,H-52,W-48,17,2);F(13,700);x.textAlign="left";x.fillText("Evidence Gap Radar 3.3, Tajamal Latif. github.com/tjkawish/evidence-gap-radar",24,H-14);
  cv.toBlob(b=>give("evidence-gap-map.png",b,"image/png"));
}
$("tools").onclick=async e=>{const b=e.target.closest("[data-do]");if(!b||!run)return;const d=b.dataset.do;
  if(d==="png"){try{await document.fonts.load('700 17px "Atkinson Hyperlegible Next"');}catch(_){}mapPNG();}
  else if(d==="csv")give("evidence-gap-map.csv",mapCSV(),"text/csv");else if(d==="methods")copyText(methodsText(),"Methods text copied");
  else if(d==="link")copyText(location.href.split("#")[0]+"#map="+b64.en(JSON.stringify(packCfg(run.cfg))),"Link copied. Whoever opens it gets fresh counts");
  else if(d==="print")window.print();};
function openHelp(){show("help",`<div class="help">
  <div><h3>What it does</h3><p>You type a topic and choose a country, a region or the whole world. <b>Papers</b> lists what has been published. <b>Research gaps</b> shows which angles have hardly been studied and gives you a question to start from. <b>Compare</b> counts papers for pairs of things, such as countries and types of study.</p></div>
  <div><h3>What choosing a country does</h3><p>Every paper must name the country, or one of its main cities or regions, in its title or summary, or be indexed under that country in PubMed. Papers whose title names a different country are kept apart. So are papers written by researchers based there that don't say where the study was done.</p></div>
  <div><h3>Where the papers come from</h3><p>NCBI's PubMed, PubMed Central and Bookshelf, Europe PMC, DOAJ, and ${HOMES.length} journal publishers and archives. Each paper is listed once. Its title and summary are checked, and papers that match only in part are kept behind a button. <button type="button" class="lnk" data-journals>See the full list</button></p></div>
  <div><h3>How it decides something is a gap</h3><p>A small country will always have fewer papers than a big one, so a low number alone proves nothing. The radar works out how many papers you'd expect for each pair if research were spread evenly.</p><p>For example, say one in five papers on your topic is a cohort study in ${YARD.length} countries taken together. Then about one in five of Nepal's papers should be cohort studies too. If there are far fewer, that's a gap.</p><p>So a gap means “less than in other countries”. An angle can be scarce here and everywhere else too, which many reviews would also call a gap. Those are marked “Rare everywhere” when they make up 3% of papers or less, and every angle shows its share of the topic so you can judge for yourself.</p><p>Each database is judged on its own. At least two must have enough papers to judge, and more than half of those must agree. PubMed is then searched again in a looser way, and if the gap disappears it is only called possible.</p></div>
  <div><h3>What authors say is missing</h3><p>The numbers show what is studied less here than in other countries. Authors often mean that hardly any studies exist. So the radar also reads paper summaries on your topic and picks out sentences such as “longitudinal studies are needed”. A gap that both the numbers and the authors point to comes first.</p></div>
  <div><h3>Strong matches</h3><p>Papers whose title or summary is mainly about every part of your topic come first. The ones that only mention it follow. Press <b>Not relevant</b> to hide a paper from that topic.</p></div>
  <div><h3>How to use it well</h3><p>Open a gap and read the papers that do exist. Check whether a registered study is already filling it. Then try the same search in Scopus or Web of Science if your library has them.</p></div>
  <div><h3>What it can't do</h3><p>It counts search results. Nobody has read them to check they fit, and papers that use unusual words can be missed. A gap may also exist for a good reason: the question might not matter there, or might be impossible to study.</p><p>It finds leads for a proper review. It doesn't replace one.</p></div>
  <div><h3>Your privacy</h3><p>Your searches go straight from your browser to the databases, and to nobody else. Saved papers and keys stay in this browser.</p></div></div>`,"How it works");}
function openJournals(){show("journals",`<p>The list of papers shows only papers from here. Papers from elsewhere stay behind a button.</p>
  <h3>NCBI, the US National Library of Medicine</h3><ul class="plain"><li><a href="https://pubmed.ncbi.nlm.nih.gov/" target="_blank" rel="noopener">PubMed</a>, which covers thousands of medical journals</li><li><a href="https://pmc.ncbi.nlm.nih.gov/" target="_blank" rel="noopener">PubMed Central</a>, searched inside the full papers</li><li><a href="https://www.ncbi.nlm.nih.gov/books/" target="_blank" rel="noopener">NCBI Bookshelf</a>, for reports and book chapters</li></ul>
  <h3>Publishers, journals and archives</h3><ul class="plain two">${HOMES.map(h=>`<li><a href="https://${h.site}" target="_blank" rel="noopener">${esc(h.name)}</a></li>`).join("")}</ul>
  <p class="quiet" style="margin-top:14px">Papers are also found through Europe PMC, DOAJ and OpenAlex. ResearchGate, Semantic Scholar and CORE don't let other websites search them. They mostly hold copies of papers that appear in the places above.</p>`,"Journals searched");}
document.addEventListener("click",e=>{if(e.target.closest("[data-journals]"))openJournals();});

/* ================= 14. Connector version (inside an AI assistant) ================= */
function payload(r){let p=r&&r.payload!==undefined?r.payload:r;if(typeof p==="string"){try{p=JSON.parse(p);}catch(e){}}return p||{};}
async function setupConnector(){
  const w=HOST&&window[HOST];if(!w||typeof w.use!=="function")return;
  const [m,s,d]=await Promise.all(["mcp","sample","downloads"].map(n=>w.use(n).catch(()=>null)));
  saver=d;ai=s;if(!m)return;
  const call=async(sv,t,i)=>{let last;for(let n=0;n<4;n++){try{const p=payload(await m.callTool(sv,t,i,{cache:{staleTime:300000,gcTime:86400000,refresh:n>0}}));if(p.code==="RATE_LIMIT_EXCEEDED"){await sleep(((p.details||{}).retryAfter||2)*1000+400*n);continue;}return p;}catch(e){last=e;if(e&&e.retryable&&n<2){await sleep(1500);continue;}break;}}
    throw {code:last&&/connected|reauth|manifest|approval|policy|selection/.test(last.code||"")?"network":last?"query":"busy"};};
  conn={papers:async s=>{const y=years(s.c,[s.r,s.k]),q=[topicName(s.c),s.r&&!s.r.y&&s.r.l,s.k&&!s.k.y&&s.k.l].filter(Boolean).join(" ").slice(0,480);const p=await call("Paperguide","search",{query:q,limit:Math.min(20,s.n),...(y?{year_min:y[0],year_max:y[1]}:{})});
    return (p.results||[]).map(a=>({title:strip(a.title),authors:a.authors||[],journal:a.journal||"",year:parseInt(a.publication_date,10)||null,doi:doi(a.doi),cited:a.citation_count,abstract:strip(a.abstract),free:a.is_open_access?a.pdf_url||"":"",url:a.doi?"https://doi.org/"+a.doi:a.url}));}};
  DB.pubmed.par=2;
  DB.pubmed.count=async o=>num((await call("PubMed","search_articles",{query:o.q,max_results:1})).total_count);
  DB.pubmed.papers=async(o,n,sort)=>{const ids=(await call("PubMed","search_articles",{query:o.q,max_results:Math.min(n,30),sort:sort==="new"?"pub_date":"relevance"})).pmids||[];if(!ids.length)return [];
    return ((await call("PubMed","get_article_metadata",{pmids:ids})).articles||[]).map(a=>{const i=a.identifiers||{};return {title:strip(a.title),authors:(a.authors||[]).map(x=>[x.last_name,x.initials].filter(Boolean).join(" ")),journal:(a.journal||{}).title||"",year:+((a.publication_date||{}).year)||null,doi:doi(i.doi||a.doi),pmid:i.pmid||"",abstract:strip(a.abstract),url:`https://pubmed.ncbi.nlm.nih.gov/${i.pmid}/`};});};
}
async function draft(x,r,k,c){
  const b=$("draftBtn"),o=$("draft"),me=sh;b.disabled=true;o.innerHTML='<p class="quiet" style="margin-top:10px">Drafting…</p>';
  try{const d=await ai.json(`Help a public health researcher turn a possible evidence gap into a study a small team could do.
Topic: ${topicName(c)}. Gap: ${r.l} with ${k.l}. Papers found: ${x.rows.map(y=>`${y.o} in ${DB[y.id].name} (${near(y.e)} expected)`).join(", ")}.
Existing papers: ${(me.list||[]).slice(0,6).map(p=>p.title).join(" | ")||"none listed"}.
Write in plain English. Don't cite or invent papers, and don't say the gap is proven.
Reply with ONLY JSON: {"question":string,"who":string,"what":string,"compare":string,"outcome":string,"design":string,"why":string,"check":[string,string,string]}`);
    if(sh!==me)return;if(!d||!d.question)throw 0;
    o.innerHTML=`<div class="idea" style="margin-top:12px"><p class="verdict" style="color:var(--ink)"><b>${esc(d.question)}</b></p><ul>${[["Who",d.who],["What",d.what],["Compared with",d.compare],["Outcome",d.outcome],["Study design",d.design],["Why it matters",d.why]].filter(z=>z[1]).map(([a,t])=>`<li><b>${a}:</b> ${esc(t)}</li>`).join("")}${Array.isArray(d.check)?`<li><b>Check first:</b> ${esc(d.check.join("; "))}</li>`:""}</ul><p style="margin-top:8px">Drafted by AI. Check it before you use it.</p></div>`;
  }catch(e){if(sh===me)o.innerHTML='<p class="quiet" style="margin-top:10px">The draft didn\'t come through. Press the button to try again.</p>';}
  b.disabled=false;
}

/* ================= 15. Start ================= */
(async()=>{
  let shared=null;const h=/^#map=(.+)$/.exec(location.hash);
  if(h){try{shared=unpackCfg(JSON.parse(b64.de(h[1])));}catch(e){}history.replaceState(null,"",location.pathname+location.search);}
  // every visit starts with an empty search box, so an old topic is never mistaken for the new one
  const ask=/^#q=/.test(location.hash)?new URLSearchParams(location.hash.slice(1)):null;if(ask)history.replaceState(null,"",location.pathname+location.search);
  const old=store.get("ver",0)===30?okCfg(store.get("cfg",null),true):null;store.set("ver",30);try{localStorage.removeItem("egr2-run");}catch(e){}
  cfg=shared||copyOf(DEFAULT);if(!shared&&old){Object.assign(cfg,{dbs:old.dbs,noAnimals:old.noAnimals,own:old.own});if(old.own){cfg.rows=old.rows;cfg.cols=old.cols;}}
  document.querySelectorAll(".nh").forEach(x=>x.textContent=HOMES.length);
  setupAsk();showSide("papers");
  if(HOST&&window[HOST]){$("linkBtn").hidden=$("printBtn").hidden=true;}
  const last=unpackCfg(store.get("last",{}));
  if(last&&!shared){$("again").hidden=false;$("again").innerHTML=`Last time you searched for <button type="button" class="lnk">${esc(topicName(last))}</button>`;$("again").querySelector("button").onclick=()=>{cfg=last;$("topic").value=cfg.text;search(true);};}
  draw();
  await setupConnector();if(conn||ai)drawAsk();
  if(ask&&ask.get("q")){const c=ask.get("in"),r=ask.get("region")||"";if(COUNTRY.has(c))cfg.place={c,r:regionsOf(c).concat(citiesOf(c)).includes(r)?r:"",auto:false};$("topic").value=ask.get("q").slice(0,160);search().then(()=>{if(ask.get("show")==="gaps")showSide("gaps");});}
  else if(shared){$("topic").value=cfg.text;search(true);}else if(h)note("That link is damaged, so it couldn't be opened. Ask for it again.");
})();
