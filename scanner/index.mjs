#!/usr/bin/env node
// 출시 진단 (Launch Doctor) — 한국 앱 출시 전 Google Play 심사 1차 진단
// 사용법: node scanner/index.mjs [프로젝트경로] [--json]
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { collect } from "./collect.mjs";
import { detect } from "./detect.mjs";
import { loadRules, runRules } from "./engine.mjs";
import { render } from "./report.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const RULES_DIR = join(HERE, "..", "rules", "packs");

const args = process.argv.slice(2);
const json = args.includes("--json");
const target = args.find((a) => !a.startsWith("--")) || ".";

let files;
try {
  files = collect(target);
} catch (e) {
  console.error("스캔 실패:", e.message);
  process.exit(2);
}

const detection = detect(files);
const rules = loadRules(RULES_DIR);
const findings = runRules(rules, files, detection);
render({ findings, detection, target, json });

const blockers = findings.filter((f) => f.severity === "BLOCKER").length;
process.exit(blockers > 0 ? 1 : 0);
