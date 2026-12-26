# JJK D&D Complete Library — Ritual Archive

A GitHub Pages-ready static library for the complete Jujutsu Kaisen D&D 5e homebrew project.

## Included

- **449 library entries** across techniques, equipment and primers. The Codex also has **94 distinct figure paths** across both figure files, plus seven aliases that link to existing library paths.
- [Technique updates](revisions.html) lists **189 reviewed records** across 21 batches. There are 188 playable revisions and one historical conversion guide. The character builder offers 357 choices across the full archive. The Codex also contains reference entries and NPC material.
- A Field Guide (`rules.html`), a character builder (`builder.html`) and a codex browser (`codex.html`).
- The [Domain index](domains.html) covers 221 playable paths across 223 forms. It links to the [updated entries](domains.html?changed=1) and [practice tables](domains.html?type=P). Dossier practice is temporary. The Fifty-Two and Miracle use the same procedures in the saved builder trackers.
- The [Combat Guide](https://mapadron115.github.io/JJK-D-D-Library/rules.html#combat-guide) in Field Guide §XIV covers turn order, CE spending and defenses. It has printable examples for sorcerers and Heavenly Restriction at levels 1, 3, 6, 11, 18 and 20.
- Canon JJK technique revisions, original/crossover codices, 28 Djinn, Sacred Treasures, One For All, Elden/Nen, anime/manga, video games, Marvel/DC and MTG.
- [Expanded Ten Shadows](dossiers/e035.html) is the sole playable version. Paid solo trials begin at level 1. Shadows act independently. [Commands](dossiers/e035.html#l1-2) take an action, bonus action or triggered reaction, with one free command on your turn at level 6 and two at level 11. Originals lost at 0 HP remain lost. The roster, Shadow Wearing, 15 Wells recipes and Chimeras share one field manual. [Earlier characters](dossiers/e290.html) retain a conversion page.
- **Omnitrix: Codon Archive**, including all 19 original-series forms in the guide and genome subjugation rituals.
- **Wyrdscript — Elder Futhark** with all runes and Bindrunes.
- Applied Systems, SCP-inspired techniques, both Bestiary sets and the 40-entry Cursed Tool Arsenal.
- Current player-facing core guide, advanced sorcery guide and 2026 repair ledger.
- Witch Hat material is intentionally excluded from this canon library.

## GitHub Pages

The site is pure static HTML/CSS/JavaScript. In repository **Settings → Pages**, deploy from the `main` branch and repository root. The included `.nojekyll` file keeps the source pages intact.

## Canon hierarchy

Explicit campaign rulings take priority. Use the current technique dossier for specific rules, the Field Guide for shared procedures, then the source guides and ordinary 5e for unresolved cases. Earlier proposals, source PDFs and the legacy library may describe superseded options.

Major repairs include initiative-count-20 sure-hit events, revised RCT Healing Reserve, explicit Dual Technique variant, and level-1 Ten Shadows subjugation access.

Domains run on refinement points (Field Guide §IV). A standard Domain is a full-turn action for 20 CE lasting 1 minute; its radius is 30 feet to start and grows to 60, 90 and 120 feet at 300, 600 and 900 points. Clash points, duration and Burnout also come from refinement, for figure Domains as for any other, and a Domain's own cost rules are adjustments to that baseline. Domains and Maximums that were missing from a technique's progression are listed there now, mostly at 18th level, and a GM can unlock them earlier through the story.

## Current techniques

Start with [the revision index](revisions.html). Each linked dossier contains progression, prices, feat requirements, examples and table tools. Some abilities have independent prerequisites beyond character level. Shared Domain pricing and character migrations live in [technique-rules.js](assets/technique-rules.js).

- `data/library.js` holds the primary original records. `data/dossier_levels.js` carries their progression. `data/technique_feats.json` and its JS twin supply their feat choices.
- `data/codex.json` and `data/codex_inner_circle.json` have matching JS twins. The four additional figures are Jiang Wei, Liu Bowen, Sima Yi and Chen Shou. `data/codex_feats.js` supplies figure feats.
- Entries with a `canonical_id` are aliases. Select the corresponding library entry once. Retain the alias so that an old bookmark or sheet still works. `data/technique_migrations.js` records renames, grants and retraining by technique ID.
- Keep `revisions.html`, the relevant `dossiers/` page and the corresponding data in sync. Check any specific tracker, worksheet, rules excerpt and older guide link as well.
- Keep Domain cards, matching progression or figure data, and the short entry in `domains.html` in sync. Run `node tools/verify_domains.cjs` for coverage, links and procedure tests. Rebuild archive search with `node tools/build_archive.cjs`.
- Run `node tools/verify_techniques.cjs` from the repository root to check counts, data pairs, milestone gates, page sections, links and migration behavior. No dependencies are required. For interactive testing, serve the site with a local static server and check character creation, loading and a duplicate at mobile and desktop sizes.
- The older extractors protect reviewed rows from draft replacements. Preview ordinary additions with `--dry-run`. Existing one-time duplicate fixes should remain no-ops.
- Use clean publisher stills, original illustrations or attributed fan art. Avoid AI-generated artwork, overlays, logos and watermarked reposts. Add the source and artist or production credit to [Image credits](image-credits.html).

## Existing characters

The builder stores character sheets and play trackers in this browser on this device. **Duplicate** copies both under a fresh character ID. Make a copy before updating an older character. Clearing site storage removes those copies as well. Worksheets opened in another tab have independent inputs and do not spend the builder’s CE.

The builder keeps the pre-conversion values for changed fields and marks purchases that require a new choice. Review the timing of early GM unlocks and confirm any roster details that a former sheet did not track individually. Resetting temporary trackers preserves the Ten Shadows roster, Crazy Slots obligations and technique ledgers. Short and long rests follow their separate reset rules.

- Labels have one spelling each (`data/labels.py`): roles are Striker, Tank, Controller, Blaster, Support or Utility, alone or as "Primary / Secondary"; a dual CE ability reads "X or Y (player's choice, locked at creation)"; tiers read "Tier III · Grade 1" in the library and "III" with grade "Grade 1" in the codex.
