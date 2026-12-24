"""Puts the files in this folder together into one page:  python3 src/build.py <folder>"""
import os,sys
d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'')
r=lambda f:open(d+f,encoding='utf-8').read()
import base64
W=base64.b64encode(open(d+'font.woff2','rb').read()).decode()
FONT="/* Atkinson Hyperlegible Next, Braille Institute, SIL Open Font License 1.1 */\n@font-face{font-family:'Atkinson Hyperlegible Next';font-weight:200 800;font-display:swap;src:url(data:font/woff2;base64,"+W+") format('woff2')}\n"
ICON='''<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230b4a46'/%3E%3Cg fill='%23fff'%3E%3Crect x='6' y='6' width='9' height='9' rx='2'/%3E%3Crect x='17' y='6' width='9' height='9' rx='2'/%3E%3Crect x='6' y='17' width='9' height='9' rx='2'/%3E%3C/g%3E%3Crect x='18' y='18' width='7' height='7' rx='1.5' fill='none' stroke='%23ff8f45' stroke-width='2' stroke-dasharray='3 2'/%3E%3C/svg%3E">'''
DESC="Type any topic. Get the papers from PubMed and the main journals, and a map of what has hardly been studied. Free, with no sign-up."
def page(host=''):
    og='' if host else f'''<meta property="og:type" content="website"><meta property="og:title" content="Evidence Gap Radar"><meta property="og:description" content="{DESC}">
<meta property="og:url" content="https://tjkawish.github.io/evidence-gap-radar/"><meta property="og:image" content="https://tjkawish.github.io/evidence-gap-radar/docs/screenshot.png"><meta name="twitter:card" content="summary_large_image">\n'''
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Evidence Gap Radar</title>
<meta name="description" content="{DESC}">
<meta name="author" content="Tajamal Latif">
{og}{ICON}
<style>
{FONT}{r('style.css')}</style>
<script>try{{var t=JSON.parse(localStorage.getItem("egr2-theme"));if(t==="dark"||t==="light")document.documentElement.dataset.theme=t;}}catch(e){{}}</script>
</head>
<body>
{r('body.html')}<script>
(function(){{
"use strict";
const HOST="{host}"; // set only when the page runs inside an AI assistant
{r('regions.js')}{r('lib.js')}
{r('homes.js')}
{r('engine.js')}
{r('words.js')}{r('gaps.js')}{r('authors.js')}{r('app.js')}}})();
</script>
</body>
</html>
'''
if __name__=='__main__':
    o=sys.argv[1] if len(sys.argv)>1 else '.'
    open(o+'/index.html','w',encoding='utf-8').write(page())
