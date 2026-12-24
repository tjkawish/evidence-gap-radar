# Methodology

How Evidence Gap Radar 3.3 turns search counts into gaps, and what those gaps can and can't tell you.

## 1. What gets counted

Your topic is stored as one or more *ideas*, each with a list of words. A paper must match every idea, and any word in the list will do. Each row and column of the map works the same way.

**Where the words come from**

1. The word you typed is searched for. The exceptions are words that are too general, such as "heat" or "water", and everyday words that mean something else in papers: "sugar" is read as diabetes, unless the topic is about teeth, food or weight.
2. More than 150 common public health subjects have a word list written by hand. "Respiratory disease" also looks for asthma, COPD, pneumonia and bronchitis. It doesn't work in reverse: "bronchitis" looks only for bronchitis. Some words are only related, such as "vaccination coverage" for zero-dose children. They are searched for, but papers that have nothing closer rank lower.
3. Anything else is looked up in MeSH, the subject headings of the US National Library of Medicine. The radar takes the official name, its other names, and up to 18 narrower subjects one or two steps below it. When MeSH doesn't know a phrase, the radar asks PubMed how it reads it.
4. A phrase that is a MeSH subject of its own is kept whole: "heat stroke" is one idea, not "heat" and "stroke". Its words are also looked for near each other, in any order, so "HPV vaccine" finds "vaccination against HPV". Only PubMed and Europe PMC can do this.
5. Words that MeSH doesn't know go through NCBI's spelling check. The correction is used only when fewer than 20 PubMed papers contain the words as typed, and you can switch back.

**What isn't required.** Words that say where a study took place or what kind of effort it was ("farms", "community", "control", "programme") put papers higher in the list but aren't required. When fewer than 15 PubMed papers worldwide match every idea, the least useful idea becomes optional in the same way. The line under the search box says so. The place is never optional.

PubMed, Europe PMC, DOAJ and PubMed Central look for the exact word, so the radar adds the plural or singular of each one.

In every database, the radar counts:

| Quantity | Meaning |
|---|---|
| `T` | All papers on the topic |
| `R` | Papers on the topic for one row, such as Pakistan |
| `C` | Papers on the topic for one column, such as cohort studies |
| `O` | Papers on the topic for the row and the column together |

A map with *r* rows and *c* columns takes `1 + r + c + r × c` searches in each database.

`R`, `C` and `T` are counted directly. They aren't added up from the squares, because one paper can mention two countries and many papers fall outside every row or column you chose. So each square is compared with the topic as a whole.

## 2. How each database is searched

| Database | Where the words must appear |
|---|---|
| PubMed | Title or abstract, or a MeSH heading or publication type under the rules below |
| Europe PMC | Title or abstract, or a subject heading or keyword under the rules below |
| OpenAlex (counted only with a free key) | Title or abstract |
| DOAJ | Title or abstract |
| ERIC | Title or description |

- **PubMed** leaves out studies done only on animals: `NOT (animals[mh] NOT humans[mh])`. Topics about farms, food, germs, insects or wildlife always include them, because PubMed files much One Health research that way. New papers that don't have MeSH headings yet are kept.
- **Europe PMC** keeps MeSH headings and authors' keywords in one field. The radar looks there for the headings and the first eight words of each idea. It leaves out very broad headings, age and sex headings, and words that are only related. With them, one search rose from 146 to 792 results, most of them on something else. Without them, counts rose by about 8 to 18% for seven topics tried, and by 31% for "maternal nutrition" in Pakistan.
- **DOAJ** takes a search only in the web address and refuses more than about 4,000 characters. So long word lists are shortened there, always in the same way for the country, the countries it is compared with, and every angle. When papers are counted, the place must be in the summary. The list of papers uses the title too, and more words.
- **MeSH headings in PubMed** find papers that use other words. So:
  - a heading counts wherever it appears on a paper (`[mh]`), with everything narrower under it
  - about 45 very broad headings, such as Mental Health, Diet and Public Health, must be a main point of the paper (`[majr]`), or they bring in papers on nearly everything
  - age and sex headings, such as Adolescent or Child, aren't used, because PubMed puts them on every study with one such participant. The words for those groups are used instead.
  - study type headings are used without the narrower headings below them where those are too broad, as with cohort studies
