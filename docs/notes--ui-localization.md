# UI Localization Notes

Created: 2026-05-08
Last updated: 2026-05-08

## Purpose

- Record the compact UI redesign and Korean-first copy pass.
- Keep user-facing copy decisions separate from the probability domain data.
- Preserve the current i18n boundary so a later localization layer can replace inline labels cleanly.

## What Changed

- The calculator header, controls, status messages, table labels, and browser title use Korean copy.
- The layout is denser, with shorter headings, tighter spacing, compact skill rows, and collapsible weapon groups.
- The `morgue` term stays in English, while surrounding import warnings are Korean.
- Long Blades display names follow the Korean Crawl table where available, such as `롱 소드`, `악마의 검`, and `이중 검`.
- The `seen_weapon` UI label uses `확인` / `확인한 무기` to avoid implying that a weapon must be picked up and dropped.
- The weapon-section note explains that only obtainable non-artefact weapons should be checked, and excludes monster-held-only, artefact, temporary, and unobtainable weapons.
- Initial calculator inputs start as neutral as possible: skill levels are 0, confirmed weapons are unchecked, and target weapons are unselected.
- Display-only Korean names are mapped in the UI; Crawl weapon names in `src/lib/okawaruGift.ts` remain English because morgue parsing depends on them.

## Implementation Notes

- `src/App.tsx` owns temporary Korean display maps for species, body sizes, weapon skills, and weapon names.
- `src/lib/morgueAutoFill.ts` owns Korean parser status and warning text.
- This is intentionally not a full i18n implementation yet; the maps and copy strings are clear replacement points for a future translation module.

## Verification

- `npm test`
- `npm run build`

## Change Log

- 2026-05-08: Added notes for the compact UI redesign, Korean-first copy, and future i18n boundary.
- 2026-05-08: Kept `morgue` untranslated and aligned available Long Blades names with Korean Crawl terminology.
- 2026-05-08: Renamed the `seen_weapon` display label to `확인` / `확인한 무기` after checking Crawl source behavior.
- 2026-05-08: Added a compact weapon-section note for the `확인` rule, including monster-held, shop-item, artefact, temporary, and unobtainable cases.
- 2026-05-08: Reset default calculator selections so skill, confirmed weapon, and target inputs start empty or zero.
