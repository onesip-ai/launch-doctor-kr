// report.mjs — 진단서 출력 (DESIGN §6). 터미널 + JSON.
const LABEL = { BLOCKER: "심사 거절 위험", WARNING: "주의", INFO: "참고" };
const MARK = { BLOCKER: "[X]", WARNING: "[!]", INFO: "[i]" };

function counts(findings) {
  const c = { BLOCKER: 0, WARNING: 0, INFO: 0 };
  for (const f of findings) c[f.severity] = (c[f.severity] || 0) + 1;
  return c;
}

export function render({ findings, detection, target, json }) {
  const c = counts(findings);
  if (json) {
    console.log(JSON.stringify({
      target, stack: detection.stack, platform: detection.platform,
      verdict: c.BLOCKER === 0 ? "PASS" : "RISK",
      counts: c, findings,
      disclaimer: "1차 점검이며 최종 심사·승인은 Google/게임위/각 부처 몫. 통과 보장 아님.",
    }, null, 2));
    return;
  }
  const line = "  " + "-".repeat(60);
  console.log("");
  console.log("  [ 출시 진단 / Launch Doctor ]");
  console.log(`  대상: ${target}    스택: ${detection.stack}    플랫폼: ${detection.platform.join(",") || "?"}`);
  console.log(line);

  if (!findings.length) {
    console.log("  발견된 항목 없음.");
  } else {
    let cur = null;
    for (const f of findings) {
      if (f.severity !== cur) { cur = f.severity; console.log(`\n  ${LABEL[cur] || cur}`); }
      console.log(`  ${MARK[f.severity] || "·"} ${f.title}`);
      console.log(`      ${f.message}`);
      if (f.file && f.line) console.log(`      위치: ${f.file}:${f.line}`);
      else if (f.file) console.log(`      위치: ${f.file}`);
      if (f.fix) console.log(`      처방: ${f.fix}`);
      if (f.source_url) console.log(`      근거: ${f.law ? f.law + " / " : ""}${f.source_url}`);
    }
  }

  console.log("\n" + line);
  if (c.BLOCKER === 0) {
    console.log('  진단 완료, 치명적 이상 없음.   "출시를 승인합니다."');
    console.log("  (1차 점검 기준이며, 최종 심사는 Google·게임위 몫입니다)");
  } else {
    console.log(`  심사 위험 ${c.BLOCKER}건. 출시 전 '거절 위험' 항목 해결을 권합니다.`);
  }
  console.log(`  거절위험 ${c.BLOCKER}  /  주의 ${c.WARNING}  /  참고 ${c.INFO}`);
  console.log("");
}
