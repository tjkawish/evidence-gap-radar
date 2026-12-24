import sys
import os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import re,json
from fake_databases import *
SHOTS=os.environ.get("SHOTS","/tmp/shots"); os.makedirs(SHOTS,exist_ok=True)
bad=0
def ok(n,c,i=""):
    global bad; bad+=not c; print(("PASS " if c else "FAIL ")+n,"" if c else str(i)[:700],flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/google-chrome")
    def new(w=1280,hh=900,url=F,keys=False,**k):
        c=b.new_context(viewport={"width":w,"height":hh},accept_downloads=True,**k); c.route("**/*",route); p=c.new_page(); p.errs=[]; p.hosts=set(); p.on("request",lambda r:p.hosts.add(r.url.split("/")[2]))
        p.add_init_script("localStorage.setItem('egr2-keys',JSON.stringify({ncbi:'k',openalex:'%s'}))"%("k" if keys else "")) # with a key, PubMed may be asked faster
        p.on("pageerror",lambda e:p.errs.append(str(e))); p.on("dialog",lambda d:(p.errs.append("DIALOG"),d.dismiss())); p.goto(url); return p
    DONE="/\\((\\d+ gaps?|no clear gaps|few papers to compare|no result)\\)/.test(document.getElementById('mapN').textContent)"
    def papers(p): p.wait_for_function("(e=>e&&!/Still|Asking/.test(e.textContent)&&e.textContent)(document.querySelector('#paperList [data-state]'))",timeout=30000)
    GD="/\\((\\d+|hardly studied|no result)\\)|^$/.test(document.getElementById('gapN').textContent)&&!document.getElementById('gapSay').textContent.startsWith('Counting')"
    def go(p,t=None,wait=True):
        if t is not None: p.fill("#topic",t)
        p.press("#topic","Enter")
        if wait: papers(p); p.wait_for_function(GD,timeout=90000)
    def mp(p): p.click('[data-view=map]'); p.wait_for_function(DONE,timeout=90000)
    def close(p,i): p.click(f"#{i} [data-x]")
    uses=lambda p:p.inner_text("#uses")
    p=new(keys=True); body=p.inner_text("body")
    ok("starts empty",p.input_value("#topic")=="" and p.is_visible("#start") and not p.is_visible("#results") and "mental health" not in p.inner_text("main").lower(),p.inner_text("main"))
    p.screenshot(path=SHOTS+"/s-start.png",full_page=True)
    p.press("#topic","Enter"); ok("asks for a topic","Type a topic first" in p.inner_text("#notes"))
    p.click("#dbBtn"); p.check('#dbs input[value="openalex"]'); p.click("#dbsOk")
    st["log"].clear(); go(p,"youth mental health"); ok("no errors",not p.errs,p.errs)
    t=p.inner_text("#paperList"); ok("papers first",p.is_visible("#papersView") and "Shared study one" in t,t[:500]); ok("merged once",t.count("Shared study one")==1)
    ok("gap hint","research gaps" in p.inner_text("#gapHint"),p.inner_text("#gapHint")); ok("tab counts",re.search(r"Papers\s*\(\d+\+?\)",p.inner_text("#views")),p.inner_text("#views"))
    ok("off-topic dropped","Rice" not in t); ok("no google hosts",not [h for h in p.hosts if "google" in h or "gstatic" in h],p.hosts); print("   hosts",sorted(p.hosts))
    ok("crossref only asks listed publishers","prefix%3A10.1016" in st["log"]["crossref"][0] and "prefix%3A10.47391" in st["log"]["crossref"][0]); ok("pmc asked in full text",any("[Title/Abstract]" in x and "[Body - All Words]" in x for x in st["log"]["pmc"]),st["log"]["pmc"])
    p.screenshot(path=SHOTS+"/s-papers.png",full_page=True)
    ok("partial papers held back","Fragile bones" not in t and "match only in part" in t,t[-600:]); p.click('#paperList [data-go=part]'); ok("partial shown","Fragile bones" in p.inner_text("#paperList"))
    ok("elsewhere held back","Local journal paper" not in t and "from other journals" in t,t[-500:]); p.click('#paperList [data-go=other]'); ok("elsewhere shown","Local journal paper" in p.inner_text("#paperList"))
    # journal filter asks the publisher
    p.select_option('#paperList [data-home]',"Journal of the Pakistan Medical Association"); p.wait_for_selector("text=Depression among youth in Karachi"); ok("journal filter",st["log"]["home"][-1].endswith("prefix:10.47391") and "Shared study" not in p.inner_text("#paperList [data-list]"),st["log"]["home"]); p.select_option('#paperList [data-home]',"")
    p.click("#paperList li:has-text('Shared study') [data-abs]"); ok("summary","Summary text here" in p.inner_text("#paperList li:has-text('Shared study')"))
    p.click("#paperList li:has-text('Shared study') [data-save]"); p.check("#paperList [data-free]"); ok("free filter","PubMed only" not in p.inner_text("#paperList [data-list]")); p.uncheck("#paperList [data-free]"); ok("summary stays open","Summary text here" in p.inner_text("#paperList li:has-text('Shared study')"))
    p.select_option("#paperList [data-sort]","cited"); papers(p)
    with p.expect_download() as d: p.click("#paperList [data-go=ris]")
    r=open(d.value.path(),encoding="utf-8-sig").read(); ok("ris",r.count("TY  - JOUR")==r.count("ER  - ")>=4 and "DO  - 10.1000/s1" in r,r[:300])
    p.click("#savedBtn"); ok("saved list","Shared study one" in p.inner_text("#saved")); close(p,"saved")
    ok("other places","Scopus" in p.inner_text("#paperMore") and "Google" not in p.inner_text("#paperMore"))
    # map
    st["log"].clear(); mp(p); lab=lambda i,j,q=p:q.get_attribute(f'#map .c[data-i="{i}"][data-j="{j}"]',"aria-label"); print("  ",p.inner_text("#headline"),"|",p.inner_text("#sub"))
    ok("big gap all agree","Big gap" in lab(2,1) and "All 4 databases agree" in p.inner_text("#gaps"),(lab(2,1),p.inner_text("#gaps"))); ok("split vote",": Databases differ" in lab(0,3),lab(0,3)); ok("well studied","Well studied" in lab(1,2)); ok("one judge is not enough","Too few" in lab(5,6),lab(5,6))
    n=54; ok("56 counts each",all(len(st["log"][d])>=n for d in("pubmed","epmc","openalex","doaj")),{k:len(v) for k,v in st["log"].items()}); p.screenshot(path=SHOTS+"/s-map.png",full_page=True)
    p.click('#tabs [data-tab="doaj"]'); ok("single db view","Gap" not in lab(3,0),lab(3,0)); p.click('#tabs [data-tab="all"]'); p.check("#viewBox"); ok("numbers view","of " in p.inner_text("#map .c >> nth=0")); p.uncheck("#viewBox")
    with p.expect_download() as d: p.click('[data-do="csv"]')
    r=open(d.value.path(),encoding="utf-8-sig").read(); ok("csv rows",r.count("\n")==42*5 and "All together,Bangladesh,Cohort studies" in r,r.count("\n"))
    with p.expect_download() as d: p.click('[data-do="png"]')
    d.value.save_as("map.png")
    p.click('#map .c[data-i="2"][data-j="1"]'); p.wait_for_selector("#sheet .papers"); p.wait_for_timeout(1500); s=p.inner_text("#sheet"); ok("square papers","Shared study one" in s and "registered study" in s or "registered studies" in s,s[:600]); ok("sheet clean of google","google" not in s.lower()); p.screenshot(path=SHOTS+"/s-sheet.png"); close(p,"sheet")
    p.click('#map [data-r="0"]'); ok("row papers","Pakistan" in p.inner_text("#sheetT")); close(p,"sheet")
    link=p.evaluate("""async()=>{let t='';navigator.clipboard.writeText=async x=>{t=x};document.querySelector('[data-do=link]').click();await new Promise(r=>setTimeout(r,50));return t}""")
    q=new(url=link); papers(q); mp(q); ok("shared link",q.input_value("#topic")=="youth mental health" and "gaps)" in q.inner_text("#mapN"),q.inner_text("#mapN"))
    q=new(url=F+"#map=garbage"); q.wait_for_timeout(200); ok("bad link ok","damaged" in q.inner_text("#notes") and not q.errs,q.errs)
    # THE BUG: a new topic must replace everything from the old one
    p.fill("#topic","dengue"); ok("old results marked","Still showing results for “youth mental health”" in p.inner_text("#notes") and p.evaluate("document.getElementById('results').classList.contains('old')"),p.inner_text("#notes"))
    st["log"].clear(); go(p); p.wait_for_function(DONE,timeout=90000); ok("new topic everywhere","dengue" in p.inner_text("#shown").lower() and "dengue" in p.inner_text("#headline").lower() and p.inner_text("#notes")=="",(p.inner_text("#shown"),p.inner_text("#headline"))); ok("searches use new topic",all(not re.search(r"\bmental",x.lower()) for d in("pubmed","epmc","doaj") for x in st["log"][d]) and any("dengue" in x for x in st["log"]["pubmed"]),[x for d in("pubmed","epmc","doaj") for x in st["log"][d] if re.search(r"\bmental",x.lower())][:3])
    st["down"]={"doaj","pubmed","epmc"}; st["q429"]=True; p.fill("#topic","measles"); p.press("#topic","Enter"); p.wait_for_function("/no result/.test(document.getElementById('mapN').textContent)",timeout=90000); ok("failure never shows the old topic","dengue" not in p.inner_text("#results").lower() and "mental" not in p.inner_text("#mapView").lower() and "couldn't be reached" in p.inner_text("#mapNote"),p.inner_text("#results")[:500]); st["down"]=set(); st["q429"]=False
    p.click("#retry"); p.wait_for_function("/gap/.test(document.getElementById('mapN').textContent)",timeout=90000); ok("retry works","measles" in p.inner_text("#headline").lower(),p.inner_text("#headline"))
    # quick second search cancels the first
    p.fill("#topic","polio"); p.press("#topic","Enter"); p.wait_for_timeout(500); go(p,"malaria"); p.wait_for_function(DONE,timeout=90000); ok("second search wins","malaria" in p.inner_text("#headline").lower() and "malaria" in p.inner_text("#shown").lower() and "polio" not in p.inner_text("#mapView").lower(),p.inner_text("#headline"))
    p.reload(); p.wait_for_timeout(200); ok("fresh start, last topic offered",p.input_value("#topic")=="" and "malaria" in p.inner_text("#again") and not p.is_visible("#results"),(p.input_value("#topic"),p.inner_text("#again"),p.text_content("#again"),p.is_visible("#results"),p.evaluate("Object.keys(localStorage)+localStorage['egr2-last']"),p.errs)); p.click("#again button"); papers(p); ok("last topic opens","malaria" in p.inner_text("#shown")); 
    # understanding
    q=new()
    for t,want,no in(("heat stroke","mention heat stroke","extreme"),("breast cancer screening","mention breast cancer (or","breast and"),("mental helath","mental health",None),("dengue in Lahore","in Lahore, Pakistan only","and Lahore"),("what is the effect of smog on asthma","mention smog (or","what is")):
        q.fill("#topic",t); q.press("#topic","Enter"); q.wait_for_function("document.getElementById('shown').textContent.startsWith('Results')",timeout=20000); u=uses(q); print("  ",t,"=>",u.replace("\n"," / "),"| compares",q.inner_text("#rowBtn").split("\n")[0]); ok("reads "+t,want in u and (not no or no not in u),u)
        if t=="dengue in Lahore": ok("place in topic changes the comparison","People" in q.inner_text("#rowBtn"),q.inner_text("#rowBtn"))
        if t=="mental helath": ok("spelling corrected",q.input_value("#topic")=="mental health" and "Search for “mental helath” instead" in u,u); q.click("#asTyped"); q.wait_for_function("document.getElementById('shown').textContent.includes('helath')"); ok("can keep typed words","helath" in uses(q))
    ok("comparison returns to places","Places" in q.inner_text("#rowBtn"),q.inner_text("#rowBtn"))
    q.click('#try button >> nth=0'); q.wait_for_function("document.getElementById('shown').textContent.startsWith('Results for “Dengue in Lah')"); ok("try buttons search at once",True); ok("no page errors",not q.errs,q.errs)
    # words, own search, picker
    go(p,"zorbitis"); p.click("#wordsBtn"); ok("suggestions","zorb disease" in p.inner_text("#words").lower()); p.click("#newIdea"); p.fill('[data-add="1"] input',"nepal"); p.press('[data-add="1"] input',"Enter"); p.click("#wordsOk"); p.wait_for_timeout(200); ok("idea added","nepal" in uses(p).lower(),uses(p))
    p.click("#wordsBtn"); p.click("#rawSwap"); p.fill("#rawBox",'(mental[tiab]'); p.click("#wordsOk"); ok("bracket check",p.is_visible("#words")); p.fill("#rawBox",'"mental health"[tiab] AND youth[tiab]'); st["log"].clear(); p.click("#wordsOk"); papers(p); p.wait_for_function(GD,timeout=90000); ok("own search used",any('"mental health"[tiab] AND youth[tiab]' in x for x in st["log"]["pubmed"]))
    mp(p); p.click("#rowBtn"); p.click("#pickClear"); p.click('[data-cat="years"]'); p.click("text=Since 2000"); p.click("#pickOk"); ok("picker redraws the map",p.is_visible("#mapView") and "Years (5)" in p.inner_text("#rowBtn")); p.wait_for_function(DONE,timeout=90000); ok("map uses it","2015 to 2019" in p.inner_text("#map"))
    p.reload(); ok("choices survive reload","Years (5)" in p.inner_text("#rowBtn"))
    # one database down, then carry on
    q=new(); st["down"]={"doaj"}; go(q,"asthma"); mp(q); ok("one db down","DOAJ couldn't be reached" in q.inner_text("#mapNote") if q.is_visible("#mapNote") else "DOAJ couldn't be reached" in q.text_content("#mapNote"),q.text_content("#mapNote")); st["down"]=set(); st["log"].clear(); q.click("#retry"); q.wait_for_timeout(300); q.wait_for_function("!document.getElementById('progLine').offsetParent",timeout=60000); ok("resume only missing",list(st["log"])==["doaj"],{k:len(v) for k,v in st["log"].items()})
    SZ0=dict(SZ); [SZ.__setitem__(k,60) for k in SZ]; q=new(); go(q,"zorbitis"); mp(q); q.wait_for_selector("#wide button"); ok("wider offered","zorb disorders" in q.inner_text("#wide")); ok("thin topic","Very little research" in q.inner_text("#headline") and "Least studied" in q.inner_text("aside")); q.screenshot(path=SHOTS+"/s-thin.png",full_page=True); q.click("#wide button"); q.wait_for_function("document.getElementById('shown').textContent.includes('Zorb disorders')"); SZ.update(SZ0)
    RW0=dict(RW); [RW.__setitem__(k,.0002) for k in RW]; q=new(); go(q,"breast cancer"); mp(q); q.wait_for_selector("#wide button"); w=q.inner_text("#wide"); ok("big topic, thin places","Compare large lower-income countries" in w and "Search wider" not in w and "well covered" in q.inner_text("#sub"),(w,q.inner_text("#sub"))); RW.update(RW0); q.click("#wide button"); q.wait_for_function("/Nigeria/.test(document.getElementById('map').textContent)"); ok("comparison swapped","Nigeria" in q.inner_text("#rowBtn") or "Places (8)" in q.inner_text("#rowBtn"))
    [SZ.__setitem__(k,0) for k in SZ]; q=new(); go(q,"qwertyish"); mp(q); ok("nothing found is said plainly","No papers mention “qwertyish”" in q.inner_text("#mapNote"),q.inner_text("#mapNote")); SZ.update(SZ0)
    q.click("#helpBtn"); ok("help","PubMed Central" in q.inner_text("#help")); q.click("#help [data-journals]"); ok("journal list","Pakistan Journal of Medical Sciences" in q.inner_text("#journals")); q.screenshot(path=SHOTS+"/s-journals.png"); close(q,"journals"); close(q,"help")
    q=new(); q.click("#start [data-journals]"); ok("journals from start",q.is_visible("#journals")); close(q,"journals")
    # places
    q=new(); n=q.evaluate("document.querySelectorAll('#country option').length"); ok("200 countries",n==201,n); q.fill("#topic","dengue"); q.select_option("#country","Pakistan"); ok("regions listed","Khyber Pakhtunkhwa" in q.inner_text("#region") and "Karachi" in q.inner_text("#region"),q.inner_text("#region")); st["log"].clear(); go(q); L=st["log"]["pubmed"]
    ok("place in the search",any('"Pakistan"[mh]' in x and "dengue" in x for x in L),L[:2]); t=q.inner_text("#paperList [data-list]"); ok("title named",'Pakistan' in q.inner_text("#shown"),q.inner_text("#shown")); q.screenshot(path=SHOTS+"/s-place.png",full_page=True)
    q.select_option("#region","Sindh"); papers(q); ok("region reruns","Sindh, Pakistan" in q.inner_text("#shown"),q.inner_text("#shown")); q.select_option("#country",""); papers(q); ok("back to everywhere",q.inner_text("#shown")=="Results for “dengue”",q.inner_text("#shown"))
    q=new(); go(q,"dengue in Lahore"); ok("typed city sets the box",q.input_value("#country")=="Pakistan" and q.input_value("#region")=="Lahore",(q.input_value("#country"),q.input_value("#region"))); go(q,"measles"); ok("typed place is forgotten",q.input_value("#country")=="",q.input_value("#country"))
    mp(q); q.click("#rowBtn"); q.click('[data-cat="places"]'); q.select_option("#pickOf","Nigeria"); q.click("#pickClear"); q.select_option("#pickOf","Nigeria"); q.click('#pick [data-item="Kano, Nigeria"]'); q.click('#pick [data-item="Lagos, Nigeria"]'); q.click("#pickOk"); q.wait_for_function(DONE,timeout=90000); ok("regions compared","Kano, Nigeria" in q.inner_text("#map"),q.inner_text("#map")[:200]); ok("no errors in places",not q.errs,q.errs)
    # strict place rule, tested on the page's own code
    # soft ideas
    q=new(); go(q,"early career doctor brain drain"); u=uses(q); print("  ",u); ok("hard topics are understood","brain drain" in u and "doctor" in u,u)
    # gaps
    q=new(); go(q,"youth mental health in Pakistan"); q.click("[data-view=gaps]"); q.wait_for_selector("#gapPane .ask1"); g=q.inner_text("#gapView"); print("  ",g[:900].replace("\n"," / ")); ok("gap angles","Costs" in g and "of the topic)" in g and "A question to start from" in g,g[:600]); ok("topic's own group left out","Children and teenagers" not in q.inner_text("#gapList")); q.wait_for_timeout(1500); q.screenshot(path=SHOTS+"/s-gaps.png",full_page=True)
    # what authors say is missing
    ok("authors on the card","Named as missing by 2 papers from Pakistan and 2 reviews worldwide" in q.inner_text("#gapList"),q.inner_text("#gapList")[:900]); ok("authors in the headline","often name as missing" in q.inner_text("#gapSay") and "follow-up over time" in q.inner_text("#gapSay"),q.inner_text("#gapSay")[-400:])
    q.click('#gapList [data-gap]:has(b:text-is("Follow-up over time"))'); q.wait_for_selector("#gapPane .lines"); w=q.inner_text("#gapPane"); ok("sentences shown","Longitudinal studies are needed" in w and "What authors say is missing" in w,w[:900]); ok("sentences are plain text",q.locator("#gapPane .lines img").count()==0 and not q.errs,q.errs); q.screenshot(path=SHOTS+"/s-authors.png",full_page=True)
    q.click("#allSay"); ok("all sentences","economic evaluations are lacking" in q.inner_text("#sheet") and "Costs (" in q.inner_text("#sheet"),q.inner_text("#sheet")[:600]); close(q,"sheet")
    q.click('#gapList [data-gap]:has(b:text-is("Older people"))') if q.locator('#gapList b:text-is("Older people")').count() else q.click('#gapList [data-gap]:has(b:text-is("Policy and law"))'); ok("nothing named is said plainly","No summary was found" in q.inner_text("#gapPane"),q.inner_text("#gapPane")[:500])
    q.click("#gapPane [data-g=save]"); q.click("#savedBtn"); ok("gap saved","youth mental health in Pakistan" in q.inner_text("#saved"),q.inner_text("#saved")[:300])
    with q.expect_download() as d: q.click("#gCsv")
    close(q,"saved"); q.fill("#probeIn","salary"); q.press("#probeIn","Enter"); q.wait_for_function("document.querySelector('#gapPane h3')&&document.querySelector('#gapPane h3').textContent==='Salary'",timeout=60000); ok("own angle","What is known about salary and youth mental health in Pakistan" in q.inner_text("#gapPane"),q.inner_text("#gapPane")[:300]); ok("no errors in gaps",not q.errs,q.errs)
    for nm,w,hh,sch in(("phone",390,844,"light"),("dark",1280,900,"dark"),("phonedark",390,844,"dark")):
        q=new(w,hh,color_scheme=sch); q.screenshot(path=SHOTS+f"/s-{nm}-start.png"); go(q,"youth mental health")
        sc=lambda:q.evaluate("document.documentElement.scrollWidth<=innerWidth"); ok(nm+" papers fit",sc(),q.evaluate("document.documentElement.scrollWidth")); q.screenshot(path=SHOTS+f"/s-{nm}-papers.png",full_page=True); q.click("[data-view=gaps]"); q.wait_for_timeout(500); ok(nm+" gaps fit",sc()); q.screenshot(path=SHOTS+f"/s-{nm}-gaps.png",full_page=True); mp(q); ok(nm+" map fits",sc()); q.screenshot(path=SHOTS+f"/s-{nm}-map.png",full_page=True); ok(nm+" no errors",not q.errs,q.errs)
        if nm=="phone": small=q.evaluate("[...document.querySelectorAll('button,select,input')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<28&&!e.closest('label')).map(e=>e.textContent.slice(0,20)+e.className)"); print("   small targets",small)
    # light and dark
    q=new(color_scheme="light"); bg=lambda:q.evaluate("getComputedStyle(document.body).backgroundColor"); a=bg(); ok("switch offers dark",q.inner_text("#themeBtn").strip()=="Dark mode",q.inner_text("#themeBtn")); q.click("#themeBtn"); d=bg(); ok("dark on",a!=d and q.inner_text("#themeBtn").strip()=="Light mode",(a,d)); q.reload(); ok("dark is remembered",bg()==d and q.inner_text("#themeBtn").strip()=="Light mode",bg()); q.screenshot(path=SHOTS+"/s-switch.png"); q.click("#themeBtn"); ok("light again",bg()==a); ok("no errors in the switch",not q.errs,q.errs)
    q=new(color_scheme="dark"); ok("follows the device",q.inner_text("#themeBtn").strip()=="Light mode" and bg()==d,bg()); q.click("#themeBtn"); ok("light on a dark device",bg()==a,bg())
    q=new(360,740); ok("switch fits a small phone",q.evaluate("document.documentElement.scrollWidth<=innerWidth")); q.screenshot(path=SHOTS+"/s-switch-phone.png")
    ok("still no errors",not p.errs,p.errs)
    b.close()
print("failures",bad)
