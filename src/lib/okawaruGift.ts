export type WeaponSkillId =
  | "short_blades"
  | "long_blades"
  | "axes"
  | "maces_flails"
  | "polearms"
  | "staves"
  | "ranged_weapons";

export type BodySize = "little" | "small" | "medium" | "large" | "giant";

export type SpeciesPresetId =
  | "human"
  | "spriggan"
  | "kobold"
  | "formicid"
  | "coglin"
  | "naga"
  | "oni"
  | "troll"
  | "felid"
  | "custom";

export type GiftFlags = {
  noGrasping?: boolean;
  missingHand?: boolean;
  wieldOffhand?: boolean;
  quadrumanous?: boolean;
};

export type SkillLevels = Record<WeaponSkillId, number>;

export type WeaponDefinition = {
  id: string;
  name: string;
  skill: WeaponSkillId;
  acquireWeight: number;
  minTwoHandSize: BodySize;
  minOneHandSize: BodySize | "never";
};

export type WeaponOdds = WeaponDefinition & {
  adjustedWeight: number;
  conditionalProbability: number;
  oneGiftProbability: number;
  atLeastOneProbability: number;
  isSeen: boolean;
  isTwoHanded: boolean;
};

export type SkillWeaponOdds = {
  skill: WeaponSkillId;
  totalWeight: number;
  weapons: WeaponOdds[];
};

export type SkillCurvePoint = {
  skillLevel: number;
  targetOneGiftProbability: number;
  targetAtLeastOneProbability: number;
};

export type GiftOddsInput = {
  skills: SkillLevels;
  focusSkill?: WeaponSkillId;
  shieldsSkill: number;
  bodySize: BodySize;
  flags?: GiftFlags;
  seenWeapons: ReadonlySet<string>;
  targetWeaponIds?: ReadonlySet<string>;
};

export type GiftOdds = {
  skillProbabilities: Record<WeaponSkillId, number>;
  weapons: WeaponOdds[];
  targetOneGiftProbability: number;
  targetAtLeastOneProbability: number;
  skillCurve: SkillCurvePoint[];
};

const SIZE_RANK: Record<BodySize, number> = {
  little: 1,
  small: 2,
  medium: 3,
  large: 4,
  giant: 5
};

export const weaponSkills: { id: WeaponSkillId; name: string }[] = [
  { id: "short_blades", name: "Short Blades" },
  { id: "long_blades", name: "Long Blades" },
  { id: "axes", name: "Axes" },
  { id: "maces_flails", name: "Maces & Flails" },
  { id: "polearms", name: "Polearms" },
  { id: "staves", name: "Staves" },
  { id: "ranged_weapons", name: "Ranged Weapons" }
];

export const speciesPresets: {
  id: SpeciesPresetId;
  name: string;
  bodySize: BodySize;
  flags?: GiftFlags;
}[] = [
  { id: "human", name: "Human / medium", bodySize: "medium" },
  { id: "spriggan", name: "Spriggan", bodySize: "little" },
  { id: "kobold", name: "Kobold", bodySize: "small" },
  { id: "formicid", name: "Formicid", bodySize: "medium", flags: { quadrumanous: true } },
  { id: "coglin", name: "Coglin", bodySize: "medium", flags: { wieldOffhand: true } },
  { id: "naga", name: "Naga", bodySize: "large" },
  { id: "oni", name: "Oni", bodySize: "large" },
  { id: "troll", name: "Troll", bodySize: "large" },
  { id: "felid", name: "Felid", bodySize: "small", flags: { noGrasping: true } },
  { id: "custom", name: "Custom", bodySize: "medium" }
];

export const defaultTargetWeaponIds = new Set([
  "double_sword",
  "great_sword",
  "triple_sword"
]);

