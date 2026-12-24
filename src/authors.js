/* ================= 7. What authors say is missing ================= */
/* The counts can only show what is studied less here than elsewhere. Authors often mean something else: hardly any studies exist.
   So the radar also looks for sentences such as "longitudinal studies are needed" in summaries on the topic, and shows them with their source. */
const GAP_WORDS=["few studies","few data","limited research","limited evidence","limited data","limited studies","limited information","lack of research","lack of evidence","lack of data","lack of studies","lack of longitudinal","paucity of","dearth of","scarcity of","scarce","little is known","little research","little evidence","research gap","research gaps","knowledge gap","knowledge gaps","evidence gap","evidence gaps","gaps in","understudied","under-researched","underexplored","under-explored","underrepresented","future research","future studies","further research","further studies","more research","more studies","longitudinal studies","no studies","no study","not been studied","poorly understood","remains unclear","research is needed","studies are needed"];
const SECTION_HEADS="(?:Conclusions?|Results|Methods|Methodology|Background|Objectives?|Discussion|Interpretation|Findings|Introduction|Design|Setting|Aims?|Purpose|Main|Participants|Implications|Recommendations?|Limitations|(?:Clinical )?[Tt]rial registration|Registration|Keywords|PROSPERO|Funding)";
const sentences=t=>String(t||"").replace(new RegExp("([.?!;:)a-z0-9%])("+SECTION_HEADS+")(?=[A-Z:])","g"),"$1 \u0001").split(/\u0001|(?<=[.?!;])\s+(?=[A-Z(\d])/).map(s=>s.trim()).filter(Boolean);
const STUDIES="(?:stud(?:y|ies)|research|evidence|data|literature|trials?|evaluations?|investigations?|surveys?|analys[ie]s)",WORD="(?:[\\w\u2010-\u2015'’/-]+,?\\s+)";
/* Each rule is a way of saying that research is missing. The angle must be named inside the match, or within so many letters before and after it. */
const CUES=[
  [new RegExp("\\b(?:no|few|fewer|limited|scarce|scant|sparse|insufficient|inadequate|little|lack(?:s|ing)?(?: of)?|paucity of|dearth of|absence of|scarcity of|shortage of|minimal|only (?:one|two|three|a few))\\s+(?!significant|further|knowledge)"+WORD+"{0,6}?"+STUDIES+"\\b","gi"),20,75],
  [new RegExp("\\b"+STUDIES+"\\b[^.;]{0,110}?\\b(?:is|are|remains?|were|was|being)\\s+"+WORD+"{0,2}?(?:limited|scarce|lacking|sparse|scant|insufficient|missing|needed|required|warranted|necessary|absent|rare|essential|recommended|understudied|underexplored)\\b","gi"),45,60],
  [new RegExp("\\b(?:future|further|more|additional|larger|subsequent)\\s+"+WORD+"{0,5}?(?:"+STUDIES+"|work|efforts)\\b[^.;]{0,150}","gi"),0,0],
  [new RegExp("\\b(?:need|call)(?:s|ed|ing)?\\s+(?:for|to conduct|to undertake)\\s+[^.;]{0,120}?"+STUDIES+"\\b[^.;]{0,40}","gi"),0,0],
  [/\b(?:under-?(?:studied|researched|explored|investigated|represented)|not (?:yet )?been (?:\w+ )?(?:studied|investigated|explored|examined|documented)|poorly (?:understood|studied|documented)|little is known|remains? (?:largely |poorly |relatively )?(?:unclear|unknown|unexplored|undocumented)|largely absent from)\b/gi,110,110],
  [/\b(?:(?:research|evidence|data|critical|important|significant|major|key|existing) )?gaps?\s+(?:in|on|regarding|about|remain|exist|include)\b(?! practice| care| access| service| key)[^.;]{0,120}/gi,0,0]];
const CROSS=/\b(?:most|majority|mainly|mostly|largely|predominantly|dominated by|all)\b[^.;]{0,45}\bcross-sectional\b/i; // "mostly cross-sectional" means that nobody followed people over time
const NAMES_ANGLE={
  "Trials":/\b(randomi[sz]ed|trials?|interventional|intervention(?:-based)? (?:studies|research|trials)|experimental (?:studies|designs?|research)|(?:test|evaluat|assess|develop)\w*[^.;]{0,40}interventions?|(?:effective|effectiveness|efficacy)[^.;]{0,20}interventions?|interventions?[^.;]{0,25}(?:effectiveness|efficacy))\b/i,
  "Follow-up over time":/\b(longitudinal|cohort (?:studies|study|data|designs?)|longitudinal cohorts?|prospective|follow-?up (?:studies|study|data|period)|long-term (?:data|outcomes?|effects?|consequences|follow|stud\w+|evidence|impacts?|sustainab\w+|effectiveness))\b/i,
  "People's experiences":/\b(qualitative|lived experiences?|experiences of|mixed-?methods?|patient-reported|(?:patients?|women|users?|caregivers?|community|stakeholders?)['’]?s? perspectives?)\b/i,
  "Causes and risk factors":/\b(risk factors?|determinants|predictors|causal\w*|a?etiolog\w+|associated factors)\b/i,
  "Children and teenagers":/\b(child\w*|adolescen\w*|pa?ediatric|infants?|youths?|neonat\w*|teen\w*)\b/i,
  "Older people":/\b(older (?:adults|people|persons|patients|refugees|women|men)|elderly|geriatric|ageing|aging)\b/i,
  "Women and men compared":/\b(gender(?:ed|s)?(?!-matched| matched)|sex[- ](?:differences?|specific|disaggregated|based)|among men|men['’]s|male (?:partners?|caregivers?|engagement|involvement|patients))\b/i,
  "Rural and low-income groups":/\b(rural|slums?|low-income (?:groups?|communit\w+|households?|populations?)|poor(?:er)? (?:communit\w+|households?|populations?)|marginali[sz]ed|disadvantaged|underserved|vulnerable|remote|indigenous|refugees?)\b/i,
  "Costs":/\b(cost(?:s|ing)?|cost-\w+|economic (?:evaluations?|burden|analys[ie]s|impact|studies)|financial (?:burden|protection|costs?))\b/i,
  "Policy and law":/\b(polic(?:y|ies)|governance|legislat\w+)\b/i,
  "Putting it into practice":/\b(implementation|scal(?:e|ing)[- ]?up|feasib\w+|real-world|scalab\w+)\b/i,
  "AI and digital tools":/\b(digital|mhealth|telemedicine|telehealth|artificial intelligence|machine learning|mobile (?:health|phone|app)\w*)\b/i,
  "Climate and environment":/\b(climat\w+|environmental|pollution|seasonal(?! migra| work)\w*)\b/i,
  "Reviews of the evidence":/\b(systematic reviews?|meta-analys[ie]s|evidence synthes[ie]s)\b/i};
const namesAngle=(p,t)=>NAMES_ANGLE[p.l]?NAMES_ANGLE[p.l].test(t):p.w.some(w=>names(t.toLowerCase(),w));
/* The sentences of one summary that say research is missing, each with the angles it names. */
function gapLines(text,list){const o=[];
  sentences(text).forEach(s=>{if(s.length<30||s.length>650)return;let hit=false;const at=new Set();
    CUES.forEach(([r,before,after])=>{for(const m of s.matchAll(r)){hit=true;const part=s.slice(Math.max(0,m.index-before),m.index+m[0].length+after);list.forEach(p=>{if(namesAngle(p,part))at.add(p.l);});}});
    if(CROSS.test(s)&&list.some(p=>p.l==="Follow-up over time")){hit=true;at.add("Follow-up over time");}
    if(hit)o.push({s,at:[...at]});});return o;}
const IS_REVIEW='(PUB_TYPE:"review" OR PUB_TYPE:"systematic review" OR TITLE:"review" OR TITLE:"meta-analysis")';
/* Two searches of Europe PMC: summaries from this country, and reviews from anywhere. */
async function authorGaps(c,list){
  if(conn||c.raw)return null;const said1=`(${GAP_WORDS.map(w=>`ABSTRACT:"${w}"`).join(" OR ")})`,none={here:[],wide:[],read:0};
  const ask=async(k,extra,n)=>{const o=build("epmc",k,null,null);if(!o)return [];const j=await getJSON("epmc",130,DB.epmc.url(`${o.q} AND ${said1}${extra}`,{pageSize:n,resultType:"core"}),false,1),s={c:k,r:null,k:null};
    const l=mergePapers([{db:"epmc",list:((j.resultList||{}).result||[]).map(epmcPaper)}]);l.forEach(p=>rate(s,p));return l.filter(p=>p.fit&&!p.retracted).sort((a,b)=>b.score-a.score);};
  const lines=l=>l.flatMap(p=>gapLines(p.abstract,list).map(x=>({...x,p})));
  try{const [a,b]=await Promise.all([c.place?ask(c,"",100):[],ask({...c,place:null}," AND "+IS_REVIEW,60)]),mine=new Set(a.map(p=>p.pmid||p.doi||p.title));
    return {here:lines(a),wide:lines(b.filter(p=>!mine.has(p.pmid||p.doi||p.title))),read:a.length+b.length};}catch(e){return none;}
}
const SAID_BY=2; // this many papers must say it before an angle is marked
const papersOf=l=>new Set(l.map(x=>x.p)).size;
function authorsOn(g,label){const a=g.authors;if(!a)return {here:0,wide:0,list:[]};const f=l=>l.filter(x=>x.at.includes(label)),h=f(a.here),w=f(a.wide);return {here:papersOf(h),wide:papersOf(w),list:[...h,...w]};}
