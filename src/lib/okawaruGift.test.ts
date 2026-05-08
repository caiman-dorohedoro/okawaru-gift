import { describe, expect, it } from "vitest";
import {
  calculateGiftOdds,
  calculateSkillWeaponOdds,
  chanceAtLeastOne,
  defaultSkillLevels,
  type WeaponSkillId
} from "./okawaruGift";

function skillsWithLongBlades(level: number) {
  return {
    ...defaultSkillLevels(),
    long_blades: level
  };
}

function skillWeight(level: number) {
  return (level + 2) * (level + 3);
}

function oneHandWeight(acquireWeight: number, shields: number, seen = true) {
  const weight = Math.floor(acquireWeight * 100 * (54 + shields) / 54);
  return seen ? weight : weight * 5;
}

function twoHandWeight(acquireWeight: number, shields: number, seen = true) {
  const weight = Math.floor(acquireWeight * 100 * (54 - shields) / 54);
  return seen ? weight : weight * 5;
}

function probability(part: number, total: number) {
  return part / total;
}

describe("Okawaru weapon gift odds", () => {
  it("uses Long Blades acquire weights for double, great, and triple swords", () => {
    const odds = calculateSkillWeaponOdds({
      skill: "long_blades",
      shieldsSkill: 0,
      bodySize: "medium",
      seenWeapons: new Set(["long_sword", "scimitar", "demon_blade", "double_sword", "great_sword", "triple_sword"])
    });

    const target = odds.weapons
      .filter((weapon) => ["double_sword", "great_sword", "triple_sword"].includes(weapon.id))
      .reduce((sum, weapon) => sum + weapon.conditionalProbability, 0);

    const expected =
      probability(13 + 20 + 24, 10 + 20 + 13 + 13 + 20 + 24);

    expect(target).toBeCloseTo(expected, 6);
  });

  it("lowers great and triple sword odds as Shields rises", () => {
    const odds = calculateSkillWeaponOdds({
      skill: "long_blades",
      shieldsSkill: 27,
      bodySize: "medium",
      seenWeapons: new Set(["long_sword", "scimitar", "demon_blade", "double_sword", "great_sword", "triple_sword"])
    });

    const greatAndTriple = odds.weapons
      .filter((weapon) => ["great_sword", "triple_sword"].includes(weapon.id))
      .reduce((sum, weapon) => sum + weapon.conditionalProbability, 0);

    const expectedTotal =
      oneHandWeight(10, 27)
      + oneHandWeight(20, 27)
      + oneHandWeight(13, 27)
      + oneHandWeight(13, 27)
      + twoHandWeight(20, 27)
      + twoHandWeight(24, 27);
    const expected = probability(
      twoHandWeight(20, 27) + twoHandWeight(24, 27),
      expectedTotal
    );

    expect(greatAndTriple).toBeCloseTo(expected, 6);
  });

  it("multiplies not-yet-seen weapon types by five", () => {
    const odds = calculateSkillWeaponOdds({
      skill: "long_blades",
      shieldsSkill: 0,
      bodySize: "medium",
      seenWeapons: new Set(["long_sword", "scimitar", "demon_blade"])
    });

    const target = odds.weapons
      .filter((weapon) => ["double_sword", "great_sword", "triple_sword"].includes(weapon.id))
      .reduce((sum, weapon) => sum + weapon.conditionalProbability, 0);

    const expectedSeen = 10 + 20 + 13;
    const expectedUnseenTarget = (13 + 20 + 24) * 5;
    const expected = probability(
      expectedUnseenTarget,
      expectedSeen + expectedUnseenTarget
    );

    expect(target).toBeCloseTo(expected, 6);
  });

  it("combines skill selection and subtype odds for one generated weapon", () => {
    const odds = calculateGiftOdds({
      skills: skillsWithLongBlades(14),
      shieldsSkill: 0,
      bodySize: "medium",
      seenWeapons: new Set(["long_sword", "scimitar", "demon_blade", "double_sword", "great_sword", "triple_sword"])
    });

    const target = odds.weapons
      .filter((weapon) => ["double_sword", "great_sword", "triple_sword"].includes(weapon.id))
      .reduce((sum, weapon) => sum + weapon.oneGiftProbability, 0);

    const longBladesSkillChance =
      skillWeight(14) / (skillWeight(14) + 6 * skillWeight(0));
    const longBladesTargetChance =
      probability(13 + 20 + 24, 10 + 20 + 13 + 13 + 20 + 24);
    const expected = longBladesSkillChance * longBladesTargetChance;

    expect(target).toBeCloseTo(expected, 6);
    expect(chanceAtLeastOne(target, 4)).toBeCloseTo(
      1 - (1 - expected) ** 4,
      6
    );
  });

  it("treats Formicid medium-size two-handers as one-handed for Shields weighting", () => {
    const formicid = calculateSkillWeaponOdds({
      skill: "long_blades",
      shieldsSkill: 27,
      bodySize: "medium",
      flags: { quadrumanous: true },
      seenWeapons: new Set(["long_sword", "scimitar", "demon_blade", "double_sword", "great_sword", "triple_sword"])
    });
    const human = calculateSkillWeaponOdds({
      skill: "long_blades",
      shieldsSkill: 27,
      bodySize: "medium",
      seenWeapons: new Set(["long_sword", "scimitar", "demon_blade", "double_sword", "great_sword", "triple_sword"])
    });

    const formicidById = Object.fromEntries(
      formicid.weapons.map((weapon) => [weapon.id, weapon])
    );
    const humanById = Object.fromEntries(
      human.weapons.map((weapon) => [weapon.id, weapon])
    );

    expect(formicidById.great_sword.isTwoHanded).toBe(false);
    expect(formicidById.triple_sword.isTwoHanded).toBe(false);
    expect(formicidById.great_sword.adjustedWeight).toBe(oneHandWeight(20, 27));
    expect(formicidById.triple_sword.adjustedWeight).toBe(oneHandWeight(24, 27));
    expect(humanById.great_sword.adjustedWeight).toBe(twoHandWeight(20, 27));
    expect(humanById.triple_sword.adjustedWeight).toBe(twoHandWeight(24, 27));

    const formicidTarget = formicid.weapons
      .filter((weapon) => ["double_sword", "great_sword", "triple_sword"].includes(weapon.id))
      .reduce((sum, weapon) => sum + weapon.conditionalProbability, 0);

    expect(formicidTarget).toBeCloseTo(
      probability(13 + 20 + 24, 10 + 20 + 13 + 13 + 20 + 24),
      6
    );
  });

  it("does not apply Shields weighting to Coglin one-handed weapons", () => {
    const odds = calculateSkillWeaponOdds({
      skill: "long_blades",
      shieldsSkill: 27,
      bodySize: "medium",
      flags: { wieldOffhand: true },
      seenWeapons: new Set(["long_sword", "scimitar", "demon_blade", "double_sword", "great_sword", "triple_sword"])
    });

    const byId = Object.fromEntries(
      odds.weapons.map((weapon) => [weapon.id, weapon])
    );

    expect(byId.long_sword.adjustedWeight).toBe(10 * 100);
    expect(byId.double_sword.adjustedWeight).toBe(13 * 100);
    expect(byId.great_sword.adjustedWeight).toBe(Math.floor(20 * 100 / 10));
    expect(byId.triple_sword.adjustedWeight).toBe(Math.floor(24 * 100 / 10));
  });

  it("builds a weapon skill graph across the x axis skill range", () => {
    const skills = defaultSkillLevels();
    const graph = calculateGiftOdds({
      skills,
      focusSkill: "long_blades" satisfies WeaponSkillId,
      shieldsSkill: 0,
      bodySize: "medium",
      seenWeapons: new Set(["long_sword", "scimitar", "demon_blade", "double_sword", "great_sword", "triple_sword"])
    }).skillCurve;

    expect(graph).toHaveLength(28);
    expect(graph[0].skillLevel).toBe(0);
    expect(graph[27].skillLevel).toBe(27);
    expect(graph[27].targetAtLeastOneProbability).toBeGreaterThan(graph[0].targetAtLeastOneProbability);
  });

  it("keeps the spear fallback for small missing-hand polearm users", () => {
    const odds = calculateSkillWeaponOdds({
      skill: "polearms",
      shieldsSkill: 0,
      bodySize: "small",
      flags: { missingHand: true },
      seenWeapons: new Set(["spear"])
    });

    expect(odds.weapons.map((weapon) => weapon.id)).toEqual(["spear"]);
    expect(odds.weapons[0].conditionalProbability).toBe(1);
  });
});
