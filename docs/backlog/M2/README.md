# M2 — MVP „Teren” (wydanie 1.1): plan i indeks historyjek

> Dokument żywy. Właściciel: `product-owner`; decyzje: Konrad. **Aktualizacja 2026-11-15: EVM-110 doprecyzowana (`draft`, 8 AC); EVM-112 podzielona na EVM-112 (test terenowy i dystrybucja) i EVM-132 (sign-off wydania).** Stan: **plan z 2026-10-27 po konsultacjach (architekt, security, UX); aktualizacja 2026-11-14: historyjki faz 1–3 zrealizowane lub w przeglądzie, na noc 14.11 `ready` EVM-109, 130, 131, 128, 102, pozostałe fazy 4–5 `draft`** Decyzje: sekcja „Rekomendowane domyślne decyzje”. Konsultacja UX: [`16-m2-uzupelnienia-teren-i-urzadzenia.md`](../../ux/flows/16-m2-uzupelnienia-teren-i-urzadzenia.md); ADR-0021 (zakres, wejście/wyjście z zakresu, resync; status Proponowana) w przygotowaniu. Zakres: [`roadmap.md`](../../product/roadmap.md) → M2, epiki E9–E14. Wejścia: [ADR-0005](../../architecture/adr/0005-uwierzytelnianie-i-mfa.md), [ADR-0007](../../architecture/adr/0007-aplikacja-mobilna-expo-react-native.md), [ADR-0008](../../architecture/adr/0008-synchronizacja-offline.md), [ADR-0009](../../architecture/adr/0009-storage-i-przetwarzanie-mediow.md), [ADR-0019](../../architecture/adr/0019-dystrybucja-androida-mvp-apk-z-ci-podpis-lokalny.md), [ADR-0020](../../architecture/adr/0020-android-upload-w-tle-wlasny-modul-expo.md), [`offline-sync.md`](../../architecture/offline-sync.md), makiety M-01…M-10 ([`docs/ux/flows/`](../../ux/flows/README.md)), spike [EVM-011](../M0/EVM-011-spike-kolejka-offline-i-upload-w-tle.md) i szkielet [EVM-009](../M0/EVM-009-szkielet-aplikacji-mobilnej.md).

## Cel M2
Technik dokumentuje zlecenie zdjęciami, filmami i wpisami także bez zasięgu; wszystko trafia do archiwum zlecenia automatycznie, bez duplikatów i strat. **Tylko Android** (iOS odłożony — ADR-0015); dystrybucja: APK z CI, podpis lokalny (ADR-0019).

## Punkt wyjścia (stan repozytorium 2026-10-27)
- **Aplikacja** (`apps/mobile`, EVM-009 `in-review`): powłoka S-01 / „Kolejka” / S-02, sprawdzenie zdrowia i minimalnej wersji, bezpieczny magazyn tokenów (bez logowania), biblioteka komponentów mobilnych, i18n `pl`, Maestro, APK z CI. **Brak:** logowania, lokalnej bazy, kolejki, synchronizacji, aparatu.
- **Spike uploadu** (EVM-011 `done`): protokół uploadu plików i własny moduł Kotlin (ADR-0020) — kod w `spikes/`, nie produkcyjny.
- **API** (M1 w większości `done`): zlecenia, klienci, lokalizacje, strony, procesy i etapy, dziennik (wpisy), płatności, katalog, tożsamość z **sesjami cookie dla panelu**. **Brak:** logowania mobilnego (tokeny, rejestr urządzeń), `sync/changes`, `sync/mutations`, dziennika zmian; media (E6: EVM-044…) w statusie `ready` i zależne od staging (EVM-007 `in-progress`, EVM-084).
- **Brak pakietu** `packages/sync-core` (ADR-0007 — czysty TypeScript, próg pokrycia 95%).
- **Makiety:** są M-01…M-10; M-11 (prywatność i pomoc), M-12 (pierwsze pobranie danych), W-17 (urządzenia w panelu) i sekcja „Urządzenia” w W-15 są opisane w przepływie 16 (specyfikacja tekstowa, bez blokady nocnej pracy).

## Zasady planu
- **Fundament przed funkcjami:** wspólny rdzeń (kontrakt + silnik kolejki + lokalna baza) to ścieżka krytyczna; po nim funkcje E10, E12, E13 są niezależnymi plasterkami.
- **Równoległość przez porty:** `sync-core` jest czystym TS z portami (magazyn, transport, zegar, generator ID) i **nie importuje kontraktu OpenAPI** — jego typy ładunków wynikają z [`offline-sync.md`](../../architecture/offline-sync.md); adapter do wygenerowanego klienta powstaje w EVM-107. Ekrany logowania (EVM-100) powstają względem portu `AuthClient` z atrapą. Ryzyko rozjazdu z kontraktem EVM-090 ogranicza EVM-107 (integracja + testy kontraktowe).
- **Append-only:** w MVP telefon tylko tworzy (wpisy, komentarze, media, szybkie zlecenie) — bez konfliktów (offline-sync.md, zasada 4).
- **Ścieżka `pelna`** dla uwierzytelniania, urządzeń, synchronizacji, danych na urządzeniu; `lekka` tylko dla czystych ekranów nad gotową warstwą danych. Model `sonnet`.
- **Rozmiar:** ≤ 8 AC (pełna), ≤ 6 (lekka). Nowe ID od EVM-090 (najwyższe dotąd: EVM-089); EVM-113 dodany po konsultacji architekta, 2026-11-12 połączony z EVM-109 (AC6).
- **Uproszczenia 2026-11-12** („tanio, szybko, bezpiecznie”; bezpieczeństwo danych i RODO bez zmian): bez Sentry i raportowania błędów do dostawcy (EVM-102 to tylko ekran M-11); bramki Kotlin w EVM-109; EVM-111 tylko status plików z kolejki telefonu (galeria mediów tylko w panelu web); MASVS L1 jako checklista w security sign-offie wydania 1.1; EVM-106 zostaje w 1.1.
- **ADR-0021:** EVM-096 i EVM-097 (a pośrednio 090, 092) zależą od ADR-0021; status „Proponowana” musi zmienić się na „Zaakceptowana” przed `ready`.

