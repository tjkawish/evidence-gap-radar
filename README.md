# Evidence Gap Radar

**See where the research is missing. Name a topic, choose what to compare, and get a map of what has hardly been studied.**

### [Open the tool](https://tjkawish.github.io/evidence-gap-radar/)

It's free, works on a phone and needs no account, key or installation. The tool sets no limit on how many maps you make.

![A gap map of youth mental health research across six South Asian countries and seven study types](screenshot-light.png)

## What it does

Say you want to study youth mental health in Pakistan. What has already been done, and what hasn't?

You type the topic and pick two things to compare, such as countries and study types. The radar counts the papers for every pair in several free research databases. Then it marks the pairs with far fewer papers than you'd expect.

A small country always has fewer papers than a big one, so a low number alone proves nothing. The radar allows for that. If one in five papers on your topic is a cohort study, then about one in five of Nepal's papers should be cohort studies too. Far fewer than that is a gap.

### The built-in example

These counts were taken on 23 December 2026.

| Youth mental health | Papers in PubMed | Expected in PubMed | Result across PubMed, Europe PMC and DOAJ |
|---|---:|---:|---|
| Pakistan and cohort studies | 13 | 39 | **Big gap**, all three agree |
| Nepal and cohort studies | 13 | 34 | **Big gap**, all three agree |
| Bangladesh and randomized trials | 6 | 15 | **Big gap**, all three agree |
| Pakistan and cross-sectional surveys | 70 | 26 | Well studied |

## How to use it

1. **Type your topic** in ordinary words, or press one of the examples. The radar shows which words it will look for, and you can change them.
2. **Choose what to compare.** Pick any two of places, study types, people, health problems, environment, solutions and years. There are more than 280 ready-made choices, and you can add your own.
3. **Press "Find the gaps".** Most maps take well under a minute.
4. **Open a square** to see its papers, how each database voted and whether a registered study is already filling the gap.
5. **Go wider if needed.** When a topic has too few papers to compare, the radar offers a broader one, such as heat stress disorders for heat stroke.
6. **Take it with you.** Download the map as a picture or spreadsheet, copy a methods paragraph, share a link, or export papers to Zotero, Mendeley or EndNote.

Only want papers? Press **Just show me the papers**.

## Where it searches

| Database | What it covers | Use |
|---|---|---|
| [PubMed](https://pubmed.ncbi.nlm.nih.gov/) | Medicine and health | Counts and papers |
| [Europe PMC](https://europepmc.org/) | PubMed plus preprints and European records | Counts and papers |
| [OpenAlex](https://openalex.org/) | All subjects, worldwide | Papers (counts too, if you add a free key) |
| [DOAJ](https://doaj.org/) | Free-to-read journals | Counts and papers |
| [ERIC](https://eric.ed.gov/) | Education and school research (switch it on under "Search in") | Counts and papers |
| [Crossref](https://www.crossref.org/) | Journal articles from most publishers | Papers |
| [OpenAIRE](https://graph.openaire.eu/) | Journals and university repositories, including many local ones | Papers |
| [ClinicalTrials.gov](https://clinicaltrials.gov/) | Registered studies | Studies already under way |

A paper found in several databases is listed only once. The radar checks each title and summary against what you asked for. Papers that match only in part are kept behind a button.

**Google** has its own tab next to the paper list. It searches journal and research websites only, and finds words inside papers that the databases above don't index. Google may show ads there. Its results are never counted in the map.

**Google Scholar** can't be searched by other tools: Google offers no way to do it and blocks attempts. Every paper list has a button that opens the same search there.

**Scopus, Web of Science, Embase, the Cochrane Library, CINAHL and PsycINFO** don't let a free web page search them. For these, every square has a search you can copy and paste in through your library.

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

The whole tool is one file. Download `index.html` and open it in a browser, or fork this repository and turn on GitHub Pages.

`evidence-gap-radar.html` is the same tool for AI assistants that have PubMed and Paperguide connectors. There it counts papers in PubMed only, and it can draft a research question for a gap.

## Cite it

> Latif, T. (2026). *Evidence Gap Radar: finding research gaps across free literature databases* (Version 2.3.0) [Computer software]. https://github.com/tjkawish/evidence-gap-radar

Please cite the original papers too.

## Author

**Tajamal Latif** ([@tjkawish](https://github.com/tjkawish)), public health researcher, Islamabad, Pakistan.

Ideas and corrections are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Released under the [MIT License](LICENSE).
