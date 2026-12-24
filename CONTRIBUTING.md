# Contributing

Thanks for helping. You don't need to code: better search words are some of the most useful changes.

## Ways to help

- **Report a problem.** [Open an issue](https://github.com/tjkawish/evidence-gap-radar/issues) with your topic, what you compared, your browser and what you saw. "Copy link to this map" gives a link that repeats your search.
- **Suggest better words.** If a country, study type or health problem misses obvious papers, say which words would find them.
- **Suggest a new choice or database.** A database must be free and must allow searches from a web page.

## Changing the code

The whole tool is `index.html`. There's nothing to build.

```bash
git clone https://github.com/tjkawish/evidence-gap-radar.git
cd evidence-gap-radar
python3 -m http.server 8000   # then open http://localhost:8000
```

The script is in numbered sections. The ones you're most likely to need:

- **The choices.** One line each: `Name|word;word|MeSH heading|publication type|word that must also appear`.
- **`PROBES`** and **`PROBE_TEXT`** hold the angles in Research gaps and their questions.
- **`LAY`** links everyday words, such as "doctor" or "brain drain", to the words papers use.
- **`COUNTRIES`** and **`REGIONS`** hold the places.
- **`about`** decides whether a paper is about a country or only mentions it.
- **`LANG`** writes words in each database's search language.
- **`HOMES`** lists the journals and publishers, one line each: `Name|website|DOI prefixes`.
- **`DB`** counts and fetches papers from each database. **`EXTRA`** holds sources used only for the list of papers.
- **`judge` and `cell`** hold the gap rule. If you change them, update `METHODOLOGY.md` too.

Please:

- keep it one file with no libraries
- keep the waiting times between searches, because the databases set those limits
- write for someone who has never used PubMed
- check it on a phone and in dark mode
- make the same change in `evidence-gap-radar.html`. Only the page header differs.

Add a line to `CHANGELOG.md` and open a pull request.
