# Codex Schema v1

## Campaign revision 21

A record with `revision: 21` provides individual level rows for both the builder and the Codex. Include level, name, text, kind and cost line on each action. A populated Maximum, Domain or level-20 record is merged by the shared progression reader. Keep additional actions at those levels in features. Use `canonical_id` for links into the original library. These seven aliases do not count as additional playable paths.

The main file and Inner Circle both have a JSON and a JS form. Use the shared checks in `tools/verify_techniques.cjs` after changing either.

## Adding figures (regen is add-only)

From the repo root:

```sh
cd data && python3 extract_codex.py --dry-run   # list what would be added
cd data && python3 extract_codex.py             # add figures missing from codex.json
```

Reads every `*.md` draft in `~/workspace/goals/ritual-archive-campaign-lore-bible/hidden_files/drafts/`
(figure modules 01–78; infra docs and module 00 skipped by design) and uses
`data/figure_atlas.json` for region/era/culture. `codex.json` is hand-maintained
now, so the script keeps every existing entry as it is and only appends figures
it doesn't have, writing both `data/codex.json` and `data/codex.js`.
`--rebuild <id> ...` refreshes eligible records from drafts. Reviewed campaign records and canonical aliases are preserved. Hand-built modules
(21–42, 78) are never rebuilt. `codex.html` renders purely from `window.CODEX`
(+ `window.LIBRARY_ENTRIES` from `data/library.js`).

**File:** `data/codex.json` (pure JSON — the data contract).
**Twin:** `data/codex.js` (`window.CODEX = <same payload>;`) for the static page.
**Generator:** `data/extract_codex.py` reads the lore-bible drafts;
`data/figure_atlas.json` supplies region/era/culture per module.
**Version:** `codex_version: "1.0.0"`. Bump minor on field additions, major on renames.

## Top level

| Field | Type | Notes |
|---|---|---|
| `codex_version` | string | semver |
| `generated` | string | ISO date of extraction |
| `source` | string | provenance note |
| `count` | number | techniques array length (97) |
| `techniques` | array | entries below; new figures are appended |

## Technique entry

| Field | Type | Notes |
|---|---|---|
| `id` | string | slug, e.g. `miyamoto-musashi` |
| `module` | string | lore-bible module number, e.g. `"01"` |
| `figure` | string | display name |
| `title` | string | full module title |
| `detail` | enum | `full` (L1→L20 progression) · `summary` (dossier-faithful, modules 21–42) · `bespoke` (78, zack-authored King of POP) |
| `technique` | string\|null | technique name |
| `tier` | string\|null | `I` to `V`, or `X` (Reality Warping); matches the library entry when `dossier` is set |
| `grade` | string\|null | `Grade 3` … `Special Grade`, `Calamity`; matches the library entry when `dossier` is set |
| `role` | string\|null | one of Striker, Tank, Controller, Blaster, Support, Utility, alone or as `Primary / Secondary` (see `data/labels.py`) |
| `ce_ability` | string\|null | `DEX`, or `CHA or WIS (player's choice, locked at creation)` |
| `primary_verb` | string\|null | e.g. `Conclude` |
| `region` | string\|null | from figure_atlas |
| `era` | string\|null | free text, e.g. `1584–1645 · early Edo` |
| `culture` | string\|null | from figure_atlas |
| `concept` | string\|null | one-sentence concept line |
| `serves` | string\|null | SERVES tag; **null for modules 01–42** (predates the convention) |
| `features` | array | level features (full/bespoke only) |
| `maximum` | object\|null | Maximum Technique record |
| `domain` | object\|null | Domain record (see below) |
| `l20` | object\|null | level-20 capstone record |
| `summary_text` | string\|null | raw markdown, only when `detail=summary` |
| `source_file` | string | draft filename, e.g. `01-musashi.md` |
| `dossier` | string | optional; the library dossier this figure points to, e.g. `e481.html` |

## Feature record (`features[]`, `maximum`, `l20`)

| Field | Type | Notes |
|---|---|---|
| `level` | number\|null | 1/3/6/11/18/20; null for un-leveled (bespoke) |
| `name` | string | feature name |
| `cost_line` | string | activation line verbatim, e.g. `Action, 10 CE, Focus` |
| `kind` | enum | `feature` · `maximum` · `domain` · `l20` · `simple_domain` |
| `text` | string | body text, markdown remnants kept (`**bold**`, `*italic*`, `-` bullets) |

## Domain record

Same fields as a feature record. A Domain's `cost_line` keeps only its own notes (open, enclosed, disclosed) and may be null.

Activation, CE cost, size, clash points, duration and Burnout are not stored per Domain: they come from the user's refinement points (Field Guide §IV), for figure Domains as for any other. The former `activation`, `ce_cost`, `clash_points`, `burnout_rounds`, `duration_min` and `radius` fields were removed `data/extract_codex.py` no longer writes them, and `data/fix_king_of_pop.py` stops without changes because it has already been applied.

## Conventions for consumers

- **Render markdown lightly:** `**bold**`, `*italic*`, `- ` bullets, blank-line paragraphs. No tables in text fields.
- **`serves` may be null** (01–42). Don't filter on it; show "—" or hide.
- **Domain activation and CE cost** are not data: the 2026-09-11 per-figure audit values were removed on 2026-12-11, and the page states that refinement governs them.
- **`detail=summary` entries** render `summary_text` as a single block, not the progression UI.
- **Search index convention** follows `data/library.js` (`window.LIBRARY_ENTRIES`); a future unified search can merge both arrays.
- **Builder integration (Phase 3):** `techniques[].features[].level` gates choices by character level; `ce_ability` feeds CE Reserve math; refinement points feed clash bookkeeping; `tier` gates Domain access.
