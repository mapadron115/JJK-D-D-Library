# JJK D&D Complete Library — Ritual Archive

A GitHub Pages-ready static library for the complete Jujutsu Kaisen D&D 5e homebrew project.

## Included

- **450 library entries**, each with its own dossier page, across techniques, cursed tools and subsystem primers, plus **97 historical-figure techniques** in the codex.
- A Field Guide (`rules.html`), a character builder (`builder.html`) and a codex browser (`codex.html`).
- Canon JJK technique revisions, original/crossover codices, 28 Djinn, Sacred Treasures, One For All, Elden/Nen, anime/manga, video games, Marvel/DC and MTG.
- **Ten Shadows** as its current standalone archive with the level-1 subjugation ruling plus shikigami, Shadow Wearing, Wells Unknown Abyss and chimera supplements.
- **Omnitrix: Codon Archive**, including all 19 original-series forms in the guide and genome subjugation rituals.
- **Wyrdscript — Elder Futhark** with all runes and Bindrunes.
- Applied Systems, SCP-inspired techniques, both Bestiary sets and the 40-entry Cursed Tool Arsenal.
- Current player-facing core guide, advanced sorcery guide and 2026 repair ledger.
- Witch Hat material is intentionally excluded from this canon library.

## GitHub Pages

The site is pure static HTML/CSS/JavaScript. In repository **Settings → Pages**, deploy from the `main` branch and repository root. The included `.nojekyll` file keeps the source pages intact.

## Canon hierarchy

Newest explicit dossier text → 2026 Comprehensive Player Guide / Advanced Sorcery → unchanged Project V3 → ordinary 5e.

Major repairs include initiative-count-20 sure-hit events, revised RCT Healing Reserve, explicit Dual Technique variant, and level-1 Ten Shadows subjugation access.

Domains run on refinement points (Field Guide §IV). A standard Domain is a full-turn action for 20 CE lasting 1 minute; its radius is 30 feet to start and grows to 60, 90 and 120 feet at 300, 600 and 900 points. Clash points, duration and Burnout also come from refinement, for figure Domains as for any other, and a Domain's own cost rules are adjustments to that baseline. Domains and Maximums that were missing from a technique's progression are listed there now, mostly at 18th level, and a GM can unlock them earlier through the story.

## Dossiers

Every catalogue card links to its own page in `dossiers/` (`e###.html` for library entries, `fig-*.html` for codex figures). Dossiers share one set of section names, such as Core law, Full progression, Pinnacle expression, Innate Technique Feats, Rules integration, Source inspiration, Reference and Appendix.

## Data and labels

- `data/library.js` holds the library entries; `data/codex.json` and its twin `data/codex.js` hold the codex figures (schema in `data/CODEX_SCHEMA.md`); `data/dossier_levels.js` holds the level-by-level summaries the builder uses, including Domain and Maximum entries.
- These files are hand-maintained. `data/extract_codex.py` and `tools/extract_dossier_levels.py` only add entries that are missing; use `--dry-run` first, and `--rebuild` / `--refresh` only on purpose, since they replace reviewed text. The older one-time fix scripts in `data/` and `tools/` stop without changes once applied.
- Labels have one spelling each (`data/labels.py`): roles are Striker, Tank, Controller, Blaster, Support or Utility, alone or as "Primary / Secondary"; a dual CE ability reads "X or Y (player's choice, locked at creation)"; tiers read "Tier III · Grade 1" in the library and "III" with grade "Grade 1" in the codex.
