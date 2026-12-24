/* ================= 2. One question, written in each database's own search language ================= */
const clean=w=>String(w).replace(/["\\]/g," ").replace(/\s+/g," ").trim();
const q2=ws=>ws.map(w=>`"${clean(w)}"`).join(" OR ");
const noComma=ws=>ws.map(w=>clean(w).replace(/[,|:()]/g," ").replace(/\s+/g," ").trim());
/* PubMed, Europe PMC and DOAJ match exact words, so "doctor" would miss "doctors". The other form is added for them. */
const formsMemo=new Map();
function forms(ws){const k=ws.join("|");let o=formsMemo.get(k);if(o)return o;const have=new Set(ws.map(w=>w.toLowerCase()));o=[];
  ws.forEach(w=>{o.push(w);if(!/[a-z]{4}$/.test(w)||/^[A-Z]/.test(w)||ws.length>30)return;
    const x=/(ss|us|is|ics|ing|ed|tion|ity|ness|ism|al|ic|ive|ous|ant|ary|health|matter|dioxide|smog|ozone|water|asthma|malaria|cholera|pneumonia|an(a)?emia|diarrh(o)?ea)$/.test(w)?"":/ies$/.test(w)?w.slice(0,-3)+"y":/(sh|ch|x|ss)es$/.test(w)?w.slice(0,-2):/s$/.test(w)?w.slice(0,-1):/[^aeiou]y$/.test(w)?w.slice(0,-1)+"ies":/(sh|ch|x)$/.test(w)?w+"es":w+"s";
    if(x&&!have.has(x.toLowerCase())){have.add(x.toLowerCase());o.push(x);}});formsMemo.set(k,o);return o;}
/* DOAJ takes a search only in the web address, up to about 4,000 characters, so single words go without quotes and long word lists are shortened. */
const bareOr=ws=>ws.map(w=>/^[A-Za-z\d]{2,}$/.test(w)&&!/^(and|or|not)$/i.test(w)?w:`"${clean(w)}"`).join(" OR ");
const LANG={ // words -> "any of these words is in the title or abstract"
  pubmed:ws=>`(${ws.map(w=>`"${clean(w)}"[tiab]`).join(" OR ")})`,
  pmc:ws=>`(${ws.map(w=>`"${clean(w)}"[Title/Abstract]`).join(" OR ")})`,
  pmcbody:ws=>`(${ws.map(w=>`"${clean(w)}"[Body - All Words]`).join(" OR ")})`,
  epmc:ws=>`(${ws.map(w=>`TITLE_ABS:"${clean(w)}"`).join(" OR ")})`,
  openalex:ws=>`(${q2(noComma(ws))})`,
  doaj:ws=>`(title:(${bareOr(ws)}) OR abstract:(${bareOr(ws)}))`,
  eric:ws=>`(title:(${q2(ws)}) OR description:(${q2(ws)}))`,
  trials:ws=>`(${q2(ws)})`,
  scopus:ws=>`TITLE-ABS-KEY(${q2(ws)})`, wos:ws=>`TS=(${q2(ws)})`,
  embase:ws=>`(${ws.map(w=>`'${clean(w).replace(/'/g," ")}':ti,ab,kw`).join(" OR ")})`,
  cochrane:ws=>`(${q2(ws)}):ti,ab,kw`, ebsco:ws=>`(TI (${q2(ws)}) OR AB (${q2(ws)}))`
};
/* Two or three words close together, in any order: "hpv vaccination" also finds "vaccination of girls against HPV". Databases that can't do this look for the phrase. */
const gap=w=>w.split(/[\s-]+/).length+1;
const NEAR={pubmed:l=>l.map(w=>`"${clean(w).replace(/-/g," ")}"[tiab:~${gap(w)}]`),epmc:l=>l.map(w=>`TITLE_ABS:"${clean(w).replace(/-/g," ")}"~${gap(w)}`)};
function nearby(t,w){const ws=w.toLowerCase().split(/[\s-]+/),l=t.split(/[^\p{L}\p{N}]+/u),far=ws.length+gap(w);
  for(let i=0;i<l.length;i++)if(ws.some(x=>same1(l[i],x))){const part=l.slice(i,i+far);if(ws.every(x=>part.some(y=>same1(y,x))))return true;}return false;}
const same1=(a,b)=>a===b||a===b+"s"||a+"s"===b;
const YEARQ={
  pubmed:(a,b)=>`${a}:${b}[dp]`, pmc:(a,b)=>`${a}:${b}[pdat]`, epmc:(a,b)=>`(PUB_YEAR:[${a} TO ${b}])`, doaj:(a,b)=>`bibjson.year:[${a} TO ${b}]`, eric:(a,b)=>`publicationdateyear:[${a} TO ${b}]`,
  scopus:(a,b)=>`PUBYEAR > ${a-1} AND PUBYEAR < ${b+1}`, wos:(a,b)=>`PY=(${a}-${b})`, embase:(a,b)=>`[${a}-${b}]/py`
};
/* Hand-written PubMed searches (advanced option) are read into a tree so other databases can run them too. */
function parsePubmed(s){
  const tok=s.match(/\(|\)|"[^"]*"(?:\[[^\]]*\])?|\[[^\]]*\]|[^\s()"\[]+/g)||[]; let i=0;
  const leaf=()=>{let ws=[],tag="tiab";while(i<tok.length&&!/^(\(|\)|AND|OR|NOT)$/.test(tok[i])){const m=/^(.*?)(?:\[([^\]]*)\])?$/.exec(tok[i++]);if(m[1])ws.push(m[1].replace(/"/g,""));if(m[2]!=null){tag=m[2].toLowerCase();break;}}return {w:ws.join(" ").trim(),tag};};
  const atom=()=>{if(tok[i]==="("){i++;const v=expr();if(tok[i]===")")i++;return v;}return leaf();};
  const expr=()=>{let v=atom();while(i<tok.length&&tok[i]!==")"){let op="AND";if(/^(AND|OR|NOT)$/.test(tok[i]))op=tok[i++];if(i>=tok.length)break;const at=i,w=atom();if(i===at){i++;continue;}v={op,a:v,b:w};}return v;};
  return expr();
}
function rawClause(db,s){
  if(db==="pubmed")return `(${s.trim()})`;
  const go=n=>{
    if(n.op){const a=go(n.a),b=go(n.b);if(!a||!b)return a||(n.op==="NOT"?"":b);return `(${a} ${n.op==="NOT"&&db==="scopus"?"AND NOT":n.op} ${b})`;}
    if(!n.w||/^(dp|pdat|date)/.test(n.tag))return "";
    const k=n.w.indexOf(", ");return LANG[db]([k>0?n.w.slice(k+2)+" "+n.w.slice(0,k):n.w]);
  };
  return go(parsePubmed(s));
}
/* PubMed's subject headings find papers that use other words, but broadly used they also bring in papers on something else.
   Age and sex headings are put on every study with one such participant, so only the words count for those.
   Very broad headings must be a main point of the paper, or they bring in papers on nearly everything. Other headings count wherever they appear. */
const BROAD=new Set(["Mental Health","Mental Disorders","Public Health","Diet","Exercise","Hospitals","Physicians","Nurses","Health Personnel","Health Workforce","Delivery of Health Care","Quality of Life","Smoking","Tobacco Use","Poverty","Neoplasms","Wounds and Injuries","Chronic Disease","Education, Medical","Health Education","Community Health Services","Drugs, Essential","Health Expenditures","Emigration and Immigration","Fever","Sleep","Anti-Bacterial Agents","Stress, Psychological","Primary Health Care","Agriculture","Farms","Schools","Students","Therapeutics","Disease","Communicable Diseases","Risk Factors","Anxiety","Depression","Vaccination","Water","Air","Food","Cities"]);
const LOOSE=new Set(["Adolescent","Young Adult","Child","Child, Preschool","Infant","Infant, Newborn","Adult","Middle Aged","Aged","Women","Men","Humans"]);
const bare=m=>m.replace(/\[[^\]]*\]$/,"");
function meshTag(m,it){const t=/^(.*)(\[[^\]]*\])$/.exec(m);if(t)return `"${t[1]}"${t[2]}`;
  if(LOOSE.has(m)&&it.w.length)return "";
  return `"${m}"${BROAD.has(m)?"[majr]":"[mh]"}`;}
