"""Stand-ins for PubMed and the other databases, so the page can be tested without the internet."""
import sys,os,json,re,urllib.parse as U
PAGES=os.environ.get("PAGES",os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
from playwright.sync_api import sync_playwright
F="https://egr.test/"+(sys.argv[1] if len(sys.argv)>1 and sys.argv[1].endswith("html") else "index.html")
st={"down":set(),"q429":False,"log":{}}
H={"access-control-allow-origin":"*","content-type":"application/json"}
RW={"Pakistan":.06,"India":.2,"Bangladesh":.04,"Nepal":.03,"Sri Lanka":.02,"Afghanistan":.004}
CW={"randomi":.1,"cohort":.2,"cross-sectional":.15,"qualitative":.08,"systematic review":.06,"cost-effectiveness":.03,"implementation science":.02}
SZ={"pubmed":20000,"epmc":26000,"openalex":60000,"doaj":9000,"eric":3000}
def cnt(db,q):
    if '"helath"' in q or '"mental helath"' in q: return 3
    st["log"].setdefault(db,[]).append(q); n=SZ[db]; yard="Sweden" in q and "Iraq" in q; r=[.6] if yard else [v for k,v in RW.items() if k in q]; c=[v for k,v in CW.items() if k in q]
    if r: n*=r[0]
    if c: n*=c[0]
    if yard: return round(n)
    if "Bangladesh" in q and "cohort" in q: n*=.3
    if "Nepal" in q and "randomi" in q: n*=(.6 if db!="doaj" else 1)
    if "Pakistan" in q and "qualitative" in q: n*=(.4 if db in("pubmed","epmc") else 1)
    if "India" in q and "cross-sectional" in q: n*=2
    return round(n)
def route(r):
    u=r.request.url; h=U.urlparse(u); p={k:v[0] for k,v in U.parse_qs(h.query or (r.request.post_data or '')).items()}
    def js(o,s=200): r.fulfill(status=s,headers=H,body=json.dumps(o))
    if h.netloc=="egr.test": return r.fulfill(status=200,headers={"content-type":"text/html; charset=utf-8"},body=open(os.path.join(PAGES,h.path[1:]),encoding="utf-8").read())
    if "eutils" in u and "espell" in u:
        w=p["term"].replace("helath","health").replace("denge ","dengue "); return r.fulfill(status=200,headers={"access-control-allow-origin":"*","content-type":"text/xml"},body="<eSpellResult><Query>x</Query><CorrectedQuery>"+(w if w!=p["term"] else "")+"</CorrectedQuery></eSpellResult>")
    if "eutils" in u and p.get("db")=="books":
        if "esummary" in u: return js({"result":{"uids":["9"],"9":{"uid":"9","title":"Dengue and youth mental health: a chapter","pubdate":"2019/01/01","rtype":"chapter","rid":"NBK9","bookinfo":"<Info><Path><Parent type=\"book\" uid=\"1\"><Title>Big Report</Title></Parent></Path></Info>"}}})
        st["log"].setdefault("books",[]).append(p["term"]); return js({"esearchresult":{"count":"1","idlist":["9"]}})
    if "eutils" in u and p.get("db")=="pmc":
        if "pubmed" in st["down"]: return r.abort()
        if "esummary" in u: return js({"result":{"uids":["77"],"77":{"uid":"77","title":"Mental health of adolescents in schools","fulljournalname":"BMC Public Health","pubdate":"2023 Jan","authors":[{"name":"Ali B"}],"articleids":[{"idtype":"doi","value":"10.1186/pmc77"},{"idtype":"pmid","value":"0"}]}}})
        st["log"].setdefault("pmc",[]).append(p["term"]); return js({"esearchresult":{"count":"1","idlist":["77"]}})
    if "eutils" in u:
        if "pubmed" in st["down"]: return r.abort()
        if p["db"]=="mesh":
            if "esummary" in u: return js({"result":{"68000002":{"uid":"68000002","ds_meshterms":["Zorb Disorders","Zorb Disorder","Disorder, Zorb"],"ds_idxlinks":[]},"68000003":{"uid":"68000003","ds_idxlinks":[],"ds_meshterms":["Heat Stroke","Heat Strokes","Heatstroke"]},"68000004":{"uid":"68000004","ds_idxlinks":[],"ds_meshterms":["Breast Neoplasms","Breast Cancer"]},"68000001":{"uid":"68000001","ds_idxlinks":[{"parent":68000002,"treenum":"C01.2.3"}],"ds_meshterms":["Zorbitis","Zorbitis","Chronic Zorbitis","Zorbitis, Acute","Zorb Disease"]}}})
            return js({"esearchresult":{"idlist":["68000001"] if "zorbitis" in p["term"].lower() else ["68000003"] if '"heat stroke"' in p["term"].lower() else ["68000004"] if '"breast cancer"' in p["term"].lower() else []}})
        if "esummary" in u:
            ids=p["id"].split(","); return js({"result":{"uids":ids,**{i:{"uid":i,"title":"Shared <i>study</i> one" if i=="1" else ("PubMed only 2: mental health of youth" if i=="2" else "Fragile bones"),"fulljournalname":"Lancet","pubdate":"2020 Jan","authors":[{"name":"Khan A"},{"name":"B C"},{"name":"D E"},{"name":"F G"}],"articleids":[{"idtype":"doi","value":"10.1000/S1" if i=="1" else "10.1000/p"+i}]} for i in ids}}})
        if p.get("retmax")!="0": return js({"esearchresult":{"count":"3","idlist":["1","2","3"]}})
        return js({"esearchresult":{"count":str(cnt("pubmed",p["term"]))}})
    if "europepmc" in u:
        if "epmc" in st["down"]: return r.abort()
        if "ABSTRACT:" in p["query"]: # what authors say is missing
            wide="PUB_TYPE" in p["query"]; at="" if wide else " in Pakistan"; one=lambda i,t,a:{"id":i,"source":"MED","pmid":i,"doi":"10.9/"+i,"title":t,"authorString":"Q R.","pubYear":"2024","abstractText":a}
            return js({"hitCount":2,"resultList":{"result":[one("9"+str(int(wide)),"Mental health of adolescents"+at+": "+("a review" if wide else "a survey"),"<h4>Background</h4>Mental health of adolescents"+at+" matters.<h4>Conclusion</h4>Longitudinal studies are needed <img src=x onerror=alert(2)>."),one("8"+str(int(wide)),"Depression among adolescents"+at,"Depression in adolescents"+at+" was common. Longitudinal and economic evaluations are lacking.")]}})
        if p["pageSize"]!="1" or "EXT_ID" in p["query"]: return js({"hitCount":2,"resultList":{"result":[{"id":"1","source":"MED","pmid":"1","doi":"10.1000/s1","title":"Shared study one.","authorString":"Khan A, B C.","journalInfo":{"journal":{"title":"Lancet"}},"pubYear":"2020","abstractText":"<h4>Aim</h4>Summary text here on mental health in adolescents, a cohort from Dhaka, qualitative, randomised","citedByCount":7,"fullTextUrlList":{"fullTextUrl":[{"availabilityCode":"OA","url":"https://x.org/f"}]}},{"id":"PPR1","source":"PPR","title":"A preprint <img src=x onerror=alert(1)>","authorString":"Z Z.","pubYear":"2026","citedByCount":0}]}})
        return js({"hitCount":cnt("epmc",p["query"])})
    if "openalex" in u:
        if st["q429"]: return js({},429)
        if p["per-page"]!="1": return js({"results":[{"id":"https://openalex.org/W1","ids":{},"display_name":"OpenAlex thesis","doi":None,"publication_year":2011,"cited_by_count":99,"primary_location":None,"open_access":{"oa_url":None},"authorships":[],"abstract_inverted_index":{"Depression":[0],"youth":[1],"Bangladesh":[2],"Pakistan":[3],"cohort":[4]}}]})
        return js({"meta":{"count":cnt("openalex",p["filter"])}})
    if "doaj" in u:
        if "doaj" in st["down"]: return r.abort()
        q=U.unquote(h.path); 
        if p["pageSize"]!="1": return js({"total":1,"results":[{"id":"d1","bibjson":{"title":"Local journal paper","year":"2019","journal":{"title":"J Pak Med"},"author":[{"name":"Ali R"}],"identifier":[],"link":[{"url":"https://jpma.org/1"}],"abstract":"anxiety in adolescents, Bangladesh, longitudinal, Pakistan"}}]})
        return js({"total":cnt("doaj",q)})
    if "ies.ed.gov" in u: return js({"response":{"numFound":cnt("eric",p["search"]),"docs":[]}})
    if "crossref" in u and p["filter"].count("prefix:")==1:
        st["log"].setdefault("home",[]).append(p["filter"]); return js({"message":{"items":[{"title":["Depression among youth in Karachi"],"DOI":"10.47391/jpma.1","container-title":["J Pak Med Assoc"],"issued":{"date-parts":[[2021]]},"publisher":"Pakistan Medical Association"}]}})
    if "crossref" in u:
        st["log"].setdefault("crossref",[]).append(u); return js({"message":{"items":[{"title":["Youth depression in Bangladesh: a cohort"],"DOI":"10.1136/CR","author":[{"family":"Rahman","given":"Abdul K"}],"container-title":["BMJ"],"issued":{"date-parts":[[2022]]},"is-referenced-by-count":3},{"title":["Rice yields in Punjab"],"DOI":"10.1016/rice","issued":{"date-parts":[[None]]}}]}})
    if "datacite" in u:
        st["log"].setdefault("datacite",[]).append(p["query"]); return js({"data":[{"id":"10.48550/arXiv.1","attributes":{"doi":"10.48550/arxiv.1","titles":[{"title":"Modelling heat stroke in Pakistan"}],"creators":[{"name":"Khan, A"}],"publisher":"arXiv","publicationYear":2024,"descriptions":[{"descriptionType":"Abstract","description":"mental health youth Bangladesh cohort"}]}}]})
    if "clinicaltrials" in u: return js({"totalCount":3,"studies":[{"protocolSection":{"identificationModule":{"nctId":"NCT1","briefTitle":"A trial"},"statusModule":{"overallStatus":"NOT_YET_RECRUITING","startDateStruct":{"date":"2026-01"}},"sponsorCollaboratorsModule":{"leadSponsor":{"name":"AKU"}}}}]})
    r.abort()
