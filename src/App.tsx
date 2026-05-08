import { useMemo, useState } from "react";
import {
  BarChart3,
  Calculator,
  CheckCircle2,
  ClipboardPaste,
  Eye,
  FileUp,
  RotateCcw,
  Target
} from "lucide-react";
import {
  calculateGiftOdds,
  defaultSkillLevels,
  defaultTargetWeaponIds,
  speciesPresets,
  weaponSkills,
  weapons,
  type BodySize,
  type GiftFlags,
  type SpeciesPresetId,
  type WeaponSkillId
} from "./lib/okawaruGift";
import { parseMorgueGiftInput } from "./lib/morgueAutoFill";

type MorgueImportStatus =
  | { kind: "idle"; message: "" }
  | { kind: "success"; message: string; warnings: string[] }
  | { kind: "error"; message: string; detail?: string };

export default function App() {
  const [skills, setSkills] = useState(() => ({
    ...defaultSkillLevels(),
    long_blades: 14
  }));
  const [focusSkill, setFocusSkill] = useState<WeaponSkillId>("long_blades");
  const [shieldsSkill, setShieldsSkill] = useState(0);
  const [speciesId, setSpeciesId] = useState<SpeciesPresetId>("human");
  const [customBodySize, setCustomBodySize] = useState<BodySize>("medium");
  const [missingHand, setMissingHand] = useState(false);
  const [seenWeapons, setSeenWeapons] = useState<Set<string>>(
    () => new Set(["long_sword"])
  );
  const [targetWeaponIds, setTargetWeaponIds] = useState<Set<string>>(
    () => new Set(defaultTargetWeaponIds)
  );
  const [morgueText, setMorgueText] = useState("");
  const [morgueImportStatus, setMorgueImportStatus] = useState<MorgueImportStatus>({
    kind: "idle",
    message: ""
  });

  const selectedSpecies =
    speciesPresets.find((species) => species.id === speciesId) ?? speciesPresets[0];
  const bodySize = speciesId === "custom" ? customBodySize : selectedSpecies.bodySize;
  const flags: GiftFlags = {
    ...selectedSpecies.flags,
    missingHand
  };

  const odds = useMemo(
    () =>
      calculateGiftOdds({
        skills,
        focusSkill,
        shieldsSkill,
        bodySize,
        flags,
        seenWeapons,
        targetWeaponIds
      }),
    [bodySize, flags, focusSkill, seenWeapons, shieldsSkill, skills, targetWeaponIds]
  );

  const focusSkillName =
    weaponSkills.find((skill) => skill.id === focusSkill)?.name ?? "Weapon skill";
  const visibleWeapons = odds.weapons.filter((weapon) => weapon.oneGiftProbability > 0);
  const targetNames = weapons
    .filter((weapon) => targetWeaponIds.has(weapon.id))
    .map((weapon) => weapon.name)
    .join(", ");
  const seenWeaponCount = seenWeapons.size;
  const targetWeaponCount = targetWeaponIds.size;
  const currentFocusLevel = skills[focusSkill];
  const speciesSummary =
    speciesId === "custom" ? `Custom / ${customBodySize}` : selectedSpecies.name;

  function updateSkill(skill: WeaponSkillId, value: number) {
    setSkills((current) => ({
      ...current,
      [skill]: clampInput(value, 0, 27)
    }));
  }

  function toggleSeenWeapon(id: string) {
    setSeenWeapons((current) => toggleSetValue(current, id));
  }

  function toggleTargetWeapon(id: string) {
    setTargetWeaponIds((current) => toggleSetValue(current, id));
  }

  function applyMorgueText(text: string) {
    const result = parseMorgueGiftInput(text);
    if (!result.ok) {
      setMorgueImportStatus({
        kind: "error",
        message: result.message,
        detail: result.detail
      });
      return;
    }

    setSpeciesId(result.input.speciesId);
    setCustomBodySize(result.input.customBodySize);
    setSkills(result.input.skills);
    setShieldsSkill(result.input.shieldsSkill);
    setFocusSkill(result.input.focusSkill);
    setMissingHand(result.input.missingHand);
    setSeenWeapons(new Set(result.input.seenWeaponIds));
    setMorgueImportStatus({
      kind: "success",
      message: `입력 완료: ${result.input.summary}`,
      warnings: result.input.warnings
    });
  }

  async function applyMorgueFile(file: File | undefined) {
    if (!file) return;
    const text = await file.text();
    setMorgueText(text);
    applyMorgueText(text);
  }

  return (
    <main className="okawaru-shell">
      <header className="okawaru-header">
        <div className="header-copy">
          <p className="eyebrow">Dungeon Crawl Stone Soup</p>
          <h1>Okawaru Weapon Gift Odds</h1>
          <p className="header-description">
            입력값을 바꾸면 목표 무기가 선물 후보에 뜰 확률을 바로 다시 계산합니다.
          </p>
        </div>
        <div className="header-stats" aria-label="현재 입력 요약">
          <span>
            종족 <strong>{speciesSummary}</strong>
          </span>
          <span>
            x축 <strong>{focusSkillName} {currentFocusLevel}</strong>
          </span>
        </div>
      </header>

      <section className="odds-layout" aria-label="Okawaru weapon gift odds calculator">
        <div className="control-panel">
          <section className="tool-section morgue-import-section">
            <div className="section-title">
              <ClipboardPaste size={18} />
              <h2>Morgue 자동입력</h2>
            </div>
            <label className="field-label">
              morgue 텍스트
              <textarea
                value={morgueText}
                onChange={(event) => setMorgueText(event.target.value)}
                placeholder="morgue 파일 텍스트"
                rows={7}
              />
            </label>
            <div className="morgue-actions">
              <button type="button" onClick={() => applyMorgueText(morgueText)}>
                <ClipboardPaste size={16} />
                적용
              </button>
              <label className="file-action">
                <FileUp size={16} />
                파일
                <input
                  type="file"
                  accept=".txt,text/plain"
                  onChange={(event) => {
                    void applyMorgueFile(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setMorgueText("");
                  setMorgueImportStatus({ kind: "idle", message: "" });
                }}
              >
                <RotateCcw size={16} />
                비우기
              </button>
            </div>
            {morgueImportStatus.kind !== "idle" && (
              <div
                className={`morgue-status ${morgueImportStatus.kind}`}
                aria-live="polite"
              >
                <p>{morgueImportStatus.message}</p>
                {morgueImportStatus.kind === "error" && morgueImportStatus.detail && (
                  <span>{morgueImportStatus.detail}</span>
                )}
                {morgueImportStatus.kind === "success"
                  && morgueImportStatus.warnings.length > 0 && (
                    <span>{morgueImportStatus.warnings.join(" ")}</span>
                  )}
              </div>
            )}
          </section>

          <section className="tool-section">
            <div className="section-title">
              <Calculator size={18} />
              <h2>캐릭터</h2>
            </div>

            <label className="field-label">
              종족
              <select
                value={speciesId}
                onChange={(event) => setSpeciesId(event.target.value as SpeciesPresetId)}
              >
                {speciesPresets.map((species) => (
                  <option key={species.id} value={species.id}>
                    {species.name}
                  </option>
                ))}
              </select>
            </label>

            {speciesId === "custom" && (
              <label className="field-label">
                몸집
                <select
                  value={customBodySize}
                  onChange={(event) => setCustomBodySize(event.target.value as BodySize)}
                >
                  <option value="little">Little</option>
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                  <option value="giant">Giant</option>
                </select>
              </label>
            )}

            <label className="toggle-line">
              <input
                type="checkbox"
                checked={missingHand}
                onChange={(event) => setMissingHand(event.target.checked)}
              />
              Missing hand
            </label>

            <label className="field-label">
              그래프 x축 무기술
              <select
                value={focusSkill}
                onChange={(event) => setFocusSkill(event.target.value as WeaponSkillId)}
              >
                {weaponSkills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </select>
            </label>
          </section>

          <section className="tool-section">
            <div className="section-title">
              <BarChart3 size={18} />
              <h2>스킬</h2>
            </div>
            <div className="skill-grid">
              {weaponSkills.map((skill) => (
                <SkillInput
                  key={skill.id}
                  label={skill.name}
                  value={skills[skill.id]}
                  onChange={(value) => updateSkill(skill.id, value)}
                />
              ))}
              <SkillInput
                label="Shields"
                value={shieldsSkill}
                onChange={(value) => setShieldsSkill(clampInput(value, 0, 27))}
              />
            </div>
          </section>

          <section className="tool-section">
            <div className="section-title">
              <CheckCircle2 size={18} />
              <h2>본 무기와 목표</h2>
            </div>
            <div className="weapon-toggle-list">
              {weaponSkills.map((skill) => {
                const skillWeapons = weapons.filter((weapon) => weapon.skill === skill.id);
                return (
                  <div key={skill.id} className="weapon-toggle-group">
                    <div className="weapon-group-title">
                      <h3>{skill.name}</h3>
                      <span>{skillWeapons.length} weapons</span>
                    </div>
                    <div className="weapon-toggle-grid">
                      {skillWeapons.map((weapon) => (
                        <div key={weapon.id} className="weapon-toggle-row">
                          <span>{weapon.name}</span>
                          <label>
                            <input
                              type="checkbox"
                              checked={seenWeapons.has(weapon.id)}
                              onChange={() => toggleSeenWeapon(weapon.id)}
                            />
                            Seen
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              checked={targetWeaponIds.has(weapon.id)}
                              onChange={() => toggleTargetWeapon(weapon.id)}
                            />
                            Target
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="results-panel">
          <section className="summary-band">
            <div className="summary-primary">
              <p className="eyebrow">4개 선택지 중 목표 등장</p>
              <strong>{formatPercent(odds.targetAtLeastOneProbability)}</strong>
              <span>후보 1개 기준 {formatPercent(odds.targetOneGiftProbability)}</span>
            </div>
            <div className="summary-details">
              <div className="target-summary">
                <Target size={18} />
                <div>
                  <p className="eyebrow">목표 무기</p>
                  <span className="target-list">{targetNames || "선택 없음"}</span>
                </div>
              </div>
              <div className="summary-metrics" aria-label="선택 개수 요약">
                <span>
                  <Target size={15} />
                  목표 {targetWeaponCount}
                </span>
                <span>
                  <Eye size={15} />
                  본 무기 {seenWeaponCount}
                </span>
                <span>
                  <BarChart3 size={15} />
                  {focusSkillName} {currentFocusLevel}
                </span>
              </div>
            </div>
          </section>

          <section className="chart-section">
            <div className="section-title">
              <BarChart3 size={18} />
              <h2>x축: {focusSkillName}</h2>
            </div>
            <OddsChart points={odds.skillCurve} currentSkill={skills[focusSkill]} />
          </section>

          <section className="tool-section result-table-section">
            <div className="section-title">
              <CheckCircle2 size={18} />
              <h2>무기별 확률</h2>
            </div>
            <div className="odds-table">
              <div className="odds-row odds-head">
                <span>무기</span>
                <span>스킬</span>
                <span>후보 1개</span>
                <span>4개 중 1+</span>
              </div>
              {visibleWeapons.map((weapon) => (
                <div
                  key={weapon.id}
                  className={`odds-row ${targetWeaponIds.has(weapon.id) ? "target" : ""}`}
                >
                  <span>
                    {weapon.name}
                    {!weapon.isSeen && <em>unseen x5</em>}
                  </span>
                  <span>{weaponSkills.find((skill) => skill.id === weapon.skill)?.name}</span>
                  <span>{formatPercent(weapon.oneGiftProbability)}</span>
                  <span>{formatPercent(weapon.atLeastOneProbability)}</span>
                </div>
              ))}
            </div>
            <p className="formula-note">
              후보 4개 확률은 각 후보를 독립 시행으로 본 근사값입니다. 실제 게임은 같은
              base/subtype/ego 비아티팩트 중복을 다시 굴려 타입 다양성이 조금 더 커질 수 있습니다.
            </p>
          </section>
        </div>
      </section>
    </main>
  );
}

function SkillInput({
  label,
  value,
  onChange
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="skill-input">
      <span>{label}</span>
      <input
        type="range"
        min="0"
        max="27"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <input
        type="number"
        min="0"
        max="27"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function OddsChart({
  points,
  currentSkill
}: {
  points: { skillLevel: number; targetAtLeastOneProbability: number }[];
  currentSkill: number;
}) {
  const width = 760;
  const height = 260;
  const padding = { top: 18, right: 22, bottom: 34, left: 48 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const x = (skillLevel: number) => padding.left + (skillLevel / 27) * innerWidth;
  const y = (probability: number) =>
    padding.top + (1 - probability) * innerHeight;
  const path = points
    .map((point) => `${x(point.skillLevel)},${y(point.targetAtLeastOneProbability)}`)
    .join(" ");
  const currentPoint = points[Math.round(clampInput(currentSkill, 0, 27))];

  return (
    <svg
      className="odds-chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="무기술별 목표 무기 등장 확률 그래프"
    >
      {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
        <g key={tick}>
          <line
            x1={padding.left}
            x2={width - padding.right}
            y1={y(tick)}
            y2={y(tick)}
            className="chart-grid"
          />
          <text x={12} y={y(tick) + 4} className="chart-label">
            {Math.round(tick * 100)}%
          </text>
        </g>
      ))}
      {[0, 9, 18, 27].map((tick) => (
        <g key={tick}>
          <line
            x1={x(tick)}
            x2={x(tick)}
            y1={padding.top}
            y2={height - padding.bottom}
            className="chart-grid vertical"
          />
          <text x={x(tick) - 6} y={height - 10} className="chart-label">
            {tick}
          </text>
        </g>
      ))}
      <polyline points={path} fill="none" className="chart-line" />
      {currentPoint && (
        <g>
          <circle
            cx={x(currentPoint.skillLevel)}
            cy={y(currentPoint.targetAtLeastOneProbability)}
            r="6"
            className="chart-dot"
          />
          <text
            x={Math.min(width - 120, x(currentPoint.skillLevel) + 10)}
            y={Math.max(24, y(currentPoint.targetAtLeastOneProbability) - 10)}
            className="chart-current"
          >
            {formatPercent(currentPoint.targetAtLeastOneProbability)}
          </text>
        </g>
      )}
    </svg>
  );
}

function toggleSetValue(current: Set<string>, value: string) {
  const next = new Set(current);
  if (next.has(value)) {
    next.delete(value);
  } else {
    next.add(value);
  }
  return next;
}

function clampInput(value: number, min: number, max: number) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function formatPercent(value: number) {
  return `${(value * 100).toFixed(value >= 0.1 ? 1 : 2)}%`;
}