/* Europe PMC keeps MeSH headings and authors' keywords in one field, without the narrower headings below them. Very broad headings and headings for age or sex are left out. */
const PLAIN_HEADS=new Set([...BROAD,...LOOSE].flatMap(h=>[h.toLowerCase(),h.toLowerCase()+"s"]));
function epmcKeys(it){const lo=new Set(it.loose||[]),l=[...it.m.map(bare).filter(m=>!BROAD.has(m)&&!LOOSE.has(m)),...it.w.filter(w=>!lo.has(w)&&!PLAIN_HEADS.has(w.toLowerCase())).slice(0,8)],have=new Set();
  return l.filter(w=>!have.has(w.toLowerCase())&&have.add(w.toLowerCase())).map(w=>` OR KW:"${clean(w)}"`).join("");}
function clause(db,it){ // one choice (or one idea of the topic) in one database's language
  if(it.raw)return rawClause(db,it.raw);
  const out=[];
  if(it.w.length||it.m.length||it.p.length){
    const near=it.near&&it.near.length&&it.w.length?it.near:[];
    let s=it.w.length?LANG[db]((db==="pubmed"||db==="epmc"||db==="doaj"&&!(it.near||[]).length)&&!it.plain?forms(it.w):near.length&&db!=="pmc"?[...new Set([...(db==="doaj"?forms(it.w):it.w),...near.slice(0,8)])]:it.w):"";
    if(near.length&&NEAR[db])s=s.slice(0,-1)+" OR "+NEAR[db](near).join(" OR ")+")";
    if(db==="epmc"&&s)s=s.slice(0,-1)+epmcKeys(it)+")";
    const extra=db==="pubmed"?[...it.m.map(m=>meshTag(m,it)).filter(Boolean),...it.p.map(p=>`"${p}"[pt]`)]:[];
    if(extra.length)s=s?s.slice(0,-1)+" OR "+extra.join(" OR ")+")":`(${extra.join(" OR ")})`;
    if(!s)s=LANG[db](it.m.map(bare).concat(it.p).map(x=>{const k=x.indexOf(", ");return k>0?x.slice(k+2)+" "+x.slice(0,k):x;}));
    out.push(s);
  }
  if(it.a&&it.a.length){const s=LANG[db](it.a),h=db==="pubmed"&&COUNTRY.has(it.a[0])?COUNTRY.get(it.a[0]).m[0]:"";out.push(h?s.slice(0,-1)+` OR "${h}"[mh])`:s);}
  return out.join(" AND ");
}
function years(c,items){
  let lo=+c.lo||null,hi=+c.hi||null;
  items.forEach(it=>{if(it&&it.y){lo=lo==null?it.y[0]:Math.max(lo,it.y[0]);hi=hi==null?it.y[1]:Math.min(hi,it.y[1]);}});
  return lo||hi?[lo||1900,hi||NOW+1]:null;
}
/* What a paper must be about: every idea of the topic that isn't marked as optional, and the place. */
const soft=t=>t.soft||t.ctx;
const ideasOf=c=>[...(c.raw?[]:c.topic.filter(t=>!soft(t))),c.yard?yardItem(c.yard):placeItem(c.place)].filter(Boolean);
/* Studies of farms, food, germs and wildlife are often filed as animal studies, so for these topics they are always kept. */
const CREATURES=/\b(animal|livestock|poultry|chicken|broiler|cattle|cow|dairy|buffalo|goat|sheep|camel|pig|swine|horse|dog|cat|rodent|rat|bat|bird|avian|fish|aquaculture|wildlife|veterinar\w*|zoono\w*|one health|vector|vector-borne|mosquito\w*|tick|sandfl\w*|aedes|anopheles|rabies|brucell\w*|anthrax|leptospir\w*|crimean-congo|q fever|farm\w*|agricultur\w*|abattoir|slaughter\w*|milk|meat|egg|food safety|food-?borne|aflatoxin|antimicrobial resistance|antibiotic resistance|resistance genes|bacteri\w*|parasit\w*|helminth\w*|pesticide|insecticide|microplastic\w*|heavy metal|ecosystem|biodiversity|environmental contamination|groundwater)s?\b/i;
const creatures=c=>CREATURES.test(c.raw?c.raw:c.topic.map(t=>[t.l,...(t.key||t.w).slice(0,4),...t.m].join(" , ")).join(" , "));
/* Inside an AI assistant, PubMed takes at most 20 ANDs and ORs, so there each idea keeps only its most important words. */
const TIGHT=19;
function trimmed(c,r,k){let n=7;const cut=x=>x&&!x.raw?{...x,w:x.w.slice(0,Math.max(1,n)),m:x.m.slice(0,1),p:x.p.slice(0,1),near:[]}:x,size=q=>(q.match(/ (AND|OR|NOT) /g)||[]).length;let o;
  do{const place=c.place&&!c.raw?cut(placeItem(c.place)):null;const parts=(c.raw?[{raw:c.raw}]:c.topic.filter(t=>!soft(t)).map(cut)).concat([place,cut(r),cut(k)].filter(Boolean)).map(it=>{let s=clause("pubmed",{...it,plain:true});return s;}).filter(Boolean),y=years(c,[r,k]);
    if(y&&y[0]>y[1])return null;o={q:parts.join(" AND ")+(y?" AND "+YEARQ.pubmed(y[0],y[1]):"")};n--;}while(size(o.q)>TIGHT&&n>0);return o;}
/* The same words must be used for the country and for the countries it is compared with, and for every angle. So what the longest of those searches needs decides how many words each part of the topic keeps. */
const DOAJ_MAX=3900;let doajRest=0;
const inSummary=x=>[x.w,x.a].filter(l=>l&&l.length).map(l=>`abstract:(${bareOr(l)})`).join(" AND "); // when counting, places are looked for in the summary alone, to save room
const addr=q=>enc(q).length;
function doajRoom(){if(!doajRest)doajRest=addr(inSummary(yardItem([COUNTRIES.reduce((a,b)=>b.w.join().length>a.w.join().length?b:a)])))+Math.max(...PROBES.map(p=>addr(clause("doaj",p))))+40;return DOAJ_MAX-doajRest;}
function shorter(items,room){let l=items.map(x=>x&&!x.raw?{...x,near:(x.near||[]).slice(0,4)}:x);const size=()=>l.reduce((a,x)=>a+(x?addr(clause("doaj",x))+15:0),0);
  while(size()>room){const at=l.reduce((b,x,i)=>x&&!x.raw&&(x.w.length>3||(x.near||[]).length)&&(b<0||x.w.length+(x.near||[]).length>l[b].w.length+(l[b].near||[]).length)?i:b,-1);if(at<0)break;const x=l[at];l[at]=x.near.length?{...x,near:x.near.slice(0,-1)}:{...x,w:x.w.slice(0,-1)};}return l;}
