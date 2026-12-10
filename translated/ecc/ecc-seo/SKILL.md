---
name: "ecc-seo"
description: "웹사이트의 기술 SEO 점검, 제목·메타 설명, 구조화 데이터, 키워드 매핑, 내부 링크 계획이 필요할 때 사용."
---

# SEO (from ECC, MIT)

Improve search visibility through technical correctness, performance, and content relevance, not gimmicks.

## Principles
1. Fix technical blockers before content optimization.
2. One page should have one clear primary search intent.
3. Prefer long-term quality signals over manipulative patterns.
4. Mobile-first assumptions matter because indexing is mobile-first.
5. Recommendations must be page-specific and implementable; read the real page first.

## Technical checklist
- Crawlability: robots.txt allows important pages; no important page is unintentionally noindex; shallow click depth; redirect chains of at most two hops; canonicals self-consistent and non-looping.
- Indexability: consistent preferred URL format; correct hreflang if multilingual; sitemap reflects the intended public surface; duplicate URLs controlled by canonicals.
- Performance: LCP < 2.5s, INP < 200ms, CLS < 0.1. Common fixes: preload hero assets, reduce render-blocking work, reserve layout space, trim heavy JS.
- Structured data: Organization on home; Article/BlogPosting on editorial pages; Product+Offer on product pages; BreadcrumbList on interior pages; FAQPage only when content truly matches. Schema must match content actually present.

## On-page rules
- Title: about 50-60 characters, primary concept near the front, readable by humans. Formula: Primary Topic - Specific Modifier | Brand.
- Meta description: about 120-160 characters, honest, includes the main topic. Formula: action + topic + value + one supporting detail.
- Headings: one clear H1; H2/H3 reflect real hierarchy.

## Keyword mapping
1. define the search intent
2. gather realistic keyword variants
3. prioritize by intent match, likely value, and competition
4. map one primary keyword/theme to one URL
5. detect and avoid cannibalization

## Internal linking
Link from strong pages to pages you want to rank; use descriptive anchor text; backfill links from new pages to relevant existing ones.

## Audit output shape
[HIGH] Duplicate title tags on product pages
Location: <file or URL>
Issue: what is wrong and why it hurts
Fix: the specific change

## Anti-patterns
Keyword stuffing -> write for users first. Thin near-duplicate pages -> consolidate or differentiate. Schema for absent content -> match schema to reality. Generic "improve SEO" advice -> tie every recommendation to a page or asset.