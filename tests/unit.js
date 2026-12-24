/* Quick checks of the rules, without a browser or the internet:  node tests/unit.js */
const fs=require("fs"),path=require("path"),S=path.join(__dirname,"..","src"),src=["regions","lib","homes","engine","words","gaps","authors"].map(f=>fs.readFileSync(path.join(S,f+".js"),"utf8")).join("\n");
const x=new Function("localStorage","window","document",src+"\n;return {rate,build,buildWide,understand,placeSettings,judge,chance,cell,creatures,said,nearby,yardItem,placeItem,COUNTRIES,YARD,COUNTRY,PROBES,probesFor,mergePapers,strength,gapLines};")({getItem(){return null},setItem(){}},{},{});
const DOAJ_MAX=3950;let bad=0;const ok=(n,c,i)=>{if(c)return;bad++;console.log("FAIL",n,i===undefined?"":JSON.stringify(i).slice(0,300));};
// papers about the country, not papers that only mention it
const place=(p,cases)=>cases.forEach(([t,a,s,w])=>{const q={title:t,abstract:a,src:s,score:1};x.rate({c:{place:p,topic:[{l:"Dengue",w:["dengue"],m:[],p:[],a:[]}],raw:""},r:null,k:null},q);ok(JSON.stringify(p)+" "+t,!!q.fit===w,q.where);});
place({c:"Pakistan"},[["Dengue in Lahore","",["epmc"],true],["Dengue in Pakistani children","",["epmc"],true],["Dengue in India","Compared with Pakistan",["epmc"],false],["Dengue knowledge: case of first-generation immigrants from Pakistan","",["epmc"],false],["Dengue among Afghan refugees in Pakistan","",["epmc"],true],["Dengue in migrants from rural areas of Pakistan to Karachi","",["pubmed"],true],["Global dengue burden","dengue in India, Brazil, Pakistan and Thailand",["epmc"],false],["Dengue outbreak","Patients in Karachi, Pakistan",["epmc"],true],["Dengue vaccine","dengue in general",["epmc"],false],["Dengue control","",["pubmed"],true],["Dengue in Indian states","pakistan",["pubmed"],false],["A multi-ethnic cohort: dengue","Dengue in families of Pakistani origin in Bradford",["epmc"],false],["Dengue prescribing in children","Children of Pakistani ethnicity had more dengue",["epmc"],false],["Dengue among Afghan migrants","Dengue in migrants living in Karachi, Pakistan",["epmc"],true],["Dengue and ethnicity","Ethnic groups in Karachi, Pakistan had dengue",["epmc"],true]]);
place({c:"Nigeria"},[["Dengue in Lagos, Nigeria","",["epmc"],true],["Dengue in Niger","",["epmc"],false],["Dengue among Nigerian adults","",["epmc"],true]]);
place({c:"Brazil",r:"Bahia"},[["Dengue in Bahia, Brazil","",["epmc"],true],["Dengue in Rio de Janeiro, Brazil","",["epmc"],false]]);
place({c:"Pakistan",r:"Punjab"},[["Dengue in Punjab, Pakistan","",["epmc"],true],["Dengue in Punjab, India","",["epmc"],false],["Dengue in Sindh, Pakistan","",["epmc"],false]]);
ok("every country builds a search",x.COUNTRIES.every(c=>x.build("pubmed",{place:{c:c.l},topic:[{l:"D",w:["dengue"],m:[],p:[],a:[]}],raw:"",lo:"",hi:""},null,null).q.includes(c.w[0].split(" ")[0])));
ok("the 40 yardstick countries exist",x.YARD.length===40&&x.YARD.every(c=>x.COUNTRY.has(c)));
// topics typed in plain words
const idea=(t,...want)=>{const u=x.placeSettings(x.understand(t).ideas);want.forEach(w=>ok(`"${t}" looks for ${w}`,u.some(i=>i.w.includes(w)),u.map(i=>i.w)));return u;};
idea("smog and respiratory disease","smog","air pollution","asthma","COPD");ok("the typed word comes first",x.understand("smog").ideas[0].w[0]==="smog");
ok("poultry includes chicken",idea("antimicrobial resistance in poultry farms","chicken","ESBL").some(i=>i.w[0]==="farms"&&i.ctx));
idea("heat waves and death","heatwave");idea("dental caries and sugar","sugar intake");idea("sugar in children","diabetes");ok("bronchitis stays narrow",!x.understand("bronchitis").ideas[0].w.includes("asthma"));
// animal studies
const c=t=>({topic:x.understand(t).ideas,raw:"",lo:"",hi:"",noAnimals:true,place:null});
ok("animal studies are kept for farm topics",!/NOT \(animals/.test(x.build("pubmed",c("antimicrobial resistance in poultry"),null,null).q));ok("and left out for others",/NOT \(animals/.test(x.build("pubmed",c("depression"),null,null).q));
// words near each other
ok("near",x.nearby("vaccination of adolescent girls against hpv","hpv vaccination")===false&&x.nearby("vaccination against hpv","hpv vaccination")&&x.nearby("hpv-related vaccines","hpv vaccine"));
// typed words mean what they say
ok("nurses aren't every health worker",idea("burnout in nurses","nurse").every(i=>!i.w.includes("physicians")));ok("medical students stay narrow",!x.understand("medical students").ideas[0].w.includes("undergraduates"));
idea("hypertension treatment adherence","medication adherence");
{const u=x.understand("dental caries and sugar");ok("sugar near teeth isn't diabetes, also after the MeSH lookup",u.parts.every(p=>p.ideas.every(i=>i.w[0]!=="diabetes")));}
// strong matches first
const grade=(t,o,place)=>{const l=o.map(p=>({src:["epmc"],score:.1,...p}));l.forEach(p=>x.rate({c:{place:place?{c:place}:null,topic:x.placeSettings(x.understand(t).ideas),raw:""},r:null,k:null},p));return l;};
{const [a,b,c,d]=grade("zero dose children",[{title:"Zero-dose children in Pakistan",abstract:"We counted zero-dose children in Pakistan."},{title:"Diphtheria outcomes in Peshawar, Pakistan",abstract:"Most patients were children. Vaccination coverage must improve."},{title:"Immunization coverage among children in Pakistan",abstract:"Coverage is low."},{title:"RETRACTED: Zero-dose children in Pakistan",abstract:"Zero-dose children in Pakistan."}],"Pakistan");
ok("a paper on the topic is a strong match",a.strong&&a.fit);ok("one that only mentions it isn't",!b.strong&&b.fit&&b.score<a.score,[a.score,b.score]);ok("related words rank between",c.score<a.score&&c.score>b.score,[a.score,c.score,b.score]);ok("retracted papers come last",d.retracted&&d.score<b.score);}
{const [a,b]=grade("maternal nutrition",[{title:"Maternal nutrition in rural districts",abstract:""},{title:"Child growth",abstract:"Diet was recorded twice. Diet mattered. Maternal age was noted, and maternal schooling."}]);ok("words beside each other count more",a.score>b.score&&!b.strong);}
ok("notices aren't papers",x.mergePapers([{db:"epmc",list:[{title:"Retraction: Lead in Lahore"},{title:"Corrigendum to \"Lead in Lahore\""},{title:"Correction: Lead in Lahore"},{title:"Lead in Lahore: a survey - CORRIGENDUM"},{title:"Correction of anaemia in pregnancy"},{title:"Lead in Lahore"}]}]).length===2);
// Europe PMC headings and authors' keywords
{const q=x.build("epmc",{topic:x.understand("dengue").ideas,raw:"",lo:"",hi:"",place:{c:"Pakistan"}},null,null).q;ok("Europe PMC looks at headings and keywords",/KW:"Dengue"/.test(q)&&/KW:"Pakistan"/.test(q),q);const y=x.build("epmc",{topic:x.understand("youth mental health").ideas,raw:"",lo:"",hi:"",place:null},null,null).q;ok("but not at age headings or very broad ones",!/KW:"(adolescents?|mental health|depression|anxiety)"/i.test(y),y);}
// DOAJ takes a search only in the web address, so it has to stay short
{const g={place:null,yard:[x.COUNTRY.get("Pakistan")],raw:"",lo:"",hi:"",noAnimals:true},long=[];["antimicrobial resistance in poultry","physical activity and heart disease","respiratory disease in health workers","poverty and mental health","kidney disease and diabetes","substance use and depression"].forEach(t=>x.PROBES.forEach(p=>{const n=encodeURIComponent(x.build("doaj",{...g,topic:x.understand(t).ideas},null,p).q).length;if(n>DOAJ_MAX)long.push([t,p.l,n]);}));ok("DOAJ searches fit",!long.length,long);
const topic=x.understand("smog and respiratory disease").ideas,q=(o,p)=>x.build("doaj",{raw:"",lo:"",hi:"",noAnimals:true,topic,...o},null,p).q,part=(s,i)=>s.split(" AND ")[i],pk={c:"Pakistan"},tr=x.PROBES[0];
ok("a country and its yardstick use the same words",part(q({place:pk}),0)===part(q({place:null,yard:[x.COUNTRY.get("Pakistan")]},tr),0)&&part(q({place:pk},tr),1)===part(q({place:null,yard:[x.COUNTRY.get("Pakistan")]}),1));ok("DOAJ gets both forms of a word",/nurses/.test(x.build("doaj",{raw:"",lo:"",hi:"",topic:x.understand("burnout in nurses").ideas,place:pk},null,null).q)&&!/smogs|matters|healths/.test(q({place:pk})));
ok("lists of papers keep more words",x.build("doaj",{raw:"",lo:"",hi:"",noAnimals:true,topic,place:pk},null,null,true).q.length>q({place:pk}).length);}
// angles that make no sense for the topic
const angles=t=>x.probesFor({topic:x.placeSettings(x.understand(t).ideas),probes:[]}).map(p=>p.l),OLD="Older people",KID="Children and teenagers",SEX="Women and men compared";
["zero dose children","youth mental health","stunting","neonatal sepsis","zero dose"].forEach(t=>ok(t+" has no older people",!angles(t).includes(OLD),angles(t)));
["dementia","falls in older people"].forEach(t=>ok(t+" has no children",!angles(t).includes(KID)));
["anaemia in pregnancy","maternal mortality","antenatal care","cervical cancer screening","menstrual hygiene"].forEach(t=>ok(t+" is not split by sex",!angles(t).includes(SEX),angles(t)));
["dengue","smog and respiratory disease","depression","tuberculosis","hypertension","breast cancer screening"].forEach(t=>ok(t+" keeps every age and sex",[OLD,KID,SEX].every(l=>angles(t).includes(l)),angles(t)));
ok("maternal still counts when it is typed",grade("maternal nutrition",[{title:"Maternal nutrition in villages"}])[0].strong);
// what authors say is missing
const says=(t,want)=>{const l=x.gapLines(t,x.PROBES).flatMap(y=>y.at);want===null?ok("no angle in: "+t,!l.length,l):ok(want+" in: "+t,l.includes(want),l);};
says("Longitudinal studies are needed to confirm these associations.","Follow-up over time");says("The available studies were mostly cross-sectional in design.","Follow-up over time");says("No economic evaluations were identified in this review.","Costs");says("There is a lack of qualitative research on this in the country.","People's experiences");
says("Further randomized trials are warranted before wider use.","Trials");says("However, few studies have assessed this among adolescents living with HIV.","Children and teenagers");says("Data on the determinants of late presentation are limited in this region.","Causes and risk factors");
says("We carried out a longitudinal study of 300 patients in two hospitals.",null);says("There was no significant association between gender and hygiene practices.",null);says("There is limited access to care for older people in rural districts.",null);says("Follow-up care was poor and the long-term success of surgery varied.",null);
ok("glued headings are split",x.gapLines("Evidence remains limited.ObjectiveTo measure costs in rural clinics.",x.PROBES).every(y=>!y.at.includes("Costs")));
// the gap rule
ok("same as expected",x.judge(20,20)==="ok");ok("far below",x.judge(4,40)==="gap");ok("none of ten",x.judge(0,10)==="gap");ok("too few to judge",x.judge(0,4)==="tiny");ok("a small shortfall in a big count is not a gap",x.judge(800,1000)==="ok");ok("far above",x.judge(60,20)==="lots");
ok("probabilities add up",Math.abs(x.chance(0,10)-Math.pow(16/26,16))<1e-9&&x.chance(5000,1000)>.99&&x.chance(100,1000)<.001);
const run=(o,e)=>({cfg:{},res:Object.fromEntries(o.map((n,i)=>["d"+i,{T:1000,R:[e[i]*10],C:[100],O:[[n]]}]))});
ok("one database alone can't make a gap",x.cell(run([4,40,40],[40,40,40]),0,0).v==="ok"||x.cell(run([4,40,40],[40,40,40]),0,0).v==="mixed");ok("two of three can",/big|gap/.test(x.cell(run([4,5,40],[40,40,40]),0,0).v));ok("a weaker shortfall is only possible",x.cell(run([13,12,14],[24,22,20]),0,0).v==="maybe",x.cell(run([13,12,14],[24,22,20]),0,0));
const shown=x.cell(run([16,9,25],[40,24,24]),0,0);ok("the number shown fits the verdict",shown.top.o===16&&shown.top.e===40,shown.top);
console.log(bad?`${bad} failed`:"all passed");process.exit(bad?1:0);
