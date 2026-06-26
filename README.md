# 🩺 출시 진단 · Launch Doctor

![license](https://img.shields.io/badge/license-MIT-111111)
![Claude Code](https://img.shields.io/badge/Claude_Code-skill-d97757)
![for Korea](https://img.shields.io/badge/for-Korea_Play-eec43d)
![deps](https://img.shields.io/badge/dependencies-0-2e9e5b)

**한국 앱, 출시 전에 한 번 진단받고 올리세요.**

며칠 기다렸다가 "비정상 종료로 거절" 메일 받아본 적 있죠? 출시 진단은 그 며칠을, **올리기 전 몇 초**로 당겨줘요. Google Play 심사에서 까일 만한 곳을 미리 짚어주는 Claude Code 스킬이에요.

특히 **한국에서만 걸리는 함정**(한글 입력 버그·위치정보 신고·AI기본법 표시…)을 잡아줍니다. 글로벌 도구도, Play도 안 알려주는 것들이요.

---

## ⚡ 한 번 돌리면 이렇게 나와요

```
  [ 출시 진단 · Launch Doctor ]
  대상: ./my-app    스택: capacitor    플랫폼: android
  ------------------------------------------------------------
  심사 거절 위험
  [X] Google Maps 사용 + API 키 누락 → 실행 크래시
      위치: android/app/src/main/AndroidManifest.xml
      처방: <application>에 com.google.android.geo.API_KEY 추가
  [X] targetSdk가 Play 최소 요건 미만
      처방: build.gradle의 targetSdk를 35 이상으로

  주의
  [!] Capacitor captureInput=true → 한글 입력 깨짐
      처방: capacitor.config에서 captureInput 제거
  [!] 위치 기반 서비스 → 위치정보사업 신고 의무 가능
  ------------------------------------------------------------
  심사 위험 3건. 출시 전 '거절 위험' 항목 해결을 권합니다.
```

각 항목에 **위치(파일·줄) · 처방 · 근거 링크**가 붙어서, 뭘 어디서 어떻게 고칠지 바로 보여요.

---

## 🇰🇷 한국에서만 걸리는 함정

다른 도구는 안 보는, 진짜 아픈 것들이에요.

| 항목 | 무슨 일이 |
|---|---|
| **한글 입력 깨짐** | Capacitor `captureInput`로 한글 조합 중 글자가 안 보이는 그 버그 |
| **지도 크래시** | Maps 키 누락 → 실행 즉시 비정상 종료 → 거절 |
| **위치정보 신고** | 위치 서비스의 신고 의무. 안 하면 형사처벌인데 모르는 사람이 많아요 |
| **AI 생성물 표시** | 생성형 AI 결과물의 AI기본법 §31 표시 |
| **개인정보처리방침** | 수집하면서 처리방침이 없으면 거절 |

여기에 `targetSdk` 최소 버전, 릴리스 `debuggable` 플래그 같은 **기본 거절 사유**도 함께 잡아요.

---

## 📦 설치

```
/plugin marketplace add onesip-ai/launch-doctor-kr
/plugin install launch-doctor-kr@onesip-ai
/reload-plugins
```

그다음 Claude Code에서 그냥 말로 시키면 돼요:

> **"내 앱 출시 진단해줘"**

클로드가 스캔하고 → 문제를 찾고 → 같이 고쳐주고 → 다시 확인해줘요.

### 터미널에서 직접 (선택)

```
node scanner/index.mjs ./your-app          # 진단
node scanner/index.mjs ./your-app --json    # CI용 (JSON)
```

거절 위험이 있으면 종료 코드 `1`, 깨끗하면 `0`. CI 게이트로 쓰기 좋아요.

---

## 🙆 이런 분께

- Capacitor·React Native·Flutter로 한국 앱을 내는 1인·소규모 개발자
- 리젝-수정-재제출 사이클에 시간 그만 태우고 싶은 분
- §31·위치정보·개인정보 같은 한국 규제를 일일이 외우기 벅찬 분

---

## 🔒 안전해요

- **100% 로컬·오프라인.** 코드를 어디로도 보내지 않아요 (네트워크 호출 0).
- **의존성 0.** `node`만 있으면 돌아가요. 깔 패키지가 없어요.
- **읽기 전용.** 코드를 실행하거나 고치지 않고, 읽어서 진단만 해요.

---

## ⚠️ 알아두세요 (면책)

- 이건 **1차 점검 보조**예요. 심사 통과를 **보장하지 않아요.** 최종 심사·승인은 Google·게임물관리위원회·각 부처의 몫입니다.
- 위치정보 신고·개인정보처리방침처럼 코드 밖의 일(신고 여부·스토어 리스팅)은 확정할 수 없어 **"가능성"으로** 안내해요. 직접 확인하세요.
- 법률 자문이 아니에요. 법령 정본은 [국가법령정보센터](https://www.law.go.kr) 기준입니다.
- MIT 라이선스, 무보증(AS IS). 준수의 법적 책임은 이용자(서비스 사업자)에게 있어요.

---

## 🧩 룰 추가·수정

점검 항목은 `rules/packs/*.json`에 있어요. 형식만 맞추면 누구나 추가할 수 있어요.

```json
{
  "id": "KR-...",
  "title": "...",
  "applies_when": {
    "platform": ["android"],
    "any_file_matches": [{ "pattern": "...", "in": "AndroidManifest.xml" }],
    "and_no_file_matches": [{ "pattern": "..." }]
  },
  "severity": "BLOCKER | WARNING | INFO",
  "message": "...", "fix": "...", "source_url": "..."
}
```

`any_file_matches`(했다)가 잡히고 `and_no_file_matches`(안전장치)가 없을 때 발동해요. 즉 "X 했는데 Y가 빠졌네".

## 지원 스택

Capacitor · Cordova · React Native/Expo · Flutter · 네이티브 안드로이드 (v0.1은 안드로이드·Capacitor 우선)

## 테스트

```
node test/run.mjs
```

## 라이선스

MIT · made with care by **onesip**
