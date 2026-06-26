// detect.mjs — 빌드 스택 + 플랫폼 판별 (DESIGN §4: 껍데기 먼저, 네이티브는 fallback)
const baseName = (p) => p.split("/").pop();
const hasBase = (files, re) => files.some((f) => re.test(baseName(f.rel)));
const anyContent = (files, sub) => files.some((f) => f.content.includes(sub));

function detectStack(files) {
  const b = (re) => hasBase(files, re);
  // 우선순위: 고유 마커가 있는 것부터 (first-match)
  if (b(/\.uproject$/i)) return "unreal";
  if (b(/^project\.godot$/i)) return "godot";
  if (b(/^ProjectSettings\.asset$/i)) return "unity";
  if (b(/^buildozer\.spec$/i)) return "kivy";
  if (b(/^twa-manifest\.json$/i)) return "twa";
  if (files.some((f) => /pubspec\.yaml$/i.test(f.rel) && /(^|\n)\s*flutter\s*:/.test(f.content))) return "flutter";
  if (b(/^capacitor\.config\./i)) return "capacitor";
  if (b(/^config\.xml$/i) && anyContent(files, "cordova")) return "cordova";
  if (b(/^nativescript\.config\./i)) return "nativescript";
  if (b(/^tauri\.conf\.json$/i)) return "tauri";
  const pkg = files.find((f) => /(^|\/)package\.json$/i.test(f.rel));
  if (pkg && /"react-native"\s*:/.test(pkg.content)) {
    return /"expo"\s*:/.test(pkg.content) ? "expo" : "react-native";
  }
  if (b(/\.csproj$/i)) return "dotnet";
  if (files.some((f) => /\.gradle\.kts$/i.test(f.rel) && /kotlin\(["']multiplatform/.test(f.content))) return "kmp";
  if (files.some((f) => /AndroidManifest\.xml$/i.test(f.rel)) || b(/^build\.gradle/i)) return "native-android";
  return "unknown";
}

export function detect(files) {
  const stack = detectStack(files);
  const allText = files.map((f) => f.content).join("\n");
  const android =
    files.some((f) => /AndroidManifest\.xml$/i.test(f.rel)) ||
    hasBase(files, /^build\.gradle(\.kts)?$/i) ||
    ["capacitor", "cordova", "flutter", "react-native", "expo", "tauri", "unity", "godot", "unreal", "nativescript", "kmp"].includes(stack);
  const hasWebView =
    ["capacitor", "cordova", "tauri", "twa"].includes(stack) ||
    anyContent(files, "android.webkit.WebView") ||
    anyContent(files, "react-native-webview");
  const isGame =
    ["unity", "godot", "unreal"].includes(stack) ||
    anyContent(files, "com.google.android.gms.games") ||
    /android:isGame\s*=\s*["']true/i.test(allText);
  return { stack, platform: android ? ["android"] : [], hasWebView, isGame };
}