function build(db,c,r,k,list){ // "list": for showing papers, where nothing has to be compared, so more words fit
  if(conn&&db==="pubmed")return trimmed(c,r,k);
  if(db==="doaj"&&!c.raw&&!c.short){const o=build(db,{...c,topic:shorter(c.topic,list?DOAJ_MAX-60-[c.yard?null:placeItem(c.place),r,k].reduce((a,x)=>a+(x?addr(clause("doaj",x)):0),0):doajRoom()),short:list?"list":"count"},r,k);if(!o||addr(o.q)<=DOAJ_MAX)return o;
    const at=c.yard?yardItem(c.yard):placeItem(c.place),[r2,k2,...t2]=shorter([r,k,...c.topic],DOAJ_MAX-(at?addr(inSummary(at)):0)-60);return build(db,{...c,topic:t2,short:"count"},r2,k2);}
  const parts=(c.raw?[{raw:c.raw}]:[]).concat(ideasOf(c),[r,k].filter(Boolean)).map(it=>c.short==="count"&&(it.l==="yardstick"||isPlace(it))?inSummary(it):clause(db,it)).filter(Boolean);
  const y=years(c,[r,k]);
  if(y&&y[0]>y[1])return null; // the two choices never overlap in time
  let q=parts.join(" AND ");
  if(y&&YEARQ[db])q+=" AND "+YEARQ[db](y[0],y[1]);
  if(db==="pubmed"&&c.noAnimals&&!creatures(c))q+=" NOT (animals[mh] NOT humans[mh])";
  if(db==="openalex")return {q,y};
  return {q};
}

/* A second opinion for every gap: PubMed's own reading of the words as typed, or any of the similar words anywhere in the record.
   It brings in more, and looser, matches. A gap that disappears here was only a matter of wording. */
const typedAs=w=>clean(w).replace(/[()\[\]:*?/]/g," ").replace(/\b(AND|OR|NOT)\b/g," ").replace(/\s+/g," ").trim();
function widePart(it,asked){const l=[...it.w.map(w=>`"${clean(w)}"[tw]`),...(it.near?NEAR.pubmed(it.near):[]),...it.m.filter(m=>!LOOSE.has(m)).map(m=>/\]$/.test(m)?meshTag(m,it):`"${m}"[mh]`),...it.p.map(p=>`"${p}"[pt]`)];
  if(asked&&it.w.length&&typedAs(it.w[0]))l.unshift(`(${typedAs(it.w[0])})`);return `(${l.join(" OR ")})`+(it.a&&it.a.length?` AND (${it.a.map(w=>`"${clean(w)}"[tw]`).join(" OR ")})`:"");}
function buildWide(c,k){if(c.raw)return null;
  const at=c.yard?yardItem(c.yard):placeItem(c.place),l=[...c.topic.filter(t=>!soft(t)).map(t=>widePart(t,true)),at&&clause("pubmed",at),k&&(k.y?null:widePart(k,false))].filter(Boolean),y=years(c,[k]);if(y&&y[0]>y[1])return null;
  return {q:l.join(" AND ")+(y?" AND "+YEARQ.pubmed(y[0],y[1]):"")};}

/* ================= 3. The databases ================= */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem("egr2-"+k));return v==null?d:v;}catch(e){return d;}},set(k,v){try{localStorage.setItem("egr2-"+k,JSON.stringify(v));}catch(e){}}};
const keys=store.get("keys",{ncbi:"",openalex:""});
const enc=encodeURIComponent;
const strip=s=>{const d=new DOMParser().parseFromString(String(s||""),"text/html");return (d.body.textContent||"").replace(/<\/?(i|b|em|strong|sub|sup|u|p|br|sc)\b[^<>]{0,60}>/gi,"").replace(/\s+/g," ").trim();};
/* Each service sets how many requests a second it accepts. Requests wait in a queue, and what the reader sees first (words, then papers) goes ahead of the counts. */
const lanes={};
function lane(name,gap,later){const l=lanes[name]=lanes[name]||{free:0,q:[],on:false};
  return new Promise(go=>{l.q.push({go,gap,later:later||0});const step=()=>{if(!l.q.length){l.on=false;return;}l.on=true;const wait=l.free-Date.now();if(wait>0){setTimeout(step,wait);return;}
    let k=0;l.q.forEach((x,i)=>{if(x.later<l.q[k].later)k=i;});const x=l.q.splice(k,1)[0];l.free=Date.now()+x.gap;x.go();setTimeout(step,x.gap);};if(!l.on)step();});}
const LONG=3500; // longer searches are sent in the body of the request, because some servers refuse long addresses
async function getJSON(name,gap,url,text,later){
  for(let n=0;n<5;n++){
    await lane(name,gap,later);
    let r;const long=(name==="ncbi"||name==="epmc")&&url.length>LONG,cut=url.indexOf("?");
    try{r=await fetch(long?url.slice(0,cut)+(name==="epmc"?"POST":""):url,{signal:AbortSignal.timeout?AbortSignal.timeout(30000):undefined,...(long?{method:"POST",body:new URLSearchParams(url.slice(cut+1))}:{})});}
    catch(e){if(n<3){await sleep(1200*(n+1));continue;}throw {code:"network"};}
    if(r.status===429&&name==="openalex")throw {code:"quota"};
    if(r.status===429||r.status>=500){await sleep(1200*(n+1)+Math.random()*500);continue;}
    if((r.status===401||r.status===403)&&name==="openalex")throw {code:"key"};
    if(!r.ok)throw {code:"query",message:"HTTP "+r.status};
    try{return text?await r.text():await r.json();}catch(e){await sleep(800);}
  }
  throw {code:"busy"};
}
const E_UTILS="https://eutils.ncbi.nlm.nih.gov/entrez/eutils/";
const NCBI_GAP=()=>keys.ncbi?110:350; // three a second without a key, ten with one
const ncbi=(path,p,later)=>getJSON("ncbi",NCBI_GAP(),E_UTILS+path+"?"+new URLSearchParams({...p,retmode:"json",tool:"evidence-gap-radar",...(keys.ncbi?{api_key:keys.ncbi}:{})}),false,later);
/* NCBI's own spelling check: "" when the words look right. */
async function spell(q){try{const x=await getJSON("ncbi",NCBI_GAP(),E_UTILS+"espell.fcgi?"+new URLSearchParams({db:"pubmed",term:q,tool:"evidence-gap-radar"}),true);const m=/<CorrectedQuery>([^<]+)<\/CorrectedQuery>/.exec(x);return m?strip(m[1]):"";}catch(e){return "";}}
function oaURL(o,extra){ // OpenAlex caps searches per day, so without a key it is used for paper lists (one search each) and never for counting
  const f=["title_and_abstract.search:"+o.q];if(o.y)f.push(`publication_year:${o.y[0]}-${o.y[1]}`);
  return "https://api.openalex.org/works?"+new URLSearchParams({filter:f.join(","),...extra,...(keys.openalex?{api_key:keys.openalex}:{})});}
