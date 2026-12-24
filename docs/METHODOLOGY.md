# Methodology

How Evidence Gap Radar 3.1 turns search counts into gaps, and what those gaps can and can't tell you.

## 1. What gets counted

Your topic is stored as one or more *ideas*, each with a list of similar words. A paper must match every idea, and any word in the list will do. Each row and column of the map works the same way.

A phrase that is a MeSH subject of its own is kept whole: "heat stroke" is one idea, not "heat" and "stroke". Words that MeSH doesn't know go through NCBI's spelling check. The correction is used only when fewer than 20 PubMed papers contain the words as typed, and you can switch back.

When a topic has several ideas and fewer than 15 PubMed papers worldwide match all of them, the radar makes the least useful idea optional: papers that mention it come first, but it isn't required. The words under the search box say so. The place is never made optional.

PubMed, Europe PMC and PubMed Central look for the exact word, so the radar adds the plural or singular of each one.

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
| Europe PMC | Title or abstract |
| OpenAlex (counted only with a free key) | Title or abstract |
| DOAJ | Title or abstract |
| ERIC | Title or description |

- **PubMed** leaves out studies done only on animals: `NOT (animals[mh] NOT humans[mh])`. New papers that don't have MeSH headings yet are kept. You can turn this off.
- **Europe PMC** has MeSH headings too, but mixing them with title and abstract words returned papers that mention neither. In a test on 23 December 2026, one search rose from 146 to 792 results that way. Only words are used there.
- **MeSH headings in PubMed** find papers that use other words, but broad use also brings in papers on something else. So:
  - topic headings must be a main point of the paper (`[majr]`)
  - age and sex headings, such as Adolescent or Child, aren't used, because PubMed puts them on every study with one such participant. The words for those groups are used instead.
  - study type headings are used without the narrower headings below them where those are too broad, as with cohort studies
  - place and pregnancy headings are used in full (`[mh]`)

  In a test on 23 December 2026, youth mental health cohort studies in Pakistan fell from 81 to 13 results under these rules. Among the newest papers in the old set were studies of haemophilia, acne and sexual dysfunction.
- **Places** include major cities and provinces for 33 countries, because many papers name only those. Words such as "Pakistani" are left out of the searches, because they bring in studies of families living abroad. Regions of other countries are searched together with the name of the country, because many region names are used twice. Seven large countries are the exception, where papers often name a region alone.
- If you write your own PubMed search, the radar translates it for the other databases. Field tags become title and abstract words there.

## 3. Expected papers

If research on the topic were spread evenly, each row would have the same mix of columns as the whole topic:

```
E = R × C / T
```

This is the expected count in a chi-square test of independence. The distance from it is a Poisson z-score:

```
z = (O − E) / √max(E, 0.5)
```

## 4. What each database says

The first rule that fits is used.

| Rule | Reading |
|---|---|
| `z ≥ 2`, `O ≥ 1.25 × E` and `O ≥ 5` | Well studied |
| `E < 3` | Too few to judge |
| `O = 0`, or `z ≤ −2` and `O ≤ 0.75 × E` | Gap |
| Anything else | About right |

The 75% limit is there because z alone flags small shortfalls when counts are large. The limits of 75%, 125% and 3 expected papers are judgements, not statistical thresholds.

## 5. Putting the databases together

Counts are never added up, because the same paper is often in several databases. Each database that has enough papers gets one vote.

- **Gap:** more than half say gap.
- **Big gap:** a gap where the middle (median) database has at most half the expected papers.
- **Well studied:** more than half say well studied.
- **Databases differ:** exactly half say gap, or some say gap while others say well studied, with no majority.
- **Too few to judge:** when several databases are searched, at least two must have enough papers. Otherwise there's no verdict.
- **No papers:** too few to judge, and nothing was found in any database. The topic may never have been studied there, but the numbers alone can't prove it.
- **About right:** everything else. It means that no clear difference was found. With small numbers, a real shortfall can hide here.

The number shown in a square comes from the database that found the most papers. The tabs above the map show each database on its own.

PubMed and Europe PMC share most of their records, so their votes aren't independent. Agreement from DOAJ or OpenAlex tells you more than agreement between those two.

When more than half of the squares have too few papers to judge and no gap is found, the radar says that there is very little research. It then lists the total papers for each row, fewest first, and offers a broader topic: one step up in MeSH, or a related choice from its own lists. If a database has 2,000 papers or more on the topic, the topic is wide enough and the choices are what's thin, so it offers other things to compare instead.

