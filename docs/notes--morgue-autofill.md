# Morgue Autofill Notes

Created: 2026-05-08
Last updated: 2026-05-08

## Purpose

- Document why the calculator uses `dcss-morgue-parser` for autofill.
- Record which calculator inputs can be derived from a morgue.
- Preserve the Crawl source check showing that full weapon seen-state is not present in normal morgue output.

## Implementation

- `dcss-morgue-parser` parses pasted morgue text in the browser.
- `src/lib/morgueAutoFill.ts` adapts the parsed record into calculator state.
- `src/App.tsx` exposes text paste and `.txt` file import controls.
- `src/lib/morgueAutoFill.test.ts` covers species, skill, shield, focus-skill, weapon-name detection, and blank-input handling.

## Autofilled Inputs

- Species preset when the species is supported by the app.
- Custom body size fallback for species not yet represented as presets.
- Weapon skill levels and Shields level.
- Focus skill, chosen as the highest parsed weapon skill.
- Missing-hand flag when it is visible in parsed mutations or morgue text.
- Confirmed-seen weapon checkboxes for supported weapon names that appear in the morgue text.

Target weapons are not changed by morgue import because target selection is a player preference, not a morgue-derived fact.

## Seen Weapon Semantics

Crawl tracks weapon seen-state internally as `you.seen_weapon`.

- `crawl/crawl-ref/source/item-prop.cc` marks `you.seen_weapon[item.sub_type] = 1U` in `seen_item()`.
- `seen_item()` only marks `seen_weapon` for non-artefact weapons that pass `_is_affordable()`.
- `_is_affordable()` excludes summoned temporary items, unaffordable shop items, and items explicitly marked unobtainable.
- `crawl/crawl-ref/source/acquire.cc` applies the acquirement and Okawaru subtype bonus with `if (!you.seen_weapon[i]) acqweight *= 5`.
- `crawl/crawl-ref/source/tags.cc` serializes and deserializes `you.seen_weapon` in save tags.
- `crawl/crawl-ref/source/stash.cc` updates visible stash squares and calls `seen_item()` for perceived items on those squares.
- `crawl/crawl-ref/source/items.cc` also calls `seen_item()` when an item is picked up.
- `crawl/crawl-ref/source/mon-gear.cc` only identifies monster equipment and sets `ISFLAG_SEEN` in `view_monster_equipment()`; it does not call `seen_item()`.
- `crawl/crawl-ref/source/shopping.cc` moves purchased shop items into inventory, which then reaches the pickup `seen_item()` path.

Therefore `seen_weapon` does not require picking up and dropping a weapon. It is set when Crawl has treated an obtainable non-artefact weapon subtype as seen, including eligible floor items and picked-up items.
Ordinary monster-held weapons do not appear to count from sight alone; check them only after they are dropped/perceived on the floor or acquired. Shop weapons should be checked after purchase, not merely after opening the shop list. Artefacts, summoned temporary items, and unobtainable vault display items should not be checked.

## Morgue Limitation

Normal morgue output does not include the full `seen_weapon` array.

- `crawl/crawl-ref/source/chardump.cc` has no dump handler for seen weapons.
- `crawl/crawl-ref/source/initfile.cc` default `dump_order` has no seen weapon section.
- The inventory dump only prints currently carried items.

Therefore morgue autofill can only auto-check supported weapon names that are present in the text. It cannot reconstruct weapons that were seen during the run but are absent from the morgue.

## Verification

- `npm test`
- `npm run build`

## Change Log

- 2026-05-08: Added initial notes for morgue autofill, parser integration, and Crawl `seen_weapon` limitation.
