---
name: ecc
description: ECC 라우터. 사용자가 "/ecc <요청>"이라고 쓰면 요청에 가장 알맞은 ECC 스킬·명령(ecc:*)을 골라 실행한다.
argument-hint: <하고 싶은 일> (예: rust 빌드 에러 고쳐줘)
disable-model-invocation: true
---

# /ecc — 요청에 맞는 ECC 스킬 자동 선택

사용자 요청: **$ARGUMENTS**

## 0. 인자가 없을 때
요청이 비어 있으면 아무 것도 실행하지 말고 사용법만 짧게 안내한다:
`/ecc <하고 싶은 일>` — 예: `/ecc 이 PR 보안 리뷰해줘`, `/ecc rust 테스트 먼저 짜고 구현`, `/ecc 세션 저장`.
그리고 전체 지도는 `/ecc:ecc-guide`로 볼 수 있다고 덧붙인다.

## 1. 후보 찾기
1. 먼저 이 세션의 사용 가능한 스킬 목록에서 `ecc:`로 시작하는 항목의 이름과 설명을 요청과 비교한다.
   `anthropic-skills:ecc-*`(동기화된 한국어 설명 사본)도 매칭에 참고하되, 같은 이름의 `ecc:` 스킬이 있으면 그쪽을 실행한다. `ecc:` 쪽에 없거나 호출이 안 될 때만 `anthropic-skills:ecc-*`를 쓴다. 이 중복 때문에 사용자에게 되묻지 않는다.
2. 설명이 없거나 애매하면 설치된 ECC에서 직접 찾는다 (버전 폴더는 바뀔 수 있으니 최신 것을 쓴다):
   ```bash
   d=$(ls -d ~/.claude/plugins/cache/ecc/ecc/*/ | sort -V | tail -1)
   grep -il "<키워드>" "$d"commands/*.md "$d"skills/*/SKILL.md | head -20
   ```
   요청이 한국어면 영어 키워드(예: 테스트→test/tdd, 리뷰→review, 빌드→build, 보안→security)로도 찾는다.
3. 현재 작업 폴더의 언어·프레임워크(Cargo.toml, package.json, go.mod 등)도 고려해서 언어별 스킬(`ecc:rust-*`, `ecc:go-*` …)을 우선한다.

## 2. 고르는 기준
- **행동 요청**(고쳐줘, 리뷰해줘, 계획 세워줘, 저장해줘)에는 슬래시 명령형(`ecc:build-fix`, `ecc:rust-review`, `ecc:plan`, `ecc:save-session` …)을 우선한다.
- **지식·패턴 요청**(어떻게 짜?, 베스트 프랙티스)에는 지식형 스킬(`ecc:rust-patterns`, `ecc:postgres-patterns` …)을 고른다.
- 여러 단계가 필요한 큰 작업(기능 추가, 버그 수정 전체 흐름)은 `ecc:orch-*` 계열을 고려한다.
- 외부 런타임이 필요한 것(`ecc:multi-*`는 ccg-workflow, `ecc:astra-review`는 Codex CLI)은 사용자가 명시하지 않는 한 고르지 않는다.

## 3. 실행
- **확실한 후보가 하나**면: 한 줄로 "→ `ecc:<이름>` 사용 (이유)"라고 알린 뒤 Skill 도구로 `ecc:<이름>`을 호출하고, args에는 사용자 요청을 그대로 넘긴다. 이후 그 스킬의 지침을 따른다.
- **후보가 2~3개로 비슷**하면: AskUserQuestion으로 후보(각각 한 줄 설명, 추천 1순위 표시)를 보여주고 고르게 한 뒤 실행한다.
- **잘 맞는 ECC 스킬이 없으면**: 억지로 고르지 말고 "맞는 ECC 스킬이 없어 일반 방식으로 처리합니다"라고 알린 뒤 요청을 그대로 수행한다.
- Skill 호출이 거부되면 해당 파일(`commands/<이름>.md` 또는 `skills/<이름>/SKILL.md`)을 읽어 그 지침을 직접 따른다.
- 요청이 리뷰·빌드 수정처럼 전문 에이전트에 잘 맞고 사용자가 "에이전트"를 언급했다면 `ecc:*-reviewer` / `ecc:*-build-resolver` 서브에이전트를 써도 된다.
