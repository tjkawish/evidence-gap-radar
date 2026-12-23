# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed
- The page names its author, and wording about the connector version is clearer.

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
