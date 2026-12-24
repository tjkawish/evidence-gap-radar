# Evidence Gap Radar

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25602426.svg)](https://doi.org/10.5281/zenodo.25602426)

**Type any topic and pick a country. Get the papers from PubMed and the main journals, and see what has hardly been studied.**

### [Open the tool](https://tjkawish.github.io/evidence-gap-radar/)

It's free, works on a phone and needs no account, key or installation. The tool sets no limit on how many searches you make.

![The research gaps panel for dengue in Pakistan, with a score for each angle and a question to start from](docs/screenshot.png)

## What it does

Say you want to study dengue in Pakistan. What has already been done, and what hasn't? One search answers both:

- **Papers** is one list, without repeats, from PubMed, PubMed Central, NCBI Bookshelf and 40 journal publishers and archives. Pick a country and you see only papers about that country.
- **Research gaps** checks up to 14 angles on your topic, such as costs, trials, older people and people's experiences. Each one shows how many papers there are, their share of the topic, and how many you'd expect from other countries. Open one for a question to start from, sentences in which authors say what is missing, and the papers that exist.
- **Compare** makes a map of any two things, such as countries and study types, and marks the pairs with far fewer papers than you'd expect.

A small country always has fewer papers than a big one, so a low number alone proves nothing. The radar allows for that. If one in ten dengue papers from other countries follows people over time, then about one in ten of Pakistan's should too. Far fewer than that is a gap.

### An example

These counts for dengue in Pakistan were taken on 24 December 2026.

| Angle | PubMed | Europe PMC | DOAJ | Result |
|---|---|---|---|---|
| Follow-up over time | 18 found, 44 expected | 11 found, 35 expected | 25 found, 24 expected | **Big gap**, score 60: two of three agree |

DOAJ disagrees here, and the radar shows you that too.

## How to use it

1. **Type your topic** in ordinary words, pick a country and a region if you want one, and press Search. You can also type the place, as in "dengue in Lahore". Typing mistakes are corrected, and similar words are added for you. The radar shows which words it looks for, and you can change them.
2. **Read the papers.** Strong matches come first. Sort them, pick one publisher, or show only the free ones.
3. **Open Research gaps.** Pick an angle, or add your own, such as "salary". Copy the question or save the gap.
4. **Compare** if you want a map. Pick any two of places, study types, people, health problems, environment, solutions and years. Every country and its regions are there, and you can add your own choices.
5. **Go wider if needed.** When a topic has too few papers, the radar shows how many you'd find by leaving out one word.
6. **Take it with you.** Export papers to Zotero, Mendeley or EndNote, and saved gaps to a spreadsheet. Download the map as a picture or spreadsheet, copy a methods paragraph, or share a link.

### Only papers about your country

There are 200 countries and territories to pick from, and nearly all have their regions. A paper is listed when its title names the country or one of its main cities, or when its summary is mainly about it. Papers that name another country in the title, or only list yours among several, stay behind a button. So do papers by researchers based there that don't say where the study was done.

## Where it searches

| Source | What it covers | Use |
|---|---|---|
| [PubMed](https://pubmed.ncbi.nlm.nih.gov/) (NCBI) | Medicine and health | Papers and counts |
| [PubMed Central](https://pmc.ncbi.nlm.nih.gov/) (NCBI) | Free full papers, searched on the inside too | Papers |
| [NCBI Bookshelf](https://www.ncbi.nlm.nih.gov/books/) (NCBI) | Free books and reports | Papers |
| [Europe PMC](https://europepmc.org/) | PubMed plus preprints and European records | Papers and counts |
| [DOAJ](https://doaj.org/) | Free-to-read journals | Papers and counts |
| Journal publishers, through [Crossref](https://www.crossref.org/) | The publishers and journals listed below | Papers |
| arXiv and Zenodo, through [DataCite](https://datacite.org/) | Preprints and uploads | Papers |
| [OpenAlex](https://openalex.org/) | All subjects, worldwide | Papers (counts too, if you add a free key) |
| [ERIC](https://eric.ed.gov/) | Education and school research (switch it on under "Search in") | Papers and counts |
| [ClinicalTrials.gov](https://clinicaltrials.gov/) | Registered studies | Studies already under way |

**Publishers and journals:** Elsevier and The Lancet, Springer Nature and BMC, Wiley and the Cochrane Library's reviews, Taylor & Francis, SAGE, Oxford, Cambridge, BMJ, JAMA, the New England Journal of Medicine, PLOS, Frontiers, MDPI, JMIR, Wolters Kluwer and the American Heart Association, Karger, Annual Reviews, the American Chemical Society, IOP Science, F1000, Global Health: Science and Practice, WHO journals, the World Bank and the United Nations.

**Pakistan and the region:** Journal of the Pakistan Medical Association, Pakistan Journal of Medical Sciences, Journal of the College of Physicians and Surgeons Pakistan, Journal of Ayub Medical College, and the journal collections of Bangladesh, Nepal, Sri Lanka, Africa and SciELO.

**Preprints and uploads:** medRxiv, bioRxiv, Research Square, Preprints.org, SSRN, OSF, arXiv and Zenodo. These are labelled, because they may not have been peer reviewed.

The list shows papers from these places or from any journal in PubMed. Papers from elsewhere stay behind a button. Each title and summary is checked against what you asked for, and papers that match only in part stay behind a button too.

**The tool doesn't use Google.** ResearchGate, Semantic Scholar and CORE don't let other websites search them.

**Scopus, Web of Science, Embase, the Cochrane Library, CINAHL and PsycINFO** don't let a free web page search their databases. For these, every topic has a search you can copy and paste in through your library.

### Free keys (optional)

Add them under **Search in**. They stay in your browser.

- **OpenAlex:** a [free key](https://openalex.org/settings/api) adds its counts as one more vote. OpenAlex limits daily searches, so the radar doesn't depend on it.
- **PubMed** runs faster with a [free NCBI key](https://www.ncbi.nlm.nih.gov/account/settings/).

## How well it works

Tested on 24 December 2026 against the live databases. The details, including what went wrong, are in [the method](docs/METHODOLOGY.md#8-how-it-was-tested), and you can [run the test yourself](https://tjkawish.github.io/evidence-gap-radar/tests/live.html).

| Question | Result |
|---|---|
| Does the PubMed search find the papers that librarians filed under a topic? | 91.5% in the middle one of 24 new topics (74.5% in version 3.1) |
| Are the first 20 papers on the topic? | 83% to 85% on two sets of new topics (76% in version 3.2) |
| Which paper fits better, one from 3.3 or one from 3.2? | 3.3 in 15 of 27 pairs, 3.2 in 6, about the same in 6 |
| When PubMed shows a shortfall, does DOAJ? | In 95% of 73 cases |
| Do the numbers flag what published reviews call missing? | 27%, against 10% of all angles |
| Do the numbers, or at least two papers from the country? | 51%, against 27% of all angles |

The last two rows matter. A gap here means *less than in other countries*. Reviews often mean *few studies*. That is why the radar also shows what authors say. An angle that isn't flagged may still be worth studying, so look at its share of the topic too.

## What it can't do

- **It counts search results.** Nobody has read those papers to check that they fit.
- **It can miss papers** that use unusual words. Check the words under your topic before you trust a gap.
- **A gap may have a good reason.** The question might not matter there, or might be impossible to study.
- **It finds leads for a proper review.** It doesn't replace one.

The rule for calling something a gap, the tests and the limits are in [the method](docs/METHODOLOGY.md).

## Run your own copy

The whole tool is one file, including its typeface ([Atkinson Hyperlegible Next](https://www.brailleinstitute.org/freefont/) by the Braille Institute, under the SIL Open Font License). Region names come from [Unicode CLDR](https://cldr.unicode.org/) under the Unicode License. Download `index.html` and open it in a browser, or fork this repository and turn on GitHub Pages. The source is in [`src`](src) and the tests are in [`tests`](tests).

## Cite it

> Latif, T. (2026). *Evidence Gap Radar: finding research gaps across free literature databases* (Version 3.3.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25602426

This DOI always leads to the newest version. On its Zenodo page, every version also has a DOI of its own.

Please cite the original papers too.

## Author

**Tajamal Latif** ([@tjkawish](https://github.com/tjkawish)), public health researcher, Islamabad, Pakistan. ORCID: [0009-0009-6650-3077](https://orcid.org/0009-0009-6650-3077)

Ideas and corrections are welcome: see [how to help](.github/CONTRIBUTING.md). Released under the [MIT License](LICENSE).
