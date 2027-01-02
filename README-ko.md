<div align="center">

# dsh-pan-bridge

**DSH 0.4.x용 Baidu/Quark/123Pan 통합 경량 브리지 및 50 MB 다운로드 게이트 플러그인**

DSH 0.4.x · v0.1.3 · Controlled Local Index + Keyseam Ref · 제로 설정

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-pan-bridge`(Cordis ID: `perrylink-pan-bridge`)는 Baidu Pan, Quark Pan, 123Pan을 통합 검색하고 `<= 50 MB` 단일 파일만 온디맨드로 SHA-256 로컬 캐시에 가져오는 크로스플랫폼 경량 브리지입니다. 모든 아카이브 업로드는 기본 `dryRun: true` 미리보기와 명시적 승인 토큰을 요구합니다.

## 주요 기능

- **3개 클라우드 드라이브 통합 인터페이스**: 네이티브 의존성 없이 Baidu Pan, Quark Pan, 123Pan을 통합 조회합니다.
- **엄격한 `<= 50 MB` 크기 게이트**: 제한 초과 시 `SIZE_GATE_EXCEEDED`로 즉시 차단해 워크스페이스를 보호합니다.
- **SHA-256 로컬 캐시 재사용**: 해시가 동일한 파일은 `cacheHit: true`로 즉시 반환합니다.
- **기본 Dry-Run + 승인 토큰 업로드**: `confirmApproval`과 승인 토큰 없이는 실제 업로드를 수행하지 않습니다.

## 도구 목록

| 도구 이름 | 위험 등급 | 설명 |
| --- | --- | --- |
| `pan_list_files` | R0 로컬 읽기 전용 | 드라이브 유형과 경로 접두사로 원격 파일 목록을 조회합니다 |
| `pan_search` | R0 로컬 읽기 전용 | 키워드, 드라이브 소스, 최대 크기 조건으로 파일을 검색합니다 |
| `pan_pull_local` | R1 로컬 캐시 쓰기 | `<= 50 MB` 단일 파일을 온디맨드로 로컬 SHA-256 캐시에 가져옵니다 |
| `pan_archive_upload` | R2 승인 쓰기 | 로컬 파일을 아카이브 업로드합니다(기본 Dry-Run, 승인 토큰 필수) |

## 빠른 설치

요구 사항: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## 설정

이 플러그인은 제로 설정으로 바로 사용할 수 있습니다. 모든 클라우드 드라이브 인증 정보는 평문 없이 `dsh-keyseam` 핸들로 관리하세요.

## 보안 및 데이터 경계

- **실행 격리**: `Controlled Local Index + Keyseam Ref` — 색인 검색, 50 MB 게이트, SHA-256 캐시는 로컬에서 실행되며 자격 증명은 `dsh-keyseam`에 위임됩니다.
- **종단 간 데이터 경계**: `Egress: Unknown (Host-Managed)` — 디렉터리 메타데이터와 업로드 미리보기 요약은 DSH 호스트 정책에 따라 LLM 컨텍스트에 전달됩니다.
- **안전 가드레일**: 파일 삭제나 휴지통 비우기 도구를 제공하지 않으며 50 MB 초과 단일 파일 다운로드를 차단합니다.

## 문서 및 라이선스

- 마켓 소개(중국어): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 마켓 소개(영어): [docs/MARKET-en.md](docs/MARKET-en.md)
- 스크린샷 스토리보드: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: [LICENSE](LICENSE)
