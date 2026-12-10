---
name: "contest"
description: "공모전·대회·해커톤 준비를 공고 분석부터 제출 전 점검까지 이끌고, 할 일마다 설치된 스킬 중 알맞은 것을 골라 쓰는 길잡이. 공모전 준비나 /contest 요청 때 사용."
---

# 공모전·대회 길잡이

이 스킬은 직접 문서나 영상을 만들지 않는다. 공고를 정리하고, 할 일마다 알맞은 스킬을 골라 순서대로 쓰게 한다. 스킬을 바꿔 쓸 때마다 사용자에게 지금 어떤 스킬로 무엇을 하는지 한 줄로 알린다.

## 1. 공고부터 정리한다

공고문, 요강, 평가표, 양식이 첨부되거나 링크로 오면 먼저 읽는다. 없으면 공모전 이름으로 검색해 주최 측의 공식 공고를 찾는다. 그다음 아래 항목을 표 하나로 정리해 사용자에게 보여 준다.

- 마감 날짜와 시각, 제출 방법(이메일, 사이트, 우편)
- 제출물과 형식: 파일 형식, 분량, 지정 양식, 파일명 규칙, 영상 길이·비율·해상도
- 평가 기준과 배점
- AI 사용 규정: 허용, 금지, 사용 사실 표기 의무
- 참가 자격, 팀 구성
- 저작권, 초상권, 개인정보 조건

공고에 없는 항목은 추측하지 않고 "공고에 없음"으로 적는다. 확인이 필요한 것은 한 번에 모아서 묻는다.

## 2. 할 일마다 스킬을 고른다

아래 표에서 고른다. 플러그인 스킬은 이름 앞에 플러그인 이름이 붙어 있을 수 있다(예: `business-plan-writer:complete-business-plan`, `founder:validate-idea`). 지금 쓸 수 있는 스킬 목록에 없는 이름은 부르지 말고 "없을 때" 열로 넘어간다.

| 할 일 | 먼저 쓸 스킬 | 없을 때 |
|---|---|---|
| 공고·평가표 분석부터 사업계획서 전체 | `complete-business-plan` | `startup-founder` + 문서(Docs) |
| 받은 한글 양식에 내용 채우기 | `hangeul-gosu` | `fill-hwpx-template`. 둘 다 없으면 내용을 문서로 만들고, PC의 Claude Code에서 한글로 옮기라고 안내 |
| 양식 없는 한글 보고서 | `hwpx` | `hangeul-gosu` |
| 시장·고객·경쟁 근거 조사 | `research-business-evidence` | `ecc-market-research`, `competitor-matrix` |
| 아이디어 검증 | `vc-teardown` | `validate-idea`, `startup-founder`, `ecc-product-lens` |
| MVP 범위, 가격, 출시 계획 | `mvp-scope`, `pricing-strategy`, `go-to-market` | `startup-founder` |
| 해커톤·데모데이 발표 덱 | `beautiful-hackathon-slides` | 슬라이드(Slides) |
| PPT 파일, 발표 대본, 예상 질문 | `ppt-editorial` | `pptx` |
| 투자자용 피치덱 개요 | `pitch-deck` | `startup-founder`, `ecc-investor-materials` |
| 세로 쇼츠, 자막, 모션 영상 | `remotion-motion-graphics` | `video-making` |
| 앱·웹 화면으로 만드는 데모 영상 | `video-shotcraft` | `remotion-motion-graphics` |
| 내레이션 있는 한국어 모션그래픽 | `showreel` | `remotion-motion-graphics` |
| 견적서, 이력서, 공문 | `create-business-documents` | 문서(Docs) |
| 제출 문서 문장 다듬기 | `stop-slop-ko` | `humanizer-ko` |
| 일반 글, 발표 대본 다듬기 | `humanizer-ko` | `ecc-article-writing` |
| 다 쓴 계획서 검토 | `review-business-plan` | 아래 4번 점검표 |

영상 스킬은 Node.js와 ffmpeg가 필요하고, `showreel`의 내레이션은 ElevenLabs API 키가 필요하다. 공모전이 "생성형 AI로 만든 영상"을 요구하면, 코드로 그리는 모션그래픽이 그 기준에 맞는지 먼저 사용자와 확인한다.

## 3. 순서

보통은 이 순서로 간다. 공모전에 해당하지 않는 단계는 건너뛴다.

1. 공고 정리 (1번)
2. 아이디어 검증 (창업·앱 공모전만)
3. 근거 조사
4. 초안 작성
5. 지정 양식, 발표자료, 영상 만들기
6. 문장 다듬기
7. 제출 전 점검 (4번)

마감이 가까우면 배점이 큰 항목부터 한다. 각 단계가 끝나면 다음 단계와 남은 시간을 한 줄로 알려 준다.

## 4. 제출 전 점검

- 공고의 형식 조건을 하나씩 대조한다: 분량, 파일 형식, 파일명, 영상 길이·비율·해상도, 제출 방법.
- AI 사용 규정을 지켰는지 본다. 표기 의무가 있으면 표기한다. AI 사용을 금지한 대회라면 AI로 쓴 글을 다듬어 숨기는 데 `humanizer-ko`나 `stop-slop-ko`를 쓰지 않고, 사용자에게 규정을 알려 준다.
- 숫자, 통계, 인용마다 출처가 있는지 본다. 지어낸 수치나 빈칸(`○○`)이 남아 있으면 목록으로 알려 준다.
- 공고가 요구하지 않은 개인정보(이름, 학교, 연락처 등)가 본문에 들어갔는지 본다. 블라인드 심사라면 본문에서 뺀다.
- 음악, 이미지, 글꼴의 사용 허락 범위를 확인한다.
- 마감 시각과 제출 방법을 마지막으로 한 번 더 알려 준다.