- **Places** include major cities and provinces for 33 countries, because many papers name only those. Words such as "Pakistani" are left out of the searches, because they bring in studies of families living abroad. Regions of other countries are searched together with the name of the country, because many region names are used twice. Seven large countries are the exception, where papers often name a region alone.
- If you write your own PubMed search, the radar translates it for the other databases. Field tags become title and abstract words there.

## 3. Expected papers

If research on the topic were spread evenly, each row would have the same mix of columns as the whole topic:

```
E = R × C / T
```

This is the expected count in a chi-square test of independence.

**What a country is compared with.** `T` and `C` count only papers that name at least one of 40 countries (or yours). They are a mix of high-, middle- and low-income countries from every inhabited continent. Reviews and laboratory studies seldom name a country, so a comparison with all papers would make them look rare in every country. The same applies on the map when you compare countries. The list is `YARD` in [`src/lib.js`](../src/lib.js).

**How unusual a count is.** The chance of finding `O` papers or fewer when `E` are expected comes from a negative binomial distribution with mean `E` and variance `E + (0.25 × E)²`. A Poisson distribution would allow only for luck. The extra term allows for the fact that countries differ by about a quarter anyway (see section 8).

## 4. What each database says

The first rule that fits is used.

| Rule | Reading |
|---|---|
| `O ≥ 5`, `O ≥ 1.25 × E`, and a count that high has a probability of 1% or less | Well studied |
| `E < 5` | Too few to judge |
| `O ≤ 0.75 × E`, and a count that low has a probability of 1% or less | Gap |
| Anything else | About right |

Five expected papers is the usual minimum for a chi-square test. The 75% and 125% limits keep small differences in large counts from being flagged. They are judgements.

## 5. Putting the databases together

Counts are never added up, because the same paper is often in several databases. Each database that has enough papers gets one vote.

- **Gap:** more than half say gap.
- **Big gap:** a gap where the middle (median) database has at most half the expected papers.
- **Possible gap:** no majority for a gap, but the middle database has at most 75% of the expected papers, and a count that low has a probability of 10% or less.
- **Well studied:** more than half say well studied.
- **Databases differ:** exactly half say gap, or some say gap while others say well studied, with no majority.
- **Too few to judge:** when several databases are searched, at least two must have enough papers. Otherwise there's no verdict.
- **No papers:** too few to judge, and nothing was found in any database. The topic may never have been studied there, but the numbers alone can't prove it.
- **About right:** everything else. It means that no clear difference was found. With small numbers, a real shortfall can hide here.

The number shown comes from the middle database among those that could judge, because that is the one the verdict rests on. The tabs above the map show each database on its own.

PubMed and Europe PMC share most of their records, so their votes aren't independent. Agreement from DOAJ or OpenAlex tells you more than agreement between those two.

When more than half of the squares have too few papers to judge and no gap is found, the radar says that there is very little research. It then lists the total papers for each row, fewest first, and offers a broader topic: one step up in MeSH, or a related choice from its own lists. If a database has 2,000 papers or more on the topic, the topic is wide enough and the choices are what's thin, so it offers other things to compare instead.

## 6. The research gaps list

The radar counts the topic with each of 14 angles, plus any you add. An angle that is already part of your topic is left out. So is one that can't apply: older people for a topic about children, children for one about dementia, or women and men compared for one about pregnancy. That second rule was added after the tests in section 8, which counted those angles too.

- **With a country chosen,** the yardstick is the same topic in 40 countries: `E = (topic in Pakistan) × (topic and costs, 40 countries) / (topic, 40 countries)`.
- **Without a country,** the yardstick is health research as a whole: papers that mention health, patients or disease.

Yardstick counts are kept in your browser for the rest of the month.

**What "gap" means here.** It means *fewer papers than this topic gets in other countries*. It doesn't mean "few papers". Many reviews use "gap" in the second sense, so the radar shows both: every angle has its share of the topic, and an angle that makes up 3% of papers or less, both here and in the 40 countries, is marked **Rare everywhere**. That could be a gap for the whole field, or a question that matters little for the topic.

