# Documentation Catalog

Created: 2026-05-08
Last updated: 2026-05-08

## Purpose

- Keep the project-level document inventory and the main reference paths in one place.
- Remove copied documentation claims that belong to another repository.
- Preserve the naming and inventory formats so future docs can be added without guessing.
- Point fresh sessions to source and tests until dedicated project docs exist.

## Project Scope

- `okawaru-gift` is a small React, Vite, and TypeScript web app for calculating Dungeon Crawl Stone Soup Okawaru weapon gift odds.
- The current domain contract lives in `src/lib/okawaruGift.ts`.
- The current executable examples and edge-case expectations live in `src/lib/okawaruGift.test.ts`.
- The current user-facing calculator flow lives in `src/App.tsx`.

## Naming Convention

- Root documents:
  - `README.md`: repository overview, setup commands, app purpose, rule-source notes, and common development commands. Create this when the project needs onboarding outside the code.
  - `AGENTS.md`: working instructions and documentation entry point.
  - `llms.txt`: optional LLM-facing index. Create this only after there are enough stable docs to justify a curated short path.
- Project-level documents under `docs/`:
  - use lowercase ASCII file names only
  - put the document kind first, not last
  - prefer a short BEM-like segment chain:
    - 2 segments when the topic is already unique: `<kind>--<topic>.md`
    - 3 segments when extra scope avoids ambiguity: `<kind>--<area>--<topic>.md`
  - supported `kind` prefixes:
    - `meta`: document catalogs and index pages
    - `origin`: design background, source provenance, and external rule references
    - `workflow`: recurring operations and review procedures
    - `strategy`: testing, validation, and maintenance strategy
    - `notes`: implementation notes and engineering judgment
  - local language reference copies may add a trailing locale segment, such as `notes--gift-calculation--ko.md`

## Canonical File Inventory

| File | Summary | Location |
| --- | --- | --- |
| `AGENTS.md` | Working instructions and documentation entry point | `/` |
| `meta--catalog.md` | Canonical document catalog, naming convention, and future documentation slots | `/docs` |
| `notes--gift-calculation.md` | Okawaru weapon gift probability assumptions, Crawl source references, and known approximations | `/docs` |
| `notes--morgue-autofill.md` | Morgue parser autofill behavior, implementation notes, and Crawl `seen_weapon` limitation | `/docs` |
| `notes--ui-localization.md` | Compact calculator UI, Korean-first display copy, and future i18n boundary notes | `/docs` |

## Future Document Slots

These are not active inventory entries yet. Create a file only when the topic needs durable documentation, then move it into the canonical inventory above.

| File | Create or update when | Expected content |
| --- | --- | --- |
| `README.md` | The repo needs human onboarding outside the source code | Project purpose, install/run/test/build commands, important files, and current rule-source caveats |
| `llms.txt` | Multiple stable docs exist and an LLM needs a short curated entry point | Ordered links to the highest-signal docs and source contracts |
| `origin--rules-source.md` | Okawaru gift rules are traced to a DCSS version, source file, wiki note, or manual derivation | Source locations, version/date checked, interpretation notes, and known gaps |
| `workflow--qa.md` | Manual or repeated verification becomes more than `npm test` and `npm run build` | Local verification loop, fixture checks, source comparison steps, and release-readiness checklist |
| `strategy--tests.md` | Test coverage expands beyond focused unit tests | What belongs in unit tests, what needs regression cases, and how to cover future UI/domain changes |

## Recommended Reading Order

1. `AGENTS.md`
2. `docs/meta--catalog.md`
3. `docs/notes--morgue-autofill.md`
4. `docs/notes--ui-localization.md`
5. `docs/notes--gift-calculation.md`
6. `src/lib/okawaruGift.ts`
7. `src/lib/okawaruGift.test.ts`
8. `src/App.tsx`

When future docs are created, place durable domain and workflow docs before source files in this reading order.

## Status Notes

- No workflow, strategy, or origin docs exist yet.
- `docs/notes--morgue-autofill.md` is the current durable reference for parser-based input import and the limits of deriving `Seen` from a morgue.
- `docs/notes--ui-localization.md` is the current durable reference for the compact UI pass and Korean display copy before i18n exists.
- `docs/notes--gift-calculation.md` is the current durable reference for probability assumptions and known approximations.
- Do not list planned files in the canonical inventory until the files actually exist.
- `src/lib/okawaruGift.test.ts` is the current executable documentation for the gift-calculation contract.
- If a change depends on an external DCSS source or version, create or update `origin--rules-source.md`.
- If a change alters probability semantics, create or update `notes--gift-calculation.md`.
- If a change alters repeatable verification, create or update `workflow--qa.md` or `strategy--tests.md`.

## Catalog Maintenance Checklist

When adding or updating project documentation:

1. Use the naming convention above.
2. Add the file to the canonical inventory only after it exists.
3. Add the file to the recommended reading order if it changes onboarding or review flow.
4. Update status notes when a document becomes the source of truth for a topic.
5. Add a dated change-log entry explaining why the catalog changed.

## Change Log

- 2026-05-08: Replaced the copied catalog with an `okawaru-gift` documentation bootstrap, active inventory, future document slots, and maintenance guidance.
- 2026-05-08: Added `notes--morgue-autofill.md` for parser-based autofill and Crawl `seen_weapon` source notes.
- 2026-05-08: Added `notes--ui-localization.md` for the compact UI redesign, Korean-first copy, and future i18n boundary.
- 2026-05-08: Added `notes--gift-calculation.md` for probability assumptions, Crawl source references, and approximation notes.
