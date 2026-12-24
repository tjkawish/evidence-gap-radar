/* ================= 2b. The journals this tool searches ================= */
/* name | website | DOI prefixes, the publisher's main one first. Crossref finds everything a publisher owns from any one of its prefixes. */
const HOMES=`Elsevier, The Lancet|sciencedirect.com|10.1016;10.1053;10.1378;10.1067;10.1054
Springer Nature, BMC|link.springer.com|10.1007;10.1186;10.1038;10.1057;10.1140;10.1245;10.1023
Wiley, Cochrane Library|onlinelibrary.wiley.com|10.1002;10.1111;10.1046;10.1155;10.1034;10.1113
Taylor & Francis|tandfonline.com|10.1080;10.2147;10.1081;10.3109;10.1201
SAGE|journals.sagepub.com|10.1177;10.1191;10.4137;10.1258
Oxford University Press|academic.oup.com|10.1093
Cambridge University Press|cambridge.org|10.1017;10.1192;10.1079
BMJ|bmj.com|10.1136
JAMA|jamanetwork.com|10.1001
New England Journal of Medicine|nejm.org|10.1056
PLOS|journals.plos.org|10.1371
Frontiers|frontiersin.org|10.3389
MDPI|mdpi.com|10.3390
JMIR|jmir.org|10.2196
Wolters Kluwer, American Heart Association|journals.lww.com|10.1097;10.1161;10.4103;10.1213;10.1212;10.2106
Karger|karger.com|10.1159
Annual Reviews|annualreviews.org|10.1146
American Chemical Society|pubs.acs.org|10.1021
IOP Science|iopscience.iop.org|10.1088
F1000 and Wellcome Open Research|f1000research.com|10.12688
Global Health: Science and Practice|ghspjournal.org|10.9745
World Health Organization journals|who.int|10.2471;10.26719
Journal of the Pakistan Medical Association|jpma.org.pk|10.47391
Pakistan Journal of Medical Sciences|pjms.org.pk|10.12669
Journal of the College of Physicians and Surgeons Pakistan|jcpsp.pk|10.29271
Journal of Ayub Medical College|jamc.ayubmed.edu.pk|10.55519
Bangladesh Journals Online|banglajol.info|10.3329
Nepal Journals Online|nepjol.info|10.3126
Sri Lanka Journals Online|sljol.info|10.4038
African Journals Online|ajol.info|10.4314
SciELO|scielo.org|10.1590
World Bank|worldbank.org|10.1596
UNICEF and United Nations|un-ilibrary.org|10.18356
medRxiv and bioRxiv (preprints)|medrxiv.org|10.1101;10.64898
Research Square (preprints)|researchsquare.com|10.21203
Preprints.org|preprints.org|10.20944
SSRN (preprints)|ssrn.com|10.2139
OSF (preprints)|osf.io|10.31219;10.31234;10.31235
arXiv (preprints)|arxiv.org|10.48550
Zenodo|zenodo.org|10.5281`.split("\n").map(l=>{const [name,site,p]=l.split("|");return {name,site,p:p.split(";")};});
const BYPRE=new Map(HOMES.flatMap(h=>h.p.map(p=>[p,h])));
const OWNERS=[[/elsevier/i,0],[/springer|biomed central|nature publishing/i,1],[/wiley|hindawi|cochrane/i,2],[/informa|taylor/i,3],[/sage/i,4],[/ovid|wolters|medknow|lippincott/i,14]];
const DATACITE=new Set(["10.48550","10.5281"]);
const CRPRE=HOMES.map(h=>h.p[0]).filter(p=>!DATACITE.has(p));
/* Which of these journals or sites a paper comes from. Anything else counts only if NCBI has it in PubMed or PubMed Central. */
function homeOf(p){
  const h=BYPRE.get((p.doi||"").split("/")[0]);if(h)return h.name;
  if(p.publisher){const o=OWNERS.find(([r])=>r.test(p.publisher));if(o)return HOMES[o[1]].name;}
  return p.pmid||p.pmcid||(p.src||[]).some(d=>d==="pubmed"||d==="pmc")?"Other journals in PubMed":"";
}