**A second look.** Before anything is called a gap, PubMed is searched again in a much looser way: PubMed's own reading of your words, or any word on the list anywhere in the record. If the looser search finds more than 85% of the expected papers, the gap becomes a possible gap, because it may be only a matter of wording. When a topic has fewer than 30 papers, the same looser search decides what the page says. "Hardly studied" appears only if the looser search agrees. Otherwise the page says how many papers it finds and links to them.

The score is `100 × (1 − O/E)` for the middle database, never below 0. It is shown only for gaps and possible gaps. When fewer than about 15 papers are expected and the count is low but not low enough, the angle says "Few papers", because the numbers can't settle it either way.

The suggested questions are fixed sentences filled in with your topic. They're a place to start, not a finished research question.

### What authors say is missing

The numbers can't see a gap that exists in every country. Authors often name those. So the radar runs two more searches in Europe PMC:

- summaries on the topic from the country, up to 100
- reviews on the topic from anywhere, up to 60

Both look for phrases such as "few studies", "lack of evidence", "research gap" and "future research". Papers that don't fit the topic and the country are dropped. Each summary is split into sentences, and a sentence is kept if research words and words for "missing" or "needed" stand close together, as in "longitudinal studies are needed" or "no economic evaluations were found". If the same part of the sentence names an angle, it is listed there. "Mostly cross-sectional" counts as missing follow-up over time. Everything else is under "Something else".

- An angle shows how many papers from the country, and how many reviews from anywhere, name it.
- Two papers from the country are needed before an angle moves up the list. A gap in the numbers that authors name too comes first.
- The score doesn't change. The two signals stay apart, so you can judge each one.

These are fixed rules, not a reader. They miss gaps put in other words, and only summaries are read. Read the paper before you quote a sentence.

## 7. The list of papers

The list for a topic, an angle or a square works the same way. It uses the databases that are counted plus:

- **PubMed Central**, where the first idea must be in the title or abstract and the others may be anywhere in the paper
- **NCBI Bookshelf**
- **Crossref**, limited to the publishers and journals named in the [README](../README.md)
- **DataCite**, limited to arXiv and Zenodo
- **OpenAlex**

So a list can be longer than the count in the square. These sources don't affect the counts. Crossref can't count exact matches, PubMed Central overlaps with PubMed, and OpenAlex limits daily searches (it can count if you add a free key).

Papers are merged by DOI, PubMed ID or title. Notices of corrections and retractions are left out. A paper that was itself retracted stays, last and labelled.

**Which papers come first.** The radar judges how strongly a paper is about each part of your topic, and about the place:

| Strength | When |
|---|---|
| 3 | The title names it |
| 2 to 2.4 | The summary names it twice or more, or in the sentence that states the aim, or it is a main heading or a keyword |
| 1.6 | The title has only a related word |
| 0.6 to 1.2 | One mention in the summary, or only related words there |

The weakest part counts most, because a paper on air pollution alone isn't about air pollution and asthma. Papers rank higher when the parts are named close together, when the title has the word you typed, and a little when several databases found them. A **strong match** has at least 1.8 for every part and the place, and names the parts together or all in the title. The rest are listed under "Also mention it". Papers you mark **Not relevant** are hidden for that topic, in your browser only.

The radar also looks for each thing you asked for in the title, summary and keywords:

- **Every one is there:** the paper is listed. For papers found in PubMed, one idea may be missing from the words if another is in the title, because a librarian filed the paper under it.
- **Something is missing:** the paper goes behind "Show … that match only in part". Many of these were found through a MeSH heading, or name the rest of the topic only inside the paper.
- **It isn't about the country you chose:** the title decides first. If it names your country or one of its main cities, the paper is listed. If it names only another country, the paper goes behind "Show … that only mention" your country. If it names none, the summary decides: your country must be the only one named, the one named most often, or named at least twice with no more than two others. A PubMed paper whose title and summary name no country is kept, because PubMed's librarians filed it under yours. Studies elsewhere of families with roots in your country, such as British cohorts with parents of Pakistani origin, are kept apart too.
- **Its researchers are based in the country, but it doesn't say where the study was done:** you can add these with a button, and they're labelled.
- **It comes from another journal:** if the paper isn't in PubMed and isn't from a listed publisher, it goes behind "Show … from other journals".
- **It is a preprint or a Zenodo upload:** it is labelled and placed lower.
- **There is no summary to check:** the paper is listed if a database matched the whole search and the title names all but one of the ideas. It is labelled, and the page says how many there are.