const unindex=ix=>{if(!ix)return "";const o=[];for(const w in ix)ix[w].forEach(p=>{o[p]=w;});return o.join(" ");};
const doi=s=>{const m=/10\.\d{4,9}\/\S+/.exec(s||"");return m?m[0].replace(/[.,;]$/,"").toLowerCase():"";};
const num=n=>{const v=parseInt(n,10);if(!isFinite(v))throw {code:"query",message:"unexpected reply"};return v;};
const withTotal=(n,l)=>{l.total=+n||0;return l;};
async function summaries(db,ids){const m={};for(let i=0;i<ids.length;i+=150)Object.assign(m,(await ncbi("esummary.fcgi",{db,id:ids.slice(i,i+150).join(",")})).result||{});return m;}
const DB={
 pubmed:{name:"PubMed",about:"NCBI's index of medicine and health journals, from the US National Library of Medicine",size:"40 million records",par:3,
  async count(o){const j=await ncbi("esearch.fcgi",{db:"pubmed",term:o.q,retmax:0},1);const e=j.esearchresult||{};if(e.ERROR)throw {code:"query",message:e.ERROR};return num(e.count);},
  async papers(o,n,sort){
    const j=await ncbi("esearch.fcgi",{db:"pubmed",term:o.q,retmax:n,sort:sort==="new"?"pub_date":"relevance"}),ids=(j.esearchresult||{}).idlist||[];if(!ids.length)return [];
    const m=await summaries("pubmed",ids);
    return withTotal((j.esearchresult||{}).count,ids.map(i=>m[i]).filter(Boolean).map(a=>({title:strip(a.title),authors:(a.authors||[]).map(x=>x.name),journal:a.fulljournalname||a.source,year:+(a.pubdate||"").slice(0,4)||null,doi:doi(((a.articleids||[]).find(x=>x.idtype==="doi")||{}).value),pmid:a.uid,url:`https://pubmed.ncbi.nlm.nih.gov/${a.uid}/`})));},
  link:q=>"https://pubmed.ncbi.nlm.nih.gov/?term="+enc(q)},
 epmc:{name:"Europe PMC",about:"PubMed plus preprints, full-text articles and European records",size:"45 million records",par:5,
  url:(q,x)=>"https://www.ebi.ac.uk/europepmc/webservices/rest/search?"+new URLSearchParams({query:q,format:"json",...x}),
  async count(o){return num((await getJSON("epmc",130,this.url(o.q,{pageSize:1,resultType:"idlist"}),false,1)).hitCount);},
  async papers(o,n,sort){const j=await getJSON("epmc",130,this.url(o.q,{pageSize:n,resultType:"core",...(sort==="new"?{sort:"P_PDATE_D desc"}:sort==="cited"?{sort:"CITED desc"}:{})}));return withTotal(j.hitCount,((j.resultList||{}).result||[]).map(epmcPaper));},
  link:q=>"https://europepmc.org/search?query="+enc(q)},
 openalex:{name:"OpenAlex",about:"All subjects, worldwide. The broadest free index",size:"Over 250 million records",par:4,
  async count(o){return num(((await getJSON("openalex",110,oaURL(o,{"per-page":1,select:"id"}),false,1)).meta||{}).count);},
  async papers(o,n,sort){const j=await getJSON("openalex",110,oaURL(o,{"per-page":Math.min(n,200),sort:sort==="new"?"publication_date:desc":sort==="cited"?"cited_by_count:desc":"relevance_score:desc",select:"id,ids,display_name,doi,publication_year,cited_by_count,primary_location,open_access,authorships,abstract_inverted_index,type"}));
    return (j.results||[]).map(w=>({title:strip(w.display_name),authors:(w.authorships||[]).map(a=>a.author&&a.author.display_name).filter(Boolean),journal:(((w.primary_location||{}).source||{}).display_name||"").replace(/^PubMed$/,""),year:w.publication_year,doi:doi(w.doi),pmid:((w.ids||{}).pmid||"").replace(/\D/g,""),cited:w.cited_by_count,free:(w.open_access||{}).oa_url||"",abstract:unindex(w.abstract_inverted_index),url:doi(w.doi)?"https://doi.org/"+doi(w.doi):w.id}));},
  link:q=>"https://openalex.org/works?filter="+enc("title_and_abstract.search:"+q)},
 doaj:{name:"DOAJ",about:"Free-to-read journals, including many from South Asia, Africa and Latin America",size:"Over 10 million articles",par:3,
  url:(q,n)=>"https://doaj.org/api/search/articles/"+enc(q.replace(/\//g," "))+"?pageSize="+n,
  async count(o){return num((await getJSON("doaj",360,this.url(o.q,1),false,1)).total);},
  async papers(o,n){const j=await getJSON("doaj",360,this.url(o.q,Math.min(n,100)));return withTotal(j.total,(j.results||[]).map(r=>{const b=r.bibjson||{},l=(b.link||[]).find(x=>/^https?:/.test(x.url||""))||{},d=doi(((b.identifier||[]).find(x=>x.type==="doi")||{}).id);return {title:strip(b.title),authors:(b.author||[]).map(a=>a.name).filter(Boolean),journal:(b.journal||{}).title||"",kw:(b.keywords||[]).join("; "),year:+b.year||null,doi:d,abstract:strip(b.abstract),free:l.url||"",url:d?"https://doi.org/"+d:l.url||"https://doaj.org/article/"+r.id};}));},
  link:q=>"https://doaj.org/search/articles?source="+enc(JSON.stringify({query:{query_string:{query:q.replace(/\b(title|abstract):\(/g,"bibjson.$1:("),default_operator:"AND"}}}))},
 eric:{name:"ERIC",about:"Education and school research, from the US Department of Education",size:"2 million records",par:4,
  url:(q,n)=>"https://api.ies.ed.gov/eric/?"+new URLSearchParams({search:q,rows:n,format:"json"}),
  async count(o){const j=await getJSON("eric",200,this.url(o.q,0),false,1);if(!j.response)throw {code:"query",message:((j.error||{}).msg)||""};return num(j.response.numFound);},
  async papers(o,n){const j=await getJSON("eric",200,this.url(o.q,n));return ((j.response||{}).docs||[]).map(d=>({title:strip(d.title),authors:[].concat(d.author||[]),journal:strip(d.source||d.publisher||"").slice(0,90),year:+d.publicationdateyear||null,doi:doi(d.url),abstract:strip(d.description),url:"https://eric.ed.gov/?id="+d.id}));},
  link:q=>"https://eric.ed.gov/?q="+enc(q)}
};
function epmcPaper(a){const ft=((a.fullTextUrlList||{}).fullTextUrl||[]).find(x=>x.availabilityCode==="OA"||x.availabilityCode==="F")||{};
  return {title:strip(a.title),authors:(a.authorString||"").replace(/\.$/,"").split(", ").filter(Boolean),journal:(((a.journalInfo||{}).journal||{}).title)||(a.source==="PPR"?"Preprint":""),year:+a.pubYear||null,doi:doi(a.doi),pmid:a.pmid||"",pmcid:a.pmcid||"",cited:a.citedByCount,free:ft.url||"",abstract:strip(a.abstractText),kw:((a.keywordList||{}).keyword||[]).join("; "),main:((a.meshHeadingList||{}).meshHeading||[]).filter(h=>h.majorTopic_YN==="Y"||[].concat((h.meshQualifierList||{}).meshQualifier||[]).some(q=>q.majorTopic_YN==="Y")).map(h=>h.descriptorName),retracted:((a.pubTypeList||{}).pubType||[]).includes("Retracted Publication"),url:a.doi?"https://doi.org/"+a.doi:`https://europepmc.org/article/${a.source}/${a.id}`};}
/* For paper lists only: NCBI's full-text library, the publishers themselves through Crossref (their shared register of articles), and arXiv and Zenodo through DataCite.
   None of them can be counted fairly against the others, so they never affect the map. */
const wantWords=s=>[s.c.raw?s.c.text:"",...ideasOf(s.c).map(t=>t.w[0]||bare(t.m[0]||"")),...(s.c.place&&s.c.place.r?[s.c.place.c]:[]),...(s.c.raw?[]:s.c.topic.filter(soft).map(t=>t.w[0])),s.r&&!s.r.y&&s.r.w[0],s.k&&!s.k.y&&s.k.w[0]].filter(Boolean).join(" ").slice(0,300);
const EXTRA={
 pmc:{name:"PubMed Central",async papers(s,n){ // the main idea must be in the title or summary; everything else may be anywhere in the paper
   if(s.c.raw)return [];const y=years(s.c,[s.r,s.k]),at=placeItem(s.c.place),all=[...ideasOf(s.c),s.r,s.k].filter(x=>x&&!x.y).map(x=>x.w.length?x:{...x,w:x.m.map(bare)}).filter(x=>x.w.length);if(!all.length||y&&y[0]>y[1])return [];
   const q=all.map((x,i)=>LANG[i&&x.l!==(at||{}).l?"pmcbody":"pmc"](forms(x.w).slice(0,24))+(x.a&&x.a.length?" AND "+LANG.pmc(x.a):"")).join(" AND ")+(y?" AND "+YEARQ.pmc(y[0],y[1]):"");
   const es=(await ncbi("esearch.fcgi",{db:"pmc",term:q,retmax:Math.min(n,200),sort:s.sort==="new"?"pub date":"relevance"})).esearchresult||{},ids=es.idlist||[];s.pmcQ=q;if(!ids.length)return [];
   const m=await summaries("pmc",ids),id=(a,k)=>((a.articleids||[]).find(x=>x.idtype===k)||{}).value||"";
   return withTotal(es.count,ids.map(i=>m[i]).filter(a=>a&&a.title).map(a=>{const c="PMC"+a.uid,u=`https://pmc.ncbi.nlm.nih.gov/articles/${c}/`,pm=id(a,"pmid");return {title:strip(a.title),authors:(a.authors||[]).map(x=>x.name),journal:a.fulljournalname||a.source,year:+(a.pubdate||a.epubdate||"").slice(0,4)||null,doi:doi(id(a,"doi")),pmid:/^[1-9]\d*$/.test(pm)?pm:"",pmcid:c,free:u,url:u};}));}},
 books:{name:"NCBI Bookshelf",async papers(s){ // book chapters and reports with the main idea in the title
   if(s.c.raw)return [];const y=years(s.c,[s.r,s.k]),all=[...ideasOf(s.c),s.r,s.k].filter(x=>x&&!x.y&&x.w.length);if(!all.length)return [];
   const q=all.map((x,i)=>`(${forms(x.w).slice(0,14).map(w=>`"${clean(w)}"${i?"":"[title]"}`).join(" OR ")})`).join(" AND ")+(y?` AND ${y[0]}:${y[1]}[pdat]`:"");s.booksQ=q;
   const es=(await ncbi("esearch.fcgi",{db:"books",term:q,retmax:40},.5)).esearchresult||{},ids=es.idlist||[];if(!ids.length)return [];const m=await summaries("books",ids);
   return ids.map(i=>m[i]).filter(a=>a&&a.title&&/^(chapter|book|section)$/.test(a.rtype)).slice(0,15).map(a=>{const b=/type="book"[^>]*><Title>([^<]+)</.exec(String(a.bookinfo||"").replace(/\\"/g,'"')),u="https://www.ncbi.nlm.nih.gov/books/"+(a.rid||a.accessionid)+"/";return {title:strip(a.title),authors:[],journal:"NCBI Bookshelf"+(b?": "+strip(b[1]):""),year:+String(a.pubdate||"").slice(0,4)||null,doi:"",pmid:"",book:true,free:u,url:u};});}},
 crossref:{name:"the publishers",async papers(s,n,home){const y=years(s.c,[s.r,s.k]),pre=home?[(HOMES.find(h=>h.name===home)||{p:[""]}).p[0]]:CRPRE;if(home&&(!pre[0]||DATACITE.has(pre[0])))return [];
   const j=await getJSON("crossref",350,"https://api.crossref.org/works?"+new URLSearchParams({"query.bibliographic":wantWords(s),rows:Math.min(home?n*2:n,300),select:"title,DOI,author,container-title,issued,abstract,is-referenced-by-count,publisher",filter:"type:journal-article,type:posted-content,"+pre.map(p=>"prefix:"+p).join(",")+(y?`,from-pub-date:${y[0]},until-pub-date:${y[1]}`:""),...(s.sort==="new"?{}:{})}));
   return ((j.message||{}).items||[]).map(x=>({title:strip((x.title||[])[0]),authors:(x.author||[]).map(a=>[a.family,(a.given||"").split(/[\s.]+/).map(g=>g[0]||"").join("")].filter(Boolean).join(" ")||a.name).filter(Boolean),journal:strip((x["container-title"]||[])[0]),year:(((x.issued||{})["date-parts"]||[])[0]||[])[0]||null,doi:doi(x.DOI),cited:x["is-referenced-by-count"],abstract:strip(x.abstract),publisher:x.publisher||"",url:"https://doi.org/"+x.DOI}));}},
 datacite:{name:"arXiv and Zenodo",async papers(s,n){if(s.c.raw)return [];const y=years(s.c,[s.r,s.k]),all=[...ideasOf(s.c),s.r,s.k].filter(x=>x&&!x.y&&x.w.length);if(!all.length)return [];
   const q=all.map(x=>{const w=q2(x.w.slice(0,8));return `(titles.title:(${w}) OR descriptions.description:(${w}))`;}).join(" AND ")+(y?` AND publicationYear:[${y[0]} TO ${y[1]}]`:"");
   const j=await getJSON("datacite",300,"https://api.datacite.org/dois?"+new URLSearchParams({query:q,"client-id":"arxiv.content,cern.zenodo","resource-type-id":"text,preprint,journal-article","page[size]":Math.min(n,100)}));
   return (j.data||[]).map(d=>{const a=d.attributes||{};return {title:strip(((a.titles||[])[0]||{}).title),authors:(a.creators||[]).map(c=>c.name||"").filter(Boolean),journal:a.publisher&&a.publisher.name||a.publisher||"",year:+a.publicationYear||null,doi:doi(a.doi),abstract:strip(((a.descriptions||[]).find(x=>x.descriptionType==="Abstract")||{}).description),free:"https://doi.org/"+a.doi,url:"https://doi.org/"+a.doi};});}}
};
const dbName=d=>(DB[d]||EXTRA[d]||{name:"Paperguide"}).name;
/* PubMed's own list comes without summaries, so they are fetched from Europe PMC in one go. */
const summaryOf=new Map();
async function addSummaries(list){
  const put=p=>{const e=summaryOf.get(p.pmid);if(e){p.abstract=p.abstract||e.abstract;p.free=p.free||e.free;if(p.cited==null)p.cited=e.cited;p.kw=p.kw||e.kw;p.main=p.main||e.main;p.retracted=p.retracted||e.retracted;}};
  list.forEach(p=>p.pmid&&put(p));
  const need=[...new Set(list.filter(p=>p.pmid&&!p.abstract&&!summaryOf.has(p.pmid)).map(p=>p.pmid))],jobs=[];
  for(let i=0;i<need.length;i+=80){const ids=need.slice(i,i+80);jobs.push(getJSON("epmc",130,DB.epmc.url(`SRC:MED AND (${ids.map(x=>"EXT_ID:"+x).join(" OR ")})`,{pageSize:100,resultType:"core"})).then(j=>{((j.resultList||{}).result||[]).forEach(r=>summaryOf.set(r.pmid,epmcPaper(r)));}).catch(()=>{}));}
  await Promise.all(jobs);list.forEach(p=>p.pmid&&put(p));
}
const UNREVIEWED=/preprint|^Zenodo/i;
/* Does the title or summary really mention each thing asked for? */
const rxs=new Map();
function names(t,w){let r=rxs.get(w);if(!r){r=new RegExp("(^|[^\\p{L}\\p{N}])"+w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/[\s-]+/g,"[\\s\\-\u2010-\u2015]+")+"s?($|[^\\p{L}\\p{N}])","u");rxs.set(w,r);}return r.test(t);}
const said=(x,t)=>(x.w.some(w=>names(t,w))||(x.near||[]).some(w=>nearby(t,w)))&&(!x.a||!x.a.length||x.a.some(w=>names(t,w)));
/* Which countries does a text name, and how often? "Pakistani" counts as Pakistan. */
const DEMONYMS="Afghan:Afghanistan,Algerian:Algeria,Angolan:Angola,Argentine:Argentina,Argentinian:Argentina,Armenian:Armenia,Australian:Australia,Austrian:Austria,Bahraini:Bahrain,Bangladeshi:Bangladesh,Belgian:Belgium,Bhutanese:Bhutan,Bolivian:Bolivia,Brazilian:Brazil,British:United Kingdom,Bulgarian:Bulgaria,Burmese:Myanmar,Cambodian:Cambodia,Cameroonian:Cameroon,Canadian:Canada,Chilean:Chile,Chinese:China,Colombian:Colombia,Congolese:DR Congo,Croatian:Croatia,Cuban:Cuba,Czech:Czech Republic,Danish:Denmark,Dutch:Netherlands,Ecuadorian:Ecuador,Egyptian:Egypt,Emirati:United Arab Emirates,Eritrean:Eritrea,Estonian:Estonia,Ethiopian:Ethiopia,Fijian:Fiji,Filipino:Philippines,Finnish:Finland,French:France,Gambian:Gambia,German:Germany,Ghanaian:Ghana,Greek:Greece,Guatemalan:Guatemala,Haitian:Haiti,Honduran:Honduras,Hungarian:Hungary,Icelandic:Iceland,Indian:India,Indonesian:Indonesia,Iranian:Iran,Iraqi:Iraq,Irish:Ireland,Israeli:Israel,Italian:Italy,Ivorian:Ivory Coast,Jamaican:Jamaica,Japanese:Japan,Jordanian:Jordan,Kazakh:Kazakhstan,Kenyan:Kenya,Korean:South Korea,Kuwaiti:Kuwait,Lebanese:Lebanon,Liberian:Liberia,Libyan:Libya,Lithuanian:Lithuania,Malawian:Malawi,Malaysian:Malaysia,Maldivian:Maldives,Malian:Mali,Mexican:Mexico,Mongolian:Mongolia,Moroccan:Morocco,Mozambican:Mozambique,Namibian:Namibia,Nepalese:Nepal,Nepali:Nepal,New Zealander:New Zealand,Nigerian:Nigeria,Norwegian:Norway,Omani:Oman,Pakistani:Pakistan,Palestinian:Palestine,Peruvian:Peru,Portuguese:Portugal,Qatari:Qatar,Romanian:Romania,Russian:Russia,Rwandan:Rwanda,Saudi:Saudi Arabia,Senegalese:Senegal,Serbian:Serbia,Sierra Leonean:Sierra Leone,Singaporean:Singapore,Slovak:Slovakia,Slovenian:Slovenia,Somali:Somalia,South African:South Africa,Spanish:Spain,Sri Lankan:Sri Lanka,Sudanese:Sudan,Swedish:Sweden,Swiss:Switzerland,Syrian:Syria,Taiwanese:Taiwan,Tanzanian:Tanzania,Thai:Thailand,Tunisian:Tunisia,Turkish:Turkey,Ugandan:Uganda,Ukrainian:Ukraine,Uzbek:Uzbekistan,Venezuelan:Venezuela,Vietnamese:Vietnam,Yemeni:Yemen,Zambian:Zambia,Zimbabwean:Zimbabwe,USA:United States,England:United Kingdom,Scotland:United Kingdom,Wales:United Kingdom,Türkiye:Turkey".split(",").map(x=>x.split(":"));
const NAMED=new Map(),plainWord=w=>w.toLowerCase().replace(/[\s\u2010-\u2015-]+/g," ");
COUNTRIES.forEach(c=>c.w.concat(c.l).forEach(w=>{if(w.length>3)NAMED.set(plainWord(w),c.l);}));DEMONYMS.forEach(([w,c])=>{if(COUNTRY.has(c)&&!NAMED.has(plainWord(w)))NAMED.set(plainWord(w),c);});
const NAMED_RX=new RegExp("(?<![\\p{L}\\p{N}])("+[...NAMED.keys()].sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/ /g,"[\\s\\u2010-\\u2015-]+")).join("|")+")s?(?![\\p{L}\\p{N}])(?!\\s+encephalitis)","giu");
function countriesIn(t){const n=new Map();for(const m of t.matchAll(NAMED_RX)){const c=NAMED.get(plainWord(m[1]));if(c)n.set(c,(n.get(c)||0)+1);}return n;}
/* British, American and other studies often compare families "of Pakistani origin". Those are not studies of Pakistan. */
const ABROAD=/\b(bradford|london|birmingham|manchester|leicester|glasgow|leeds|luton|england|scotland|wales|nhs|new york|california|toronto|oslo|copenhagen|amsterdam|sydney|melbourne)\b/i,ORIGIN=/\b(ethnic\w*|multi-?ethnic|heritage|descent|ancestry|immigrants?|migrants?|diaspora|[a-z]+[- ]born|origin|british|white|caucasians?|minorit\w+)\b/i;
const FROM_THERE="\\b(?:(?:im|e)?migrants?|immigrant (?:women|men|families|patients)|diaspora|expatriates?|first-generation \\w+)\\s+(?:living \\w+ \\w+ )?from\\s+(?:the )?",fromRx=new Map(); // "immigrants from Pakistan" live somewhere else
const livesAbroad=(country,T)=>{let r=fromRx.get(country.l);if(!r){r=new RegExp(FROM_THERE+"(?:"+[country.l,...country.w].map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")\\b","i");fromRx.set(country.l,r);}return r.test(T);};
/* Is the paper about this country, or does it only mention it? Judged from the title first, then from the summary. */
function about(country,T,A){
  if(livesAbroad(country,T))return false;
  if(country.l!=="United Kingdom"&&country.l!=="United States"&&!country.w.some(w=>names(T,w))){const all=T+" "+A,noun=country.w.some(w=>names(A,w));if((ABROAD.test(all)||!noun&&ORIGIN.test(all))&&(!noun||ORIGIN.test(all)))return false;}
  const own=t=>{const n=countriesIn(t);if(!n.has(country.l)&&country.w.some(w=>names(t,w)))n.set(country.l,1);return n;},t=own(T);if(t.has(country.l))return true;
  const a=own(A),mine=a.get(country.l)||0;a.delete(country.l);t.forEach((v,c)=>a.set(c,(a.get(c)||0)+v));const most=Math.max(0,...a.values());
  if(t.size)return mine>most||/\b(refugee|displaced|migrant)/.test(T)&&mine>0&&a.size<2;
  return !mine||!a.size||mine>most||a.size<3&&mine>1;
}
/* How strongly is a paper about one thing that was asked for? 3: the title names it. About 2: the summary returns to it, names it in the aim, or it is a main heading or keyword.
   About 1: one mention in the summary, or only a related word. 0: nothing. */
const counters=new Map();
function counter(w){let r=counters.get(w);if(!r){r=new RegExp("(?<![\\p{L}\\p{N}])"+w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/[\s-]+/g,"[\\s\\-\u2010-\u2015]+")+"s?(?![\\p{L}\\p{N}])","gu");counters.set(w,r);}return r;}
const times=(t,w)=>(t.match(counter(w))||[]).length;
const AIM=/\b(aim|aims|aimed|objective|objectives|purpose|sought|this study|this review|we (investigate|examine|assess|evaluate|explore|estimate|determine|describe|compare|identif|analy)\w*)\b/;
const closeWords=x=>{const lo=x.loose||[];return x.w.filter((w,i)=>!i||!lo.includes(w));}; // the word that was typed always counts in full
function strength(x,T,A,p){
  const lo=x.loose||[],w=closeWords(x),near=x.near||[];if(w.some(y=>names(T,y))||near.some(y=>nearby(T,y)))return 3;
  let n=w.reduce((a,y)=>a+times(A,y),0);if(!n&&near.some(y=>nearby(A,y)))n=1;
  let s=n>2?2.4:n===2?2:n?1.2:0;
  if(n&&A.split(/(?<=[.?!:])\s+/).some(q=>AIM.test(q)&&w.some(y=>names(q,y))))s=Math.max(s,2.2);
  if(p.kw&&w.some(y=>names(p.kw.toLowerCase(),y))||(p.main||[]).some(h=>x.m.includes(h)))s=Math.max(s,2);
  if(s<1.6&&lo.some(y=>names(T,y)))return 1.6;
  if(s<1){const l=lo.reduce((a,y)=>a+times(A,y),0);s=Math.max(s,l>1?1:l?.6:0);}return s;}
/* A title is one statement, so words in it always belong together. In a summary, "maternal" beside "nutrition" says more than each of them in a different sentence. */
function besides(t,a,b){const at=x=>closeWords(x).flatMap(w=>[...t.matchAll(counter(w))].map(m=>[m.index,m.index+m[0].length])),y=at(b);
  return at(a).some(p=>y.some(q=>{const d=Math.max(p[0]-q[1],q[0]-p[1]);return d>=0&&d<=40&&!/[.;]\s/.test(t.slice(Math.min(p[1],q[1]),Math.max(p[0],q[0])));}));}
const STRONG=1.8; // every part of the topic, and the place, must be at least this strong, and the parts must be named together somewhere
function match(s,p,needs,at,T,A){
  const l=needs.map(x=>strength(x,T,A,p));
  if(at){const c=COUNTRY.get(s.c.place.c),own=s.c.place.r?0:countriesIn(A).get(c.l)||0;l.push(said(at,T)||!s.c.place.r&&countriesIn(T).has(c.l)?3:Math.min(2.4,1+.5*(own+at.w.reduce((a,w)=>a+(w===c.l?0:times(A,w)),0))));}
  if(!l.length)return;const v=l.map(x=>x||.8),low=Math.min(...v);let z=.6*low+.4*v.reduce((a,b)=>a+b,0)/v.length+Math.min(.2,p.src.length*.04);
  const k=needs.length,by=[0,0];for(let i=1;i<k;i++){by[0]+=l[i-1]===3&&l[i]===3;by[1]+=besides(A,needs[i-1],needs[i]);}
  if(k>1)z+=(.6*by[0]+.3*by[1])/(k-1);if(needs.some(x=>x.w[0]&&names(T,x.w[0])))z+=.15*needs.filter(x=>x.w[0]&&names(T,x.w[0])).length/k;z+=.15*needs.filter(x=>(p.main||[]).some(h=>x.m.includes(h))).length/Math.max(1,k);
  p.strong=low>=STRONG&&(k<2||by[0]+by[1]>0||l.slice(0,k).every(x=>x===3));
  p.score=z+Math.min(.05,p.score*.05);
}
function rate(s,p){
  const at=placeItem(s.c.place),needs=[...ideasOf(s.c).filter(x=>x!==at),s.r,s.k].filter(x=>x&&!x.y&&x.w.length),T=p.title.toLowerCase(),A=(p.abstract||"").toLowerCase(),all=T+" . "+A;
  let miss=0,core=true;p.kw=p.kw||"";const kws=p.kw.toLowerCase();
  needs.forEach(x=>{if(!said(x,T)&&!(A&&said(x,all))&&!(kws&&said(x,kws))){miss++;if(x!==s.k)core=false;}});
  /* Three ways a paper can qualify: its title and summary mention everything; or PubMed matched it, where a librarian filed it under what the words don't say;
     or it has no summary to read, a database matched the whole search, and the title itself names all but one of the things asked for. */
  const exact=p.src.some(d=>!["crossref","paperguide","pmc","books","aff"].includes(d)),first=needs[0],inTitle=needs.filter(x=>said(x,T)).length;
  p.filed=!!A&&miss===1&&needs.length>1&&inTitle>0&&p.src.includes("pubmed");
  p.bare=!A&&miss>0&&exact&&(s.c.raw?true:inTitle>0&&miss<=1);
  p.fit=!needs.length||!miss||p.filed||p.bare;p.core=core;p.home=p.book?"NCBI Bookshelf":homeOf(p);
  p.inside=!p.fit&&p.src.includes("pmc")&&(!first||first.w.some(w=>names(T,w)||A&&names(A,w)));
  p.where="";
  if(at){ // PubMed is trusted on the place: it matched the words, or its librarians indexed the paper under that country
    const country=COUNTRY.get(s.c.place.c),there=said(at,all)||!s.c.place.r&&countriesIn(all).has(country.l)||p.src.includes("pubmed")&&!(p.src.length===1&&p.src[0]==="aff");
    if(!there){p.where=p.src.includes("aff")?"team":"no";p.fit=p.where==="team"&&p.fit;p.inside=false;if(p.where==="no")p.core=false;}
    else if(!about(country,T,A)){p.where="abroad";p.away=p.fit;p.fit=false;}
  }
  match(s,p,needs,at,T,A);
  if(!s.c.raw)s.c.topic.forEach(x=>{if(soft(x)&&said(x,all)){p.score+=.25;p.also=true;}});
  p.retracted=p.retracted||/^\W*(retracted|withdrawn)\b/i.test(p.title)||/^\W*retracted(?=\W|[A-Z]|$)/.test((p.abstract||"").replace(/^R/,"r"));if(p.retracted){p.score-=9;p.strong=false;}
  p.unrev=UNREVIEWED.test(p.home);if(p.unrev)p.score*=.75; // journals first, then preprints and uploads
}
/* Papers by researchers based in the country that don't say where the study was done. Kept apart from the rest. */
async function teamPapers(s,n){
  const c=s.c.place.c,here=clause("pubmed",COUNTRY.get(c)),q=build("pubmed",{...s.c,place:null},s.r,s.k);if(!q)return [];
  const l=await DB.pubmed.papers({q:`${q.q} AND "${clean(HEADING[c]||c)}"[ad] NOT ${here}`},n,s.sort);return l;
}
async function trialsFor(c,r,k){
  const o=build("trials",c,r,k);if(!o)return null;
  const j=await getJSON("trials",200,"https://clinicaltrials.gov/api/v2/studies?"+new URLSearchParams({"query.term":o.q,countTotal:"true",pageSize:5,fields:"NCTId|BriefTitle|OverallStatus|StartDate|LeadSponsorName"}));
  return {n:j.totalCount||0,link:"https://clinicaltrials.gov/search?term="+enc(o.q),list:(j.studies||[]).map(s=>{const p=s.protocolSection||{};return {id:(p.identificationModule||{}).nctId,title:(p.identificationModule||{}).briefTitle,status:((p.statusModule||{}).overallStatus||"").toLowerCase().replace(/_/g," "),start:(((p.statusModule||{}).startDateStruct)||{}).date||"",by:(((p.sponsorCollaboratorsModule||{}).leadSponsor)||{}).name||""};})};
}
/* Same paper from several databases -> one entry. Papers ranked high by more databases come first. */
const NOT_A_PAPER=/^(new )?(highlights?|editorial board|issue information|table of contents|contents|front matter|back matter|cover( image)?|index|in this issue|masthead|calendar|erratum|corrigendum|announcements?|news|abstracts?|poster (session|abstracts?)|(author|subject) index)\.?$/i;
/* Notices about another paper. A paper that was itself retracted stays in the list, last and labelled. */
const NOTICE=/^\W*(retraction( note| notice)?|(author |publisher )?correction( to)?|corrigendum( to)?|erratum( to)?|expression of concern|withdrawal|comment on|reply to|response to comments?( on)?)\s*[:“”"'‘]|[-–—:.(\[]\s*(corrigendum|erratum|correction|retraction notice)\W*$/i;
function mergePapers(lists){
  const byKey=new Map(),out=[];
  lists.forEach(({db,list})=>list.forEach((p,i)=>{
    if(!p.title||NOT_A_PAPER.test(p.title.trim())||NOTICE.test(p.title))return;
    const tk="t:"+p.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"").slice(0,120),ks=[p.doi&&"d:"+p.doi,p.pmid&&"p:"+p.pmid,tk].filter(Boolean);
    let e=ks.map(k=>byKey.get(k)).find(Boolean);
    if(!e){e={...p,src:[],score:0};out.push(e);}
    else for(const f of["doi","pmid","pmcid","publisher","abstract","free","journal","year","url","kw","main","retracted"])if(!e[f]&&p[f])e[f]=p[f];
    if(p.cited!=null)e.cited=Math.max(e.cited||0,p.cited);
    if((p.authors||[]).length&&!(e.authors||[]).length)e.authors=p.authors;
    if(!e.src.includes(db)){e.src.push(db);e.score+=1/(8+i);}
    ks.forEach(k=>byKey.set(k,e));
  }));
  return out;
}

/* ================= 4. What counts as a gap ================= */
const SHARE=.75; // a gap holds at most 75% of the papers expected
const FEW=5;     // fewer than 5 expected is too little to judge (the usual limit for a chi-square test)
const NATURAL=.25; // countries differ by about this much anyway (measured on 30 topics), so a shortfall must be bigger than chance and this together
const SURE=.01, MAYBE=.1; // how unusual a count must be for a clear gap, and for a possible one
const expect=(d,i,j)=>d&&d.T>0&&d.R[i]!=null&&d.C[j]!=null?d.R[i]*d.C[j]/d.T:null;
const zscore=(o,e)=>(o-e)/Math.sqrt(Math.max(e,.5)+(NATURAL*e)**2);
/* The chance of finding this many papers or fewer when e are expected: a negative binomial, which is a Poisson that allows for natural differences. */
function chance(o,e){if(e>400){const z=(o+.5-e)/Math.sqrt(e+(NATURAL*e)**2),t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2)*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-d:d;}
  const k=1/NATURAL**2,q=e/(k+e);let t=Math.pow(k/(k+e),k),a=t;for(let i=1;i<=o;i++){t*=(k+i-1)/i*q;a+=t;}return Math.min(1,a);}
function judge(o,e){
  if(typeof o!=="number"||e==null)return null;
  if(o>=5&&o>=1.25*e&&1-chance(o-1,Math.max(e,.01))<=SURE)return "lots";
  if(e<FEW)return "tiny";
  return o<=SHARE*e&&chance(o,e)<=SURE?"gap":"ok";
}
const median=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length?(s.length%2?s[m]:(s[m-1]+s[m])/2):null;};
/* Every database that can judge gets a vote. At least two must be able to, and more than half must agree. */
function cell(run,i,j,only){
  const dbs=(only?[only]:Object.keys(run.res)),rows=[];
  dbs.forEach(id=>{const d=run.res[id],o=d&&d.O[i]?d.O[i][j]:null,e=expect(d,i,j);if(typeof o==="number"&&e!=null)rows.push({id,o,e,z:zscore(o,e),p:chance(o,e),v:judge(o,e)});});
  if(!rows.length)return {v:null,rows};
  const vote=rows.filter(x=>x.v!=="tiny"),n=vote.length,g=vote.filter(x=>x.v==="gap").length,l=vote.filter(x=>x.v==="lots").length;
  const ratio=median((n?vote:rows).map(x=>x.o/Math.max(x.e,.01))),z=median((n?vote:rows).map(x=>x.z)),mid=f=>n?median(vote.map(f)):0;
  let v=!n||(rows.length>1&&n<2)?"tiny":g>n/2?"gap":l>n/2?"lots":g>=n/2||(g&&l)?"mixed":"ok";
  if(v==="gap"&&ratio<=.5)v="big";
  const maybe=(v==="ok"||v==="mixed"&&!l)&&n>=Math.min(2,rows.length)&&ratio<=SHARE&&mid(x=>x.p)<=MAYBE; // fewer than expected, but it could still be chance
  if(v==="tiny"&&rows.every(x=>x.o===0))v="none";
  // Counts are never added up, because the same paper is often in several databases. The one shown is the middle database, which is the one the verdict rests on.
  const most=(a,b)=>b.o-a.o||b.e-a.e,mids=[...vote].sort((a,b)=>a.o/a.e-b.o/b.e),h=mids.length>>1,top=n?(n%2?mids[h]:[mids[h-1],mids[h]].sort((a,b)=>b.e-a.e)[0]):[...rows].sort(most)[0];
  return {v:maybe?"maybe":v,rows,n,top,agree:v==="gap"||v==="big"?g:v==="lots"?l:null,ratio,z,min:Math.min(...rows.map(x=>x.o)),max:Math.max(...rows.map(x=>x.o)),emin:Math.min(...rows.map(x=>x.e)),emax:Math.max(...rows.map(x=>x.e))};
}
