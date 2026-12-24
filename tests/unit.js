/* Quick checks of the rules, without a browser or the internet:  node tests/unit.js */
const fs=require("fs"),path=require("path"),S=path.join(__dirname,"..","src"),src=["regions","lib","homes","engine","words","gaps"].map(f=>fs.readFileSync(path.join(S,f+".js"),"utf8")).join("\n");
const x=new Function("localStorage","window","document",src+"\n;return {rate,build,buildWide,understand,placeSettings,judge,chance,cell,creatures,said,nearby,yardItem,placeItem,COUNTRIES,YARD,COUNTRY,PROBES,probesFor};")({getItem(){return null},setItem(){}},{},{});
let bad=0;const ok=(n,c,i)=>{if(c)return;bad++;console.log("FAIL",n,i===undefined?"":JSON.stringify(i).slice(0,300));};
// papers about the country, not papers that only mention it
const place=(p,cases)=>cases.forEach(([t,a,s,w])=>{const q={title:t,abstract:a,src:s,score:1};x.rate({c:{place:p,topic:[{l:"Dengue",w:["dengue"],m:[],p:[],a:[]}],raw:""},r:null,k:null},q);ok(JSON.stringify(p)+" "+t,!!q.fit===w,q.where);});
place({c:"Pakistan"},[["Dengue in Lahore","",["epmc"],true],["Dengue in Pakistani children","",["epmc"],true],["Dengue in India","Compared with Pakistan",["epmc"],false],["Global dengue burden","dengue in India, Brazil, Pakistan and Thailand",["epmc"],false],["Dengue outbreak","Patients in Karachi, Pakistan",["epmc"],true],["Dengue vaccine","dengue in general",["epmc"],false],["Dengue control","",["pubmed"],true],["Dengue in Indian states","pakistan",["pubmed"],false],["A multi-ethnic cohort: dengue","Dengue in families of Pakistani origin in Bradford",["epmc"],false],["Dengue prescribing in children","Children of Pakistani ethnicity had more dengue",["epmc"],false],["Dengue among Afghan migrants","Dengue in migrants living in Karachi, Pakistan",["epmc"],true],["Dengue and ethnicity","Ethnic groups in Karachi, Pakistan had dengue",["epmc"],true]]);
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
// angles that make no sense for the topic
const angles=t=>x.probesFor({topic:x.placeSettings(x.understand(t).ideas),probes:[]}).map(p=>p.l),OLD="Older people",KID="Children and teenagers",SEX="Women and men compared";
["zero dose children","youth mental health","stunting","neonatal sepsis","zero dose"].forEach(t=>ok(t+" has no older people",!angles(t).includes(OLD),angles(t)));
["dementia","falls in older people"].forEach(t=>ok(t+" has no children",!angles(t).includes(KID)));
["anaemia in pregnancy","maternal mortality","antenatal care","cervical cancer screening","menstrual hygiene"].forEach(t=>ok(t+" is not split by sex",!angles(t).includes(SEX),angles(t)));
["dengue","smog and respiratory disease","depression","tuberculosis","hypertension","breast cancer screening"].forEach(t=>ok(t+" keeps every age and sex",[OLD,KID,SEX].every(l=>angles(t).includes(l)),angles(t)));
// the gap rule
ok("same as expected",x.judge(20,20)==="ok");ok("far below",x.judge(4,40)==="gap");ok("none of ten",x.judge(0,10)==="gap");ok("too few to judge",x.judge(0,4)==="tiny");ok("a small shortfall in a big count is not a gap",x.judge(800,1000)==="ok");ok("far above",x.judge(60,20)==="lots");
ok("probabilities add up",Math.abs(x.chance(0,10)-Math.pow(16/26,16))<1e-9&&x.chance(5000,1000)>.99&&x.chance(100,1000)<.001);
const run=(o,e)=>({cfg:{},res:Object.fromEntries(o.map((n,i)=>["d"+i,{T:1000,R:[e[i]*10],C:[100],O:[[n]]}]))});
ok("one database alone can't make a gap",x.cell(run([4,40,40],[40,40,40]),0,0).v==="ok"||x.cell(run([4,40,40],[40,40,40]),0,0).v==="mixed");ok("two of three can",/big|gap/.test(x.cell(run([4,5,40],[40,40,40]),0,0).v));ok("a weaker shortfall is only possible",x.cell(run([13,12,14],[24,22,20]),0,0).v==="maybe",x.cell(run([13,12,14],[24,22,20]),0,0));
const shown=x.cell(run([16,9,25],[40,24,24]),0,0);ok("the number shown fits the verdict",shown.top.o===16&&shown.top.e===40,shown.top);
console.log(bad?`${bad} failed`:"all passed");process.exit(bad?1:0);
