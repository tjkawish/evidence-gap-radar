# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [3.3.0] - 2026-12-24

Shows what authors themselves call missing, puts the papers that fit best first, and corrects three mistakes in 3.2.

### Added
- **What authors say is missing.** The radar reads paper summaries from the country, and reviews from anywhere, and picks out sentences such as "longitudinal studies are needed". Each angle shows how many papers name it and links to them. Gaps that both the numbers and the authors point to come first.
- **Strong matches** come before papers that only mention the topic.
- **Not relevant**, a button that hides a paper from a topic.
- **Dark mode and light mode**, with a switch in the corner. Until you choose, the page follows your device.
- Labels on papers that were retracted. Notices of corrections and retractions are left out of the list.
- Europe PMC is also searched by subject headings and authors' keywords.
- Longer word lists, and new ones for 26 subjects such as breast cancer, vaccine hesitancy, treatment adherence and hand washing.

### Changed
- DOAJ is searched for both the singular and the plural of each word, because it matches exact words. "Burnout in nurses" in Nigeria went from 16 papers to 30.
- When papers are counted in DOAJ, the country must be named in the summary. This keeps the search short enough for DOAJ to accept.

### Fixed
- DOAJ dropped out of the comparison for some longer topics, because it refuses web addresses over about 4,000 characters.
- "Nurses" searched for all health workers, and "medical students" for all students.
- "Sugar" beside teeth, food or weight was still read as diabetes. The correction in 3.2 didn't reach the search itself.

## [3.2.0] - 2026-12-24

A more complete search and a stricter gap rule, tested against published evidence for the first time. Counts and gaps differ from 3.1.

