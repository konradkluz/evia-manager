---
id: EVM-154
title: "Lista zleceń w panelu: lokalizacja otwartej wizji lokalnej"
type: story
milestone: M2
epic: E15 Wizja lokalna
status: done
priority: P2
path: pelna             # dane osobowe (adres) w nowym miejscu, zmiana przyjętej kontroli (TM-150)
owner: backend-developer
contributors: [web-developer]
reviewers: [code-reviewer, security-engineer, ux-designer]
model: sonnet
depends_on: [EVM-135, EVM-138]
---

# EVM-154: Lista zleceń w panelu — lokalizacja otwartej wizji lokalnej

## Cel
Jako **pracownik biura (Administrator, Edytor)** chcę **widzieć na liście zleceń (W-10) lokalizację otwartej wizji lokalnej**, aby **rozpoznać wizję bez otwierania szczegółów**. Dziś kolumna „Lokalizacja” jest dla wizji pusta, choć wyszukiwanie po adresie ją znajduje. Konrad zmienia wcześniejszą decyzję (2026-11-17, EVM-135 AC6, ADR-0024 pkt 2).

## Kryteria akceptacji

**AC1 — Wiersz wizji w panelu**
- Zakładając, że jestem Administratorem albo Edytorem i istnieje otwarta wizja lokalna z widoczną lokalizacją
- Gdy otwieram listę zleceń (także z filtrem „Tylko wizje”, „Wygasające” lub sortowaniem po terminie)
- Wtedy wiersz pokazuje miasto, ulicę i numer budynku w tych samych miejscach co zwykłe zlecenie na każdej szerokości (kolumna „Lokalizacja”, linia pod „Brak klienta”, karta) i w nazwie dostępnej wiersza; nigdy kodu pocztowego, numeru lokalu ani miejsca postojowego; telefon zamawiającego nadal nie jest pokazywany ani czytany; oznaczenia, termin i kreski w pozostałych kolumnach bez zmian.

**AC2 — Odpowiedź listy i wyszukiwania**
- Zakładając otwartą wizję i rolę Administrator albo Edytor
- Gdy pobieram listę albo wyszukuję zlecenia (po numerze, tytule lub adresie), także na kolejnych stronach
- Wtedy pozycja wizji ma obiekt lokalizacji o tym samym zakresie pól co zwykłe zlecenie (bez kodu pocztowego i numeru lokalu), ale nie ma telefonu zamawiającego (`siteSurvey` w wierszu to tylko termin i liczba przedłużeń; szczegóły zlecenia i dialog przypisania klienta nadal mają telefon), a pozostałe pola, filtry, sortowanie i zestaw wyników się nie zmieniają; gdy lokalizacja jest niewidoczna lub usunięta, pole jest puste i panel pokazuje kreskę „Brak lokalizacji”; opis w kontrakcie API jest zgodny z tym zachowaniem.

**AC3 — Wizja odrzucona i przypisanie klienta**
- Zakładając wizję odrzuconą (Anulowane), jeszcze nieusuniętą
- Gdy Administrator albo Edytor widzi ją na liście lub w wyszukiwaniu
- Wtedy pokazuje lokalizację jak w AC1, z oznaczeniem „Odrzucona” i terminem usunięcia; po przypisaniu klienta zlecenie wygląda i zachowuje się dokładnie jak dziś.

**AC4 — „Usunięte” i wizje wyczyszczone**
- Zakładając wizję usuniętą: miękko albo trwale wyczyszczoną przez automatyczne usuwanie, także gdy jej lokalizacji używa inne zlecenie (więc nie została zanonimizowana)
- Gdy Administrator otwiera widok „Usunięte”
- Wtedy wiersz wizji i odpowiedź API nie zawierają lokalizacji (jak dziś); zwykłe usunięte zlecenia bez zmian; Edytor i Tylko odczyt nadal dostają `403`; w pozostałych widokach i w wyszukiwaniu usuniętej wizji nie ma.

**AC5 — Tylko odczyt i niezalogowany**
- Zakładając otwartą (także odrzuconą) wizję
- Gdy użytkownik Tylko odczyt otwiera listę, filtruje, stronicuje albo wyszukuje po jej adresie
- Wtedy nie dostaje wizji, jej adresu ani żadnego śladu w wynikach (jak dziś), a zwykłe zlecenia widzi bez zmian; niezalogowany dostaje `401` bez danych; wywołanie wizji parametrami listy nie omija tej reguły.