## Historyjki
| ID | Tytuł | Epik | Typ | Prio | Ścieżka | `depends_on` | Faza |
|---|---|---|---|---|---|---|---|
| [EVM-090](EVM-090-kontrakt-sync-i-urzadzen-mobilnych.md) | Kontrakt OpenAPI: logowanie mobilne, urządzenia i synchronizacja | E9/E10 | enabler | P0 | pelna | — | 1 |
| [EVM-091](EVM-091-sync-core-kolejka-mutacji.md) | `sync-core`: trwała kolejka mutacji i wysyłka | E12 | enabler | P0 | pelna | — | 1 |
| [EVM-092](EVM-092-sync-core-pobieranie-zmian-i-resync.md) | `sync-core`: pobieranie zmian, resync i obiekty oczekujące | E10 | enabler | P0 | pelna | EVM-091 | 1 |
| [EVM-094](EVM-094-api-logowanie-mobilne-i-urzadzenia.md) | API: logowanie mobilne i rejestr urządzeń | E9 | story | P0 | pelna | EVM-090 | 1 |
| [EVM-096](EVM-096-api-sync-pobieranie-zmian.md) | API: dziennik zmian i pobieranie zmian (zlecenia, klienci, lokalizacje) | E10 | story | P0 | pelna | EVM-090, EVM-094 | 1 |
| [EVM-098](EVM-098-api-sync-wysylanie-wpisow-i-komentarzy.md) | API: wysyłanie mutacji — wpisy i komentarze | E12 | story | P1 | pelna | EVM-090, EVM-094, EVM-096 | 1 |
| [EVM-100](EVM-100-mobile-logowanie-i-stany-urzadzenia.md) | Aplikacja: logowanie (hasło + kod) i stany urządzenia | E9 | story | P0 | pelna | EVM-009 | 1 |
| [EVM-101](EVM-101-mobile-kontrole-urzadzenia-i-czyszczenie-danych.md) | Aplikacja: kontrole urządzenia, ukrycie danych po 7 dniach, wyczyszczenie danych | E9/E14 | story | P1 | pelna | EVM-100 | 1 |
| [EVM-102](EVM-102-mobile-raportowanie-bledow-i-prywatnosc.md) | Aplikacja: ekran prywatności i pomocy (bez raportowania błędów do dostawcy) | E14 | story | P2 | lekka (ujednolicone 2026-11-14) | EVM-009, EVM-063 | 1 (noc 14.11, tor B) |
| [EVM-095](EVM-095-urzadzenia-lista-i-zdalne-wylogowanie.md) | Urządzenia: lista, zdalne wylogowanie, „Zablokuj i wyczyść” (API + panel) | E9 | story | P1 | pelna | EVM-094, EVM-029 | 2 |
| [EVM-097](EVM-097-api-sync-pozostale-encje-i-zakres.md) | API: pobieranie pozostałych encji, wejście i wyjście z zakresu | E10 | story | P1 | pelna | EVM-096 | 2 |
| [EVM-099](EVM-099-api-sync-szybkie-zlecenie.md) | API: wysyłanie szybkiego zlecenia (`CreateQuickWorkOrder`) | E13 | story | P1 | pelna | EVM-098 | 2 |
| [EVM-093](EVM-093-mobile-szyfrowana-baza-lokalna.md) | Aplikacja: szyfrowana baza lokalna i adapter magazynu | E10 | enabler | P0 | pelna | EVM-091 | 2 |
| [EVM-107](EVM-107-mobile-integracja-synchronizacji.md) | Aplikacja: integracja synchronizacji — pierwsze pobranie, wskaźnik, Kolejka, „Wymaga uwagi” | E10/E12 | story | P0 | pelna | EVM-092, EVM-093, EVM-094, EVM-096, EVM-098, EVM-100 | 2 |
| [EVM-103](EVM-103-mobile-lista-zlecen-offline-i-wyszukiwanie.md) | Aplikacja: lista zleceń offline i wyszukiwanie | E10 | story | P1 | pelna | EVM-107 | 3 |
| [EVM-104](EVM-104-mobile-szczegoly-zlecenia-offline.md) | Aplikacja: szczegóły zlecenia offline | E10 | story | P1 | pelna (z lekka, 2026-11-13) | EVM-103, EVM-097 | 3 |
| [EVM-105](EVM-105-mobile-wpisy-i-komentarze-offline.md) | Aplikacja: wpisy i komentarze offline | E12 | story | P1 | pelna | EVM-104, EVM-107 | 3 |
| [EVM-127](EVM-127-api-szablony-zlecen-dla-telefonu.md) | API: szablony zleceń dostępne dla telefonu (luka z refinementu EVM-106) | E13 | story | P1 | pelna | EVM-099 | 3 |
| [EVM-106](EVM-106-mobile-szybkie-zlecenie.md) | Aplikacja: szybkie zlecenie z telefonu | E13 | story | P1 | pelna | EVM-099, EVM-103, EVM-104, EVM-105, EVM-107, EVM-127 | 3 |
| [EVM-128](EVM-128-mobile-utworz-ponownie-szybkie-zlecenie.md) | Aplikacja: „Utwórz ponownie” odrzuconego szybkiego zlecenia | E13 | story | P2 | pelna | EVM-106 | 3 (noc 14.11, tor B) |
| [EVM-131](EVM-131-api-media-z-telefonu.md) | API: media z telefonu (kanał mobile sesji wysyłania, `CreateMediaAsset`, `media_asset` w dzienniku zmian) — **nowa 2026-11-14** | E11 | story | P1 | pelna | EVM-044, EVM-096, EVM-098, EVM-127 | 4 (noc 14.11, tor B) |
| [EVM-109](EVM-109-mobile-upload-w-tle-android.md) | Aplikacja: silnik wysyłania plików (Kotlin), model referencyjny i bramki Kotlin (po podziale 2026-11-14) | E11 | story | P1 | pelna | EVM-009, EVM-093, EVM-044 | 4 (noc 14.11, tor A) |
| [EVM-130](EVM-130-mobile-usluga-wysylania-i-tokeny.md) | Aplikacja: wysyłanie w tle na Androidzie — zadanie systemowe, natywny właściciel tokenów, kolejka plików — **nowa 2026-11-14** | E11 | story | P1 | pelna | EVM-109, EVM-100, EVM-101, EVM-107 | 4 (noc 14.11, tor A) |
| [EVM-108](EVM-108-mobile-zdjecia-aparat-i-kolejka.md) | Aplikacja: zdjęcia — aparat, kategoria, kolejka plików | E11 | story | P1 | pelna | EVM-107, EVM-130, EVM-131 | 4 |
| [EVM-110](EVM-110-mobile-filmy-i-wifi.md) | Aplikacja: filmy i „filmy tylko przez Wi-Fi” | E11 | story | P1 | pelna | EVM-108, EVM-046, EVM-130, EVM-131 | 4 |
| [EVM-111](EVM-111-mobile-media-zlecenia.md) | Aplikacja: status każdego pliku w kolejce telefonu | E11 | story | P2 | lekka (zawężona 2026-11-12) | EVM-108, EVM-110, EVM-131 | 6 (ready 2026-11-15) |
| [EVM-133](EVM-133-klauzule-prywatnosci-wersja-ostateczna.md) | Klauzule prywatności w wersji ostatecznej (panel i aplikacja) — **blokuje EVM-112 AC2** (podpis APK) — **nowa 2026-11-16** | E14 | story | P0 | lekka | EVM-063, EVM-102 | 5 |
| [EVM-112](EVM-112-test-terenowy-i-masvs.md) | Test terenowy w garażu i dystrybucja (po podziale 2026-11-15; plik zachował nazwę) | E11/E14 | story | P1 | pelna | EVM-105, EVM-106, EVM-110, EVM-130, EVM-131 | 5 |
| [EVM-132](EVM-132-sign-off-wydania-aplikacji.md) | Sign-off wydania aplikacji: checklista MASVS L1, warunek RR-96, utrata telefonu — **nowa 2026-11-15** | E14 | story | P1 | pelna (mała zmiana API, RR-96 wariant B) | EVM-112 | 5 (po teście) |
| [EVM-151](EVM-151-mobile-appbar-i-nawigacja-przy-duzej-czcionce.md) | Aplikacja: belka tytułu i dolna nawigacja przy dużej czcionce 130–200% (ready 2026-11-23, 5 AC) | E9 | bug | P2 | lekka | EVM-009 | po EVM-142 |
| [EVM-153](EVM-153-zielone-publish-po-nowych-cve-obrazow-bazowych.md) | `done` (2026-12-01), **P0**: zielone `publish` / `publish-infra` na main — podbicie digestów po CVE Debiana (libzstd, krb5), alarm o czerwonej publikacji — 5 AC | E00 | bug | P0 | pelna | EVM-124 | natychmiast |
| [EVM-154](EVM-154-lokalizacja-wizji-na-liscie-zlecen.md) | `in-review` (2026-12-01): lokalizacja otwartej wizji lokalnej na liście zleceń w panelu (miasto, ulica, numer budynku), telefon znika z odpowiedzi listy — 6 AC | E15 | story | P2 | pelna | EVM-135, EVM-138 | /deliver EVM-154 |
| [EVM-155](EVM-155-ruleset-pominiety-ci-gate-przepuszcza-scalenie.md) | `draft` (2026-12-01): pominięty `ci-gate` przebiegu `push` pozwala scalić PR przed wynikiem — 3 AC | E00 | bug | P1 | pelna | — | /refine EVM-155 |
| ~~[EVM-113](EVM-113-bramki-kotlin.md)~~ | Bramki Kotlin — **połączona z EVM-109 (AC6), 2026-11-12** | E14 | enabler | — | — | — | — |

