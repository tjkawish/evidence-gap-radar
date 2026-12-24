# Evidence Gap Radar

**Type any topic. Get the papers from PubMed and the main journals, and a map of what has hardly been studied.**

### [Open the tool](https://tjkawish.github.io/evidence-gap-radar/)

It's free, works on a phone and needs no account, key or installation. The tool sets no limit on how many searches you make.

![A gap map of youth mental health research across six South Asian countries and seven study types](screenshot-light.png)

## What it does

Say you want to study youth mental health in Pakistan. What has already been done, and what hasn't?

One search answers both:

- **Papers** is one list, without repeats, from PubMed, PubMed Central and 40 journal publishers and archives.
- **Gap map** compares two things, such as countries and study types. It counts the papers for every pair in several free research databases and marks the pairs with far fewer than you'd expect.

A small country always has fewer papers than a big one, so a low number alone proves nothing. The radar allows for that. If one in five papers on your topic is a cohort study, then about one in five of Nepal's papers should be cohort studies too. Far fewer than that is a gap.

### An example

These counts were taken on 23 December 2026.

| Youth mental health | Papers in PubMed | Expected in PubMed | Result across PubMed, Europe PMC and DOAJ |
|---|---:|---:|---|
| Pakistan and cohort studies | 13 | 39 | **Big gap**, all three agree |
| Nepal and cohort studies | 13 | 34 | **Big gap**, all three agree |
| Bangladesh and randomized trials | 6 | 15 | **Big gap**, all three agree |
| Pakistan and cross-sectional surveys | 70 | 26 | Well studied |

## How to use it

1. **Type your topic** in ordinary words and press Search. Typing mistakes are corrected, and you can go back to what you typed. The radar shows which words it looks for, and you can change them.
2. **Read the papers.** Sort them, pick one publisher, or show only the free ones.
3. **Open the gap map.** It's made while you read. Open a square to see its papers, how each database voted and whether a registered study is already filling the gap.
4. **Change what it compares.** Pick any two of places, study types, people, health problems, environment, solutions and years. There are more than 280 ready-made choices, and you can add your own. If your topic already names a place, the map compares groups of people instead.
5. **Go wider if needed.** When a topic has too few papers to compare, the radar offers a broader one, such as heat stress disorders for heat stroke.
6. **Take it with you.** Export papers to Zotero, Mendeley or EndNote. Download the map as a picture or spreadsheet, copy a methods paragraph, or share a link.

## Where it searches

| Source | What it covers | Use |
|---|---|---|
| [PubMed](https://pubmed.ncbi.nlm.nih.gov/) (NCBI) | Medicine and health | Papers and map |
| [PubMed Central](https://pmc.ncbi.nlm.nih.gov/) (NCBI) | Free full papers, searched on the inside too | Papers |
| [Europe PMC](https://europepmc.org/) | PubMed plus preprints and European records | Papers and map |
| [DOAJ](https://doaj.org/) | Free-to-read journals | Papers and map |
| Journal publishers, through [Crossref](https://www.crossref.org/) | The publishers and journals listed below | Papers |
| arXiv and Zenodo, through [DataCite](https://datacite.org/) | Preprints and uploads | Papers |
| [OpenAlex](https://openalex.org/) | All subjects, worldwide | Papers (map too, if you add a free key) |
| [ERIC](https://eric.ed.gov/) | Education and school research (switch it on under "Search in") | Papers and map |
| [ClinicalTrials.gov](https://clinicaltrials.gov/) | Registered studies | Studies already under way |

**Publishers and journals:** Elsevier and The Lancet, Springer Nature and BMC, Wiley and the Cochrane Library's reviews, Taylor & Francis, SAGE, Oxford, Cambridge, BMJ, JAMA, the New England Journal of Medicine, PLOS, Frontiers, MDPI, JMIR, Wolters Kluwer and the American Heart Association, Karger, Annual Reviews, the American Chemical Society, IOP Science, F1000, Global Health: Science and Practice, WHO journals, the World Bank and the United Nations.

**Pakistan and the region:** Journal of the Pakistan Medical Association, Pakistan Journal of Medical Sciences, Journal of the College of Physicians and Surgeons Pakistan, Journal of Ayub Medical College, and the journal collections of Bangladesh, Nepal, Sri Lanka, Africa and SciELO.

**Preprints and uploads:** medRxiv, bioRxiv, Research Square, Preprints.org, SSRN, OSF, arXiv and Zenodo. These are labelled, because they may not have been peer reviewed.

The list shows papers from these places or from any journal in PubMed. Papers from elsewhere stay behind a button. Each title and summary is checked against what you asked for, and papers that match only in part stay behind a button too.

**The tool doesn't use Google.** ResearchGate, Semantic Scholar and CORE don't let other websites search them.

**Scopus, Web of Science, Embase, the Cochrane Library, CINAHL and PsycINFO** don't let a free web page search their databases. For these, every topic and every square has a search you can copy and paste in through your library.

### Free keys (optional)

Add them under **Search in**. They stay in your browser.

- **OpenAlex:** a [free key](https://openalex.org/settings/api) adds it to the map as one more vote. OpenAlex limits daily searches, so the radar doesn't depend on it.
- **PubMed** runs faster with a [free NCBI key](https://www.ncbi.nlm.nih.gov/account/settings/).

## What it can't do

- **It counts search results.** Nobody has read those papers to check that they fit.
- **It can miss papers** that use unusual words. Check the words under your topic before you trust a gap.
- **A gap may have a good reason.** The question might not matter there, or might be impossible to study.
- **It finds leads for a proper review.** It doesn't replace one.

The rule for calling something a gap, and its limits, are in [METHODOLOGY.md](METHODOLOGY.md).

## Run your own copy

The whole tool is one file, including its typeface ([Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) by the Braille Institute, under the SIL Open Font License). Download `index.html` and open it in a browser, or fork this repository and turn on GitHub Pages.

`evidence-gap-radar.html` is the same tool for AI assistants that have PubMed and Paperguide connectors. There it counts papers in PubMed only, and it can draft a research question for a gap.

## Cite it

> Latif, T. (2026). *Evidence Gap Radar: finding research gaps across free literature databases* (Version 3.0.0) [Computer software]. https://github.com/tjkawish/evidence-gap-radar

Please cite the original papers too.

## Author

**Tajamal Latif** ([@tjkawish](https://github.com/tjkawish)), public health researcher, Islamabad, Pakistan.

Ideas and corrections are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Released under the [MIT License](LICENSE).
