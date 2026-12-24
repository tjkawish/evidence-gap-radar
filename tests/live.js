/* The live test: see docs/METHODOLOGY.md, "How it was tested". Open live.html#find or live.html#gaps to start one straight away; #gaps=0-9 runs part of the list. */
const out=t=>{document.getElementById("out").textContent+=t+"\n";},say=t=>{document.getElementById("s").textContent=t;};
const pc=(a,b)=>b?Math.round(100*a/b):null,hits=async q=>DB.pubmed.count({q}),mid=a=>median(a.filter(x=>x!=null));
async function read(t){let u=understand(t),l=u.ideas;if(u.unknown.length||u.parts.some(p=>p.whole))l=(await deepen(u)).ideas;return placeSettings(l).filter(x=>!PLACE.has(x.l));}
const head=h=>`"${h}"${LOOSE.has(h)||h==="Pregnancy"?"[mh]":"[majr]"}`;
async function testFind(from,to,set){
  out("topic | filed under both headings | found by: 3.1 words, words now, with headings || on topic: 3.1, now || results");
  const all=[];
  for(const f of (set||FIND).slice(from,to)){say("Testing "+f.t);
    try{const ideas=(await read(f.t)).filter(x=>!soft(x)),gold=`${head(f.a)} AND ${head(f.b)}`,now=ideas.map(x=>LANG.pubmed(forms(x.w))).join(" AND "),full=ideas.map(x=>clause("pubmed",x)).join(" AND ");
      const was=(await Promise.all(WAS[f.t].map(async x=>{const r=x.look?await lookup(x.w[0]):null;return LANG.pubmed(forms([...x.w,...(r?r.words.slice(0,5):[])]));}))).join(" AND "),on=`"${f.a}"[mh] AND "${f.b}"[mh]`,done="medline[sb]";
      const [G,a,b,c,wa,wb,na,nb]=await Promise.all([gold,`(${gold}) AND ${was}`,`(${gold}) AND ${now}`,`(${gold}) AND ${full}`,`${was} AND ${done} AND ${on}`,`${was} AND ${done}`,`${now} AND ${done} AND ${on}`,`${now} AND ${done}`].map(hits));
      const r={G,was:pc(a,G),now:pc(b,G),full:pc(c,G),pw:pc(wa,wb),pn:pc(na,nb)};all.push(r);
      out(`${f.t} | ${G} | ${r.was}% | ${r.now}% | ${r.full}% || ${r.pw}% ${r.pn}% || ${wb} -> ${nb}`);
    }catch(e){out(f.t+" | failed: "+(e.code||e.message));}}
  const ok=all.filter(r=>r.G>=5);out(`MIDDLE VALUE of ${ok.length} topics | 3.1 ${mid(ok.map(r=>r.was))}% | now ${mid(ok.map(r=>r.now))}% | with headings ${mid(ok.map(r=>r.full))}% || on topic ${mid(ok.map(r=>r.pw))}% ${mid(ok.map(r=>r.pn))}%`);say("done");
}
async function testGaps(from,to,set){
  const tally={agree:0,possible:0,rare:0,no:0,unjudged:0,plusOK:0,plusNo:0},every={},angle={},pairs=[];
  for(const s of (set||SAID).slice(from,to)){say(`Testing ${s.t}, ${s.c}`);const t0=Date.now();
    try{const topic=await read(s.t),c={topic,place:{c:s.c,r:""},raw:"",lo:"",hi:"",noAnimals:true,probes:[]},g=await countGaps(c,["pubmed","epmc","doaj"],()=>true,()=>{});
      const cells=g.list.map((p,j)=>({l:p.l,x:gapCell(g,j)})),n=Object.entries(g.res).map(([d,r])=>d+" "+r.R[0]+"/"+r.T).join(" ");
      out(`## ${s.t}, ${s.c} | ${n} | looser ${g.looseR==null?"-":g.looseR} | ${Math.round((Date.now()-t0)/1000)}s | ${topic.map(x=>x.w.slice(0,3).join("/")+(soft(x)?"(optional)":"")).join(" + ")}`);
      out("   "+cells.map(y=>`${y.l.slice(0,14)}: ${y.x.v}${y.x.wording?"*":""} ${y.x.v?y.x.rows.map(r=>`${r.o}/${near1(r.e)}`).join(" "):""}`).join("; "));
      cells.forEach(y=>{const at=d=>(y.x.rows||[]).find(r=>r.id===d),a=at("pubmed"),b=at("doaj");if(a&&b&&a.e>=8&&b.e>=8)pairs.push([a.o/a.e,b.o/b.e]);every[y.x.v]=(every[y.x.v]||0)+1;if(y.x.v&&y.x.v!=="tiny"&&y.x.v!=="none"){(angle[y.l]=angle[y.l]||[]).push(y.x.ratio);}});
      s.s.forEach(q=>{const y=cells.find(z=>z.l===q.l),v=y&&y.x.v;let r;if(!v||v==="tiny"||v==="none"||v==="rare"&&!q.gap)r="unjudged";else if(q.gap)r=v==="gap"||v==="big"?"agree":v==="maybe"||v==="mixed"?"possible":v==="rare"?"rare":"no";else r=v==="gap"||v==="big"?"plusNo":"plusOK";tally[r]++;out(`   review ${s.p} says ${q.gap?"missing":"covered"}: ${q.l} -> radar ${v} (${r})`);});
    }catch(e){out(s.t+" failed: "+(e.code||e.message||e));}}
  out("TALLY "+JSON.stringify(tally)+" | all angles "+JSON.stringify(every));
  // PubMed and DOAJ are the least alike of the three. If a shortfall is real, both should show it.
  const low=pairs.filter(p=>p[0]<=.75),high=pairs.filter(p=>p[0]>=1.25),lg=x=>Math.log(Math.max(x,.05)),mx=pairs.reduce((s,p)=>s+lg(p[0]),0)/pairs.length,my=pairs.reduce((s,p)=>s+lg(p[1]),0)/pairs.length,sxy=pairs.reduce((s,p)=>s+(lg(p[0])-mx)*(lg(p[1])-my),0),sx=pairs.reduce((s,p)=>s+(lg(p[0])-mx)**2,0),sy=pairs.reduce((s,p)=>s+(lg(p[1])-my)**2,0);
  out(`PUBMED AND DOAJ on the same angle (${pairs.length} with at least 8 expected in both): correlation ${(sxy/Math.sqrt(sx*sy)).toFixed(2)}. Where PubMed has a shortfall (${low.length}), DOAJ is also below expected in ${pc(low.filter(p=>p[1]<1).length,low.length)}%. Where PubMed has a surplus (${high.length}), DOAJ is also above in ${pc(high.filter(p=>p[1]>1).length,high.length)}%.`);
  out("RATIOS found/expected by angle (middle value, spread, times judged): "+Object.entries(angle).map(([l,a])=>{const m=median(a),d=median(a.map(x=>Math.abs(x-m)))*1.4826;return `${l} ${m.toFixed(2)} ±${d.toFixed(2)} (${a.length})`;}).join("; "));say("done");
}
const near1=e=>e<10?e.toFixed(1):Math.round(e);
const range=/=(\d+)-(\d+)/.exec(location.hash),A=range?+range[1]:0,Z=range?+range[2]+1:999;
document.getElementById("b1").onclick=()=>testFind(0,999,FRESH);document.getElementById("b2").onclick=()=>testGaps(0,999,[...SAID,...SAID2]);
if(/^#find/.test(location.hash))testFind(A,Z);if(/^#fresh/.test(location.hash))testFind(A,Z,FRESH);if(/^#gaps/.test(location.hash))testGaps(A,Z);if(/^#newgaps/.test(location.hash))testGaps(A,Z,SAID2);if(/^#allgaps/.test(location.hash))testGaps(A,Z,[...SAID,...SAID2]);
