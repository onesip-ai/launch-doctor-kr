// engine.mjs — 룰 로딩 + 평가 (DESIGN §6: 안티패턴 억제 + project-scope dedup)
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// rules/packs/*.json 을 모두 읽어 룰 배열로
export function loadRules(dir) {
  let names = [];
  try { names = readdirSync(dir).filter((n) => n.endsWith(".json")); } catch { return []; }
  const rules = [];
  for (const n of names) {
    try {
      const data = JSON.parse(readFileSync(join(dir, n), "utf8"));
      const arr = Array.isArray(data) ? data : data.rules || [];
      for (const r of arr) rules.push(r);
    } catch (e) {
      console.error(`룰 파일 파싱 실패 ${n}: ${e.message}`);
    }
  }
  return rules;
}

const baseName = (p) => p.split("/").pop();
function globToRe(glob) {
  const hasSlash = glob.includes("/");
  const body = glob.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, hasSlash ? ".*" : "[^/]*");
  return { re: new RegExp("^" + body + "$", "i"), hasSlash };
}
function filesFor(files, inGlob) {
  if (!inGlob) return files;
  const { re, hasSlash } = globToRe(inGlob);
  return files.filter((f) => (hasSlash ? re.test(f.rel) : re.test(baseName(f.rel))));
}

// matcher: { pattern, in? } → [{ file, line, code }]
function matchAll(files, matcher) {
  const hits = [];
  let re;
  try { re = new RegExp(matcher.pattern, "im"); } catch { return hits; }
  for (const f of filesFor(files, matcher.in)) {
    const m = re.exec(f.content);
    if (m) {
      const line = f.content.slice(0, m.index).split("\n").length;
      const code = (f.content.split("\n")[line - 1] || "").trim().slice(0, 160);
      hits.push({ file: f.rel, line, code });
    }
  }
  return hits;
}
function anyMatch(files, matchers) {
  const hits = [];
  for (const m of matchers || []) hits.push(...matchAll(files, m));
  return hits;
}

function applies(rule, detection) {
  const aw = rule.applies_when || {};
  if (aw.platform && aw.platform.length && !aw.platform.some((p) => detection.platform.includes(p))) return false;
  if (aw.stacks && aw.stacks.length && !aw.stacks.includes(detection.stack)) return false;
  if (aw.requires_game && !detection.isGame) return false;
  if (aw.requires_webview && !detection.hasWebView) return false;
  return true;
}

const SEV_ORDER = { BLOCKER: 0, WARNING: 1, INFO: 2 };

export function runRules(rules, files, detection) {
  const findings = [];
  for (const rule of rules) {
    if (!applies(rule, detection)) continue;
    const aw = rule.applies_when || {};
    const triggers = anyMatch(files, aw.any_file_matches);
    const triggerOk = aw.any_file_matches && aw.any_file_matches.length ? triggers.length > 0 : true;
    if (!triggerOk) continue;
    // 안티패턴 억제: 안전장치가 하나라도 있으면 발동 안 함
    if (anyMatch(files, aw.and_no_file_matches).length > 0) continue;

    const mk = (loc) => ({
      id: rule.id, severity: rule.severity || "WARNING", title: rule.title,
      message: rule.message, fix: rule.fix, law: rule.law, source_url: rule.source_url,
      file: loc.file, line: loc.line, code: loc.code,
    });
    const locs = triggers.length ? triggers : [{ file: "(프로젝트 전역)", line: 0, code: "" }];
    if (rule.scope === "all") for (const t of locs) findings.push(mk(t));
    else findings.push(mk(locs[0])); // project-scope = 1건
  }
  findings.sort((a, b) => (SEV_ORDER[a.severity] ?? 9) - (SEV_ORDER[b.severity] ?? 9));
  return findings;
}
