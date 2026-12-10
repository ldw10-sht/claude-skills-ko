---
name: startup-founder
description: 스타트업 창업 아이디어를 다루는 14가지 워크플로. 아이디어 검증(7가지 기준 점수와 만들기·방향 전환·접기 판정), 제품 브리프, 경쟁사 비교표, 사용자 페르소나, 고객 인터뷰 대본(The Mom Test), MVP 범위 줄이기, 가격 전략, 출시 계획, 랜딩 페이지 문구, 온보딩 이메일, 핵심 지표, 투자 유치 준비, 12장 피치덱 개요, 진행 상황 정리. 창업경진대회나 앱 공모전을 기획할 때, 사업 아이디어를 검토하거나 피치 자료를 준비할 때 사용. Startup founder toolkit (validate idea, product brief, competitor matrix, personas, user interviews, MVP scope, pricing, go-to-market, landing page, email sequence, metrics, fundraise prep, pitch deck, status).
license: MIT
---

# Startup founder toolkit

14 founder workflows from [emotixco/claude-skills-founder](https://github.com/emotixco/claude-skills-founder) (MIT, see `LICENSE.txt`), packed into one skill for the Claude app. Each workflow lives in `workflows/<name>.md`.

## How to run a workflow

1. Pick the workflow in the table below that matches the request. If the request spans several, run the one that comes first and name the next one or two at the end.
2. Read `conventions.md` in this skill folder, then `workflows/<name>.md`, and follow the workflow. Where a workflow says "Input:", use the user's request in this conversation.
3. The workflows share context through a `founder/` folder. In the Claude app, write that folder in the working directory when you can write files, and always give the result in the reply too: working-directory files do not carry over to the next chat. If the user attaches earlier results, treat them as the contents of `founder/`.
4. Reply in the user's language. When the user writes in Korean, write the output in Korean, and keep the workflow's structure, word limits and source rules.

## Workflows

| Workflow | Use when |
|---|---|
| `validate-idea` | 아이디어가 만들 가치가 있는지 점검. 7가지 기준 점수, 200달러 이하 검증 실험 3개, 만들기·방향 전환·접기 판정 |
| `product-brief` | 한 문장 아이디어를 문제, 대상, 가치 제안, MVP 기능 5~7개, 90일 지표, 위험 요소가 담긴 브리프로 정리 |
| `competitor-matrix` | 실제 경쟁자 5~8곳을 조사해 출처 달린 기능 비교표, 포지셔닝 빈틈, 위협 순위, 노릴 틈새 정리 |
| `persona-gen` | 사용자 페르소나 3명(하루 일과, 불편, 지금 쓰는 대안)과 누구를 먼저 노릴지 우선순위 |
| `user-interviews` | The Mom Test 방식 25분 고객 인터뷰 대본, 대상 선별 기준, 위험 신호, 5~8회 인터뷰 분석 틀 |
| `mvp-scope` | 기능 목록을 꼭 필요한 것/있으면 좋은 것/뺄 것으로 나누고, 핵심 사용 흐름, 간단한 기술 스택, 혼자 만들 때 걸리는 기간 |
| `pricing-strategy` | 가격 모델 6가지 비교, 실제 가격을 단 요금제 3개, 단위 경제성, 경쟁사 가격 기준점 |
| `go-to-market` | 출시 전 관심 모으기부터 출시 후 90일 성장 계획, 채널 순위, 월 0~500달러 예산 |
| `landing-page` | 랜딩 페이지 문구를 첫 화면부터 마지막 행동 유도, FAQ, SEO 메타데이터까지 섹션별로 작성 |
| `email-sequence` | 온보딩·재방문 이메일 5~7통(제목, A/B 안, 보낼 시점, 통당 150단어 이하) |
| `metrics-dashboard` | 지금 단계에서 볼 지표 5개, 정의와 목표, 목표에 못 미칠 때 할 일, 주간 점검 양식 |
| `fundraise-prep` | 투자 유치 준비도 점검, 라운드 크기와 방식, 투자자 50명 목록 만드는 틀, 12주 계획 |
| `pitch-deck` | 12장 피치덱 개요(장마다 핵심 문장, 내용, 시각 자료, 발표 대본)와 질의응답용 부록. 한 장만 물어볼 때도 사용 |
| `status` | 지금까지 만든 결과를 한 화면에 정리하고, 정해진 것, 비어 있는 것, 다음에 할 워크플로를 알려 줌 |

Money amounts in the workflows are written in US dollars. For a Korean contest or market, convert them to won and say that you did.
