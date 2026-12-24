/* ================= 5. Understanding a topic typed in plain words ================= */
const copyOf=o=>JSON.parse(JSON.stringify(o));
let conn=null; // set when the page runs inside an AI assistant and reaches PubMed through it
const counts=new Map(); // counts made on this visit, so nothing is asked twice
const findItem=l=>{const at=/^(.+), (.+)$/.exec(l);if(at&&COUNTRY.has(at[2])&&regionsOf(at[2]).includes(at[1]))return placeItem({c:at[2],r:at[1]});for(const g of GROUPS){const x=g.items.find(i=>i.l===l)||g.sets.flatMap(s=>s[1]).find(i=>i.l===l);if(x)return x;}return null;};
const NAMES=a=>new Set(a.map(x=>x.l)),PLACE=NAMES([...PAKISTAN,...COUNTRIES,...CITIES]);
const isPlace=x=>PLACE.has(x.l)||/, /.test(x.l)&&COUNTRY.has(x.l.split(", ").pop());
const DICT=new Map();
const subjects=GROUPS.filter(g=>g.id!=="years"&&g.id!=="design").flatMap(g=>g.items);
subjects.forEach(i=>DICT.has(i.l.toLowerCase())||DICT.set(i.l.toLowerCase(),i)); // names first, so "Lahore" means the city and not its province
LAY.forEach(i=>DICT.has(i.l)||DICT.set(i.l,i)); // "nurses" means nurses, not every health worker
subjects.forEach(i=>(i.key||i.w).forEach(w=>[w,w+"s",w.replace(/([^s])s$/,"$1")].forEach(k=>DICT.has(k.toLowerCase())||DICT.set(k.toLowerCase(),i))));
LAY.forEach(i=>[i.l,...(i.key||i.w)].forEach(w=>[w,w+"s"].forEach(k=>DICT.has(k.toLowerCase())||DICT.set(k.toLowerCase(),i))));
const KIDS={l:"children",w:["children","child","infants","paediatric","pediatric"],m:["Child","Infant"],p:[],a:[]};
const WHO=NAMES([...PEOPLE,KIDS]);
Object.entries({"mental health":EXAMPLES[0].c[0],"kids":"School-age children","teens":"Adolescents","teenage":"Adolescents","vaccines":"Vaccination","immunizations":"Vaccination","pollution":"Air pollution","dirty air":"Air pollution","breathing problems":"Respiratory disease","lung diseases":"Respiratory disease","respiratory diseases":"Respiratory disease","respiratory illnesses":"Respiratory disease","amr":"Antibiotic resistance","ncd":"Long-term illness","ncds":"Long-term illness","chronic diseases":"Long-term illness","maternal mortality":"Maternal deaths","heat":"Extreme heat","heat stress":"Extreme heat","tb":"Tuberculosis","mothers":"New mothers","elderly people":"Older adults","diabetics":"Diabetes","uk":"United Kingdom","usa":"United States","school":"School programmes","schools":"School programmes","students":"University students","nutrition":EXAMPLES[5].c[0],"maternal nutrition":EXAMPLES[5].c[0],"childhood":KIDS,"children":KIDS,"child":KIDS,"child health":KIDS,"children's health":KIDS,"childrens health":KIDS,"babies":"Newborns"}).forEach(([k,v])=>DICT.set(k,typeof v==="string"?findItem(v):v));
const FILLER=/^(the|a|an|of|to|its|their|about|what|which|how|why|when|where|does|do|did|is|are|was|were|can|could|we|i|my|me|by|at|as|or|this|that|there|paper|papers|article|articles|literature|review|reviews|evidence|regarding|related|towards|toward|latest|recent|new|research|studies|study|effect|effects|impact|impacts|role|influence|association|associations|relationship|relationships|link|links|prevalence|burden|risk|risks|factors|factor|determinants|causes|between|people|patients|population|populations|issues|problems|living|who|have|using|use|access|status|level|levels|outcomes|outcome)$/;
const NOT_A_TERM=/^(sugar|periods|heat|water|waste|school|schools|medicines|pollution|climate|uk|usa|us|flu|tb|mothers|babies|kids|toilets|exercise|migration|gaming|early career|child|children|students)$/;
/* Words for where a study took place, or what was done about a problem, narrow a topic too much ("tobacco control", "poultry farms").
   Papers that have them come first, but they aren't required. */
