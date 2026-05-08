import { describe, expect, it } from "vitest";
import {
  detectSeenWeaponIds,
  morgueRecordToGiftInput,
  parseMorgueGiftInput
} from "./morgueAutoFill";

const baseSkills = {
  fighting: 0,
  macesFlails: 0,
  axes: 0,
  polearms: 0,
  staves: 0,
  unarmedCombat: 0,
  throwing: 0,
  shortBlades: 0,
  longBlades: 0,
  rangedWeapons: 0,
  armour: 0,
  dodging: 0,
  shields: 0,
  stealth: 0,
  spellcasting: 0,
  conjurations: 0,
  hexes: 0,
  summonings: 0,
  necromancy: 0,
  forgecraft: 0,
  translocations: 0,
  transmutations: 0,
  alchemy: 0,
  fireMagic: 0,
  iceMagic: 0,
  airMagic: 0,
  earthMagic: 0,
  poisonMagic: 0,
  invocations: 0,
  evocations: 0,
  shapeshifting: 0
};

describe("morgue auto fill", () => {
  it("maps parsed morgue species and skills into calculator input", () => {
    const input = morgueRecordToGiftInput(
      {
        species: "Formicid",
        skills: {
          ...baseSkills,
          axes: 16.4,
          longBlades: 8.2,
          shields: 11.6
        },
        mutations: []
      },
      "You are wielding a broad axe."
    );

    expect(input.speciesId).toBe("formicid");
    expect(input.customBodySize).toBe("medium");
    expect(input.skills.axes).toBe(16);
    expect(input.skills.long_blades).toBe(8);
    expect(input.shieldsSkill).toBe(12);
    expect(input.focusSkill).toBe("axes");
    expect(input.seenWeaponIds).toEqual(["broad_axe"]);
    expect(input.warnings).toContain(
      "morgue에는 Crawl의 전체 seen_weapon 목록이 없습니다. 이 텍스트에 나온 무기 이름만 확인한 무기로 자동 체크했습니다."
    );
  });

  it("falls back to custom body size for supported sizes without app presets", () => {
    const input = morgueRecordToGiftInput(
      {
        species: "Minotaur",
        skills: {
          ...baseSkills,
          macesFlails: 13
        },
        mutations: []
      },
      ""
    );

    expect(input.speciesId).toBe("custom");
    expect(input.customBodySize).toBe("medium");
    expect(input.warnings).toEqual([
      "Minotaur는 종족 프리셋에 없어 사용자 설정 / 중형으로 적용했습니다.",
      "morgue에는 Crawl의 전체 seen_weapon 목록이 없습니다. 이 텍스트에 나온 무기 이름만 확인한 무기로 자동 체크했습니다.",
      "morgue 텍스트에서 지원하는 무기 이름을 찾지 못했습니다."
    ]);
  });

  it("detects weapon names in pasted morgue text", () => {
    expect(
      detectSeenWeaponIds("Inventory: a +3 demon blade, a lajatang, and 12 stones")
    ).toEqual(["demon_blade", "lajatang"]);
  });

  it("returns a friendly error for blank input", () => {
    expect(parseMorgueGiftInput("   ")).toEqual({
      ok: false,
      message: "morgue 텍스트가 비어 있습니다."
    });
  });
});
