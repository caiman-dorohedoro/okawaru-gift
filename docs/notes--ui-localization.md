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
- Morgue import warnings are Korean, including the `seen_weapon` limitation message.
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
