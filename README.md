# 🩺 출시 진단 (Launch Doctor)

> 며칠을 기다렸는데 "비정상 종료로 거절"... 한국 앱 개발자라면 한 번쯤 겪는 일이죠.
> **출시 진단**은 Google Play에 올리기 *전에*, 한국 심사에서 까일 위험을 몇 초 만에 짚어주는 Claude Code 스킬이에요.

Capacitor·React Native·Flutter·네이티브 안드로이드 프로젝트를 훑어서, **한글 입력 버그·AI기본법 표시·위치정보 신고**처럼 한국에서만 걸리는 함정과 필수 항목을 출시 전에 잡아줍니다. 며칠 기다렸다 리젝당하는 대신, 올리기 전에 한 번에.

> ## ⚠️ 면책 (Disclaimer)
> 이 도구는 **1차 점검 보조**일 뿐, 심사 통과를 **보장하지 않습니다.** 최종 심사·승인은 Google·게임물관리위원회·각 부처의 권한입니다.
> - 진단은 **정적으로 탐지 가능한 항목** 위주이며 전수 보장이 아닙니다(놓치는 항목이 있을 수 있음).
> - 위치정보 신고·개인정보처리방침·통신판매업 등은 코드만으로 확정할 수 없어 **"가능성"으로 안내**합니다. 직접 확인하세요.
> - **법률 자문이 아닙니다.** 법령 정본은 [국가법령정보센터](https://www.law.go.kr) 기준. 중대 사안은 법무 검토를 받으세요.
> - MIT 라이선스, **무보증(AS IS)**. 준수의 법적 책임은 이용자(서비스 사업자)에게 있습니다.

## 무엇을 잡나 (v0.1)

**한국 특화**
- **한글 입력 버그** — Capacitor `captureInput: true`로 한글 조합이 깨지는 문제
- **지도 크래시** — Google Maps 사용 + AndroidManifest API 키 누락 → 실행 즉시 비정상 종료
- **위치정보 신고** — 위치 기반 서비스의 위치정보사업 신고 의무(위치정보법)
- **개인정보처리방침** — 개인정보 수집 시 처리방침 누락(개인정보보호법)
- **AI 생성물 표시** — 생성형 AI 결과물의 AI기본법 제31조 표시

**필수(글로벌)**
- `targetSdk` 최소 요건 미만 · 릴리스 `android:debuggable="true"`

## 설치

```
/plugin marketplace add onesip-ai/launch-doctor-kr
/plugin install launch-doctor-kr@onesip-ai
/reload-plugins
```

그다음 Claude Code에서 말로: **"내 앱 출시 진단해줘"**

## CLI로 직접 실행

```
node scanner/index.mjs <프로젝트경로>
node scanner/index.mjs <프로젝트경로> --json   # CI용 (JSON 출력)
```

종료 코드: 거절위험 0건이면 `0`, 있으면 `1` (CI 게이트로 쓰기 좋음).

## 출력 예시

```
  [ 출시 진단 / Launch Doctor ]
  대상: ./my-app    스택: capacitor    플랫폼: android
  ------------------------------------------------------------
  심사 거절 위험
  [X] Google Maps 사용 + AndroidManifest API 키 누락 → 실행 크래시
      위치: android/app/src/main/AndroidManifest.xml
      처방: <application> 안에 com.google.android.geo.API_KEY meta-data 추가
      근거: Maps SDK 설정 / https://developers.google.com/maps/...
  ...
  ------------------------------------------------------------
  심사 위험 3건. 출시 전 '거절 위험' 항목 해결을 권합니다.
```

## 룰 추가/수정

룰은 `rules/packs/*.json`. 각 룰 형식:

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

`any_file_matches`(했다)가 잡히고 `and_no_file_matches`(안전장치)가 없을 때 발동한다. 즉 "X 했는데 Y가 없음".

## 지원 스택

Capacitor · Cordova · React Native/Expo · Flutter · 네이티브 안드로이드 (게임엔진·Tauri·TWA 등도 탐지). v0.1은 안드로이드/Capacitor 항목 우선.

## 테스트

```
node test/run.mjs
```

## 라이선스

MIT
