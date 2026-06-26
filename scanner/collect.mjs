// collect.mjs — 대상 프로젝트의 텍스트/설정 파일 수집 (zero-dependency)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const SKIP_DIRS = new Set([
  "node_modules", ".git", "build", ".gradle", "Pods", "DerivedData", ".expo",
  "dist", ".next", "out", "vendor", ".dart_tool", ".idea", "Intermediate",
  "Library", "Temp", ".buildozer", "coverage", ".cxx", ".svelte-kit",
]);
const TEXT_EXT = new Set([
  ".xml", ".gradle", ".kts", ".json", ".ts", ".js", ".tsx", ".jsx", ".mjs",
  ".cjs", ".yaml", ".yml", ".toml", ".properties", ".cfg", ".spec", ".ini",
  ".dart", ".kt", ".java", ".swift", ".plist", ".csproj", ".podspec", ".md",
  ".txt", ".html", ".vue", ".svelte",
]);
const KEEP = [
  /^AndroidManifest\.xml$/i, /^capacitor\.config\./i, /^config\.xml$/i,
  /^build\.gradle/i, /^package\.json$/i, /^pubspec\.yaml$/i, /^app\.json$/i,
  /^app\.config\./i, /^tauri\.conf\.json$/i, /^nativescript\.config\./i,
  /^twa-manifest\.json$/i, /^buildozer\.spec$/i, /^export_presets\.cfg$/i,
  /^project\.godot$/i, /\.uproject$/i, /^ProjectSettings\.asset$/i, /\.csproj$/i,
  /^gradle\.properties$/i, /^strings\.xml$/i,
];
const MAX_BYTES = 512 * 1024;
const NUL = String.fromCharCode(0); // 널바이트 (바이너리 판별용)

function want(name) {
  const lower = name.toLowerCase();
  const i = lower.lastIndexOf(".");
  const ext = i >= 0 ? lower.slice(i) : "";
  if (TEXT_EXT.has(ext)) return true;
  return KEEP.some((re) => re.test(name));
}

// 반환: [{ rel, abs, content }]  (rel = posix 상대경로)
export function collect(root) {
  const out = [];
  const walk = (dir) => {
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) continue;
        walk(p);
      } else if (e.isFile() && want(e.name)) {
        let st; try { st = statSync(p); } catch { continue; }
        if (st.size > MAX_BYTES) continue;
        let content; try { content = readFileSync(p, "utf8"); } catch { continue; }
        if (content.indexOf(NUL) !== -1) continue; // 바이너리 스킵
        out.push({ rel: relative(root, p).split("\\").join("/"), abs: p, content });
      }
    }
  };
  walk(root);
  return out;
}
