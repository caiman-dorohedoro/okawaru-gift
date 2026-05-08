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
- Seen weapon checkboxes for supported weapon names that appear in the morgue text.

Target weapons are not changed by morgue import because target selection is a player preference, not a morgue-derived fact.

## Seen Weapon Limitation

Crawl tracks weapon seen-state internally as `you.seen_weapon`.

- `crawl/crawl-ref/source/item-prop.cc` marks `you.seen_weapon[item.sub_type] = 1U` in `seen_item()`.
- `crawl/crawl-ref/source/acquire.cc` applies the acquirement and Okawaru subtype bonus with `if (!you.seen_weapon[i]) acqweight *= 5`.
- `crawl/crawl-ref/source/tags.cc` serializes and deserializes `you.seen_weapon` in save tags.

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
