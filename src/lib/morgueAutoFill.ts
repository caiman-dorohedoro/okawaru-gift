import {
  parseMorgueText,
  type MutationEntrySnapshot,
  type ParsedMorgueTextRecord,
  type SkillLevelsSnapshot
} from "dcss-morgue-parser";
import {
  defaultSkillLevels,
  weaponSkills,
  weapons,
  type BodySize,
  type SkillLevels,
  type SpeciesPresetId,
  type WeaponSkillId
} from "./okawaruGift";

type MorgueAutoFillRecord = {
  species: ParsedMorgueTextRecord["species"];
  skills: SkillLevelsSnapshot;
  mutations: MutationEntrySnapshot[];
};

export type MorgueGiftInput = {
  speciesId: SpeciesPresetId;
  customBodySize: BodySize;
  skills: SkillLevels;
  shieldsSkill: number;
  focusSkill: WeaponSkillId;
  missingHand: boolean;
  seenWeaponIds: string[];
  warnings: string[];
  summary: string;
};

export type ParseMorgueGiftInputResult =
  | { ok: true; input: MorgueGiftInput }
  | { ok: false; message: string; detail?: string };

const parserSkillKeyByWeaponSkill: Record<WeaponSkillId, keyof SkillLevelsSnapshot> = {
  short_blades: "shortBlades",
  long_blades: "longBlades",
  axes: "axes",
  maces_flails: "macesFlails",
  polearms: "polearms",
  staves: "staves",
  ranged_weapons: "rangedWeapons"
};

const koreanSkillNameById: Record<WeaponSkillId, string> = {
  short_blades: "단검술",
  long_blades: "장검술",
  axes: "도끼술",
  maces_flails: "둔기술",
  polearms: "장병기술",
  staves: "봉술",
  ranged_weapons: "원거리 무기술"
};

const koreanBodySizeById: Record<BodySize, string> = {
  little: "초소형",
  small: "소형",
  medium: "중형",
  large: "대형",
  giant: "거대형"
};

const koreanSpeciesNameById: Record<SpeciesPresetId, string> = {
  human: "인간",
  spriggan: "스프리건",
  kobold: "코볼드",
  formicid: "포미시드",
  coglin: "코글린",
  naga: "나가",
  oni: "오니",
  troll: "트롤",
  felid: "펠리드",
  custom: "사용자 설정"
};

const speciesPresetByName: Partial<Record<string, SpeciesPresetId>> = {
  human: "human",
  spriggan: "spriggan",
  kobold: "kobold",
  formicid: "formicid",
  coglin: "coglin",
  naga: "naga",
  oni: "oni",
  ogre: "oni",
  troll: "troll",
  felid: "felid"
};

const bodySizeBySpeciesName: Record<string, BodySize> = {
  armataur: "large",
  barachi: "medium",
  bultungin: "small",
  centaur: "large",
  coglin: "medium",
  "deep dwarf": "medium",
  "deep elf": "medium",
  demigod: "medium",
  demonspawn: "medium",
  djinni: "medium",
  draconian: "medium",
  elf: "medium",
  felid: "small",
  formicid: "medium",
  "gale centaur": "large",
  gargoyle: "medium",
  ghoul: "medium",
  gnome: "small",
  gnoll: "medium",
  "grey elf": "medium",
  halfling: "small",
  "high elf": "medium",
  "hill dwarf": "medium",
  "hill orc": "medium",
  human: "medium",
  kobold: "small",
  "lava orc": "medium",
  mayflytaur: "large",
  merfolk: "medium",
  meteoran: "medium",
  minotaur: "medium",
  "mountain dwarf": "medium",
  mummy: "medium",
  naga: "large",
  octopode: "medium",
  ogre: "large",
  oni: "large",
  palentonga: "large",
  poltergeist: "medium",
  revenant: "medium",
  "sludge elf": "medium",
  spriggan: "little",
  tengu: "medium",
  troll: "large",
  vampire: "medium",
  "vine stalker": "medium"
};

export function parseMorgueGiftInput(text: string): ParseMorgueGiftInputResult {
  if (!text.trim()) {
    return {
      ok: false,
      message: "morgue 텍스트가 비어 있습니다."
    };
  }

  const result = parseMorgueText(text);
  if (!result.ok) {
    return {
      ok: false,
      message: "morgue 텍스트를 해석하지 못했습니다.",
      detail: result.failure.detail ?? result.failure.reason
    };
  }

  return {
    ok: true,
    input: morgueRecordToGiftInput(result.record, text)
  };
}

export function morgueRecordToGiftInput(
  record: MorgueAutoFillRecord,
  sourceText: string
): MorgueGiftInput {
  const warnings: string[] = [];
  const speciesNameKey = normalizeName(record.species);
  const speciesId = speciesPresetByName[speciesNameKey] ?? "custom";
  const customBodySize = bodySizeBySpeciesName[speciesNameKey] ?? "medium";

  if (speciesId === "custom") {
    warnings.push(
      `${record.species}는 종족 프리셋에 없어 사용자 설정 / ${koreanBodySizeById[customBodySize]}으로 적용했습니다.`
    );
  }

  const skills = weaponSkills.reduce((next, skill) => {
    next[skill.id] = clampSkill(record.skills[parserSkillKeyByWeaponSkill[skill.id]]);
    return next;
  }, defaultSkillLevels());
  const shieldsSkill = clampSkill(record.skills.shields);
  const focusSkill = highestWeaponSkill(skills);
  const seenWeaponIds = detectSeenWeaponIds(sourceText);
  const missingHand = hasMissingHand(record.mutations, sourceText);
  const focusSkillName =
    koreanSkillNameById[focusSkill] ?? "무기술";
  const speciesSummary =
    speciesId === "custom" ? record.species : koreanSpeciesNameById[speciesId];

  warnings.push(
    "morgue에는 Crawl의 전체 seen_weapon 목록이 없습니다. 이 텍스트에 나온 무기 이름만 확인한 무기로 자동 체크했습니다."
  );

  if (seenWeaponIds.length === 0) {
    warnings.push("morgue 텍스트에서 지원하는 무기 이름을 찾지 못했습니다.");
  }

  return {
    speciesId,
    customBodySize,
    skills,
    shieldsSkill,
    focusSkill,
    missingHand,
    seenWeaponIds,
    warnings,
    summary: `${speciesSummary}, ${focusSkillName} ${skills[focusSkill]}, 방패술 ${shieldsSkill}`
  };
}

export function detectSeenWeaponIds(text: string): string[] {
  const searchableText = normalizeTextForSearch(text);
  return weapons
    .filter((weapon) => {
      const pattern = new RegExp(
        `(^|[^a-z])${escapeRegExp(normalizeTextForSearch(weapon.name))}([^a-z]|$)`
      );
      return pattern.test(searchableText);
    })
    .map((weapon) => weapon.id);
}

function highestWeaponSkill(skills: SkillLevels): WeaponSkillId {
  return weaponSkills.reduce<WeaponSkillId>(
    (bestSkill, skill) =>
      skills[skill.id] > skills[bestSkill] ? skill.id : bestSkill,
    "long_blades"
  );
}

function hasMissingHand(mutations: MutationEntrySnapshot[], sourceText: string) {
  return (
    mutations.some((mutation) => /missing (?:a )?hand/i.test(mutation.name))
    || /missing (?:a )?hand/i.test(sourceText)
  );
}

function normalizeName(value: string) {
  return value.trim().toLowerCase();
}

function normalizeTextForSearch(value: string) {
  return value
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ");
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function clampSkill(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(27, Math.max(0, Math.round(value)));
}
