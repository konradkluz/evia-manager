---
id: EVM-155
title: "Scalanie do main: pominięty ci-gate nie może spełniać wymaganego checku"
type: bug
milestone: M2
epic: E00 Fundamenty
status: draft
priority: P1
path: pelna             # bramka merge i kanał wdrożeń na VM
owner: devops-engineer
contributors: []
reviewers: [code-reviewer, security-engineer]
model: sonnet
depends_on: []
---

# EVM-155: Scalanie do `main` — pominięty `ci-gate` nie może spełniać wymaganego checku

## Cel
Jako **właściciel produktu** chcę, **żeby GitHub nie pozwalał scalić PR przed zielonym `ci-gate` przebiegu `pull_request`**, aby `main` nie dostawał commitów, których kanał wdrożeń nie przyjmie. PR #174 scalono 28 s po otwarciu; jego przebieg PR skończył się potem na czerwono. Wymagany check spełnił pominięty `ci-gate` przebiegu `push` gałęzi, weryfikator V2 odrzucił `main` (`v2-ci-gate`) i trzeba było przesunąć `baseline` na VM.

## Kryteria akceptacji
**AC1 — Brak scalenia przed wynikiem**
- Zakładając PR do `main`, którego przebieg `pull_request` jeszcze trwa
- Gdy gałąź ma tylko zakończony przebieg `push`
- Wtedy wymagany check nie jest spełniony i „Squash and merge” jest zablokowany.

**AC2 — Czerwony wynik**
- Zakładając przebieg `pull_request` z czerwonym, anulowanym albo brakującym `ci-gate`
- Gdy właściciel otwiera PR
- Wtedy scalenie jest zablokowane.

**AC3 — Dokumentacja zgodna z zachowaniem**
- Zakładając wdrożoną poprawkę
- Gdy czytam `docs/ops/github-i-ci.md` (procedura scalania, EVM-083)
- Wtedy opis odpowiada sprawdzonemu zachowaniu GitHuba, a niezmiennik pilnuje test w `tools/repo-policy`.

## Poza zakresem
- Zmiany weryfikatora kanału wdrożeń (V0–V4) — odrzucił `main` poprawnie.

## Decyzje i ograniczenia
- Przed `ready`: wybór rozwiązania (np. job `ci-gate` nieobecny w przebiegu `push` albo pod inną nazwą) i sprawdzenie, jak ruleset traktuje wynik `skipped`. Zmianę ustawień rulesetu wykonuje Konrad.
- Do czasu poprawki: scalać dopiero po zielonym `ci-gate` przebiegu `pull_request` (nie po pominiętym).

## Dziennik
- 2026-12-01 — utworzono szkic po incydencie wdrożenia (Tech Lead; dziennik EVM-153)
