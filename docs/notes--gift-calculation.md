# Gift Calculation Notes

Created: 2026-05-08
Last updated: 2026-05-08

## Purpose

- Document the probability assumptions implemented in `src/lib/okawaruGift.ts`.
- Keep Crawl source references close to the calculator logic.
- Record known approximations separately from UI copy.

## Crawl Source

- `crawl/crawl-ref/source/acquire.cc` chooses the weapon skill in `_acquirement_weapon_skill()`.
- `crawl/crawl-ref/source/acquire.cc` chooses the weapon subtype in `_acquirement_weapon_subtype()`.
- `crawl/crawl-ref/source/item-prop.cc` stores weapon `acquire_weight` values in `Weapon_prop[]`.
- `crawl/crawl-ref/source/player-act.cc` handles Formicid `MUT_QUADRUMANOUS` hand requirements.

## Implemented Rules

- Skill selection uses Okawaru's non-Trog weighting: `(rounded_skill + 2) * (rounded_skill + 3)`.
- Subtype selection starts from `acquire_weight * 100`.
- Non-confirmed `seen_weapon` entries receive the Crawl `x5` subtype weight multiplier.
- One-handed weapons receive the Shields bonus and two-handed weapons receive the Shields penalty.
- Coglin `MUT_WIELD_OFFHAND` follows Crawl's branch: two-handed weapons are divided by ten, while one-handed weapons receive no Shields adjustment.
- Formicid `MUT_QUADRUMANOUS` treats weapons that are not too large for medium size as one-handed.

## Known Approximations

- Crawl uses random rounding for skill values; the app currently uses deterministic rounding for displayed calculator inputs.
- Okawaru creates four non-duplicate gift options. The app reports four-option odds with the independent approximation `1 - (1 - p)^4`.

## Verification

- `npm test`
- `npm run build`

## Change Log

- 2026-05-08: Added notes after aligning the Coglin offhand branch with Crawl's acquirement logic.