export const weapons: WeaponDefinition[] = [
  { id: "dagger", name: "dagger", skill: "short_blades", acquireWeight: 40, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "quick_blade", name: "quick blade", skill: "short_blades", acquireWeight: 25, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "rapier", name: "rapier", skill: "short_blades", acquireWeight: 20, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "athame", name: "athame", skill: "short_blades", acquireWeight: 15, minTwoHandSize: "little", minOneHandSize: "little" },

  { id: "long_sword", name: "long sword", skill: "long_blades", acquireWeight: 10, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "scimitar", name: "scimitar", skill: "long_blades", acquireWeight: 20, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "demon_blade", name: "demon blade", skill: "long_blades", acquireWeight: 13, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "double_sword", name: "double sword", skill: "long_blades", acquireWeight: 13, minTwoHandSize: "little", minOneHandSize: "medium" },
  { id: "great_sword", name: "great sword", skill: "long_blades", acquireWeight: 20, minTwoHandSize: "medium", minOneHandSize: "never" },
  { id: "triple_sword", name: "triple sword", skill: "long_blades", acquireWeight: 24, minTwoHandSize: "medium", minOneHandSize: "never" },

  { id: "war_axe", name: "war axe", skill: "axes", acquireWeight: 25, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "broad_axe", name: "broad axe", skill: "axes", acquireWeight: 25, minTwoHandSize: "little", minOneHandSize: "medium" },
  { id: "battleaxe", name: "battleaxe", skill: "axes", acquireWeight: 25, minTwoHandSize: "medium", minOneHandSize: "never" },
  { id: "executioners_axe", name: "executioner's axe", skill: "axes", acquireWeight: 25, minTwoHandSize: "medium", minOneHandSize: "never" },

  { id: "flail", name: "flail", skill: "maces_flails", acquireWeight: 10, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "morningstar", name: "morningstar", skill: "maces_flails", acquireWeight: 20, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "demon_whip", name: "demon whip", skill: "maces_flails", acquireWeight: 13, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "dire_flail", name: "dire flail", skill: "maces_flails", acquireWeight: 20, minTwoHandSize: "medium", minOneHandSize: "never" },
  { id: "eveningstar", name: "eveningstar", skill: "maces_flails", acquireWeight: 13, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "great_mace", name: "great mace", skill: "maces_flails", acquireWeight: 24, minTwoHandSize: "medium", minOneHandSize: "never" },
  { id: "giant_club", name: "giant club", skill: "maces_flails", acquireWeight: 25, minTwoHandSize: "large", minOneHandSize: "never" },
  { id: "giant_spiked_club", name: "giant spiked club", skill: "maces_flails", acquireWeight: 25, minTwoHandSize: "large", minOneHandSize: "never" },

  { id: "spear", name: "spear", skill: "polearms", acquireWeight: 0, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "trident", name: "trident", skill: "polearms", acquireWeight: 20, minTwoHandSize: "little", minOneHandSize: "medium" },
  { id: "halberd", name: "halberd", skill: "polearms", acquireWeight: 15, minTwoHandSize: "medium", minOneHandSize: "never" },
  { id: "partisan", name: "partisan", skill: "polearms", acquireWeight: 25, minTwoHandSize: "little", minOneHandSize: "medium" },
  { id: "demon_trident", name: "demon trident", skill: "polearms", acquireWeight: 25, minTwoHandSize: "little", minOneHandSize: "medium" },
  { id: "glaive", name: "glaive", skill: "polearms", acquireWeight: 15, minTwoHandSize: "medium", minOneHandSize: "never" },
  { id: "bardiche", name: "bardiche", skill: "polearms", acquireWeight: 25, minTwoHandSize: "medium", minOneHandSize: "never" },

  { id: "quarterstaff", name: "quarterstaff", skill: "staves", acquireWeight: 50, minTwoHandSize: "little", minOneHandSize: "never" },
  { id: "lajatang", name: "lajatang", skill: "staves", acquireWeight: 50, minTwoHandSize: "little", minOneHandSize: "never" },

  { id: "sling", name: "sling", skill: "ranged_weapons", acquireWeight: 10, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "hand_cannon", name: "hand cannon", skill: "ranged_weapons", acquireWeight: 24, minTwoHandSize: "little", minOneHandSize: "little" },
  { id: "orcbow", name: "orcbow", skill: "ranged_weapons", acquireWeight: 20, minTwoHandSize: "little", minOneHandSize: "never" },
  { id: "arbalest", name: "arbalest", skill: "ranged_weapons", acquireWeight: 20, minTwoHandSize: "little", minOneHandSize: "never" },
  { id: "longbow", name: "longbow", skill: "ranged_weapons", acquireWeight: 13, minTwoHandSize: "medium", minOneHandSize: "never" },
  { id: "triple_crossbow", name: "triple crossbow", skill: "ranged_weapons", acquireWeight: 13, minTwoHandSize: "small", minOneHandSize: "never" }
];

