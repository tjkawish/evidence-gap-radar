/* ================= 6. Counting the angles of one topic ================= */
const HEALTH={l:"health",w:["health","patients","disease"],m:[],p:[],a:[]};
/* The yardstick counts change slowly, so they are kept in this browser for a month. */
const baseSeen=store.get("yard",{}),short32=t=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36);};
function keepBase(k,v){const l=Object.keys(baseSeen);if(l.length>2500)l.slice(0,1200).forEach(x=>delete baseSeen[x]);baseSeen[k]=v;store.set("yard",baseSeen);}
/* Angles that can't apply to who the topic is about: older people for a topic on children, women and men compared for one on pregnancy. */
const ONLY=[
  ["young",/\b(child|children|childhood|kids?|infants?|infancy|bab(y|ies)|newborns?|neonat\w*|toddlers?|preterm|adolescen\w*|teen\w*|youths?|young people|schoolchildren|school-age\w*|under-?\s?fives?|under-?\s?5|p(a)?ediatric\w*|breast-?\s?feeding|stunting|zero-?\s?dose)\b/i,["Older people"]],
  ["old",/\b(elderly|geriatric\w*|older (adults?|people|persons?|patients?|women|men)|old age|ageing|aging|dementia|alzheimer\w*|menopaus\w*)\b/i,["Children and teenagers"]],
  ["birth",/\b(pregnan\w*|maternal|antenatal|prenatal|postnatal|postpartum|perinatal|obstetric\w*|pre-?eclampsia|gestational|childbirth|midwi\w*|caesarean|cesarean|miscarriage)\b/i,["Older people","Women and men compared"]],
  ["one sex",/\b(cervical cancer|cervical screening|ovarian|endometriosis|menstrua\w*|menopaus\w*|polycystic ovar\w*|prostate|erectile)\b/i,["Women and men compared"]]];
function cantApply(c){const on=c.topic.filter(t=>!soft(t)),text=on.map(t=>t.w[0]).join(" ")+" | "+on.map(t=>t.l).join(" | "),is=ONLY.filter(([,re])=>re.test(text)).map(o=>o[0]);
  if(is.includes("young")&&is.includes("old"))return[]; // both were asked for
  return ONLY.filter(o=>is.includes(o[0])).flatMap(o=>o[2]);}
const probesFor=c=>[...PROBES.filter(p=>!cantApply(c).includes(p.l)&&!c.topic.some(t=>!soft(t)&&t.w.some(w=>p.w.some(v=>v.toLowerCase()===w.toLowerCase()||v.toLowerCase()===w.toLowerCase()+"s")))),...c.probes];
const gapCell=(g,j)=>{const x=cell({cfg:g.cfg,res:g.res},0,j,null),l=g.loose&&g.loose[j];if(l&&!l.holds&&(x.v==="big"||x.v==="gap")){x.v="maybe";x.wording=true;}if(x.v==="ok"&&x.ratio<=SHARE&&median(x.rows.map(r=>r.e))<15)x.v="tiny"; // "3 where 6 were expected" is too few to call either way
  const r=rareAll(g,j,x);if(r){x.rare=r;x.v="rare";}return x;};
/* Before anything is called a gap, or a topic "hardly studied", PubMed is searched again in a much looser way.
   If the gap disappears, it was a matter of wording and is only called possible. */
const FEWPAPERS=30, HOLDS=.85;
async function secondLook(g,dbs){
  g.loose={};if(conn||g.c.raw||!dbs.includes("pubmed"))return;
  const count=async(c,k)=>{const o=buildWide(c,k);if(!o)return null;const key="pubmed|"+o.q+"|",h=short32(key),m=new Date().toISOString().slice(0,7);let n=counts.get(key);if(n===undefined&&c.yard&&baseSeen[h]&&baseSeen[h][0]===m)n=baseSeen[h][1];
    if(n===undefined){n=await DB.pubmed.count(o);if(c.yard)keepBase(h,[m,n]);}counts.set(key,n);return n;};
  const found=g.list.map((p,j)=>({p,j,x:gapCell(g,j)})).filter(y=>y.x.v==="big"||y.x.v==="gap"),few=topicTotal(g)<FEWPAPERS;if(!found.length&&!few)return;
  const base=g.c.place?{...g.c,place:null,yard:[placeItem(g.c.place)]}:{...g.c,topic:[HEALTH]};
  try{const R=g.looseR=await count(g.c,null);if(few||!found.length)return;const T=await count(base,null);
    await Promise.all(found.map(async y=>{const [o,C]=await Promise.all([count(g.c,y.p),count(base,y.p)]);if(o==null||!C||!T)return;const e=R*C/T;g.loose[y.j]={o,e,holds:o/Math.max(e,.01)<=HOLDS};}));}catch(e){}
}
/* Hardly studied anywhere: at most 3% of the topic's papers, both in this country and in the countries compared. */
const RARE=.03;
function rareAll(g,j,x){if(!x.v||!["ok","tiny","none"].includes(x.v)||topicTotal(g)<FEWPAPERS)return null;
  const l=Object.values(g.res).filter(r=>r.R[0]>=10&&r.T>0&&typeof r.O[0][j]==="number"&&r.C[j]!=null);if(!l.length)return null;
  const here=median(l.map(r=>r.O[0][j]/r.R[0])),all=median(l.map(r=>r.C[j]/r.T));return here<=RARE&&all<=RARE?{here,all}:null;}
const topicTotal=g=>Math.max(0,...Object.values(g.res).map(r=>r.R[0]||0));
/* Counts one topic (c) in each database: the topic, the yardstick, and every angle in both. "live" says whether anyone is still waiting. */
async function countGaps(c,dbs,live,paint){
  const list=probesFor(c),wide=c.place?{...c,place:null,yard:[placeItem(c.place)]}:{...c,raw:"",topic:[HEALTH]};
  const g={c,list,cfg:{rows:[{l:"x"}],cols:list},res:{},busy:true,fails:{},done:0,all:dbs.length*(2+2*list.length)};
  dbs.forEach(d=>g.res[d]={T:null,R:[null],C:list.map(()=>null),O:[list.map(()=>null)]});paint(g);
  const month=new Date().toISOString().slice(0,7);
  await Promise.all(dbs.map(async d=>{
    const r=g.res[d],jobs=[["R"],["T"],...list.flatMap((p,j)=>[["O",j],["C",j]])];let at=0,dead=null;
    const work=async()=>{while(at<jobs.length&&!dead&&live()){
      const [k,j]=jobs[at++],base=k==="T"||k==="C",o=build(d,base?wide:c,null,j==null?null:list[j]);
      try{let n=0;if(o){const key=d+"|"+o.q+"|"+(o.y||""),h=base?short32(key):"";n=counts.get(key);if(n===undefined&&base&&baseSeen[h]&&baseSeen[h][0]===month)n=baseSeen[h][1];
          if(n===undefined){n=await DB[d].count(o);if(base)keepBase(h,[month,n]);}counts.set(key,n);}
        if(k==="R")r.R[0]=n;else if(k==="T")r.T=n;else if(k==="C")r.C[j]=n;else r.O[0][j]=n;}
      catch(e){if(!(e&&e.code==="query"))dead=e&&e.code||"network";}
      if(!live())return;g.done++;paint(g);}};
    await Promise.all(Array.from({length:d==="pubmed"&&keys.ncbi?5:DB[d].par},work));if(dead)g.fails[d]=dead;}));
  if(!live())return g;await secondLook(g,dbs);g.busy=false;for(const d in g.res)if(g.res[d].R[0]==null||!(g.res[d].T>0))delete g.res[d];return g;
}
