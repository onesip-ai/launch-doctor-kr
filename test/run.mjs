// test/run.mjs — 스모크 테스트: 일부러 깨뜨린 샘플에서 MVP 7종 룰이 모두 잡히는지 검증
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { collect } from "../scanner/collect.mjs";
import { detect } from "../scanner/detect.mjs";
import { loadRules, runRules } from "../scanner/engine.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const fixture = join(HERE, "fixtures", "bad-capacitor-app");
const rulesDir = join(HERE, "..", "rules", "packs");

const files = collect(fixture);
const detection = detect(files);
const rules = loadRules(rulesDir);
const findings = runRules(rules, files, detection);
const ids = findings.map((f) => f.id);

const expected = [
  "GEN-TARGETSDK", "GEN-DEBUGGABLE", "KR-CAP-CAPTUREINPUT",
  "KR-MAPS-KEY", "KR-LBS-SHINGO", "KR-PIPA-POLICY", "KR-AI-31-LABEL",
];
const missing = expected.filter((e) => !ids.includes(e));

console.log("스택 판별 :", detection.stack, `(파일 ${files.length}개, 룰 ${rules.length}개)`);
console.log("발견 룰   :", ids.join(", ") || "(없음)");

let fail = false;
if (detection.stack !== "capacitor") { console.error("FAIL: 스택이 capacitor로 안 잡힘 ->", detection.stack); fail = true; }
if (missing.length) { console.error("FAIL: 누락된 룰 ->", missing.join(", ")); fail = true; }
// 정상(good) 픽스처: 거절위험 0건 → "출시를 승인합니다" 경로 검증
const goodFiles = collect(join(HERE, "fixtures", "good-capacitor-app"));
const goodFindings = runRules(rules, goodFiles, detect(goodFiles));
const goodBlockers = goodFindings.filter((f) => f.severity === "BLOCKER").length;
console.log("정상 픽스처:", `거절위험 ${goodBlockers}건 (전체 ${goodFindings.length}건)`);
if (goodBlockers !== 0) { console.error("FAIL: 정상 픽스처에서 거절위험 발생 ->", goodFindings.map((f) => f.id).join(",")); fail = true; }

if (fail) process.exit(1);
console.log("PASS: 깨진 샘플 7종 감지 + 정상 샘플 승인. 스모크 통과.");
