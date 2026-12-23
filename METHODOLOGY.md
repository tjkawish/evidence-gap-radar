# Methodology

How Evidence Gap Radar 2.1 turns search counts into gaps, and what those gaps can and can't tell you.

## 1. What gets counted

Your topic is stored as one or more *ideas*, each with a list of similar words. A paper must match every idea, and any word in the list will do. Each row and column of the map works the same way. In every database, the radar counts:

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
| PubMed | Title, abstract, MeSH heading or publication type |
| Europe PMC | Title or abstract |
| OpenAlex (counted only with a free key) | Title or abstract |
| DOAJ | Title or abstract |
| ERIC | Title or description |

- **PubMed** leaves out studies done only on animals: `NOT (animals[mh] NOT humans[mh])`. New papers that don't have MeSH headings yet are kept. You can turn this off.
- **Europe PMC** has MeSH headings too, but mixing them with title and abstract words returned papers that mention neither. In a test on 23 December 2026, one search rose from 146 to 792 results that way. Only words are used there.
- **PubMed counts are usually higher** because MeSH headings also find papers that use other words.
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

When more than half of the squares have too few papers to judge and no gap is found, the radar says that there is very little research. It then lists the total papers for each row, fewest first.

## 6. Papers inside a square

Papers from all the databases are merged by DOI, PubMed ID or title. "Best matches" uses each database's own ranking. Papers found by several databases, and papers that name your choices in the title, move up.

"Studies already under way" is a search of ClinicalTrials.gov, so it covers registered studies only.

## 7. Limits

1. **An even spread is a yardstick, not a target.** Some pairs should be rare. A gap says "less than the usual mix", not "too little".
2. **The yardstick is worldwide.** High-income countries dominate it, so a gap can reflect funding as much as neglect.
3. **Search results aren't studies.** A paper that only mentions Pakistan counts as Pakistan.
4. **Indexing takes time.** The newest papers often lack MeSH headings, so recent years can look thin in PubMed.
5. **z is a rough guide.** Papers come in clusters by research group and funding round, so chance variation is larger than Poisson assumes. A big map also tests many squares at once, so expect a few false alarms.
6. **Languages.** The words are in English. Research published only in other languages is mostly missed.

## 8. Repeating a map

Every square shows the exact search used in each database, and the spreadsheet holds all of them with the counts. Databases grow daily, so note the date of your map. A shared link repeats the searches and gives new counts.

## 9. Text for your methods section

**Copy methods text** under the map writes this paragraph with your own choices, databases and date. Attach the spreadsheet as a supplementary file.

## Earlier versions

Versions 1.0 and 1.1 used PubMed only, compared raw PubMed queries and flagged empty squares from one expected paper. Maps made with them will differ. See the [changelog](CHANGELOG.md).
