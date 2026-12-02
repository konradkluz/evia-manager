# Uproszczona ocena skutków dla ochrony danych (DPIA) — EVia Manager

> Dokument żywy (EVM-064 AC8; art. 35 RODO). Właściciel: `security-engineer`; zatwierdza administrator — Konrad. Wersja **1.0, 2026-11-14 — zatwierdzona z warunkami** (§ 5, § 6; decyzja Tech Leada z delegacji Konrada, potwierdzana scaleniem PR). **Aneks v1.1, 2026-11-16 — wizja lokalna (EVM-141): projekt do zatwierdzenia przez Konrada** ([§ 7](#7-aneks-v11--wizja-lokalna-evm-141); zmiany oznaczone „v1.1” w § 2–4). **Aneks v1.2, 2026-11-25 — dokumenty wizji lokalnej (EVM-149, ADR-0025): projekt do zatwierdzenia przez Konrada** ([§ 8](#8-aneks-v12--dokumenty-wizji-lokalnej-evm-149); zmiana oznaczona „v1.2” w D14). Oparta na [`rodo.md`](rodo.md) (inwentaryzacja, podstawy, retencja, podmioty przetwarzające) i [`threat-model.md`](threat-model.md) (zagrożenia, ryzyka rezydualne RR). **Ocena własna administratora na podstawie wytycznych EROD i UODO (bez prawnika i IOD — decyzja Konrada 2026-11-14); nie jest poradą prawną.** „Uproszczona” znaczy krótka — dokument zawiera elementy wymagane przez art. 35 ust. 7 lit. a–d: opis operacji i celów (§ 2), ocenę niezbędności i proporcjonalności (§ 3), ocenę ryzyka dla praw i wolności (§ 4) oraz środki zaradcze (§ 4–5). Bez danych osobowych.

## 1. Czy DPIA jest wymagana (punkt `[PRAWNIK/IOD]` 11)
**Wytyczne WP 248 rev.01** Grupy Roboczej Art. 29 (zatwierdzone przez EROD) — wstępna ocena z `rodo.md`: dwa z dziewięciu kryteriów spełnione częściowo (dane o charakterze wysoce osobistym; osoby w nierównowadze — pracownicy z prywatnymi telefonami).

**Wykaz Prezesa UODO** — Komunikat z 17 czerwca 2019 r. (M.P. 2019 poz. 666), tekst sprawdzony 2026-11-14: https://eli.gov.pl/api/acts/MP/2019/666/text/O/M20190666.pdf (nowszego komunikatu w wynikach wyszukiwania nie znaleziono). Zasada z wykazu: „Co do zasady, przetwarzanie spełniające przynajmniej dwa z niżej wymienionych kryteriów będzie wymagać oceny skutków dla ochrony danych”. Nazwy kategorii — dosłownie z kolumny I wykazu (długie skrócone znakiem „…”).

| # | Kategoria z wykazu UODO | EVia Manager |
|---|---|---|
| 1 | Ewaluacja lub ocena, w tym profilowanie i przewidywanie (analiza behawioralna) w celach wywołujących negatywne skutki prawne, fizyczne, finansowe lub inne niedogodności dla osób fizycznych | nie |
| 2 | Zautomatyzowane podejmowanie decyzji wywołujących skutki prawne, finansowe lub podobne istotne skutki | nie |
| 3 | Systematyczne monitorowanie na dużą skalę miejsc dostępnych publicznie wykorzystujące elementy rozpoznawania cech lub właściwości obiektów… | nie co do treści kategorii; **obszar graniczny** — wykaz podaje tu przykład „Zakłady pracy (monitoring systemów informatycznych poczty elektronicznej, używanego oprogramowania…)”, a dziennik audytu działań pracowników w systemie może być uznany za taki monitoring (D7, warunki w § 5) |
| 4 | Przetwarzanie szczególnych kategorii danych osobowych i dotyczących wyroków skazujących i czynów zabronionych (danych wrażliwych wg opinii WP 29) | **częściowo** — PESEL, numer i podpis w dokumentach `identity_data`; zdjęcia wnętrz domów i garaży (dane o charakterze wysoce osobistym wg WP 248) |
| 5 | Przetwarzanie danych biometrycznych wyłącznie w celu identyfikacji osoby fizycznej bądź w celu kontroli dostępu | nie — klucz dostępu (Windows Hello, odcisk palca) weryfikuje urządzenie lokalnie; system dostaje tylko klucz publiczny |
| 6 | Przetwarzanie danych genetycznych | nie |
| 7 | Dane przetwarzane na dużą skalę… | nie — jedna firma, setki–tysiące klientów |
| 8 | Przeprowadzanie porównań, ocena lub wnioskowanie na podstawie analizy danych pozyskanych z różnych źródeł | nie |
| 9 | Przetwarzanie danych dotyczących osób, których ocena i świadczone im usługi są uzależnione od podmiotów lub osób, które dysponują uprawnieniami nadzorczymi i/lub ocennymi | **częściowo** — dane pracowników i ich prywatne telefony (BYOD) |
| 10 | Innowacyjne wykorzystanie lub zastosowanie rozwiązań technologicznych lub organizacyjnych | nie — metadanych zdjęć nie analizujemy, podglądy bez EXIF/GPS (P3) |
| 11 | Gdy przetwarzanie samo w sobie uniemożliwia osobom, których dane dotyczą, wykonywanie prawa lub korzystanie z usługi lub umowy | nie |
| 12 | Przetwarzanie danych lokalizacyjnych | nie — panel i aplikacja nie zbierają lokalizacji |

**Wniosek:** dwa kryteria częściowo spełnione (trzecie graniczne) w obu źródłach → DPIA jest co do zasady wymagana. Uczciwego uzasadnienia jej zbędności brak. **Rekomendacja `security-engineer`:** uproszczona DPIA (ten dokument) zamiast decyzji o zbędności — koszt niewielki, bo opiera się na istniejących dokumentach.

## 2. Opis przetwarzania
| Element | Opis (szczegóły w `rodo.md`) |
|---|---|
| Cel | obsługa zleceń instalacji ładowarek EV: oferta, realizacja, procesy z OSD i administracją, dokumentacja zdjęciowa, rozliczenia; konta pracowników i bezpieczeństwo systemu; **v1.1: wizja lokalna i przygotowanie oferty na żądanie** — oględziny posesji przed ofertą, zlecenie bez klienta z terminem wygaśnięcia (ADR-0024; [`rodo.md` → czynność 9](rodo.md#szkic-rejestru-czynności-przetwarzania-art-30)) |
| Osoby | klienci, osoby kontaktowe stron, osoby przypadkowo na zdjęciach, pracownicy; **v1.1: potencjalni klienci** — zamawiający wizję, właściciele i mieszkańcy posesji, którzy mogą nie zostać klientami (adres, zdjęcia i filmy posesji, opcjonalny telefon) |
| Dane | identyfikacyjne i kontaktowe, adresy i dane lokalizacji, zdjęcia i filmy posesji, dokumenty (w tym `identity_data`), wpisy, kwoty; dane kont, sesji, urządzeń i audytu |
| Gdzie | jedno środowisko (VM Hetzner, Niemcy; Scaleway `pl-waw`); logi i metryki — Grafana Cloud (UE, 14 dni, po redakcji); e-mail — Scaleway TEM (Francja) |
| Kanały | panel w przeglądarce biura; **pilot B — panel w przeglądarce prywatnych telefonów techników (rola Edytor)** (decyzja 19) ze zdjęciami robionymi aparatem i wybieranymi z galerii (decyzja 18); **aplikacja mobilna (M2) na prywatnych telefonach** z replikacją offline w SQLCipher |
| Skala | jedna firma, kilka kont, setki–tysiące klientów |

## 3. Konieczność i proporcjonalność
- **Podstawy:** umowa (art. 6 ust. 1 lit. b), obowiązek prawny (lit. c), prawnie uzasadniony interes (lit. f) — tabela w `rodo.md`. Art. 9 i 10 — nie celowo.
- **Minimalizacja:** brak pól PESEL i numerów dokumentów, brak GPS, telefon bez płatności, PPE, e-maili, NIP i plików dokumentów; dokumenty `identity_data` tylko dla Administratora i Edytora.
- **Retencja:** P4 — dane techniczne usuwane automatycznie, dane biznesowe ręcznie do M4 ([`retencja.md`](../ops/runbooks/retencja.md)). **v1.1 — wizja lokalna bez klienta:** 90 dni od utworzenia, przedłużenie o 90 dni najwyżej 2 razy (≤ 270 dni, kod powodu i audyt), odrzucona — 14 dni; **automatyczne trwałe usunięcie** (EVM-139: pliki, wpisy, lokalizacja wizji, telefon; rejestr usunięć przed zmianą; anonimowy nagrobek) — do włączenia trybu `enforce` usunięcie ręczne z pisemnym zobowiązaniem Konrada ([`retencja.md` → sekcja 5](../ops/runbooks/retencja.md#5-wizja-lokalna--okresy-tryb-report-i-enforce-procedura-ręczna-evm-141)). Dziś zlecenie anulowane przed akceptacją leży 12 miesięcy — wizja skraca ten okres dla osób, które nie zostały klientami.
- **Prawa osób:** [`prawa-osob.md`](../ops/runbooks/prawa-osob.md); klauzule w panelu (W-19).
- **Podmioty przetwarzające i transfery:** dane klientów tylko w UE; z USA — Grafana Labs (telemetria po redakcji) i GitHub (bez danych osobowych firmy) — rozdział „Decyzje administratora” w `rodo.md`.

## 4. Ryzyka dla praw i wolności osób
Skala jak w modelu zagrożeń: prawdopodobieństwo (P) × wpływ (W), 1–3; ≥ 6 = wysokie. P1 = „wymaga kilku warunków naraz lub ukierunkowanego ataku z dużym nakładem”; W3 obejmuje dokumenty `identity_data`.

| ID | Scenariusz | Skutek dla osób | Środki (odsyłacze) | Ryzyko rezydualne |
|---|---|---|---|---|
| D1 | Nieuprawniony dostęp do dokumentów `identity_data` (PESEL, dowód, podpis) | kradzież tożsamości, szkoda majątkowa | P6 (tylko A i E, audyt pobrań i odmów), MFA dla wszystkich, autoryzacja obiektowa, podpisane URL-e (AB-06, AB-07, AB-20, RR-81) | P1 × W3 = 3 Medium |
| D2 | Wyciek zdjęć wnętrz i garaży (informacja o zabezpieczeniach domu) | naruszenie prywatności domu, ryzyko włamania | prywatny bucket, SSE, krótkie URL-e, limity i alerty masowych pobrań P10 (AB-07, AB-08, AB-10) | P1 × W2 = 2 Low |
| D3 | Pilot B: kradzież albo zgubienie prywatnego telefonu technika z otwartą sesją panelu | dostęp w zakresie roli Edytor (RR-13): wszystkie zlecenia i klienci **oraz pobieranie dokumentów `identity_data`** (PESEL — jak D1) | technicznie: wygaśnięcie sesji po 60 min bezczynności (maks. 12 h), „Wyloguj ze wszystkich sesji” przez Administratora po zgłoszeniu ([runbook naruszeń](../ops/runbooks/naruszenie-danych.md)), audyt pobrań; organizacyjnie: instrukcja EVM-066 AC2 (blokada ekranu, „Wyloguj” po wysłaniu, bez cudzych telefonów, bez pobierania dokumentów na telefon) potwierdzona pisemnym oświadczeniem technika (wzór 2), zgłoszenie utraty od razu; **zobowiązanie — środek techniczny dla `identity_data`:** ponowne potwierdzenie tożsamości przy pobraniu albo blokada takich pobrań z telefonu (historyjka przez `/refine`). **Pilot B startuje dopiero po oświadczeniach i po wdrożeniu tego środka; do tego czasu osoby z rolą Edytor nie logują się do panelu na prywatnych telefonach** (§ 5, warunek 5). Aplikacja mobilna M2 nie pobiera dokumentów — wszystkie operacje dokumentów mają w kontrakcie API tylko kanał `web` | bez środków P2 × W3 = 6 High; **po środkach: P1 × W3 = 3 Medium** — po starcie pilota B dostęp do `identity_data` wymaga naraz: (a) odblokowanego telefonu w chwili utraty, (b) aktywnej sesji (< 60 min bezczynności, wymuszane przez serwer; brak wylogowania po wysyłce), (c) celowego działania znalazcy przed zakończeniem sesji po zgłoszeniu **oraz** (d) pokonania środka technicznego (ponowne MFA albo blokada pobrań z telefonu). Bez środka technicznego albo bez oświadczeń ocena wraca do 6 High — pilot B jest wtedy wstrzymany |
| D4 | Pilot B (decyzja 18): kopie zdjęć w galerii i **automatyczna kopia w prywatnej chmurze** (Zdjęcia Google, OneDrive, chmura producenta) | zdjęcia posesji poza umowami powierzenia, możliwie poza UE, także po odejściu pracownika | zasada z EVM-066 AC2 (wyłączona kopia w chmurze albo wykluczony folder aparatu przed pierwszym zdjęciem, usuwanie z galerii i kosza po „Wysłano”, potwierdzenie usunięcia przy odejściu) — **z dowodem**: pisemne oświadczenie każdego technika przed pierwszym zdjęciem i przy odejściu; pilot ograniczony w czasie i liczbie osób; wykryta kopia = incydent (§ 5); bez MDM nie do sprawdzenia technicznie (RR-08) | P2 × W2 = 4 Medium pod warunkami z § 5 (bez nich 6 High — ocena z decyzji 18) |
| D5 | Pobrane oryginały i dokumenty na telefonie lub komputerze biura („Pobrane”, kopia w chmurze) | jak D1–D2 | instrukcja (bez pobierania na telefon), środki organizacyjne komputerów biura w `rodo.md` (szyfrowanie dysku, czyszczenie „Pobranych”) — sprawdzane na spotkaniu AC3 | P1 × W2 = 2 Low |
| D6 | Aplikacja M2: kradzież prywatnego telefonu z danymi offline | dostęp do repliki zleceń i niewysłanych wpisów | SQLCipher z kluczem w Keystore, blokada aplikacji, tryb ukrytych danych, limit 7 dni offline, zdalne „Zablokuj i wyczyść” (AB-04, AB-14, RR-07, RR-08) | P2 × W2 = 4 Medium (RR-07, RR-08 zaakceptowane) — **v1.1: bez zmian.** Otwarte wizje lokalne trafiają tylko na telefon **twórcy i opiekuna (koordynatora)** zlecenia, nie do wszystkich Edytorów (ADR-0024 pkt 8, EVM-135 AC5, W6); adres tylko w szczegółach, w trybie ukrytych danych formularz wizji niedostępny (W9); kradziony telefon ujawnia więc adresy i miniatury wyłącznie wizji tego technika. Poprzedni opiekun traci wizję najpóźniej przy kontrolnym resyncu (≤ 7 dni) |
| D7 | Prywatność pracowników: dziennik audytu działań (może być uznany za inną formę monitoringu — art. 22³ § 4 Kodeksu pracy), aplikacja i panel na prywatnym telefonie | nierównowaga, ingerencja w prywatne urządzenie | brak lokalizacji, dostępu do galerii i kontaktów w aplikacji; telemetria bez danych osobowych; audyt tylko do bezpieczeństwa i rozliczalności, nie do oceny pracy; upoważnienia, informacja o audycie i zgoda na prywatny telefon (§ 5); klauzula BYOD (W-19); telefony firmowe, gdy to możliwe | P1 × W2 = 2 Low pod warunkami z § 5 |
| D8 | Przejęcie konta (phishing, przejęte urządzenie biura) | dostęp do danych w zakresie roli | MFA dla każdej roli (klucz dostępu albo kod z aplikacji); po logowaniu Administratora kodem w panelu operacja wrażliwa wymaga nowego drugiego kroku (K1, ADR-0023), limity prób, alerty (AB-01, AB-02, RR-17, RR-101; brzmienie z 2026-11-16, EVM-134 — ocena bez zmian) | P2 × W2 = 4 Medium (RR-17 zaakceptowane) |
| D9 | Utrata danych bez kopii zapasowych (do posiedzenia B EVM-084) | utrata dokumentacji i historii zleceń | równoległe dotychczasowe narzędzia biura; oryginały dokumentów klientów także poza systemem (§ 5); twardy termin 2026-12-13 (RR-91) | P1 × W3 = 3 Medium (zaakceptowane 2026-11-13) |
| D10 | Błąd bezpieczeństwa bez zewnętrznego pentestu | jak D1–D2 | EVM-070, testy macierzy ról, ZAP baseline (RR-92) | P1 × W3 = 3 Medium (zaakceptowane 2026-11-13) |
| D11 | Dostęp organów USA do telemetrii, błąd redakcji albo utrata podstawy transferu (spory o DPF — `rodo.md`, pkt 10) | ujawnienie fragmentu danych | region UE, redakcja, przegląd próbek logów ([checklista wydania](checklista-wydania.md)); podstawa: decyzja 2023/1795, o ile wpis DPF jest aktywny i obejmuje dany rodzaj danych, równolegle SCC z DPA; przegląd co ≤ 6 miesięcy (RR-01, RR-15) | P1 × W2 = 2 Low |
| D12 | Niepełna realizacja prawa do usunięcia (kopie, zakres anonimizacji) | dane osoby zostają dłużej | rejestr usunięć, kopie ≤ 37 dni (RR-14), procedura ręczna dla zakresu RR-60 | P1 × W2 = 2 Low |
| D13 | Dane realne obok syntetycznych na jednym środowisku | pomyłka rekordów, wysyłka do złej osoby | reguły 1–6 RR-93 | P1 × W2 = 2 Low |
| D14 | **v1.1 — wizje bez konwersji** (wizja lokalna, po której nie było umowy): archiwum adresów i zdjęć posesji bez celu („dzikie archiwum”), brak informacji dla zamawiającego (art. 13), adres, imię lub telefon w tekście swobodnym (tytuł, wpis) poza wyszukiwaniem i usuwaniem, wizja „z inicjatywy firmy” bez podstawy | dane osób, które nie zostały klientami, leżą bez celu; brak kontroli nad danymi; ryzyko włamania jak D2 | W1 automatyczne trwałe usunięcie 90 / 14 dni z rejestrem usunięć (EVM-139), W2 deny-by-default i macierz ról (EVM-135, 136, 140), W3 jednorazowe przypisanie klienta z autoryzacją obu obiektów (EVM-136), W4 akapit klauzuli „Klienci” (EVM-133) i karta A6 wręczana przed zdjęciami, W5 adres nigdy w logach, powiadomieniach, audycie, `change_log`, W6 replika tylko twórcy i opiekuna, W7 limit 20 na twórcę i 100 łącznie (EVM-140), W8 jedno pole telefonu zamiast notatek, ostrzeżenia „nie wpisuj imion ani telefonów”, redakcja tekstu przy usuwaniu; zakaz wizji z inicjatywy firmy (instrukcja); przypomnienie 15 dni przed terminem. **Ocena nie zakłada, że Tylko odczyt nie zna adresu:** polityka zamyka przed tą rolą zlecenie-wizję, ale adres lokalizacji założonej dla wizji (bez powiązania z wizją) jest dla niej widoczny w wyszukiwaniu i odczycie lokalizacji (TM-149, wymaganie otwarte w SR-AUTHZ-13) — przy upoważnieniu i poufności (§ 5 warunek 2) to P2 × W1; decyzja Konrada przed pierwszą realną wizją (warunek 7 aneksu) | **P1 × W2 = 2 Low** po W1–W8 i z trybem `enforce`; do czasu `enforce` (usuwanie ręczne z pisemnym zobowiązaniem i kartą przeglądu) **P2 × W2 = 4 Medium** — RR-102, akceptuje Konrad przy przejściu na realne wizje; bez W1 i bez zobowiązania — P3 × W2 = 6 High (realnych wizji nie przyjmujemy). **v1.2 — oferta na etapie wizji (EVM-149, [§ 8](#8-aneks-v12--dokumenty-wizji-lokalnej-evm-149)):** nowa kategoria (imię, nazwisko i adres zamawiającego w ofercie) nie zmienia oceny — **P1 × W2 = 2 Low** z `enforce` i kontrolami ADR-0025 (tylko `quote`, kotwica zlecenia, usunięcie razem z wizją z `documentIds` w rejestrze, Tylko odczyt i telefon bez dostępu, klauzula i karta 1.1); do `enforce` **P2 × W2 = 4 Medium** (RR-102 obejmuje dokumenty); kopie poza systemem — środek organizacyjny (instrukcja, prawa osób) |

## 5. Wniosek
- **Ryzyko rezydualne:** po środkach i pod warunkami niżej brak ryzyk wysokich. Bez warunków D3 i D4 są wysokie (6) — dlatego warunki są częścią zatwierdzenia, a ich niespełnienie wstrzymuje pilota B. Ryzyka Medium mają decyzję Konrada (RR-07, RR-08, RR-13, RR-17, RR-91, RR-92) albo dotyczą pilota B (D3, D4) — ich akceptacja jest częścią zatwierdzenia tej DPIA (decyzje 18 i 19; RR pilota B w modelu zagrożeń — EVM-070).
- **Uprzednie konsultacje z Prezesem UODO (art. 36):** niewymagane, o ile warunki są spełnione (ryzyko rezydualne nie jest wysokie). Jeżeli warunku D3 albo D4 nie da się spełnić — albo zmiana przetwarzania (np. bez pilota B do aplikacji M2), albo konsultacja z art. 36.
- **Bramka:** stan na 2026-11-14 wg oświadczenia Konrada — na środowisku nie ma realnych danych, więc DPIA jest zatwierdzana przed rozpoczęciem przetwarzania (art. 35 ust. 1). Warunki 1–3 i 8 spełniamy **przed wpisaniem pierwszych realnych danych klientów; nowe osoby — przed pierwszym dostępem**. Realnych danych klientów nie wpisujemy, dopóki te warunki nie są spełnione.
- **Warunki** (dowody poza repozytorium; status w [protokole AC8](../qa/EVM-064/protokoly.md#ac8--zatwierdzenie-dpia); wzory: [`wzory-dla-pracownikow.md`](wzory-dla-pracownikow.md)):
  1. **Klauzule informacyjne w wersji ostatecznej (art. 13 i 14):** w panelu (W-19) bez znacznika „projekt” i bez `[DO UZUPEŁNIENIA]` — bramka jak wyżej.
  2. **Upoważnienie i poufność (art. 29, art. 32 ust. 4):** każda osoba z kontem w systemie ma pisemne upoważnienie do przetwarzania danych i zobowiązanie do poufności (wzór 1) — bramka jak wyżej.
  3. **Audyt działań (D7):** wszystkie osoby z kontem dostają pisemną informację o celu, zakresie i sposobie audytu (wzór 3) — bramka jak wyżej. Gdy osoba jest zatrudniona na umowie o pracę — obwieszczenie (albo regulamin pracy) i informacja co najmniej 2 tygodnie przed rozpoczęciem pracy w systemie (art. 22² i 22³ Kodeksu pracy); jeśli pracowała wcześniej, zapisy sprzed daty informacji służą wyłącznie wyjaśnianiu incydentów bezpieczeństwa danych. Forma zatrudnienia nie jest znana w repozytorium — Konrad zaznacza w protokole, czy dotyczy.
  4. **Pilot B — oświadczenie technika (D3, D4):** pisemna zgoda na użycie prywatnego telefonu i oświadczenie (wzór 2) przed pierwszym logowaniem na telefonie; drugie potwierdzenie przy odejściu.
  5. **Pilot B — start i ograniczenia:** technicy zaczynają korzystać z panelu na prywatnych telefonach **dopiero po (1) podpisaniu oświadczeń (warunek 4) i (2) wdrożeniu środka technicznego dla `identity_data`** — ponowne potwierdzenie tożsamości przy pobraniu albo blokada takich pobrań z telefonu (historyjka przez `/refine`). **Do tego czasu osoby z rolą Edytor nie logują się do panelu na prywatnych telefonach.** Pilot trwa tylko do udostępnienia aplikacji M2 technikom i obejmuje tylko liczbę techników wpisaną w § 6; poszerzenie = ponowna ocena.
  6. **Kopia zdjęcia klienta w prywatnej chmurze** wykryta u technika = naruszenie wg [runbooka naruszeń](../ops/runbooks/naruszenie-danych.md): karta w rejestrze naruszeń (art. 33 ust. 5), ocena ryzyka, usunięcie kopii z potwierdzeniem.
  7. **D9:** do uruchomienia kopii zapasowych (posiedzenie B EVM-084, najpóźniej 2026-12-13) oryginały dokumentów klientów pozostają także poza systemem (dotychczasowe miejsce biura).
  8. **Logi:** przegląd próbek logów (checklista wydania, AC7) — przed wpisaniem pierwszych realnych danych klientów.
- **Opinia osób, których dane dotyczą (art. 35 ust. 9):** opinię techników (pilot B, BYOD, audyt) Konrad zbiera na krótkim spotkaniu przed startem pilota B — data w § 6. Opinii klientów nie zasięgamy: przetwarzanie to standardowa obsługa zlecenia klienta w małej firmie, a ankieta klientów byłaby nieproporcjonalna do skali; ich głos uwzględniamy przez żądania i skargi (ponowna ocena niżej).
- **Ponowna ocena:** przed udostępnieniem aplikacji mobilnej technikom (wydanie 1.1), przy nowym dostawcy, kanale lub roli (np. Monter, portal klienta), po incydencie, przy pierwszej skardze klienta, najpóźniej co 12 miesięcy.

## 6. Zatwierdzenie
Także w [protokole AC8](../qa/EVM-064/protokoly.md#ac8--zatwierdzenie-dpia). Pola „do wypełnienia” uzupełnia Konrad.

| Pole | Wartość |
|---|---|
| Data zatwierdzenia | 2026-11-14 |
| Decyzja | **zatwierdzona z warunkami, wersja 1.0** — warunki z § 5 w całości; klauzule informacyjne, upoważnienia, informacja o audycie i przegląd próbek logów — przed wpisaniem pierwszych realnych danych klientów, nowe osoby — przed pierwszym dostępem; pilot B wg § 5 warunek 5 (start po oświadczeniach i po środku technicznym dla `identity_data`). 2026-11-14 — decyzja Tech Leada z delegacji Konrada (demo EVM-064: wybór wariantu najbezpieczniejszego przekazany Tech Leadowi); Konrad potwierdza ją scaleniem PR z tą zmianą. |
| Akceptacja ryzyk D3 i D4 (pilot B) | wyłącznie przy spełnionych warunkach § 5 — bez nich ocena D3 wraca do 6 (High) i pilot B jest wstrzymany. Podpis decyzji jak wyżej. |
| Czy przed zatwierdzeniem wprowadzono realne dane klientów (tak / nie; od kiedy) | nie — oświadczenie Konrada z 2026-11-14: na środowisku nie ma realnych danych |
| Opinia techników (art. 35 ust. 9) — data spotkania, krótko wnioski (bez danych osób) | _do wypełnienia przez Konrada (przed startem pilota B)_ |
| Liczba techników w pilocie B | _do wypełnienia przez Konrada_ |
| Uwagi | — |

## 7. Aneks v1.1 — wizja lokalna (EVM-141)
**Status: projekt z 2026-11-16 (`security-engineer`), do zatwierdzenia przez Konrada.** Ocena własna administratora bez prawnika i IOD (RR-95), wariant bezpieczny — nie jest poradą prawną.

**Dlaczego aneks, a nie nowa DPIA.** Wizja lokalna ([ADR-0024](../architecture/adr/0024-wizja-lokalna-zlecenie-bez-klienta.md)) dodaje **nowy cel** (wizja lokalna i przygotowanie oferty na żądanie) i **nową kategorię osób** (potencjalni klienci), więc wymaga ponownej oceny (art. 35 ust. 11; § 5 „Ponowna ocena”). Dane (adres, zdjęcia i filmy posesji), kanały (panel, aplikacja), dostawcy, region i role są te same co w v1.0 — kryteria z § 1 się nie zmieniają (dane o charakterze wysoce osobistym — częściowo, jak D2), więc wystarczy aneks: § 2 (cel, osoby), § 3 (retencja), § 4 (nowe D14, aktualizacja D6).

**Niezbędność i proporcjonalność (art. 35 ust. 7 lit. b).**
- **Podstawa:** zamawiający — art. 6 ust. 1 lit. b (działania na żądanie przed zawarciem umowy); osoby trzecie w kadrze i właściciel, który nie zamawiał — lit. f ([`rodo.md` → „Cele i podstawy”](rodo.md#cele-i-podstawy-przetwarzania)). Wizje „z inicjatywy firmy” są zakazane — brak dla nich podstawy z lit. b.
- **Minimalizacja:** bez imienia, nazwiska, e-maila i klienta (v1.2: wyjątek — imię, nazwisko i adres zamawiającego w treści oferty, [§ 8](#8-aneks-v12--dokumenty-wizji-lokalnej-evm-149)); jedno opcjonalne pole telefonu zamiast notatek (W8); bez szablonu, płatności, dokumentów (v1.2: poza ofertą) i eksportu ZIP do przypisania klienta; adres na ekranie szczegółów, a od EVM-154 także w wierszu listy i wyszukiwania zleceń w panelu (miasto, ulica i numer budynku; tylko Administrator i Edytor; bez telefonu zamawiającego w wierszu; w aplikacji tylko w szczegółach); aparat aplikacji bez GPS, mikrofonu i galerii (TM-141, EVM-110).
- **Ograniczenie przechowywania:** 90 dni (≤ 270 z przedłużeniami), odrzucona 14 dni, potem trwałe usunięcie — krócej niż 12 miesięcy dla zlecenia anulowanego przed akceptacją.
- **Informacja:** karta A6 wręczana przed pierwszym zdjęciem ([`karta-wizji-lokalnej.md`](../user/karta-wizji-lokalnej.md)) i akapit w klauzuli „Klienci” ([`rodo.md`](rodo.md#akapit-klauzuli-klienci-o-wizji-lokalnej--do-wstawienia-w-evm-133), EVM-133).
- **Prawa osób:** wyszukiwanie wizji po adresie (art. 15), usunięcie na żądanie (art. 17) — [`prawa-osob.md`](../ops/runbooks/prawa-osob.md#wizja-lokalna--art-15-17-i-21-evm-141).

**Ocena ryzyka:** D14 (nowe) i D6 (aktualizacja) w § 4. Po kontrolach W1–W8 i z trybem `enforce` nie ma ryzyk wysokich; ryzyko D14 do czasu `enforce` jest **Medium** (RR-102 w [modelu zagrożeń](threat-model.md#rr-102--realne-wizje-lokalne-przed-trybem-enforce-usuwanie-ręczne-evm-141)) i wymaga akceptacji Konrada przy przejściu na realne wizje. Uprzednie konsultacje z Prezesem UODO (art. 36) — niewymagane, o ile spełnione są warunki niżej.

**Warunki aneksu (dodatkowo do § 5; dowody poza repozytorium):**
1. **Tylko wizje testowe** do czasu spełnienia warunków 2–8 (decyzja Konrada 16 z 2026-11-16) — zasada organizacyjna ([`rodo.md`](rodo.md#zasada-tylko-wizje-testowe-decyzja-konrada-16-2026-11-16)); w teście terenowym EVM-112 wyłącznie wizje testowe.
2. Klauzula „Klienci” obejmuje etap wizji (EVM-133 scalone z akapitem).
3. Aneks v1.1 i czynność 9 rejestru zatwierdzone (tabela niżej).
4. EVM-139 wdrożone; **do włączenia `enforce`** — pisemne zobowiązanie Konrada do ręcznego usunięcia każdej wizji bez klienta najpóźniej 90 dni od utworzenia (odrzuconej — 14 dni), z kartą przeglądu w [`retencja.md`](../ops/runbooks/retencja.md#5-wizja-lokalna--okresy-tryb-report-i-enforce-procedura-ręczna-evm-141).
5. Karty A6 wydrukowane i dostępne u każdego, kto zakłada wizje.
6. Uczestnicy mają upoważnienia (§ 5 warunek 2) i znają instrukcję (rozdział 4 [instrukcji dla biura](../user/instrukcja-dla-biura.md)).
7. **Widoczność lokalizacji wizji dla roli Tylko odczyt** — wdrożone ukrycie (SR-AUTHZ-13, wymaganie otwarte) albo świadoma akceptacja ryzyka przez Konrada (TM-149: adres bez powiązania z wizją, P2 × W1 = 2 Low).
8. **Wyczyszczenie telefonu zamawiającego** — funkcji w panelu nie ma (osobna historyjka); do jej wdrożenia albo do włączenia `enforce` realnych wizji nie przyjmujemy, bo ręczne usunięcie (warunek 4) nie usunie telefonu.

Lista kontrolna z dowodami: [instrukcja administratora: wizja lokalna](../ops/runbooks/wizja-lokalna.md#2-lista-kontrolna-przed-pierwszą-realną-wizją-ac6).

| Pole (aneks v1.1) | Wartość |
|---|---|
| Data zatwierdzenia | _do wypełnienia przez Konrada_ |
| Decyzja | _do wypełnienia przez Konrada_ (rekomendacja `security-engineer`: **zatwierdzić z warunkami 1–8**; akceptacja RR-102 dopiero przy przejściu na realne wizje, jeśli `enforce` nie jest jeszcze włączony) |
| Czy przed zatwierdzeniem wprowadzono realne wizje (tak / nie) | _do wypełnienia przez Konrada_ (stan na 2026-11-16: funkcji jeszcze nie ma, realnych wizji brak) |

## 8. Aneks v1.2 — dokumenty wizji lokalnej (EVM-149)
**Status: projekt z 2026-11-25 (`security-engineer`), do zatwierdzenia przez Konrada.** Ocena własna administratora bez prawnika i IOD (RR-95), wariant bezpieczny — nie jest poradą prawną. Podstawa prawna oferty na etapie wizji (art. 6 ust. 1 lit. b) — **do weryfikacji przez prawnika przed pierwszą realną wizją z ofertą** (warunek 3 niżej).

**Dlaczego aneks.** [ADR-0025](../architecture/adr/0025-dokumenty-wizji-lokalnej-przed-klientem.md) pozwala wgrać do wizji bez klienta **ofertę / wycenę** (EVM-147, EVM-148). Oferta zawiera **imię, nazwisko i adres zamawiającego** (oraz zakres i cenę) — to **nowa kategoria danych** na etapie wizji, którego aneks v1.1 dotyczył przy założeniu „bez imienia i nazwiska” (minimalizacja w § 7). Cel (przygotowanie oferty na żądanie), kategorie osób (potencjalni klienci), kanał (panel), dostawcy i region się nie zmieniają — kryteria z § 1 też nie, więc wystarcza aneks do oceny D14.

**Niezbędność i proporcjonalność (art. 35 ust. 7 lit. b).**
- **Podstawa:** art. 6 ust. 1 lit. b — oferta to działanie na żądanie zamawiającego przed zawarciem umowy (decyzja Konrada 2026-11-24, do weryfikacji przez prawnika); osoby trzecie oferta nie dotyczy.
- **Niezbędność:** oferta i tak powstaje na etapie wizji i trafia do zamawiającego; zapis w systemie daje komplet materiałów do wyceny i — w przeciwieństwie do poczty i dysku — **automatyczne usunięcie** razem z wizją (ADR-0025, ocena opcji A–D).
- **Minimalizacja:** wyłącznie rodzaj `quote` (stała w domenie; inny rodzaj → `400 requires_customer`), bez klasy `identity_data`, bez skanów dokumentów tożsamości i bez imion w tytule, opisie i nazwie pliku (ostrzeżenie w panelu, instrukcja dla biura); bez kotwic lokalizacji i klienta; bez dokumentów na telefonie.
- **Ograniczenie przechowywania:** jak wizja — 90 dni (≤ 270 z przedłużeniami), odrzucona 14 dni; usunięcie wszystkich wersji pliku, neutralny tytuł, pusty opis i nazwa pliku, `documentIds` w rejestrze usunięć przed zmianą (EVM-147); w kopiach: treść pliku do 30 dni (starsze wersje obiektów), metadane do 37 dni (kopie bazy) — RR-14.
- **Informacja:** klauzula „Klienci” w wersji 1.1 i karta A6 w wersji 1.1 ([`rodo.md` → „Klauzula 1.1 i dokumenty wizji”](rodo.md#klauzula-11-i-dokumenty-wizji-evm-149)); stare karty wycofane przed pierwszą realną wizją z ofertą.
- **Prawa osób:** oferta znajdowana przez wizję (adres), kopia — pobranie pliku, usunięcie — „Usuń plik trwale” także w wizji odrzuconej (ADR-0025 pkt 5); żądanie obejmuje kopie poza systemem ([`prawa-osob.md`](../ops/runbooks/prawa-osob.md#wizja-lokalna--art-15-17-i-21-evm-141)).

**Ocena ryzyka D14 dla nowej kategorii** (skala z § 4):

| Scenariusz | Skutek dla osób | Środki | Ryzyko rezydualne |
|---|---|---|---|
| Oferta zostaje po usunięciu wizji (wyścig, nowa wersja, błąd uczestnika usuwania) | imię i nazwisko osoby, która nie została klientem, ponad zadeklarowany okres | blokada zlecenia przy tworzeniu (`lockVisible`), porównanie zbioru `documentIds` w `erase` (`SurveyChangedDuringPurge`), test „dwie wersje” i test współbieżny, niezmiennik `change_note` fail-closed (EVM-147) | P1 × W2 = 2 Low |
| Do włączenia `enforce` oferta usuwana ręcznie z opóźnieniem albo wcale | jak wyżej | procedura ręczna z krokiem „Usuń plik trwale” dla każdego dokumentu i kartą przeglądu ([`retencja.md` sekcja 5](../ops/runbooks/retencja.md#procedura-ręczna-do-włączenia-enforce-zobowiązanie-konrada)); RR-102 | **P2 × W2 = 4 Medium** — do akceptacji Konrada przy przejściu na realne oferty, jeśli `enforce` nie działa |
| Pod „ofertą” trafia skan dowodu albo dokument z PESEL | kradzież tożsamości (jak D1) | zakaz `identity_data` w wizji (`400`), ostrzeżenie w formularzu, instrukcja; przegląd liczby podniesień klasy do `building_security` w wizjach (ADR-0025 pkt 2) | P1 × W3 = 3 Medium (klasa zależy od deklaracji wgrywającego — jak w zwykłych zleceniach, AB-20) |
| Imię i nazwisko w tytule, opisie albo nazwie pliku | dane poza wyszukiwaniem, w listach | ostrzeżenie w panelu, instrukcja, tytuł i opis bez audytu i logów, neutralizacja przy usunięciu (EVM-147 AC1) | P1 × W1 = 1 Low |
| Dostęp osoby nieuprawnionej (Tylko odczyt, telefon, IDOR) | ujawnienie oferty | polityka wizji: Tylko odczyt `404`, token mobilny `403`, macierz ról i IDOR (EVM-147) | P1 × W2 = 2 Low |
| Kopie poza systemem (plik źródłowy, e-mail, wydruk) nie są usuwane | dane leżą bez terminu w poczcie i na dysku | instrukcja dla biura (usunięcie w terminach wizji), procedura praw osób obejmuje kopie; ryzyko takie samo jak bez ADR-0025 (ocena opcji A) | P2 × W1 = 2 Low |

**Wniosek:** nowa kategoria nie tworzy ryzyka wysokiego; ocena D14 bez zmian (Low z `enforce`, Medium do `enforce` — RR-102). Uprzednie konsultacje z Prezesem UODO (art. 36) — niewymagane, o ile spełnione są warunki niżej.

**Warunki aneksu v1.2 (dodatkowo do warunków § 5 i § 7; dowody poza repozytorium):**
1. EVM-147 i EVM-149 scalone i wdrożone — panel pokazuje klauzule w wersji 1.1.
2. Karty A6 w wersji 1.1 wydrukowane, starsze wydruki zniszczone (decyzja Konrada 2026-11-24, pkt 3).
3. Podstawa prawna oferty na etapie wizji zweryfikowana przez prawnika (data i wynik w rejestrze poza repozytorium).
4. Tryb `enforce` włączony albo RR-102 zaakceptowane przez Konrada z kartą przeglądu obejmującą dokumenty.
5. Czynność 9 rejestru w wersji z dokumentami przepisana do pełnego rejestru poza repozytorium.

| Pole (aneks v1.2) | Wartość |
|---|---|
| Data zatwierdzenia | _do wypełnienia przez Konrada_ |
| Decyzja | _do wypełnienia przez Konrada_ (rekomendacja `security-engineer`: **zatwierdzić z warunkami 1–5**) |
| Czy przed zatwierdzeniem wprowadzono realne oferty do wizji (tak / nie) | _do wypełnienia przez Konrada_ (stan na 2026-11-25: tylko wizje testowe) |