export function defaultSkillLevels(): SkillLevels {
  return {
    short_blades: 0,
    long_blades: 0,
    axes: 0,
    maces_flails: 0,
    polearms: 0,
    staves: 0,
    ranged_weapons: 0
  };
}

export function chanceAtLeastOne(oneTryProbability: number, tries: number) {
  const p = clamp(oneTryProbability, 0, 1);
  return 1 - (1 - p) ** tries;
}

export function calculateSkillWeaponOdds({
  skill,
  shieldsSkill,
  bodySize,
  flags = {},
  seenWeapons
}: {
  skill: WeaponSkillId;
  shieldsSkill: number;
  bodySize: BodySize;
  flags?: GiftFlags;
  seenWeapons: ReadonlySet<string>;
}): SkillWeaponOdds {
  if (flags.noGrasping) {
    return { skill, totalWeight: 0, weapons: [] };
  }

  const roundedShields = clamp(Math.round(shieldsSkill), 0, 27);
  const weightedWeapons = weapons
    .filter((weapon) => weapon.skill === skill)
    .map((weapon) => {
      const isSpearFallback =
        weapon.id === "spear"
        && skill === "polearms"
        && flags.missingHand
        && SIZE_RANK[bodySize] < SIZE_RANK.medium;
      const baseAcquireWeight = isSpearFallback ? 1 : weapon.acquireWeight;

      if (baseAcquireWeight <= 0 || !canWield(weapon, bodySize)) {
        return null;
      }

      const isTwoHanded = needsTwoHands(weapon, bodySize, flags);
      if (isTwoHanded && flags.missingHand) {
        return null;
      }

      let adjustedWeight = baseAcquireWeight * 100;
      if (flags.wieldOffhand) {
        if (isTwoHanded) {
          adjustedWeight = Math.floor(adjustedWeight / 10);
        }
      } else if (isTwoHanded) {
        adjustedWeight = Math.floor(adjustedWeight * (54 - roundedShields) / 54);
      } else {
        adjustedWeight = Math.floor(adjustedWeight * (54 + roundedShields) / 54);
      }

      const isSeen = seenWeapons.has(weapon.id);
      if (!isSeen) {
        adjustedWeight *= 5;
      }

      if (adjustedWeight <= 0) {
        return null;
      }

      return {
        ...weapon,
        adjustedWeight,
        conditionalProbability: 0,
        oneGiftProbability: 0,
        atLeastOneProbability: 0,
        isSeen,
        isTwoHanded
      };
    })
    .filter((weapon): weapon is WeaponOdds => Boolean(weapon));

  const totalWeight = weightedWeapons.reduce(
    (sum, weapon) => sum + weapon.adjustedWeight,
    0
  );

  return {
    skill,
    totalWeight,
    weapons: weightedWeapons.map((weapon) => ({
      ...weapon,
      conditionalProbability: totalWeight === 0 ? 0 : weapon.adjustedWeight / totalWeight
    }))
  };
}

