---
name: "ecc-git-workflow"
description: "Git 브랜치 전략, 커밋 메시지 규칙, merge vs rebase, PR 작성, 충돌 해결, 실수 되돌리기가 필요할 때 사용."
---

# Git Workflow Patterns (from ECC, MIT)

## Branching
- GitHub Flow (default for most): main is always deployable; short-lived feature branches; PR, review, merge.
- Trunk-based: very small, frequent merges to main behind feature flags; for high-velocity teams with strong CI.
- GitFlow: develop/release/hotfix branches; for scheduled release cycles.
- Naming: feature/..., fix/..., hotfix/..., release/..., experiment/... Keep branches short-lived (days, not weeks).

## Commit messages (Conventional Commits)
Format: <type>(<scope>): <subject>. Types: feat, fix, docs, style, refactor, test, chore, perf, ci, revert. Subject in imperative mood, no trailing period, about 50 characters. Body explains why, not what; footer for breaking changes and closes #issue. Avoid vague messages like "update".

## Merge vs rebase
- Merge preserves history with a merge commit; safe for shared branches.
- Rebase makes history linear; use it to update your own feature branch onto main before a PR, and force-push only if you are the sole contributor.
- Never rebase branches that others use or that are already public/shared; use revert on public history.

## Pull requests
Title follows the commit convention. Description sections: What, Why, How, Testing, Screenshots, Checklist. Keep PRs small and focused (avoid 1000+ line PRs). Review for correctness, tests, security, naming, and scope.

## Conflicts
Check early (merge or rebase a fresh main). Edit the conflict markers (<<<<<<<, =======, >>>>>>>) keeping the correct content, or use a merge tool or accept one side; rerun tests; then stage and commit. Prevent conflicts with small short-lived branches, frequent rebasing, communication about shared files, and feature flags.

## Housekeeping
- Stash WIP: git stash, git stash list, git stash apply/drop.
- Delete merged branches locally and on the remote; prune stale remote refs.
- Releases: semantic versioning (MAJOR.MINOR.PATCH), annotated tags, changelog from conventional commits.
- Useful config: pull.rebase, push.default current, diff algorithm, colors; a solid .gitignore (dependencies, build output, env files, IDE, OS files, logs, coverage, cache).

## Undoing mistakes
Undo last commit keeping changes: git reset --soft HEAD~1. Discard it: git reset --hard HEAD~1 (destructive; confirm first). Undo a pushed commit: git revert. Restore a file: git checkout -- <file>. Fix last message: git commit --amend. Add a forgotten file: git add then git commit --amend.

## Anti-patterns
Committing to main directly; committing secrets (use .gitignore and environment variables); giant PRs; "Update" messages; rewriting public history; long-lived branches; committing generated files.