## 6. The research gaps list

The radar counts the topic with each of 14 angles, plus any you add. An angle that is already part of your topic is left out.

- **With a country chosen,** the yardstick is the same topic worldwide. Costs of dengue in Pakistan are compared with costs of dengue everywhere: `E = (topic in Pakistan) × (topic and costs, worldwide) / (topic worldwide)`.
- **Without a country,** the yardstick is health research as a whole: papers that mention health, patients or disease. These counts are kept in your browser for a month.

The verdicts follow sections 4 and 5. The score is `100 × (1 − O/E)` for the middle (median) database, never below 0. It appears only when there are enough papers to judge. An angle with a score of 25 or more that doesn't pass the gap rule is called a possible gap, because chance could explain it.

An angle with no papers isn't given a score, however tempting 100 would be. When fewer than 3 papers were expected, finding none proves little.

The suggested questions are fixed sentences filled in with your topic. They're a place to start, not a finished research question.

## 7. The list of papers

The list for a topic, an angle or a square works the same way. It uses the databases that are counted plus:

- **PubMed Central**, where the first idea must be in the title or abstract and the others may be anywhere in the paper
- **NCBI Bookshelf**
- **Crossref**, limited to the publishers and journals named in the [README](../README.md)
- **DataCite**, limited to arXiv and Zenodo
- **OpenAlex**

So a list can be longer than the count in the square. These sources don't affect the counts. Crossref can't count exact matches, PubMed Central overlaps with PubMed, and OpenAlex limits daily searches (it can count if you add a free key).

Papers are merged by DOI, PubMed ID or title. The radar then looks for each thing you asked for in the title and summary:

- **Every one is there:** the paper is listed. Papers that name them in the title, and papers found by several databases, come first.
- **Something is missing:** the paper goes behind "Show … that match only in part". Many of these were found through a MeSH heading, or name the rest of the topic only inside the paper.
- **It isn't about the country you chose:** the title decides first. If it names your country or one of its main cities, the paper is listed. If it names only another country, the paper goes behind "Show … that only mention" your country. If it names none, the summary decides: your country must be the only one named, the one named most often, or named at least twice with no more than two others. A PubMed paper whose title and summary name no country is kept, because PubMed's librarians filed it under yours.
- **Its researchers are based in the country, but it doesn't say where the study was done:** you can add these with a button, and they're labelled.
- **It comes from another journal:** if the paper isn't in PubMed and isn't from a listed publisher, it goes behind "Show … from other journals".
- **It is a preprint or a Zenodo upload:** it is labelled and placed lower.
- **There is no summary to check:** the paper is listed if a database matched the whole search and the title is on the topic.

"Studies already under way" is a search of ClinicalTrials.gov, so it covers registered studies only.

## 8. Limits

1. **An even spread is a yardstick, not a target.** Some pairs should be rare. A gap says "less than the usual mix", not "too little".
2. **The yardstick is worldwide.** High-income countries dominate it, so a gap can reflect funding as much as neglect.
3. **Search results aren't studies.** In the counts, a paper that only mentions Pakistan counts as Pakistan. The list of papers is stricter, so the two can differ.
4. **Indexing takes time.** The newest papers often lack MeSH headings, so recent years can look thin in PubMed.
5. **z is a rough guide.** Papers come in clusters by research group and funding round, so chance variation is larger than Poisson assumes. A big map also tests many squares at once, so expect a few false alarms.
6. **Languages.** The words are in English. Research published only in other languages is mostly missed.

## 9. Repeating a map

Every square shows the exact search used in each database, and the spreadsheet holds all of them with the counts. Databases grow daily, so note the date of your map. A shared link repeats the searches and gives new counts.

## 10. Text for your methods section

**Copy methods text** under the map writes this paragraph with your own choices, databases and date. Attach the spreadsheet as a supplementary file.

## Earlier versions

Versions 1.0 and 1.1 used PubMed only, compared raw PubMed queries and flagged empty squares from one expected paper. Versions 2.0 and 2.1 used broader MeSH headings and country names alone. Before version 3.0, some phrases were split: "heat stroke" was searched as extreme heat and stroke. Before version 3.1, plurals weren't added. Maps made with earlier versions will differ. See the [changelog](../CHANGELOG.md).