Zmiany po konsultacjach (2026-10-27): EVM-109 decyzja o właścicielu odświeżania tokenów; EVM-104 zostaje `lekka`; EVM-103 po refinemencie z 2026-11-12: `pelna`, 7 AC. Zmiany z 2026-11-12: EVM-109 przejmuje bramki Kotlin (AC6), `depends_on` bez EVM-113; EVM-111 zawężona i `lekka` (bez EVM-045/068); EVM-112 bez zależności od EVM-102. EVM-100 zależy od EVM-009 (`in-review`) — **start toru C wymaga akceptacji EVM-009**. EVM-096 i EVM-097 wymagają ADR-0021 Zaakceptowanej.

Zmiany z 2026-11-14 (kolejka nocna, decyzje Konrada): EVM-109 podzielona na EVM-109 (silnik, model referencyjny, bramki Kotlin — 7 AC) i EVM-130 (Android, tokeny, kolejka plików — 8 AC); nowa EVM-131 (API: media z telefonu — 6 AC); EVM-084 usunięta z `depends_on` EVM-109 i przeniesiona do EVM-112; EVM-108/110/111 zależą od EVM-130/131 (zostają `draft`); EVM-128 doprecyzowana (5 AC); EVM-102 `lekka`, 6 AC. W nocy `ready`: EVM-109, 130, 131, 128, 102 (kryteria zatwierdził Tech Lead z delegacji Konrada; Konrad przegląda je rano w PR).

Fazy 4–5 to w większości **szkice bez szczegółowych AC** — doprecyzowanie EVM-108/110/111 w kolejnej nocy, EVM-112 po wynikach faz 1–4. Liczby AC po konsultacjach: 090: 7, 091: 7, 092: 7, 093: 7, 094: 8, 095: 7, 096: 8, 097: 5, 098: 7, 099: 6, 100: 6, 101: 8, 102: 6, 103: 7, 104: 6, 105: 6, 106: 6, 127: 3, 128: 5, 107: 8, 108: 8, 109: 7, 110: 8 (po refinemencie 2026-11-15, `draft`), 111: 4 (szkic), 112: 7 (po podziale, `draft`), 132: 5 (szkic ramowy, `draft`), 130: 8, 131: 6, 113: połączona z 109 (AC5–AC7) (limit pełnej: 8; lekkiej: 6).

## Graf zależności
```mermaid
flowchart LR
  subgraph A["Tor A: API + kontrakt (apps/api, packages/contracts)"]
    E090[090 kontrakt] --> E094[094 logowanie mobilne]
    E094 --> E096[096 pull]
    E096 --> E098[098 push wpisy]
    E094 --> E095[095 urządzenia API+web]
    E096 --> E097[097 pull reszta]
    E098 --> E099[099 push szybkie zlecenie]
  end
  subgraph B["Tor B: packages/sync-core"]
    E091[091 kolejka] --> E092[092 pull/resync]
  end
  subgraph C["Tor C: apps/mobile, bez sync"]
    E100[100 logowanie] --> E101[101 kontrole urządzenia]
    E102[102 błędy i prywatność]
  end
  E091 --> E093[093 baza SQLCipher]
  E092 & E093 & E094 & E096 & E098 & E100 --> E107[107 integracja sync]
  E107 --> E103[103 lista] --> E104[104 szczegóły]
  E097 --> E104
  E104 & E107 --> E105[105 wpisy]
  E099 & E103 & E107 --> E106[106 szybkie zlecenie]
  subgraph E6["Media (E6 / E11)"]
    E044[044 upload web] --> E109[109 silnik uploadu + bramki Kotlin]
    E044 --> E131[131 API media z telefonu]
  end
  E093 --> E109
  E109 & E100 & E101 & E107 --> E130[130 wysyłanie w tle Android]
  E107 & E130 & E131 --> E108[108 zdjęcia]
  E108 --> E110[110 filmy] --> E112[112 test terenowy]
  E108 & E110 & E131 --> E111[111 media zlecenia]
  E084[084 backupy, wersjonowanie mediów] -.->|nie blokuje, decyzja 2026-11-15| E112
  E130 & E131 --> E112
  E105 & E106 --> E112
  E112 --> E132[132 sign-off wydania: MASVS L1, RR-96, utrata telefonu]
  E106 --> E128[128 utwórz ponownie]
```
**Ścieżka krytyczna:** 090 → 094 → 096 → 098 (tor A) i 091 → 093 (tor B) → **107** → 103/104/105/106 → 108 → 110 → 112 → 132. Węzeł zbiegu to EVM-107: dopiero tam spotykają się trzy tory.

## Co nie zależy od E6 / EVM-084 / staging (start od razu)
Fazy 1–3 (EVM-090…107) — wpisy, komentarze, lista, szczegóły, szybkie zlecenie, logowanie, urządzenia, błędy i prywatność. Nie potrzebują mediów, storage ani staging; testy na lokalnym API w kontenerze (backend) i emulatorze (Maestro).

## Co zależy od E6 / EVM-084
**Zmiana 2026-11-14 (decyzja Konrada: nie czekamy na EVM-084):** rozwój historyjek mobilnych mediów (EVM-109, 130, 108, 110, 111) idzie teraz na emulatorze, serwerze scenariuszy (`tools/mobile-e2e`) i testach lokalnych; endpointy sesji uploadu z EVM-044 są gotowe, a bucket, wersjonowanie, SSE i lifecycle są już w kodzie IaC. **~~EVM-084 jest zależnością EVM-112~~ (zdjęta 2026-11-15, decyzja Konrada):** przed testem terenowym potrzebne są EVM-131 wdrożone i scenariusze Scaleway z `media-pipeline.md` §5 (AC6 EVM-112); dowody wersjonowania i kopii mediów (EVM-084 AC2) nie blokują testu. Dodatkowo EVM-110 zależy od EVM-046 (filmy po stronie serwera). EVM-111 nie zależy od EVM-045/068 (galeria mediów tylko w panelu web). Aparat bez wysyłki nie daje wartości, więc EVM-108 czeka na EVM-130 i kontrakt EVM-131.

**Zakaz dystrybucji (decyzja Konrada 2026-11-14, wymóg security):** paczka z aparatem lub wysyłaniem nie trafia do techników ani na środowisko z danymi realnymi przed dowodami EVM-084 (wersjonowanie i kopia mediów) i sign-offem EVM-112 — telefon usuwa oryginał po `clean`, więc bucket bez potwierdzonej kopii byłby jedyną kopią dowodów. W nocy aplikacja łączy się wyłącznie z serwerem scenariuszy (RR-93). Scalenie PR EVM-131 = wdrożenie na jedyne środowisko (zmiana kanałów i migracja), ale bez dystrybucji aplikacji. **Zmiana 2026-11-15 (decyzja Konrada):** EVM-084 nie blokuje funkcji ani testów — technicy dostają paczkę z aparatem i wysyłaniem na test terenowy EVM-112 wcześniej; pliki w buckecie chroni wersjonowanie i 30-dniowa blokada usunięcia, kopie bazy mają termin 2026-12-13 (RR-91).

## Propozycja torów na noc (maks. 3 kodowe, osobne klony i gałęzie od `main`)
**Warunki wstępne:** ADR-0021 Zaakceptowana (EVM-096/097; tor A może zacząć od EVM-090 i 094 przed akceptacją, ale 096 czeka); EVM-009 zaakceptowany (tor C); decyzje 4, 5, 8, 17 z tabeli poniżej dla EVM-094, 100, 101 (tor C bez EVM-101 do czasu decyzji 5).

| Tor | Gałąź (nazwa wg workflow) | Historyjki (kolejność) | Zakres zapisu |
|---|---|---|---|
| **A — API i kontrakt** | `feature/queue-2026-10-27-m2-api` | **EVM-090 samodzielnie (osobny, krótki PR kontraktu)** → EVM-094 → EVM-096 → EVM-098 (5. opcjonalnie EVM-095, jeśli starczy czasu) | `apps/api` (moduły `identity`, nowy `sync`, migracje), `packages/contracts`; EVM-095 także `apps/web` |
| **B — silnik synchronizacji** | `feature/EVM-091-092-sync-core` | EVM-091 → EVM-092 | wyłącznie nowy `packages/sync-core` (+ wpisy workspace) |
| **C — aplikacja bez synchronizacji** | `feature/queue-2026-10-27-m2-mobile-auth` | EVM-100 → EVM-101 → EVM-102 | wyłącznie `apps/mobile` (+ testy Maestro w `apps/mobile/e2e`) |