**AC6 — Limity i granice ujawnienia**
- Zakładając listę lub wyszukiwanie zawierające wizje
- Gdy odpowiedź powstaje, jest odrzucona (błąd walidacji, `403`, `429`) albo kończy się błędem
- Wtedy wiersz wizji liczy się do limitu masowych odczytów raz, jak dziś (progi bez zmian, odrzucone żądanie niczego nie ujawnia ani nie nalicza), a adres wizji nadal nie trafia do adresów URL, tytułów kart, powiadomień, e-maili, logów, metryk, audytu, dziennika zmian ani komunikatów błędów.

## Poza zakresem
- Aplikacja mobilna: dziś karta i arkusz wyboru wizji nie pokazują adresu (wyszukiwanie lokalne go obejmuje) i tak zostaje.
- Telefon zamawiającego w szczegółach zlecenia, w synchronizacji telefonu i w formularzach — bez zmian.
- Lokalizacja wizji w widoku „Usunięte”; widoczność adresów w wyszukiwaniu lokalizacji dla Tylko odczyt (SR-AUTHZ-13, TM-149).
- Nowe filtry, kolumny, sortowanie po lokalizacji; zmiany progów limitów; zmiany klauzuli prywatności.

## Decyzje i ograniczenia
- **Konrad, 2026-12-01 — wariant A:** wiersz otwartej wizji pokazuje miasto, ulicę i numer budynku jak zwykłe zlecenie; nigdy kodu pocztowego ani numeru lokalu; telefon i inne dane bez zmian. Zmienia decyzję z 2026-11-17 (EVM-135, decyzja 10) wyłącznie dla listy i wyszukiwania zleceń w panelu.
- **Konrad, 2026-12-01:** (a) telefon zamawiającego znika z odpowiedzi listy i wyszukiwania (zmienia EVM-135 AC6; zamyka pkt 11 listy kontrolnej runbooka `wizja-lokalna.md` — zapisać w tym samym PR); schemat `SiteSurvey` jest dziś wspólny ze szczegółami, więc wiersz dostaje osobny, węższy schemat w kontrakcie; (b) wizja odrzucona też pokazuje lokalizację (AC3); (c) „Usunięte” bez lokalizacji wizji (AC4), aplikacja mobilna bez zmian.
- Bez migracji danych i nowych uprawnień. Zamkniętych historyjek (EVM-135, EVM-138) nie przepisujemy.
- **Dokumentacja w tym samym PR:** ADR-0024 — adnotacja w nagłówku i przy pkt 2 „częściowo zmieniona decyzją Konrada z 2026-12-01 (EVM-154), zakres: adres w wierszu listy panelu; reszta obowiązuje” (wzór nagłówka po ADR-0025; treść pierwotna zostaje); `domain.md` („Wizja lokalna”); `flows/17-wizja-lokalna.md` (zasada W5 i W-10); `threat-model.md` TM-150; `requirements.md` (zapis „nigdy w wierszach list”, W5); `rodo.md`; `dpia.md` (zabezpieczenia wizji); runbook `wizja-lokalna.md`, jeśli opisuje wiersz bez adresu. Klauzula w panelu nie mówi o wierszu listy — bez zmian (potwierdzone przez `security-engineer`).

### UX / UI
Tylko W-10: istniejące komórki i format lokalizacji zwykłego zlecenia, bez nowych komponentów i tokenów. Ładowanie, błąd, stan pusty i brak uprawnień listy bez zmian.

### Bezpieczeństwo i prywatność
Konsultacja `security-engineer` 2026-12-01: brak blokera, wszystkie ryzyka Low.
- **Dostęp:** `site` w wierszu dostają Administrator i Edytor (te role widzą adres w szczegółach), pola `id`, `siteType`, `city`, `street`, `buildingNumber`. Tylko odczyt chroni polityka odczytu zleceń i fail-closed tytułów — lokalizacje wizji nie są przed nim ukryte w module lokalizacji (TM-149). Token mobilny na `listWorkOrders` — `403`.
- **TM-150:** telefon usuwamy z wiersza (decyzja a), więc strona listy nie łączy adresu z telefonem; licznik unikalnych obiektów liczy tylko klientów, limit rekordów działa. Ocena bez zmian (1×2).
- **Testy:** macierz ról listy (domyślnie i `siteSurvey=only`) i wyszukiwania po ulicy; brak `postalCode` / `apartmentNumber`; `view=deleted` i wizja po anonimizacji bez adresu; lokalizacje nadal jednym zapytaniem na stronę (test „site not even looked up” zastąpiony nowym, nie usunięty); ulica nie trafia do logów, audytu, `change_log`, telemetrii ani błędów; E2E: wiersz z adresem, bez telefonu; kontrakt i testy: odpowiedź listy i wyszukiwania bez `requesterPhone`.
- **Dokumenty dodatkowo:** opisy w `packages/contracts/openapi` (`paths/work-orders.yaml`, `components/work-orders.yaml`), `flows/07-lista-zlecen-i-filtry.md`.
- Bez wpływu na klauzulę 1.1, EVM-152 i opinię prawną (art. 25/32, nie 13). Nadal „tylko wizje testowe” i otwarta decyzja TM-149 przed pierwszą realną wizją.