const SETTING=/^(outbreaks?|epidemics?|control|management|programmes?|programs?|initiatives?|situation|scenario|community|communities|farms?|farming|settings?|area|areas|regions?|sites?|villages?|households?|fields?|markets?|districts?|cities|towns?|countries|sector|sectors)$/i;
const idea=(l,w,m,a)=>({l,w,m:m||[],p:[],a:a||[]});
function understand(text){
  const ex=EXAMPLES.find(e=>e.t.toLowerCase()===text.trim().toLowerCase());if(ex)return {ideas:copyOf(ex.c),unknown:[],parts:[]};
  const ideas=[],unknown=[],parts=[];
  const add=(it,u)=>{if(ideas.some(x=>x.w.join()===it.w.join()))return;ideas.push(it);if(u)unknown.push(it);};
  text.toLowerCase().replace(/[^\p{L}\p{N}\s,&+./'-]/gu," ").split(/\s*(?:,|&|\+|\band\b|\bin\b|\bamong\b|\bamongst\b|\bon\b|\bduring\b|\bfor\b|\bwith\b|\bfrom\b|\bvs\b|\bversus\b)\s*/).forEach(part=>{
    const t=part.split(/\s+/).filter(Boolean);let i=0,rest=[],hits=0;const from=ideas.length;
    const flush=()=>{while(rest.length&&FILLER.test(rest[0]))rest.shift();while(rest.length&&FILLER.test(rest[rest.length-1]))rest.pop();if(rest.length)add(idea(rest.join(" "),[rest.join(" ")]),true);rest=[];};
    while(i<t.length){let hit=null,n=0;for(n=Math.min(5,t.length-i);n>0;n--){hit=DICT.get(t.slice(i,i+n).join(" "));if(hit)break;}
      if(hit){flush();const typed=t.slice(i,i+n).join(" "),it=copyOf({...hit,l:hit.l||typed}),at=it.w.findIndex(w=>w.toLowerCase()===typed||w.toLowerCase()+"s"===typed||w.toLowerCase()===typed+"s");delete it.key;
        // the word as typed is always searched for, and shown first, unless it means something else in papers ("sugar" for diabetes)
        if(at>0)it.w.unshift(...it.w.splice(at,1));else if(at<0&&!NOT_A_TERM.test(typed)&&!isPlace(it))it.w.unshift(typed);add(it);hits++;i+=n;}else rest.push(t[i++]);}
    flush();
    const p=[...t];while(p.length&&FILLER.test(p[0]))p.shift();while(p.length&&FILLER.test(p[p.length-1]))p.pop();
    const mine=ideas.slice(from);if(mine.length)parts.push({ideas:mine,whole:p.length>1&&p.length<7&&!(hits&&DICT.has(p.join(" ")))?p.join(" "):""});
  });
  // "sugar" is everyday speech for diabetes, except beside teeth, food or weight
  const sweet=ideas.findIndex(x=>x.w[0]==="diabetes"&&/\bsugar\b/i.test(text)&&!/diabet/i.test(text));
  if(sweet>=0&&/\b(teeth|tooth|dental|caries|oral|cavit\w*|drinks?|beverages?|obes\w*|overweight|weight|diet\w*|food|foods|intake|tax|consumption)\b/i.test(text)){const x=ideas[sweet],y=copyOf({...DICT.get("dietary sugar"),key:undefined});ideas[sweet]=y;parts.forEach(p=>{p.ideas=p.ideas.map(i=>i===x?y:i);});}
  // a bare "health" adds nothing once there is a real subject
  const strong=ideas.filter(x=>!/^(public |global )?health$/.test(x.w[0]));
  return {ideas:strong.length?strong:ideas,unknown:unknown.filter(u=>strong.length?strong.includes(u):true),parts};
}
/* Look a phrase up in the US National Library of Medicine's subject headings (MeSH): its official name, other names, and the narrower subjects under it. */
const meshCache=new Map(),meshSeen=store.get("mesh2",{}),plainTerm=x=>/^[A-Z][a-z]/.test(x)?x.toLowerCase():x;
const wordsOf=(terms,most)=>[...new Set(terms.filter(x=>!x.includes(",")&&x.split(" ").length<=(most||4)).map(plainTerm))];
/* The words of narrower subjects that are safe to look for on their own: not too short, and not so general that they'd bring in anything. */
const GENERAL=/^(disease|diseases|syndrome|infection|infections|virus|viruses|animals|humans|persons|methods|other|general|acute disease|water|air|food|light|time|work|behavior|attitude|health|care|adult|child|infant|aged|female|male|pain|death|risk|history|science|surgery|therapy|family|parents|schools?|cities|economics|education|research|theory|program|programs)$/i;
const narrowWord=x=>!/[,()\d/]/.test(x)&&x.length>3&&x.split(" ").length<=3&&!GENERAL.test(x)&&!/\b(and|or|as|of|in|by|other|specific)\b/i.test(x);
async function meshRecords(ids){const m=(await ncbi("esummary.fcgi",{db:"mesh",id:ids.join(",")})).result||{};return ids.map(i=>m[i]).filter(Boolean);}
/* "[mesh]" matches a heading, or one of its other names, exactly, so one request can ask about many phrases. */
const formsOf=k=>[...new Set([k,k+"s",k.replace(/([^s])s$/,"$1"),k.replace(/ies$/,"y"),k.replace(/([^aeiou])y$/,"$1ies")])];
async function meshAsk(names){
  const ids=((await ncbi("esearch.fcgi",{db:"mesh",term:names.map(n=>`"${clean(n)}"[mesh]`).join(" OR "),retmax:100})).esearchresult||{}).idlist||[];
  return ids.length?(await meshRecords(ids)).filter(r=>/^68/.test(r.uid)&&(r.ds_meshterms||[]).length):[];
}
const pickRecord=(l,names)=>{for(const n of names){const r=l.find(r=>r.ds_meshterms[0].toLowerCase()===n)||l.find(r=>r.ds_meshterms.some(t=>t.toLowerCase()===n));if(r)return r;}return null;};
const meshFind=async names=>pickRecord(await meshAsk(names),names);
const nameCard=(r,k)=>({heading:r.ds_meshterms[0],words:wordsOf(r.ds_meshterms).filter(x=>x!==k).slice(0,12),uid:r.uid});
function keepCard(k,v,deep){const kept={t:Date.now(),v,deep:!!deep};meshCache.set(k,kept);const ks=Object.keys(meshSeen);if(ks.length>400)ks.slice(0,200).forEach(x=>delete meshSeen[x]);meshSeen[k]=kept;}
const known=k=>meshCache.get(k)||(meshSeen[k]&&Date.now()-meshSeen[k].t<9e9?meshSeen[k]:null);
/* Every phrase of up to four words in the parts we don't know, asked about in one go. */
async function askAll(u){
  if(conn)return;const l=new Set();
  (u.parts.length?u.parts:[{ideas:u.ideas,whole:""}]).forEach(p=>[p.whole,...p.ideas.filter(i=>u.unknown.includes(i)).map(i=>i.w[0])].filter(Boolean).forEach(t=>{const w=t.toLowerCase().split(" ");
    for(let n=Math.min(4,w.length);n>0;n--)for(let i=0;i+n<=w.length;i++){const s=w.slice(i,i+n);if(FILLER.test(s[0])||FILLER.test(s[n-1]))continue;l.add(s.join(" "));}l.add(w.join(" "));}));
  const ask=[...l].filter(k=>!known(k)).slice(0,40);if(ask.length<2)return;
  try{const got=await meshAsk(ask.flatMap(formsOf));ask.forEach(k=>{const r=pickRecord(got,formsOf(k));keepCard(k,r?nameCard(r,k):null,false);});store.set("mesh2",meshSeen);}catch(e){}
}
/* PubMed reads "respiratory disease" as the subject "Respiratory Tract Diseases". This asks it how it reads a phrase. */
async function pubmedReads(k){
  const t=((await ncbi("esearch.fcgi",{db:"pubmed",term:k,retmax:0})).esearchresult||{}).translationset||[];
  const x=t.find(y=>String(y.from).toLowerCase().replace(/"/g,"")===k),m=x&&/"([^"]+)"\[MeSH Terms\]/i.exec(x.to);return m?m[1].toLowerCase():"";
}
async function narrower(r){
  const kids=x=>[...new Set((x.ds_idxlinks||[]).flatMap(l=>l.children||[]).map(String))],a=kids(r).slice(0,60);if(!a.length)return [];
  const one=await meshRecords(a),own=new Set((r.ds_meshterms||[]).map(x=>x.toLowerCase())),out=[],put=(x,n)=>wordsOf((x.ds_meshterms||[]).slice(0,4)).filter(w=>narrowWord(w)&&!own.has(w.toLowerCase())).slice(0,n).forEach(w=>out.push(w));
  one.forEach(x=>put(x,2));const b=[...new Set(one.flatMap(kids))].slice(0,90);if(b.length&&out.length<14)(await meshRecords(b)).forEach(x=>put(x,1));
  return [...new Set(out)].slice(0,18);
}
async function lookup(phrase,deep){
  const k=phrase.toLowerCase().trim(),old=known(k);if(old&&(!deep||old.deep)){meshCache.set(k,old);return old.v;}
  if(conn)return null;
  let out=null;
  try{
    let hit=old&&old.v?(await meshRecords([old.v.uid]))[0]:old?null:await meshFind(formsOf(k));
    if(!hit&&deep){const h=await pubmedReads(k);if(h)hit=await meshFind([h]);}
    if(hit){out=nameCard(hit,k);if(deep)out.under=await narrower(hit);}
  }catch(e){return null;}
  keepCard(k,out,deep);store.set("mesh2",meshSeen);return out;
}
/* A long phrase the headings don't know, such as "quality of dengue care", is split into the parts they do know. */
const VAGUE=/^(quality|care|service|services|management|use|uptake|need|needs|current|new|recent|high|low|health)$/;
async function resolve(it){
  if(await enrich(it))return [it];
  const t=it.w[0].split(" ");if(t.length<2)return [it];
  const parts=[];let rest=[],tries=0;
  const flush=()=>{const r=rest.filter(w=>!FILLER.test(w)&&!VAGUE.test(w));if(r.length)parts.push(idea(r.join(" "),[r.join(" ")]));rest=[];};
  for(let i=0;i<t.length;){let hit=null,n;for(n=Math.min(3,t.length-i);n>0&&tries<14;n--){const s=t.slice(i,i+n);if((n===1&&(FILLER.test(s[0])||VAGUE.test(s[0])))||n===t.length)continue;tries++;const x=idea(s.join(" "),[s.join(" ")]);if(await lookup(x.w[0])){await enrich(x);hit=x;break;}}
    if(hit){flush();parts.push(hit);i+=n;}else rest.push(t[i++]);}
  if(!parts.length&&!t.some(w=>FILLER.test(w)))return [it];
  flush();return parts.length?parts:[it];
}
/* Adds the official heading, its other names and its narrower subjects. "Quick" only asks whether MeSH knows the phrase, and is used while a long phrase is being split. */
async function enrich(it,quick){if(SETTING.test(it.w[0]))return true;const r=await lookup(it.w[0],!quick);if(!r)return false;if(!it.m.includes(r.heading))it.m.push(r.heading);
  const put=(l,n)=>l.slice(0,n).forEach(w=>{if(!it.w.some(x=>x.toLowerCase()===w.toLowerCase()))it.w.push(w);});put(r.words,6);if(!BROAD.has(r.heading))put(r.under||[],18);return true;}
/* "Heat stroke" is one illness, not "heat" and "stroke": a phrase with its own subject heading is kept whole. */
/* "HPV vaccine": every pairing of the words for its parts (papillomavirus, vaccination, immunization…), to be found near each other. */
function pairUp(whole){
  const t=whole.split(" ");if(t.length<2||t.length>3||t.some(x=>FILLER.test(x)||SETTING.test(x)))return [];
  const cut=t.length===2?1:DICT.has(t.slice(1).join(" "))||(known(t.slice(1).join(" "))||{}).v?1:2,side=p=>{const d=DICT.get(p),c=(known(p)||{}).v,l=[p,...(d&&!NOT_A_TERM.test(p)?d.w:c?c.words:[])].filter(x=>x.split(/[\s-]+/).length<=2&&!/[^\p{L}\p{N}\s-]/u.test(x)&&x.length>2);
    const o=[];l.forEach(x=>{const y=x.toLowerCase();if(!o.some(z=>same1(z,y)))o.push(y);});return o.slice(0,5);};
  const a=side(t.slice(0,cut).join(" ")),b=side(t.slice(cut).join(" ")),out=[];
  a.forEach(x=>b.forEach(y=>{if(x===y)return;out.push(x+" "+y);if(!/s$|ing$|ion$/.test(y))out.push(x+" "+y+"s");}));return [...new Set(out)].slice(0,28);
}
async function deepen(u){
  await askAll(u);
  const lost=[],got=await Promise.all((u.parts.length?u.parts:[{ideas:u.ideas,whole:""}]).map(async p=>{
    if(p.whole){const x=idea(p.whole,[p.whole]);if(await lookup(p.whole)){await enrich(x);x.near=pairUp(p.whole);return [x];}
      const w=p.whole.split(" ");let tries=0; // "breast cancer screening": keep the longest part that is a subject of its own
      for(let n=Math.min(3,w.length-1);n>1;n--)for(let i=0;i+n<=w.length&&tries<6;i++){const s=w.slice(i,i+n);if(FILLER.test(s[0])||FILLER.test(s[n-1])||VAGUE.test(s[0]))continue;
        const known=DICT.get(s.join(" "));let y=known&&copyOf({...known,l:known.l||s.join(" ")});if(!y){tries++;const z=idea(s.join(" "),[s.join(" ")]);if(await lookup(z.w[0])){await enrich(z);z.near=pairUp(z.w[0]);y=z;}}
        if(y){const side=async q=>{if(!q.trim())return [];const u2=understand(q),r=await deepen(u2);lost.push(...r.lost);return r.ideas;};return [...await side(w.slice(0,i).join(" ")),y,...await side(w.slice(i+n).join(" "))];}}}
    return (await Promise.all(p.ideas.map(async i=>{if(!u.unknown.includes(i))return [i];const r=await resolve(i);r.forEach(x=>x.m.length||lost.push(x.w[0]));return r;}))).flat();}));
  const all=got.flat().filter((x,n,a)=>a.findIndex(y=>y.w[0]===x.w[0])===n),strong=all.filter(x=>!/^(public |global )?health$/.test(x.w[0]));
  return {ideas:(strong.length?strong:all).slice(0,6),lost};
}
/* "Farms" in "poultry farms" says where, not what. Papers that have the word come first, but it isn't required. */
function placeSettings(l){l.forEach(t=>{if(SETTING.test(t.w[0]))t.ctx=true;});if(l.length&&l.every(t=>t.ctx))l.forEach(t=>delete t.ctx);return l;}
/* The same topic with every phrase taken apart: "adolescent health services" as adolescents and health services. Offered when the whole phrase finds little. */
async function apart(text){const u=understand(text);u.parts.forEach(p=>{p.whole="";});return placeSettings((await deepen(u)).ideas).filter(x=>!PLACE.has(x.l));}