**Rozłączność:** tory A, B, C zapisują do rozłącznych katalogów (`apps/api`+`packages/contracts` / `packages/sync-core` / `apps/mobile`). Zależności między nimi są tylko „wiring” w EVM-107 (po scaleniu wszystkich trzech). Wspólne punkty konfliktu, które Tech Lead rozwiązuje przy scalaniu (nie blokują startu): `pnpm-lock.yaml` (tor B bez zależności runtime — rekomendowane; tor C dodaje m.in. moduł sprawdzania blokady ekranu (bez biblioteki raportowania błędów); tor A raczej bez nowych), `CHANGELOG.md`, `docs/security/threat-model.md` i `requirements.md` (znane z EVM-009/026 — edytować różne wiersze i numerować RR dopiero przy scalaniu), `docs/ops/*`. **Kontrakt OpenAPI współdzielony:** zmienia go wyłącznie tor A (EVM-090 jako pierwsza historyjka toru; pozostałe historyjki toru dopisują tylko swoje pliki `paths/*.yaml`); tory B i C nie dotykają `packages/contracts`.
**Kolejność startu — dwie opcje (rekomendacja: opcja 1):**
1. **EVM-090 najpierw, samodzielnie.** Tory B i C ruszają równolegle z resztą toru A dopiero, gdy kontrakt 090 jest na `main` (typy, przykłady odpowiedzi i atrapa są źródłem fixture'ów `sync-core` oraz atrapy `AuthClient`). Koszt: opóźnienie startu B i C o czas jednego krótkiego PR-a; zysk: zero rozjazdu kontraktu w trzech torach.
2. **Wszystkie trzy tory od razu, B i C na atrapach.** Maksymalna równoległość, ale ryzyko rozjazdu typów i kopert (poprawki w EVM-107/AC7 zamiast w 090); lockfile i `.dependency-cruiser.cjs` tak samo kolidują.

**Kolejność scalania rekomendowana: 090 → B → A (reszta) → C → faza 2.** Jeśli 090 nie jest scalana osobno: B → A → C (C po A, bo atrapa `AuthClient` ma odpowiadać kontraktowi). Wspólne pliki: `pnpm-lock.yaml` (po rebase zawsze `pnpm install` + `backend-install`, lockfile nigdy ręcznie), `pnpm-workspace.yaml` (tor C, jeśli zależność ma skrypt instalacyjny), `.dependency-cruiser.cjs` (A: reguły `sync`; B: czystość `sync-core` — różne miejsca pliku), `tools/repo-policy`, `coverage-thresholds.json`, `tools/ci-changes` i `testing-strategy.md` (tylko B), migracje i `.env.example` (tylko A).

**Tor EVM-007/084/085 nie dodaje migracji tej nocy** (kolizja numeracji z torem A); pozostałe prace infrastrukturalne bez migracji są rozłączne z torami M2.

**Dlaczego nie 4 tory ani więcej historyjek w A:** limit ok. 5 historyjek na PR (workflow → „Kolejki historyjek”), a wszystkie historyjki A to `pelna` z migracjami i testami PostgreSQL (kontener) — ciężki przebieg CI. EVM-095 i EVM-097 wchodzą w następnej kolejce A2 po scaleniu A.

**Inne tory dostępne w nocy (poza M2):** domykanie EVM-007 (infra, staging) — rozłączne z powyższymi, pod warunkiem braku migracji.

## Plan faz po nocy 1
- **Faza 2 (po scaleniu A, B, C):** kolejka A2 = EVM-095, 097, 099 (API + panel); kolejka M = EVM-093 → EVM-107 (aplikacja + `sync-core`, jedna gałąź, bo 107 zależy od 093; 093 może ruszyć równolegle z A2, 107 czeka na scalenie A).
- **Faza 3:** EVM-103 → 104 → 105 → 106 (jedna gałąź, `apps/mobile`).
- **Faza 4 (zmiana 2026-11-14):** noc 14.11 — tor A: 109 (silnik + bramki Kotlin) → 130 (Android, tokeny, kolejka plików); tor B: 131 (API mediów) → 128 → 102. Kolejna noc: 108 → 110 → 111 (doprecyzowanie `/refine`; aparat `expo-camera` z wyłączonym skanerem — przegląd telemetrii, EVM-011 → „Przed M2”). Przed zielonym E2E dysk ≥ 20 GB (jeden emulator na maszynę — E2E torów naprzemiennie).
- **Faza 5 (podział 2026-11-15):** EVM-112 — test terenowy i dystrybucja na telefony testowe (Konrad + technik, fizyczne telefony; nie czeka na EVM-084 ani na sign-off); potem EVM-132 — sign-off wydania aplikacji (MASVS L1, warunek RR-96, utrata telefonu i spis floty), po którym technicy używają aplikacji na stałe. Dokumenty EVM-132 (checklista, RR-96) można przygotowywać równolegle z testem; sign-off — po raporcie EVM-112.

## Epik E15 — Wizja lokalna (plan z 2026-11-16; EVM-135…141 `ready` po uzgodnieniu z ADR-0024 i akceptacji Konrada „wg rekomendacji”)

**Stan 2026-11-17:** EVM-135, 136, 137, 138 i 141 — `in-review` (PR #148 scalony 2026-11-17; demo i akceptacja Konrada); EVM-140 i EVM-139 — `in-review` (drugi PR; EVM-139 AC6 częściowo, usuwanie w trybie `report`).

**Cel:** technik (w aplikacji, także offline) i biuro (w panelu) zakładają **wizję lokalną** samym adresem — zdjęcia, filmy i wpisy z oględzin trafiają do systemu przed ofertą, bez zbierania danych klienta, który może nie zostać klientem; po akceptacji oferty biuro przypisuje klienta i wizja staje się zwykłym zleceniem (te same media, numer, wpisy). Wizje bez klienta znikają automatycznie (90 dni; odrzucona 14 dni) — to realny zysk prywatności.

**Model (decyzje Konrada 2026-11-16, wariant „B” architekta):** wizja = zlecenie bez klienta w stanie „Wycena” (bez nowego bytu i statusu); klient wymagany dopiero przy „Zaakceptowane”; zwykły numer `ZL-RRRR-NNNN` od razu; jedno opcjonalne pole „telefon zamawiającego”; zakłada technik (offline) i biuro; oferta w systemie poza zakresem. Fakty z kodu: `customer_id` jest już nullable, odczyty tolerują `customer: null`, media i kolejka telefonu nie wymagają zmian (kotwica mediów niezmienna, konwersji nie ma). [ADR-0024](../../architecture/adr/0024-wizja-lokalna-zlecenie-bez-klienta.md) (Zaakceptowana, **wiążący**): znacznik wizji = jawny termin wygaśnięcia `site_survey_expires_at` (nie status i nie sam brak klienta; raporty domyślnie pomijają otwarte wizje), komenda telefonu `CreateSiteSurvey` v1, panel `POST /site-surveys`, przypisanie klienta `PUT /work-orders/{id}/customer` (jednorazowe), usuwanie w `worker` (rejestr → pliki EVM-051 → redakcja → anonimizacja lokalizacji; zlecenie zostaje jako anonimowy „nagrobek”; tryb `report` do czasu kopii), widoczność: Tylko odczyt bez dostępu, na telefonie twórca i opiekun (koordynator) zlecenia.

**Poza zakresem epiku:** oferty (kwota, wersje, PDF, akceptacja), CRM i raport lejka, deduplikacja adresów (ta sama lokalizacja może mieć wiele wizji), termin wizyty i kalendarz, osobny byt „Wizja” i osobna numeracja, edycja wizji z telefonu, zmiana klienta po przypisaniu, „zastosuj szablon do istniejącego zlecenia” (kandydat, jeśli ręczne dodawanie pozycji okaże się uciążliwe), wizje „z inicjatywy firmy” (zakaz w instrukcji).

| ID | Tytuł | Typ | Prio | Ścieżka | Wykonawca / model | `depends_on` |
|---|---|---|---|---|---|---|
| [EVM-135](EVM-135-api-wizja-lokalna-zakladanie.md) | API: zakładanie wizji (`CreateSiteSurvey`, `POST /site-surveys`), widoczność, blokady, flaga — 8 AC, rozmiar L | story | P1 | pelna | backend (+devops) / opus | EVM-099, EVM-127 |
| [EVM-136](EVM-136-api-wizja-lokalna-przypisanie-klienta.md) | API: przypisanie klienta, reguła „Zaakceptowane wymaga klienta”, odrzucenie i przywrócenie — 6 AC, M | story | P1 | pelna | backend / sonnet | EVM-135 |
| [EVM-137](EVM-137-mobile-wizja-lokalna.md) | Aplikacja: wizja lokalna offline, zdjęcia i filmy, oznaczenie — 7 AC, M | story | P1 | pelna | mobile (+ux) / sonnet | EVM-135, EVM-106, EVM-108, EVM-110 |
| [EVM-138](EVM-138-web-wizja-lokalna.md) | Panel: lista i filtry, założenie, „Przypisz klienta”, odrzucenie — 6 AC, M | story | P1 | pelna | web (+ux) / sonnet | EVM-135, EVM-136 |
| [EVM-139](EVM-139-api-wizja-lokalna-automatyczne-usuwanie.md) | API i worker: automatyczne usuwanie 90 / 14 dni, rejestr, `report` → `enforce` — 6 AC, L | story | P1 | pelna | backend (+devops) / opus | EVM-135, EVM-136, EVM-140, EVM-051 |
| [EVM-140](EVM-140-wizja-lokalna-przypomnienia-przedluzenie-limit.md) | Przypomnienie, przedłużenie z powodem (API i panel), limit otwartych wizji — 6 AC, M | story | P1 | pelna | backend (+web, ux) / sonnet | EVM-135, EVM-138 |
| [EVM-141](EVM-141-wizja-lokalna-dokumenty-i-rodo.md) | Dokumenty RODO i bezpieczeństwa, akapit klauzuli, karta informacyjna, instrukcja — 6 AC, M | enabler | P1 | lekka | security / opus | — (EVM-133 nie blokuje) |
| [EVM-147](EVM-147-wizja-lokalna-dokumenty-api-i-usuwanie.md) | `draft` (2026-11-20): API przyjmuje ofertę (`quote`) w wizji bez klienta; trwałe usuwanie dokumentów wizji i rejestr — 8 AC, M–L; decyzja ADR-0025 (zaakceptowany 2026-11-23) | story | P1 | pelna | backend / opus | EVM-135, EVM-136, EVM-139 |
| [EVM-148](EVM-148-web-wizja-lokalna-dokumenty-i-komunikaty-bledow.md) | `draft`: panel — oferta w wizji, ostrzeżenie o danych osobowych, komunikaty błędów wgrywania — 6 AC, M | story | P1 | pelna | web (+ux) / sonnet | EVM-147, EVM-138 |
| [EVM-149](EVM-149-wizja-lokalna-klauzula-1-1-i-dokumentacja-rodo-dokumentow.md) | `done` (PR #171; podstawy rozdzielone w EVM-152): klauzula 1.1, karta A6, DPIA D14, rodo.md, model zagrożeń, prawa osób — 5 AC, M | enabler | P1 | lekka | security / opus | EVM-133 |
| [EVM-150](EVM-150-wizja-lokalna-wyscig-usuwania-media.md) | `draft` (2026-11-23): wyścig usuwania wizji a dodawanie mediów — blokada zlecenia przed zapisem medium i sesji wgrywania (panel, sync), test współbieżny — 5 AC, S–M; reguła jak ADR-0025 M1 | story | P2 | pelna | backend / sonnet | EVM-139 (powiązanie: EVM-147) |
| [EVM-152](EVM-152-wizja-lokalna-klauzula-1-2-rozdzielone-podstawy-prawne.md) | `ready` (2026-11-25): klauzula i karta A6 1.2 z rozdzielonymi podstawami (lit. b / lit. f), test równowagi, stopka oferty i formuły, rejestr i DPIA — opinia prawna AI (W1–W5, W8) — 6 AC, M | enabler | P1 | lekka | security / opus | EVM-149, EVM-147, EVM-148 |

Dlaczego 7, a nie 5 historyjek: API podzielone (135 | 136), bo jedna historyjka miałaby ok. 14 AC, a aplikacja potrzebuje tylko 135; przypomnienia i limit (140) oddzielone od usuwania (139), bo usuwanie jest nieodwracalne (art. 17) i wymaga modelu `opus` oraz przeglądu security — i idzie ostatnie. Kolejność i zależności wg ADR-0024 („Podział na przyrosty”).

### Graf i kolejność
```mermaid
flowchart LR
  ADR[ADR-0024 Zaakceptowana] --> E135[135 API zakładanie]
  E135 --> E136[136 przypisanie klienta]
  E135 --> E137[137 aplikacja]
  E135 & E136 --> E138[138 panel]
  E135 & E138 --> E140[140 przypomnienia, przedłużenie, limit]
  E135 & E136 & E140 --> E139[139 automatyczne usuwanie]
  E141[141 dokumenty RODO i karta — równolegle]
  E133[133 klauzule — czeka na dane spółki] -. wstawia akapit z 141 .-> GO
  E137 & E138 --> E112[112 test terenowy z wizją testową] --> E111[111 status plików]
  E139 & E141 & E133 -. realne wizje .-> GO[realni klienci]
```
**Graf wg ADR-0024 z jednym odstępstwem:** ADR: 135 → (136 ∥ 137 ∥ 140) → 138 → 139; tu 135 → (136 ∥ 137) → 138 → 140 → 139, bo część panelowa 140 (dialog przedłużenia, AC6) stoi na ekranie szczegółów z 138 — API 140 (AC1–AC5) mogłoby iść wcześniej, ale podział PR (PR 1: 135, 136, 137, 138 + 141; PR 2: 140, 139) jest prostszy. 141 równolegle. **Realizacja ciągła od nocy 16/17.11 do ukończenia** (także w dzień), bez dalszych pytań do właściciela. Szacunek: **4–6 nocy**; pierwsza działająca wersja w aplikacji po 135 + 137 (noc 2). Po 137 i 138 test terenowy EVM-112 obejmie wizję — wyłącznie wizje testowe; EVM-111 za nimi. Przełącznik `SITE_SURVEYS_ENABLED` jest włączony w konfiguracji wdrożenia po scaleniu (decyzja 16), a „tylko wizje testowe” to zasada organizacyjna (EVM-141).

### Wymagania security → historyjki (z `security.md`, 2026-11-16)
| Wymaganie | Ważność | Gdzie |
|---|---|---|
| W1 automatyczne usuwanie, rejestr przed zmianą | blocker | EVM-139 (AC1–AC6; `report` do czasu kopii), EVM-140 AC2 (przedłużenie z audytem) |
| W2 deny-by-default i macierz ról każdej operacji | blocker | EVM-135 AC4; EVM-136 AC3; EVM-140 AC3; EVM-139 AC6 |
| W3 przypisanie klienta: IDOR, jednorazowość, idempotencja | blocker | EVM-136 AC1–AC3 |
| W4 klauzula i karta przed pierwszą realną wizją, flaga | blocker | EVM-133 (akapit z EVM-141 AC4), EVM-141 AC4/AC6, flaga EVM-135 AC3; do tego czasu tylko wizje testowe (decyzja 16) |
| W5 adres nigdy w logach, powiadomieniach, `change_log`, audycie | blocker | EVM-135 AC8; EVM-137 AC4; EVM-139 AC4; EVM-140 AC1, AC5 |
| W6 zakres repliki: twórca i opiekun | major | EVM-135 AC5 |
| W7 limit otwartych wizji | major | EVM-140 AC4 |
| W8 brak pól swobodnych na dane klienta; jedno pole telefonu | major | EVM-135 (tytuł stały), EVM-137 AC1, EVM-138 AC2 (podpowiedzi), EVM-139 AC1 (purge pól swobodnych) |
| W9 tryb ukrytych danych | major | EVM-137 AC5 |
| W10 kolejka po usunięciu wizji | major | EVM-137 AC6, EVM-139 AC4 |
| W11 brak ZIP i dostępu Tylko odczyt | major | EVM-135 AC4, AC7 |
| W12 runbook praw osób, `retencja.md`, rejestr | major | EVM-141 AC1, AC3 |

### Ryzyka
- **Zakres repliki (W6):** rozstrzygnięte w ADR-0024 — nowa wersja reguły zakresu (jednorazowy `scope_changed`, ≤ 3 telefony), poprzedni opiekun traci wizję najpóźniej po kontrolnym resyncu (≤ 7 dni).
- **Pierwsze automatyczne usuwanie danych biznesowych** (139): osobny klucz rejestru dla `worker` (RR-55, IaC), wyścig z przypisaniem klienta; do czasu kopii tryb `report`; numery zlecenia zostają w nagrobkach (brak luk).
- **Wizje testowe:** do czasu 139 (`enforce`), 141 i 133 flaga jest włączona, ale tylko dla wizji testowych — zasada organizacyjna, nie techniczna; ryzyko: realny adres wpisany przez pomyłkę (mitygacja: instrukcja, wyłączenie flagi jedną zmianą konfiguracji).
- **Klient po raz pierwszy zmienny:** ścieżka „nieznany klient w rekordzie zlecenia” nieprzećwiczona (EVM-136 AC6); kod, który dopiero powstanie (dokumenty klienta, płatności, portal) musi obsłużyć `customer: null` do akceptacji.
- **Zakres:** pokusa oferty i CRM (poza zakresem); test terenowy może zmienić ideę — dlatego pierwsza wersja bez edycji, terminów i deduplikacji.
- **Termin:** kopie bazy do 2026-12-13 (RR-91) i test EVM-112 konkurują o te same noce; EVM-139/141 nie mogą zdążyć przed testem — wizje w teście tylko syntetyczne.

### Przed realnymi wizjami u klientów
**Obecnie (decyzja 16): tylko wizje testowe**, flaga `SITE_SURVEYS_ENABLED` włączona po scaleniu. Realni klienci dopiero, gdy: EVM-133 scalone (klauzula z akapitem z EVM-141); EVM-141 zatwierdzone przez Konrada (rejestr, aneks DPIA, karta wydrukowana, instrukcja); EVM-139 wdrożone (do `enforce` — pisemne zobowiązanie do ręcznego usunięcia ≤ 90 dni); upoważnienia uczestników. Realnych wizji nie ma w teście EVM-112. **Dokumenty (oferty) na wizji w produkcji** — dodatkowo dopiero po EVM-147 (usuwanie dokumentów) i EVM-149 (klauzula 1.1, karta, DPIA) oraz włączonym `enforce` (EVM-139) albo zaakceptowanym RR-102 z kartą przeglądu; do tego czasu procedura ręczna `retencja.md` sekcja 5 obejmuje także dokumenty (ADR-0025).

Lista kontrolna E15 — dokumenty na wizji (skrót; pełna z dowodami: [instrukcja administratora](../../ops/runbooks/wizja-lokalna.md#2-lista-kontrolna-przed-pierwszą-realną-wizją-ac6), pkt 12):
- [ ] **Dokumenty na wizji w produkcji dopiero po EVM-147 i EVM-149** — obie scalone i wdrożone (panel pokazuje klauzule w wersji 1.1).
- [ ] Podstawa prawna oferty na etapie wizji (art. 6 ust. 1 lit. b) zweryfikowana przez prawnika — warunek produkcji (decyzja Konrada 2026-11-24).
- [ ] Stare karty A6 wycofane przed pierwszą realną wizją z ofertą, karty 1.1 wydrukowane.
- [ ] Aneks DPIA v1.2 i czynność 9 z dokumentami zatwierdzone przez Konrada.
- [ ] `enforce` włączony albo RR-102 zaakceptowane z kartą przeglądu obejmującą dokumenty.

Dodatkowe warunki po opinii prawnej modelu AI z 2026-11-25 (werdykt „podstawa wystarczająca pod warunkami”; decyzje Konrada: karty A6 1.1 nie drukujemy; warunkiem realnych ofert jest włączony `enforce` EVM-139, nie samo RR-102). Powyższy wiersz o `enforce` czytaj odtąd jako „`enforce` włączony”; wiersz o stałych kartach — jako karty 1.2:
- [ ] **Klauzula i karta A6 w wersji 1.2** (EVM-152: rozdzielone podstawy lit. b / lit. f, podstawa dla 14 dni, stopka oferty, formuły przy zgłoszeniu) scalone i wdrożone.
- [ ] **Pisemny test równowagi interesów** (EVM-152, `docs/security/`) zatwierdzony przez Konrada przed przetwarzaniem.
- [ ] W6: kopie oferty poza systemem (e-mail, plik źródłowy) usuwane w terminach wizji z dowodem w karcie przeglądu — działanie organizacyjne Konrada.
- [ ] W7: sprawdzony dostawca poczty (lokalizacja, EOG, umowa powierzenia); zdania o UE/EOG w karcie i klauzuli zgodne z faktami — działanie organizacyjne Konrada.
- [ ] W9: weryfikacja przez licencjonowanego radcę prawnego lub adwokata pozostaje otwarta — opinii AI nie zapisujemy jako „zweryfikowanej przez prawnika”.

### Decyzje Konrada (2026-11-16, „akceptuję wg rekomendacji”) — wszystkie pytania zamknięte
Nazwa „Wizja lokalna”; Tylko odczyt bez dostępu; na telefonie twórca i opiekun; adres tylko w szczegółach; klient po przypisaniu niezmienny, telefon zamawiającego czyszczony, powody odrzucenia „Oferta odrzucona” / „Rezygnacja klienta”; luki w numeracji akceptowane (nagrobek zachowuje numer); wizje na głównej liście z etykietą; przypomnienie e-mailem 15 dni przed terminem, przedłużenie tylko w panelu ≤ 2 razy, limity 20 / 100; `enforce` po kopiach, do tego `report`; do czasu 139/141/133 tylko wizje testowe, przełącznik włączony; karta A6 z QR, bez znacznika „informację przekazano”. Rozstrzygnięcia Tech Leada z delegacji, do potwierdzenia przy demo, są w sekcjach „Decyzje i ograniczenia” poszczególnych historyjek (chip „Wizje lokalne”, kody powodu przedłużenia, edycja telefonu w panelu, karta w `docs/user/`).

### Konsultacje (stan)
Architekt — wykonana przez ADR-0024 (135, 136, 139; kontrakt 137; harmonogram 140); security — przeglądy 135, 136, 139, 140, 141 (autor) w trakcie realizacji; UX — **na początku realizacji** ux-designer uzupełnia makiety w `docs/ux/flows/` (przepływ 10 / M-10, M-05, M-06; W-10, W-05, W-06; dialogi odrzucenia i przedłużenia; karta) — contributor w EVM-137, 138, 140, 141; devops — EVM-139 (klucz rejestru `worker`) i wartość flagi w EVM-135.

## Kryteria wyjścia M2 (z roadmapy)
Test terenowy w garażu podziemnym bez zasięgu: min. 30 zdjęć, 3 filmy, 2 wpisy; po wyjściu na zasięg wszystko w właściwym zleceniu, bez duplikatów i strat, także po wymuszonym zamknięciu aplikacji w trakcie uploadu (EVM-112, razem z dystrybucją i obowiązkowymi sprawdzeniami `manual`); checklista MASVS L1 w security sign-offie wydania 1.1, warunek RR-96 i przećwiczona utrata telefonu (EVM-132 — warunek **stałego** używania przez techników, nie testu); aplikacja zainstalowana na telefonach z Androidem — firmowych lub prywatnych (BYOD, decyzja Konrada 2026-11-01; APK podpisany lokalnie, ADR-0019). Pokrycie scenariuszy „nic nie ginie” 1–6 z `offline-sync.md`: kliencka część w EVM-092, serwerowa w EVM-096/097/098, E2E w EVM-107/112.

## Poza zakresem M2
iOS; raportowanie błędów do zewnętrznego dostawcy (Sentry) — ewentualnie później własny endpoint do logów; galeria mediów zlecenia na telefonie (tylko panel web); push i biometria jako wiązanie kluczy; edycja istniejących danych z telefonu (`UpdateStageStatus` — po MVP); rola Monter i „Moje zlecenia” wg przypisania (M4); Google Play / EAS (ADR-0019); wyszukiwanie pełnotekstowe; zdalne zarządzanie telefonem (MDM).

## Konsultacje przed `ready` (wykonane 2026-10-27, wyniki naniesione w historyjkach)
Zakres konsultacji:
- **UX:** M-11 (prywatność i pomoc), W-17 (urządzenia w panelu), ekran pierwszego pobrania danych, lista „Wymaga uwagi” (M-07), wyszukiwanie w M-05 offline, stany błędów synchronizacji — szczegóły w raporcie.
- **Security:** kolejka po `session_revoked` / `device_wipe_required`, tokeny i sekret instalacji, SQLCipher/Keystore, tryb 7 dni i manipulacja zegarem, kontrola blokady ekranu, brak telemetrii w paczce (PII), auth natywnego workera (ADR-0020), MASVS.
- **Architekt:** luki ADR-0008 / `offline-sync.md` („Otwarte — EVM-011” pkt 2–6, 8–12), ścieżki endpointów i kontrakt mobilnego logowania, dziennik zmian (trigger vs port), nowy moduł `sync`, uwierzytelnianie workera.

## Rekomendowane domyślne decyzje (czekają na Konrada)
Wszystkie pytania z konsultacji w jednym miejscu; jeśli Konrad nie zdecyduje inaczej, obowiązuje rekomendacja. Odpowiedzi wpisujemy po decyzji.

| # | Decyzja | Rekomendacja | Źródło | Wpływ na historyjki |
|---|---|---|---|---|
| 1 | Akceptacja ADR-0021 (pkt 4, 11, 12 `offline-sync.md`: wyjście z zakresu, kontrolny resync „w cieniu”, wejście do zakresu jednym mechanizmem sterowanym klientem) oraz wyzwalacza `sync.record_change` zamiast portu w `platform` | Zaakceptować | architekt | Blokuje `ready` EVM-096, 097; wpływa na 090 (AC3), 092 (AC1, AC4, AC5) |
| 2 | EVM-090 scalona osobno przed torami B i C | Tak; kolejność 090 → B → A → C (alternatywa: wszystkie tory od razu na atrapach, ryzyko rozjazdu) | architekt | Tory nocne, EVM-107 AC7 |
| 3 | ~~EVM-113 „Bramki Kotlin” jako osobny enabler~~ — **zmienione 2026-11-12:** bramki Kotlin jako AC6 w EVM-109 | Tak (Tech Lead z delegacji Konrada) | architekt | EVM-109 (AC6); jeśli czas monotoniczny/podpis urządzenia mają być w Kotlin przed EVM-109, wrócić do osobnego enablera |
| 4 | Telefony firmowe czy prywatne (BYOD)? **Rozstrzygnięte 1.11: prywatne (BYOD)** (README mówił „firmowe”; P7/RR-08/`rodo.md` zakładają prywatne) | Ustalić; przy wyłącznie firmowych — spis floty i tryb „blokuj” dla starych poprawek (P7) przed testem terenowym | security | EVM-101, 112; polityki P7, `rodo.md` |
| 5 | `FLAG_SECURE` na całym oknie w wydaniu (technicy tracą zrzuty ekranu) czy tylko ekrany z danymi + wyłączony zrzut w „Ostatnich” | Całe okno w wydaniu; kompilacje testowe bez flagi | security | EVM-100, 101 (AC7) |
| 6 | Filmy domyślnie bez dźwięku (dźwięk = nagrywanie rozmów klientów) — **potwierdzona 2026-11-14: bez dźwięku i bez uprawnienia do mikrofonu** (`RECORD_AUDIO` nieobecne; poprawka makiety 09 — zadanie ux-designera przy EVM-110) | Tak | security | EVM-110 AC1; `rodo.md` |
| 7 | ~~Mapy źródeł Sentry~~ — **nieaktualna (2026-11-12):** bez Sentry i raportowania błędów do dostawcy | Zamknięta decyzją Konrada | security | EVM-102 (tylko ekran M-11) |
| 8 | Refresh token bez powiązania z urządzeniem: nowe RR na M2 (z kompensacjami) + historyjka powiązania kluczem urządzenia w backlogu po EVM-109 | Tak (alternatywa: powiązanie od razu, wymaga Kotlin przed EVM-094) | security | EVM-090 (opcjonalne `devicePublicKey`), 094 (AC4); `threat-model.md` przy scaleniu |
| 9 | `pendingItemsReported` minimalnie w M2 (zgodnie z P2/SR-MOB-04) — zastępuje pytanie 9 z pierwszej wersji planu | Tak (alternatywa: odstępstwo od P2 z RR) | security | EVM-090, 094, 095 (AC4–AC5), 107 (AC2) |
| 10 | Skąd technik bierze nową wersję APK: link w panelu; do czasu decyzji M-02 mówi „poproś administratora” | Tak | UX | EVM-100 (AC3), 112 (AC3) |
| 11 | Numer telefonu biura w M-11 (numer funkcyjny z konfiguracji) | Tak | UX | EVM-102 (AC4) |
| 12 | Chipy M-05 w M2: „Wszystkie” i „Niewysłane (n)” zamiast „Wszystkie/Moje/Czekamy na…” (odstępstwo od makiety, wpis w changelogu styleguide'u) | Tak — zgoda Konrada 2026-11-12 | UX | EVM-103 (AC3) |
| 13 | „Utwórz ponownie” przenosi zależne elementy do nowego zlecenia — **potwierdzona 2026-11-14: tak, automatycznie** | Tak (automatycznie) | UX | EVM-128 (AC3), 091 (ponowne wskazanie celu) |
| 14 | N = 30 dni zamkniętych zleceń w zakresie (konfigurowalne; pomiar w EVM-107, nieblokujący) — pkt 3 | Tak | architekt | EVM-096 (AC2), 097 (AC4), 107 |
| 15 | Wyszukiwanie duplikatów klientów lokalnie (E.164 + nazwa bez polskich znaków), bez deduplikacji na serwerze (pkt 9) | Tak; scalanie poza v1 | architekt | EVM-099, 106 (AC2) |
| 16 | Wcześniejsze 11 decyzji z pierwszej wersji planu | Zostają bez zmian (tabela niżej; pytanie 9 zastąpione decyzją 9 powyżej) | product-owner | Cały plan |
| 17 | Właściciel odświeżania tokenów po stronie telefonu: jeden właściciel natywny (opcja (a) ADR-0020; adnotacja ADR-0020a, aktualizacja SR-SESS-09) — **potwierdzona 2026-11-14** (przyjęta 2026-10-29; bez migracji starego tokenu: po aktualizacji jedno ponowne logowanie, kolejka i baza zostają, stary slot tokenu usuwany; zmiana SR-SESS-09 w EVM-130) | Opcja (a) | security | EVM-130 (AC2–AC3); tokeny za portem w EVM-091/100 |
| 18 | Nie czekamy na EVM-084: historyjki mobilne mediów realizujemy na emulatorze, serwerze scenariuszy i testach lokalnych; EVM-084 → `depends_on` EVM-112 (decyzja Konrada 2026-11-14) | Tak | Konrad | EVM-109, 112 |
| 19 | Podział EVM-109 na silnik + bramki (EVM-109) i Android + tokeny + kolejka plików (EVM-130) (D1 architekta; decyzja Konrada 2026-11-14) | Tak | architekt | EVM-109, 130 |
| 20 | Nowa EVM-131 „API: media z telefonu”; ważność adresu części zostaje po stronie serwera (≤ 60 min, SR-FILE-02), bez kryterium „≤ 15 min” (D3; decyzja Konrada 2026-11-14) | Tak | architekt, security | EVM-131, 109, 130 |
| 21 | Android 13 i starsze: zwykłe zadanie systemowe ze wznawianiem, bez usługi pierwszoplanowej; pomiar dużego filmu w EVM-112 (D4; decyzja Konrada 2026-11-14) | Tak | architekt | EVM-130, 112 |
| 22 | Zakaz dystrybucji: paczka z aparatem lub wysyłaniem nie trafia do techników ani na środowisko z danymi realnymi przed dowodami EVM-084 i sign-offem EVM-112; w nocy tylko serwer scenariuszy (decyzja Konrada 2026-11-14); zmiana 2026-11-15 (decyzja Konrada): bez warunku EVM-084 — technicy dostają paczkę na test terenowy EVM-112 wcześniej; po podziale 2026-11-15 „sign-off” = sign-off wydania w EVM-132 (stałe używanie), test w EVM-112 go nie czeka | Tak | security | EVM-109, 130, 131, 112, 132 |
| 23 | JUnit (EPL-2.0, spoza listy dozwolonych licencji) — wyjątek wyłącznie dla zależności testowych niewchodzących do paczki; nowe zależności: dokładne wersje, tylko Google i Maven Central, tabela licencja/opiekun/wydanie w PR (decyzja Konrada 2026-11-14) | Tak | security | EVM-109 (AC6) |
| 24 | Zakres nocy 2026-11-14: tor A = EVM-109 → EVM-130, tor B = EVM-131 → EVM-128 → EVM-102; EVM-108, 110, 111 — kolejna noc; przepływy Maestro toru A 50–69, toru B 70–79 (decyzja Konrada 2026-11-14) | Tak | architekt | EVM-108, 110, 111 |
| 25 | Podział EVM-112 na „Test terenowy w garażu i dystrybucja” (EVM-112) i „Sign-off wydania aplikacji” (EVM-132: MASVS L1, RR-96, utrata telefonu; stałe używanie po sign-offie) — część „papierowa” nie blokuje wyjścia aplikacji w teren (decyzja Konrada 2026-11-15) | Tak | Konrad | EVM-112, 132 |

## Pytania do Konrada — pierwsza wersja planu
Odpowiedzi wpisujemy tu po decyzji Konrada (stan: otwarte; pytanie 9 zastąpione decyzją 9 wyżej).
| # | Pytanie | Rekomendacja |
|---|---|---|
| 1 | Zaczynamy od fundamentu (kontrakt + `sync-core`) i logowania, a aplikacja korzysta z atrap do czasu EVM-107? | Tak — bez tego nie ma równoległości; ryzyko rozjazdu łapie EVM-107 |
| 2 | Rola Tylko odczyt nie korzysta z aplikacji (`403 channel_not_allowed`)? | Tak (zgodnie z makietami) |
| 3 | W v1 „Moje zlecenia” = wszystkie zlecenia w zakresie (bez przypisania do technika)? | Tak (RR-13, rola Monter w M4) |
| 4 | Zamknięte zlecenia zostają na telefonie 30 dni? | Tak, parametr konfigurowalny; pomiar w EVM-107 |
| 5 | ~~Raportowanie błędów (Sentry UE) włączone domyślnie~~ — **zamknięte 2026-11-12:** bez raportowania błędów do dostawcy | Decyzja Konrada: nie |
| 6 | Blokada aplikacji po 5 min w tle (systemowy PIN/biometria) włączona domyślnie? | Tak, bramka UI wg P7 |
| 7 | Wyszukiwanie offline ignoruje polskie znaki? | Tak |
| 8 | Limit 2 aktywnych telefonów na użytkownika (SR-SESS-04) wystarcza? | Tak na pilotaż; podnieść konfiguracją |
| 9 | Liczba niewysłanych elementów urządzenia widoczna dla Administratora (ADR-0007) — osobna historyjka po M2-faza 3? | Tak, poza fazami 1–3 |
| 10 | Test terenowy (EVM-112): kto i jaki telefon? | **Rozstrzygnięte 2026-11-15:** uczestnicy to członkowie zarządu, prywatne telefony (BYOD), maks. 3 w spisie testu; rekomendacja: Samsung SM-G781B (Android 13) z EVM-011 oraz drugi model z Androidem 14+. Warunki dla pracowników — przed udostępnieniem aplikacji komukolwiek spoza zarządu (EVM-132 AC5) |

## Dziennik
- 2026-10-27 — szkic planu M2 i historyjek EVM-090…112 w `draft` (product-owner)
- 2026-10-27 — naniesiono konsultacje (architekt, security, UX); dodano EVM-113; tabela decyzji i tory na noc zaktualizowane (product-owner)
- 2026-11-12 — uproszczenia (decyzja Konrada 2026-11-12 / Tech Lead z delegacji Konrada „tanio, szybko, bezpiecznie”): bez Sentry (EVM-102 tylko M-11); EVM-113 → EVM-109 AC6; EVM-111 zawężona; EVM-112 MASVS L1 w sign-offie; EVM-106 zostaje w 1.1; poprawki po refinemencie EVM-103 (`pelna`, 7 AC, decyzja 12 → AC3, BYOD) (product-owner)
- 2026-11-13 — refinement EVM-104/105/106 do DoR (kolejka nocna 104 → 105 → 127 → 106): EVM-104 `lekka` → `pelna` (dane osobowe na urządzeniu), po 6 AC; podział EVM-106: nowa EVM-127 (telefon nie ma źródła szablonów — endpoint tylko web) i EVM-128 („Utwórz ponownie”); pytania do Konrada w raporcie (product-owner)
- 2026-11-14 — refinement kolejki nocnej po konsultacjach (architekt, security, UX) i decyzjach Konrada (product-owner): podział EVM-109 → 109 + 130; nowa EVM-131; EVM-084 z `depends_on` EVM-109 do EVM-112; decyzje 6, 13, 17 potwierdzone, nowe 18–24; EVM-109, 130, 131, 128, 102 → `ready` (kryteria zatwierdzone przez Tech Leada z delegacji Konrada; Konrad przegląda je rano w PR); EVM-108, 110, 111, 112 zostają `draft` z uzupełnionymi zależnościami i decyzjami
- 2026-11-15 — decyzje Konrada w `/refine`: limit filmu 5 min (720p, 5 Mb/s, ok. 190 MB), brak progu 500 MB, „tylko Wi-Fi” domyślnie, test na zleceniu testowym, telefony prywatne (maks. 3), uczestnicy testu = zarząd, RR-96 wariant B, klucz podpisu do wygenerowania; EVM-110 `ready` po `done` EVM-108, EVM-112 po EVM-110 (Tech Lead)
- 2026-11-26 — nowa EVM-153 (P0, `draft`): czerwone `publish`/`publish-infra` na main od ok. 2026-11-19 po nowych CVE Debiana; wiersz w tabeli „Historyjki” (product-owner)
- 2026-11-15 — refinement EVM-110 (8 AC, etapy, pytania do Konrada) i podział EVM-112 (decyzja Konrada „podziel 112 na dwie”): EVM-112 = test terenowy i dystrybucja (7 AC, lista sprawdzeń `manual` M1–M19), nowa EVM-132 = sign-off wydania (MASVS L1, RR-96, utrata telefonu; 5 AC, szkic ramowy); EVM-084 usunięta z tabeli i grafu jako zależność EVM-112; wszystko `draft` (product-owner)