## Notatki
- Punkt wyjścia: API pomija lokalizację wizji w stronie listy i wyszukiwania, panel dodatkowo ją ukrywa; testy AC6 EVM-135 i AC1 EVM-138 w tym zakresie zmieniają oczekiwanie (zmiana kontraktu przez tę historyjkę, nie osłabienie testów).

## Dziennik
- 2026-12-01 — utworzono (product-owner); decyzja Konrada: wariant A; AC czekały na akceptację
- 2026-12-01 — Konrad: decyzje (a)–(c), akceptacja AC; status `ready`
- 2026-12-01 — start realizacji (/deliver): gałąź `feature/EVM-154-lokalizacja-wizji-na-liscie` (razem z dokumentacją EVM-153), ścieżka `pelna`, status `in-progress`
- 2026-12-01 — plan gotowy (backend-developer)
- 2026-12-01 — kontrakt, API i dokumenty gotowe (backend-developer; aneks ADR-0024 do potwierdzenia przez Konrada); panel czeka na `web-developer`
- 2026-12-01 — panel gotowy (web-developer): lokalizacja w wierszu wizji, testy AC1–AC3 i AC6 (Vitest, Playwright), zrzuty w `docs/ux/reviews/EVM-154/`
- 2026-12-01 — poprawka po przeglądzie bezpieczeństwa (devops-engineer): OSV GHSA-ghv9-86vm-4v8m — nadpisanie `cross-spawn` 7.0.6 → 7.1.2 (osobny commit, tylko narzędzia deweloperskie i budowania)
- 2026-12-01 — QA i przeglądy (code-reviewer, security-engineer, ux-designer): approve; nity: kreski „Czekamy na”/„Płatność” na kartach compact (backlog), zrzuty EVM-154 powstają ze specyfikacji EVM-138 (kopie plików); 5 niestabilnych testów Firefox w web-e2e-linux (przeszły przy ponowieniu) do obserwacji w nightly
- 2026-12-01 — weryfikacja Tech Leada: `backend-install`, `pnpm run gate` (74/74), `docs:check` (0 błędów), `web-e2e-linux` (1585 passed, 5 flaky, 22 skipped) zielone; status `in-review`
- 2026-12-01 — Koszt: ścieżka `pelna`, 12 agentów, ok. 1,52 mln tokenów podagentów, 396 wywołań narzędzi, ok. 256 min, 2 rundy, wykonawcy `sonnet`, plik historyjki 9 KB; kwoty w $ brak (nieodczytywalne), więc bez porównania z baseline EVM-013 i celem $30
- 2026-12-01 — demo: Konrad akceptuje (Akceptuję) i potwierdza wyjątek od /api/v2 w aneksie ADR-0024; push i PR po zamknięciu sesji VM
- 2026-12-02 — poprawka CI PR #176 (devops-engineer): OSV GHSA-37g9-w4hg-h9qr — nadpisania `ws` 7.5.13 → 7.5.14 i 8.22.0 → 8.23.1 (osobny commit, tylko narzędzia deweloperskie aplikacji mobilnej); `backend-install` i `node tools/scan/cli.mjs security` zielone
- 2026-12-02 — poprawka CI PR #176, `images-scan` (devops-engineer, wybór Konrada): `evia-web` — etap `apk-fix` w Dockerfile (libssl3/libcrypto3 3.5.10-r0, busybox/busybox-binsh/ssl_client 1.37.0-r32; CVE-2026-124709, CVE-2026-107494, CVE-2026-140044), `infra-caddy` — 7 wyjątków w `.trivyignore.yaml` do 2026-12-16 oraz aktualizacja RR-105 (do przeglądu security-engineer i akceptacji Konrada); digest caddy w `infra-images.json` bez zmian; CHANGELOG
- 2026-12-02 — Konrad akceptuje rozszerzony wyjątek RR-105 (d): trzy CVE Alpine w pobieranym `infra-caddy` do 2026-12-16; wpis w `threat-model.md`
- 2026-12-02 — PR #176 scalony przez Konrada (squash `b058f4b4`) przy zielonym `ci-gate` przebiegu `pull_request` dla `6f995ed0`; `status: done`
