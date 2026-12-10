# claude-skills-ko

> ECC 스킬 15개는 [github.com/affaan-m/ECC](https://github.com/affaan-m/ECC)를 한국어로 옮긴 비공식 번역본입니다.

Claude Code에서 쓰는 한국어 스킬과 모드를 모아 둔 저장소입니다. 직접 만든 스킬·모드가 앞에 있고, 번역본은 `translated/` 폴더에 있습니다.

## 직접 만든 것

### 스킬 (`skills/`)

| 이름 | 하는 일 |
|---|---|
| [`/ecc`](skills/ecc/SKILL.md) | ECC 라우터. `/ecc <요청>`이라고 쓰면 요청에 가장 알맞은 ECC 스킬이나 명령을 골라 실행합니다. |
| [`/contest`](skills/contest/SKILL.md) | 공모전, 대회, 해커톤 준비를 공고 분석부터 제출 전 점검까지 이끌고, 단계마다 설치된 스킬 중 알맞은 것을 골라 씁니다. |

설치: 각 폴더를 `~/.claude/skills/` 아래에 복사합니다.

### 모드 (`mods/`)

| 이름 | 하는 일 |
|---|---|
| `relay` | 열려 있는 Claude Code 세션끼리 메시지와 작업 인계(`/handoff`)를 주고받습니다. |
| `dashboard` | 컨텍스트, 토큰, 실행 중인 도구, 최근 파일을 보여 주는 대시보드 창입니다. 메모는 세션이 바뀌어도 남습니다. |
| `thrifty` | 검색, 목록, 짧은 요약 같은 단순한 하위 에이전트 요청은 Haiku로 보내고, 계획, 코딩, 디버깅은 원래 모델에 둡니다. |

설치: `mods/` 폴더를 로컬 마켓플레이스로 등록한 뒤 플러그인을 설치합니다.

```
/plugin marketplace add <이 저장소를 받은 경로>/mods
/plugin install relay@mods
/plugin install dashboard@mods
/plugin install thrifty@mods
```

## 번역본 (`translated/`)

### ECC 스킬 15개 (`translated/ecc/`)

원본: [github.com/affaan-m/ECC](https://github.com/affaan-m/ECC) (MIT, Copyright (c) 2026 Affaan Mustafa). 원본 라이선스 전문은 [`translated/ecc/LICENSE`](translated/ecc/LICENSE)에 있습니다. 이 번역은 원저자와 관계없는 비공식 번역입니다.

`ecc-api-design`, `ecc-article-writing`, `ecc-brand-voice`, `ecc-competitive-report`, `ecc-content-engine`, `ecc-crosspost`, `ecc-git-workflow`, `ecc-investor-materials`, `ecc-market-research`, `ecc-marketing-campaign`, `ecc-product-lens`, `ecc-research-ops`, `ecc-security-review`, `ecc-seo`, `ecc-tdd-workflow`

### startup-founder (`translated/startup-founder/`)

원본: [github.com/emotixco/claude-skills-founder](https://github.com/emotixco/claude-skills-founder). 원본 라이선스는 폴더 안의 [`LICENSE.txt`](translated/startup-founder/LICENSE.txt)를 그대로 두었습니다.

## 함께 쓰면 좋은 스킬 (이 저장소에는 없음)

아래 스킬은 여기에 넣지 않았습니다. 원본 저장소에서 받아 주세요.

- vc-teardown: [github.com/zszendro/vc-teardown](https://github.com/zszendro/vc-teardown)
- humanizer-ko: [github.com/IsaacEryn/humanizer-ko](https://github.com/IsaacEryn/humanizer-ko)

## 라이선스

이 저장소에서 직접 만든 부분(`skills/`, `mods/`, 이 README)은 [MIT 라이선스](LICENSE)(Copyright (c) 2026 ldw10-sht)를 따릅니다. `translated/` 아래 번역본은 각 폴더에 있는 원본 라이선스를 따릅니다.