### Added
- **Fuller searches.** Word lists for more than 150 subjects, narrower subjects from MeSH, and words near each other: "HPV vaccine" finds "vaccination against HPV". "Smog and respiratory disease" in Pakistan went from 14 listed papers to 82, and "antimicrobial resistance in poultry farms" from 17 to 91.
- **A second look.** Every gap is checked with a looser PubMed search before it is called one, and "hardly studied" appears only if that search agrees.
- "Rare everywhere", for angles that hardly any country studies, and each angle's share of the topic.
- When a phrase finds little, a button that searches its words separately.
- The source files, automatic checks and a [live test page](https://tjkawish.github.io/evidence-gap-radar/tests/live.html) that anyone can run. Results are in the [method](docs/METHODOLOGY.md#8-how-it-was-tested).
- Links that open a search: `#q=dengue&in=Pakistan`.

### Changed
- **The gap rule is stricter.** A database needs 5 expected papers instead of 3, and the rule allows for natural differences between countries as well as chance.
- **A country is compared with 40 others** instead of all papers worldwide. Reviews and laboratory studies seldom name a country, so they looked rare everywhere.
- The number shown comes from the middle database, not the largest, so it always fits the verdict.
- Papers appear before the gap counts instead of waiting beside them.
- Papers without a summary are labelled, and need all but one idea in the title.

### Fixed
- The word you typed could be left out: "smog" was searched only as air pollution.
- Studies done on animals were hidden for topics such as poultry farms.
- "Hardly studied" was shown for topics with plenty of papers under other words.
- "Possible gap" was shown when as few as 3 papers were expected.
- Studies of families of Pakistani origin in Britain were listed as studies of Pakistan.
- "Sugar" was read as diabetes beside teeth, food or weight.
- Angles that can't apply are no longer offered, such as older people for a topic about children.

## [3.1.0] - 2026-12-24

### Added
- A country and region choice next to the search box: 200 countries and territories, nearly all with their regions. The list shows only papers about the place you pick.
- Research gaps: 14 angles on your topic with paper counts, a gap score, a question to start from and the papers that exist. You can add your own angles, save gaps and download them.
- NCBI Bookshelf, and a line above the papers that shows how many each NCBI database has, with links.
- A button that adds papers by researchers based in the country.
- Everyday words such as "doctor", "brain drain" and "smog" are linked to the words papers use.
- When a topic has too few papers, the radar shows how many you'd find by leaving out one word.

### Changed
- The gap map is now under Compare, together with its choices.
- The repository holds one page, `index.html`. The method, the picture and the guide for contributors have their own folders, and `evidence-gap-radar.html`, a copy of the same page, is gone.
- Searches in PubMed, PubMed Central and Europe PMC include plurals, so counts are a little higher than in 3.0.

### Fixed
- Papers about other countries appeared in the list when their summary only mentioned the country you asked for.

## [3.0.0] - 2026-12-24

One search now gives both the papers and the gap map, and the tool no longer uses Google.

### Added
- PubMed Central, searched inside the full papers.
- A direct search of 40 journal publishers and archives, including four Pakistani medical journals. You can pick one to see only its papers.
- Spelling correction, using NCBI's own check.
- A label on preprints and author uploads, which may not have been peer reviewed.

### Changed
- The page starts empty instead of with a youth mental health example.
- Changing a choice updates the results straight away.
- If the topic names a place, the map compares groups of people instead of places.

### Fixed
- The example, or an older topic, stayed on screen after you typed a new one or when a search failed. Every search now clears the old results.
- Phrases such as "heat stroke" and "breast cancer" were split into separate words and brought in off-topic papers.

### Removed
- The Google tab, the Google Scholar button and Google's font service.
- OpenAIRE.

## [2.3.0] - 2026-12-24

### Added
- A Google tab next to every paper list. It searches journal and research websites and shows the results inside the radar. Google loads only when you open the tab, and its results are never counted in the map.

## [2.2.0] - 2026-12-24

Better search results. Counts differ from earlier versions.

### Added
- Papers from Crossref and OpenAIRE in every paper list.
- "Search wider" when a topic has too few papers to compare.
- A Google Scholar button at the top of every paper list.

### Changed
- **Cleaner PubMed searches.** Topic headings must be a main point of the paper, and age and sex headings are no longer used. They brought in many off-topic papers.
- **Countries include their main cities and provinces,** so a paper that names only Karachi counts for Pakistan.
- **Paper lists check each title and summary** against what you asked for. Papers that match only in part are kept behind a button.

## [2.1.0] - 2026-12-23

### Changed
- **No daily limit.** The map now counts in PubMed, Europe PMC and DOAJ by default. OpenAlex, which limits daily searches, still adds papers to the lists. It counts towards the map only if you add a free key.

### Fixed
- A topic with hardly any papers was reported as having "no clear gaps". The radar now says that there is very little research and lists the least studied places first.
- Squares with nothing in any database now say "No papers" instead of "Too few".

## [2.0.0] - 2026-12-23

A new version of the whole tool.

### Added
- **More databases:** gaps are now judged across PubMed, Europe PMC, OpenAlex, DOAJ and ERIC. Each database votes, and more than half must agree.
- **Plain-language topics:** type a topic in ordinary words. The radar finds similar words and shows them, and you can change them. Writing your own PubMed search still works.
- **More than 280 ready-made choices** for places, study types, people, health problems, environment, solutions and years. You can add your own.
- Papers from all databases in one list without repeats, with sorting, a free-to-read filter, summaries and saving.
- Export to Zotero, Mendeley and EndNote.
- Registered studies from ClinicalTrials.gov for each square.
- Copy-ready searches for Scopus, Web of Science, Embase, the Cochrane Library, CINAHL and PsycINFO.
- "Just show me the papers", for when you don't need a map.
- Download the map as a picture, share it as a link, print it, or copy a methods paragraph.
- A start and end year.

### Changed
- A new design with one main button, plain words, hatching as well as colour for gaps, and a phone layout.
- **Gap rule:** a database needs at least 3 expected papers before it can judge. "Well studied" now also needs 25% more papers than expected.
- PubMed leaves out animal-only studies instead of requiring the "humans" heading, so new papers are counted sooner.

### Removed
- The separate beyond-PubMed check. OpenAlex now counts towards the map itself.

## [1.1.0] - 2026-12-23

### Changed
- **Gap rule:** a cell is now flagged only when z ≤ −2 *and* it holds at most 75% of its expected papers. Before, z alone could flag small shortfalls in cells with many papers. Empty cells with at least one expected paper are still flagged. Maps made with 1.0.0 may show more gaps than the same map does now.
- The CSV export has a "Flagged gap" column.

### Fixed
- Beyond-PubMed check: papers were described as outside PubMed whenever they weren't in the five papers listed. Each one is now checked against PubMed and the cell's own search.
- Beyond-PubMed check: rows such as time periods, "Under-5s" and "DR Congo" could never match, so the check always said it supported the gap.
- Beyond-PubMed check: a paper must now match your topic as well as the row and column.
- Beyond-PubMed check: papers that arrive with only a DOI are looked up in PubMed. Paperguide gives no PubMed IDs, so in the connector version every paper would otherwise look as if it were missing from PubMed.
- Abstracts from OpenAlex are put back in word order, so phrases such as "focus group" can match.
- A run that failed partway now resumes where it stopped. A run that fails completely no longer replaces the saved map with a blank one.
- A failed connection check at page load no longer locks the page offline. Pressing **Map the gaps** tries again.
- Axis headings for the province and outcome presets ("Provinces", "Outcomes").
- Low-contrast text in strongly coloured cells, in both themes.
- Google Scholar links: year ranges are passed as years, and long searches are shortened to fit Scholar's limit.
- `evidence-gap-radar.html` now searches live when opened as an ordinary file.

### Added
- Optional OpenAlex API key, and a clear message when the keyless daily allowance runs out.
- Edits to the topic, rows and columns survive a page reload.
- A link preview and a page icon.
- A warning when PubMed doesn't recognise a term in your query.

## [1.0.0] - 2026-10-05

### Added
- Gap matrix with live PubMed counts for every row × column cell.
- Expected counts under independence (`row × column ÷ topic`) and Poisson z-score gap flags.
- Two colour modes: *vs expected* (diverging) and *paper count* (log scale).
- Ranked list of the biggest gaps, plus patterns across the map.
- Cell inspector showing the search string, a PubMed link and the top five PubMed papers with DOIs.
- Beyond-PubMed spot check against OpenAlex, or Paperguide in the connector version.
- Google Scholar link for each cell.
- Presets:
  - topics: youth mental health, heat and pregnancy, zero-dose immunization, urban slums, maternal nutrition
  - axes: South Asian countries, Pakistan's provinces, high-burden LMICs, study designs, populations, outcomes, time periods
- Optional NCBI API key setting.
- Copy-as-table and CSV export with search strings.
- Built-in example map (a PubMed snapshot from 5 October 2026).
- Connector version with PubMed and Paperguide connectors and AI-drafted research questions.
- GitHub Pages deployment workflow.
