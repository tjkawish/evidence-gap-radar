# Contributing

Thanks for helping. You don't need to code: better search words are some of the most useful changes.

## Ways to help

- **Report a problem.** [Open an issue](https://github.com/tjkawish/evidence-gap-radar/issues) with your topic, what you compared, your browser and what you saw. "Copy link to this search" gives a link that repeats your search.
- **Suggest better words.** If a country, study type or health problem misses obvious papers, say which words would find them.
- **Suggest a new choice or database.** A database must be free and must allow searches from a web page.

## Changing the code

The tool is one file, `index.html`, put together from the files in `src`. Change those, then build and check:

```bash
git clone https://github.com/tjkawish/evidence-gap-radar.git
cd evidence-gap-radar
python3 src/build.py .         # makes index.html
node tests/unit.js            # quick checks of the rules
python3 -m http.server 8000   # then open http://localhost:8000
```

`tests/test_page.py` clicks through the page with stand-in databases (it needs Python's `playwright` and Chrome). `tests/live.html` compares the results with published evidence, using the real databases.

The parts you're most likely to need:

- **The choices.** One line each: `Name|word;word|MeSH heading|publication type|word that must also appear`. Put `~` before a narrower word, such as `~asthma` under respiratory disease (`src/lib.js`).
- **`PROBES`** and **`PROBE_TEXT`** hold the angles in Research gaps and their questions.
- **`LAY`** links everyday words, such as "doctor" or "brain drain", to the words papers use.
- **`COUNTRIES`** and **`REGIONS`** hold the places.
- **`about`** decides whether a paper is about a country or only mentions it.
- **`LANG`** writes words in each database's search language.
- **`HOMES`** lists the journals and publishers, one line each: `Name|website|DOI prefixes`.
- **`DB`** counts and fetches papers from each database. **`EXTRA`** holds sources used only for the list of papers.
- **`judge` and `cell`** hold the gap rule (`src/engine.js`), and **`gaps.js`** counts the angles. If you change them, run the live test and update `docs/METHODOLOGY.md` too.

Please:

- keep it one file with no libraries
- keep the waiting times between searches, because the databases set those limits
- write for someone who has never used PubMed
- check it on a phone and in dark mode

Add a line to `CHANGELOG.md` and open a pull request.