export function calculateGiftOdds(input: GiftOddsInput): GiftOdds {
  return calculateGiftOddsInternal(input, true);
}

function calculateGiftOddsInternal(input: GiftOddsInput, includeCurve: boolean): GiftOdds {
  const focusSkill = input.focusSkill ?? "long_blades";
  const targetWeaponIds = input.targetWeaponIds ?? defaultTargetWeaponIds;
  const skillProbabilities = calculateSkillProbabilities(input);
  const allWeapons = weaponSkills.flatMap(({ id }) => {
    const skillOdds = calculateSkillWeaponOdds({
      skill: id,
      shieldsSkill: input.shieldsSkill,
      bodySize: input.bodySize,
      flags: input.flags,
      seenWeapons: input.seenWeapons
    });

    return skillOdds.weapons.map((weapon) => {
      const oneGiftProbability =
        (skillProbabilities[id] ?? 0) * weapon.conditionalProbability;
      return {
        ...weapon,
        oneGiftProbability,
        atLeastOneProbability: chanceAtLeastOne(oneGiftProbability, 4)
      };
    });
  });

  const targetOneGiftProbability = allWeapons
    .filter((weapon) => targetWeaponIds.has(weapon.id))
    .reduce((sum, weapon) => sum + weapon.oneGiftProbability, 0);

  return {
    skillProbabilities,
    weapons: allWeapons.sort((a, b) => b.oneGiftProbability - a.oneGiftProbability),
    targetOneGiftProbability,
    targetAtLeastOneProbability: chanceAtLeastOne(targetOneGiftProbability, 4),
    skillCurve: includeCurve ? buildSkillCurve(input, focusSkill, targetWeaponIds) : []
  };
}

function calculateSkillProbabilities(input: GiftOddsInput): Record<WeaponSkillId, number> {
  const weights = weaponSkills.map(({ id }) => {
    const hasEligibleWeapons = calculateSkillWeaponOdds({
      skill: id,
      shieldsSkill: input.shieldsSkill,
      bodySize: input.bodySize,
      flags: input.flags,
      seenWeapons: input.seenWeapons
    }).totalWeight > 0;

    if (!hasEligibleWeapons) {
      return { id, weight: 0 };
    }

    const roundedSkill = clamp(Math.round(input.skills[id] ?? 0), 0, 27);
    return {
      id,
      weight: (roundedSkill + 2) * (roundedSkill + 3)
    };
  });

  const total = weights.reduce((sum, skill) => sum + skill.weight, 0);
  return Object.fromEntries(
    weights.map(({ id, weight }) => [id, total === 0 ? 0 : weight / total])
  ) as Record<WeaponSkillId, number>;
}

function buildSkillCurve(
  input: GiftOddsInput,
  focusSkill: WeaponSkillId,
  targetWeaponIds: ReadonlySet<string>
): SkillCurvePoint[] {
  return Array.from({ length: 28 }, (_, skillLevel) => {
    const odds = calculateGiftOddsInternal(
      {
        ...input,
        skills: {
          ...input.skills,
          [focusSkill]: skillLevel
        },
        targetWeaponIds
      },
      false
    );

    return {
      skillLevel,
      targetOneGiftProbability: odds.targetOneGiftProbability,
      targetAtLeastOneProbability: odds.targetAtLeastOneProbability
    };
  });
}

function canWield(weapon: WeaponDefinition, bodySize: BodySize) {
  return SIZE_RANK[bodySize] >= SIZE_RANK[weapon.minTwoHandSize];
}

function needsTwoHands(weapon: WeaponDefinition, bodySize: BodySize, flags: GiftFlags) {
  if (flags.quadrumanous && SIZE_RANK[weapon.minTwoHandSize] <= SIZE_RANK.medium) {
    return false;
  }

  if (weapon.minOneHandSize === "never") {
    return true;
  }

  return SIZE_RANK[bodySize] < SIZE_RANK[weapon.minOneHandSize];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}