"Studies already under way" is a search of ClinicalTrials.gov, so it covers registered studies only.

## 8. How it was tested

All tests ran on 24 December 2026 against the live databases. The first four parts were measured with version 3.2, and the last three with version 3.3. You can repeat them on the [live test page](https://tjkawish.github.io/evidence-gap-radar/tests/live.html). The topics, reviews and answers are in [`tests/benchmark.js`](../tests/benchmark.js).

### Does it find the papers?

PubMed's librarians read each indexed paper and file it under subject headings. For a topic such as "asthma and obesity", papers filed under both headings, at least one of them as a main subject, are papers that a good search should find. The test counts how many it does find.

Three sets of topics were used. The first (35 topics) was used to improve the word lists. The second (25 topics) showed that those changes had helped only the first set: matching by words alone found 71% before and 68% after. That led to matching nearby words. The third set of 24 topics was written before that change was tried, and nothing was adjusted to it before scoring.

| Third set, middle topic | Version 3.1 | Version 3.2 |
|---|---|---|
| Full PubMed search | 74.5% | **91.5%** |
| Words alone, as Europe PMC and DOAJ search | 58% | 60% |
| Share of results filed under both headings (words alone) | 27.5% | 24% |

- The full search uses the same headings that define the answer, so part of its score is built in. It measures whether the radar works out the right headings from everyday words. The words-alone line is the stricter test, and it barely moved.
- The last line is low for both versions, because a paper can be on a topic without being filed under both headings.
- The worst topic was "dental caries and sugar", at 4%: "sugar" was read as diabetes. That was corrected afterwards, and the scores above are from before the correction.

### Do the databases agree?

PubMed and DOAJ are the least alike of the three databases counted by default. On 49 topics in 16 countries, 309 angles had at least 8 expected papers in both.

- The ratios of found to expected papers had a correlation of 0.78 (on a log scale).
- Where PubMed had a shortfall of a quarter or more, DOAJ was also below expected in 95% of 73 cases.

The two databases share some papers, so they aren't fully independent.

### Do its gaps match what reviewers say?

Only partly. Published scoping reviews of one country's research often say what is missing ("few longitudinal studies") or well covered. 88 such statements were written down from the abstracts of 49 reviews, before the radar was run on them, and compared with its results.

| | Radar: gap or possible gap | Rare everywhere | Neither | Too few to judge |
|---|---|---|---|---|
| Reviewers said **missing** (70) | 19 | 7 | 32 | 12 |
| Reviewers said **covered** (18) | 0 | | 15 | 3 |

- Of the 58 "missing" statements it could judge, the radar flagged 19 (33%). Across all angles it flags 12%. So an angle that reviewers call missing is nearly three times as likely to be flagged as angles in general, but two thirds are still not flagged. Many of the statements are about studies that follow people over time, an angle the radar flags more often than most, which explains part of the difference.
- It never called something a gap that reviewers called well covered.
- "Rare everywhere" didn't separate missing from other angles, so treat it as information and not as a finding.
- The two mean different things by "gap". Most of the misses were angles that are a small share of the topic in every country, such as trials of burnout in nurses.
- The first 30 reviews were used to adjust the rules. On the other 19, scored before any further change, the radar flagged 5 of the 21 statements it could judge (24%), and 16% of all angles. That is a small sample, and a weaker result than the total.

**What this means for you:** a flagged angle deserves a closer look. An angle that isn't flagged may still be a gap in the ordinary sense, so look at its share as well.

### How often is a gap only chance?

Searches were simulated with 14 angles, three overlapping databases and no real gaps. If angles vary by 20% between countries, a 200-paper topic had at least one false clear gap in 45% of searches under the rule of version 3.1, and in 2% under the present rule. If they vary by 30%, the figures are 72% and 11%. The variation seen across the first 30 topics was roughly between those two. Bigger topics are flagged more easily: with 1,000 papers and 30% variation, a quarter of searches had a false gap.

### Are the first papers on the topic? (3.3)

The first 20 papers from both versions were mixed, shuffled and judged from their titles and summaries, with the help of AI. A paper was on topic if it was about every part of the topic and the place.

| | 3.2 | 3.3 |
|---|---|---|
| 9 topics used to build the ranking | 75% | 93% |
| 10 topics judged afterwards | 76% | 85% |
| 8 more new topics, published version | not tested | 83% |

The last two rows are the fair ones. The weakest topics were longer phrases such as "food insecurity and pregnancy" (45%), "hypertension treatment adherence" and "breast cancer screening" (60%). Two small corrections followed the last test: papers on people who moved abroad are kept apart, and "maternal" counts for less than "pregnancy".

In a second test, the author of the radar compared 27 pairs of papers on 7 topics, one from each version, without knowing which was which. He chose the one from 3.3 in 15 pairs, the one from 3.2 in 6, and called 6 about the same. That favours 3.3, but 27 pairs is too few to be sure (sign test, p = 0.08). Pairs on "air pollution and child health" went against 3.3. The rule behind that was corrected.

### Does it find more papers? (3.3)

A fourth set of 24 topics was written before the new word lists were measured on it. In PubMed, words alone found 61.5% of the papers filed under both headings before, and 63.5% after. So longer lists helped little on new topics. Among papers that have a summary, the figure was 74%. This matters mainly for DOAJ, which has no subject headings to search.

### Do authors name what reviewers call missing? (3.3)

The same 49 reviews were used with the published code, and each review's own summary was left out. They hold 70 "missing" and 18 "covered" statements. "The numbers" means a gap or a possible gap.

| Flagged by | Reviewers said missing | Reviewers said covered | All angles |
|---|---|---|---|
| The numbers | 27% | 0 of 18 | 10% |
| At least 2 papers from the country | 40% | 4 of 18 | 21% |
| Either of these | 51% | 4 of 18 | 27% |
| Either, or a fifth of the reviews from anywhere | 60% | 6 of 18 | 29% |
| Both the numbers and at least 1 paper | 20% | 0 of 18 | 6% |

The wider the net, the more it catches of both kinds. Worldwide reviews ask for trials and follow-up studies on nearly every topic, so the page shows them but doesn't rank by them. In a sample of 40 sentences, about 34 really said that research on that angle was missing.

## 9. Limits

1. **An even spread is a yardstick, not a target.** Some pairs should be rare. A gap says "less than the usual mix", not "too little".
2. **The yardstick is other countries' research.** High-income countries publish much of it, so a gap can reflect funding as much as neglect. In the tests below, studies that follow people over time and studies of older people ran about a third below the yardstick in the middle country and topic.
3. **Search results aren't studies.** In the counts, a paper that only mentions Pakistan counts as Pakistan. The list of papers is stricter, so the two can differ.
4. **Indexing takes time.** The newest papers often lack MeSH headings, so recent years can look thin in PubMed.
5. **Chance.** By the simulation in section 8, between 2% and 11% of searches on a 200-paper topic still show a clear gap where there is none, and more on bigger topics. "Possible gap" is weaker, as its name says.
6. **What authors say is not a count.** "More research is needed" is a habit as well as a finding.
7. **Languages.** The words are in English. Research published only in other languages is mostly missed.

## 10. Repeating a map

Every square shows the exact search used in each database, and the spreadsheet holds all of them with the counts. Databases grow daily, so note the date of your map. A shared link repeats the searches and gives new counts.

## 11. Text for your methods section

**Copy methods text** under the map writes this paragraph with your own choices, databases and date. Attach the spreadsheet as a supplementary file.

## Earlier versions

Versions 1.0 and 1.1 used PubMed only, compared raw PubMed queries and flagged empty squares from one expected paper. Versions 2.0 and 2.1 used broader MeSH headings and country names alone. Before version 3.0, some phrases were split: "heat stroke" was searched as extreme heat and stroke. Before version 3.1, plurals weren't added. Before version 3.2, the yardstick was all papers worldwide, a gap needed 3 expected papers and a Poisson z-score of −2, and phrases were matched only word for word. Before version 3.3, only words were searched in Europe PMC, DOAJ was searched without plurals and dropped out for long topics, and papers were ranked mainly by how many databases found them. Maps made with earlier versions will differ. See the [changelog](../CHANGELOG.md).
