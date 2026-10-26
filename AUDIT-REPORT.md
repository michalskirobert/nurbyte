# NurByte — naprawa regresji i audyt

26 października 2026. Aktualny raport dla paczki po naprawie wizualnej. Projekt bazowy: najnowszy dostarczony `nurbyte(6).zip`, z zachowaniem poprawek poprzedniego etapu. Specyfikacja naprawy: `Pasted text(8).txt` i dostarczone zrzuty. Pracowano wyłącznie w odizolowanej kopii; bez pushowania, wdrożenia i zmian w lokalnym repozytorium użytkownika.

## Przyczyny i implementacja

| Problem                                                   | Potwierdzona przyczyna                                                                                                                                   | Wprowadzona poprawka                                                                                                                                   |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Wiele sekcji miało niewłaściwe fonty                      | Powielone definicje tokenów na `:root` w arkuszach sekcji, aktywowane zmianą zakresu zmiennych fontów; pixelowy font stosowany również do długiej treści | Jeden zestaw aliasów w `_variables.scss`, usunięcie konkurujących rootów, oddzielne role nagłówków, treści i terminala                                 |
| 404 bez właściwego układu, wiele Lady                     | Strona zależała od arkuszy wcześniej importowanych przez homepage; wszystkie klatki Lady były jednocześnie w DOM                                         | Własne `NotFound.module.scss` i `NotFoundLady.module.scss`; jedna aktywna grafika, zachowane stany i sekwencje animacji; układ responsywny             |
| Zniekształcone logo                                       | Współdzielone historyczne reguły i niepoprawne proporcje fontów                                                                                          | Jeden komponent logo, kontrolowane wymiary znaku, wordmarku i podpisu; osobny moduł Header; interaktywna Lady obok linku zamiast przycisku w linku     |
| Tech Inspector wychodził poza panel                       | Globalne style typografii i niewystarczające ograniczenia szerokości                                                                                     | Moduł komponentu, min-width: 0, rozmiar nagłówka zależny od kontenera, naturalne łamanie, panel bez rozciągania na pustą wysokość                      |
| Terminal stracił charakter i miał nadmiar pustego miejsca | Nadpisane fonty i kilka konkurujących wysokości                                                                                                          | Monospace, własny ograniczony viewport ze scrollem, usunięte min-height: 510px rodzica; zachowane kolory, prompt, caret i kolejne kroki formularza     |
| Karty projektów miały złe proporcje i fonty               | Współdzielone selektory kart/typografii, kadrowanie screenshotów                                                                                         | Moduły kart, object-fit: contain, czytelna treść, arcade nagłówki, wyrównane akcje; oryginalne screenshoty                                             |
| Nawigacja karuzeli                                        | Brak jawnych przycisków i przechwytywanie koła przy krańcach                                                                                             | Przyciski 44px, strzałki klawiatury i oddawanie przewijania strony na krańcach                                                                         |
| Elementy sekcji mogły pozostać ukryte                     | Początkowa opacity: 0 i obserwacja przed pojawieniem się streamowanej treści                                                                             | Treść domyślnie widoczna; IntersectionObserver z ograniczoną obserwacją pojawiania się sekcji; zachowane reduced-motion                                |
| Zależność fontów od zewnętrznej sieci                     | Pobieranie przez next/font/google nie działało niezawodnie w podglądzie                                                                                  | Te same fonty Latin WOFF2 skopiowane z udanego builda oryginału, lokalne @font-face, font-display: swap i preload dwóch fontów; dołączone licencje OFL |

Nie zastąpiono grafiki, intro ani scen nowym projektem. Wszystkie 33 oryginalne pliki obrazów są identyczne bajtowo (`docs/artwork-integrity.json`). Lokalne fonty ważą łącznie 23 904 B. Nie dodano bibliotek animacji ani CDN.

## Zachowany uzgodniony zakres

- Lekkie animacje produktów: sekcje, nagłówki, karty, screenshoty, CTA, FAQ i hover; IntersectionObserver/CSS, reduced-motion i treść widoczna bez JS. Intro pozostaje na stronie głównej.
- Serwerowe stabilne wydania Hosts Editor: walidacja danych i rzeczywistych URL zasobów, draft/prerelease wykluczone, jawne architektury, timeout 4 s, rewalidacja 1800 s, jeden wynik dla interfejsu i SoftwareApplication, czytelny fallback. Zasoby nie są wymyślane. Fixture v2.3.3 zawiera 12 dopasowanych paczek spośród 24 zasobów. Weryfikacja GitHub w tej sesji potwierdziła stabilne v2.3.3.
- Pełna serwerowo renderowana dokumentacja macOS, Windows i Linux; instalacja, architektury, aktualizacje i rozróżnienie błędów. `#macos-security` działa po bezpośrednim wejściu. Ad hoc i brak Apple notarization opisano osobno od uszkodzenia podpisu; bez polecania wyłączania zabezpieczeń OS.
- Strona zachowuje istniejącą angielską architekturę językową. Nie istniała lokalizacja PL/ID; nie dobudowano frameworka.
- Metadata, canonical, sitemap, robots, llms.txt, Organization i dane produktów; bez wymyślonych ocen i obietnic rankingu. DocFlow pozostaje document workspace, bez reklamowania nieweryfikowanego KSeF/invoicing. Marketing i właściwa aplikacja mają osobne adresy.
- Kontakt: Zod, poprawne błędy danych, osobny wynik dostarczenia zapytania i potwierdzenia. CAPTCHA: HMAC, nonce i TTL bez jawnej odpowiedzi w tokenie. Dialogi: Escape, fokus i inert zamkniętego menu.

Szczegóły pierwszego etapu i źródła w `docs/INITIAL-AUDIT.md` są historyczne. Niniejszy raport zastępuje jego stan walidacji i liczby.

## Walidacja

| Kontrola                                          | Wynik                                                                                                                                       |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Produkcyjny Next.js build i TypeScript w buildzie | Przeszły                                                                                                                                    |
| ESLint i osobny TypeScript --noEmit               | Przeszły                                                                                                                                    |
| Testy Node                                        | 20/20, bez rzeczywistego SMTP                                                                                                               |
| Kontrola wygenerowanego HTML                      | Przeszła: cztery trasy, H1, ID, kotwice, JSON-LD, ścieżki assetów, dokumentacja i izolacja intro                                            |
| Regresja 404 w buildzie                           | Własne arkusze zawierają wymagane klasy; jeden obraz aktywnej Lady                                                                          |
| Rzeczywisty HTTP 404                              | Potwierdzony w development i production                                                                                                     |
| Produkcyjne układy Chromium                       | 32 kontrole: /, /hosts-editor, /docflow i 404; szerokości 320, 375, 390, 430, 768, 1024, 1440, 1920; bez przepełnienia dokumentu i H1/H2/H3 |
| Wszystkie technologie                             | 20/20 wybranych przez interfejs przy 320px; każdy nagłówek mieści się w panelu (229px)                                                      |
| Terminal — interakcje                             | Imię → temat wybrany strzałką i Enter → błędny e-mail → poprawny e-mail → wiadomość → Ctrl+Enter → podsumowanie; bez wysłania               |
| Menu mobilne                                      | Otwarcie Enter, aria-hidden=false, panel mieści się przy 320px (x=8, szerokość 304), Escape zamyka                                          |
| Karuzela                                          | Przycisk Next przewija do scrollLeft=1003 przy szerokości 1254; zachowane rzeczywiste screenshoty                                           |
| Lady 404                                          | Kliknięcie: stan love, nadal dokładnie jeden obraz; widoczny stylowany układ                                                                |
| Powrót z 404                                      | Otwiera homepage; dostępne komponenty i karuzela                                                                                            |
| Bezpośredni anchor macOS                          | Sekcja po zakończeniu przewijania na top=90px                                                                                               |
| Integralność grafik                               | 33/33 identyczne bajtowo                                                                                                                    |

Dane w `docs/recovery-responsive-checks.json`, `recovery-http-check.json`, `recovery-dev-http-check.json` i `recovery-build-metrics.json`. Szerokości testowano w iframe w zdalnym Chromium, wysokość 1100px; długie dokumenty rezerwują 15px na desktopowy scrollbar. To kontrola responsywnego układu, nie emulacja urządzenia ani natywny Safari/iOS.

Development podglądu miał problemy z obsługą JS w środowisku zarządzanym; dlatego rzeczywiste interakcje końcowe sprawdzono na produkcyjnym buildzie. W logach przeglądarki występowały błędy rozszerzenia `chrome-extension://`, a część komend myszy kończyła się timeoutem protokołu. Stan docelowy sprawdzano ponownie przez DOM/klawiaturę. Nie przedstawiamy tych ograniczeń jako błędów aplikacji ani jako pełnego certyfikatu braku błędów konsoli.

## Wydajność — zakres pomiaru

Rozmiary pochodzą z wygenerowanego HTML i unikalnych wskazanych arkuszy/script-src, bez kompresji, obrazów, fontów i dalszego runtime. Nie są pomiarem Lighthouse ani Core Web Vitals.

| Trasa         | CSS oryginału | CSS po naprawie | JS oryginału | JS po naprawie |
| ------------- | ------------: | --------------: | -----------: | -------------: |
| /             |     207 543 B |       211 461 B |    651 765 B |      648 207 B |
| /hosts-editor |     231 208 B |        62 929 B |    613 307 B |      625 039 B |
| /docflow      |     231 208 B |        62 929 B |    613 307 B |      625 039 B |
| 404           |     238 816 B |        33 972 B |    605 205 B |      600 619 B |

Aktualne dokładne wartości znajdują się w `docs/recovery-build-metrics.json`. CSS produktów zmalał o około 72,8% względem oryginału, CSS 404 o około 85,8%. Surowy JS produktów jest większy o około 1,9%. Nie przedstawiamy tego jako udowodnionego przyspieszenia LCP/INP ani wyniku 99–100.

Lighthouse przed/po: nie zmierzono. Brak dostępnego lokalnego Lighthouse/Chromium i kontrolowanego porównania sieciowego. Nie wygenerowano fikcyjnych raportów. FCP, LCP, TBT, TTFB, CLS, INP i CrUX pozostają niezweryfikowane liczbowo. Celem pozostaje zachowanie wyglądu przy zmniejszeniu kosztu podstron; nie usunięto intro lub Lady dla punktacji.

## Granice i uwagi przed wdrożeniem

- Nie wykonano natywnych testów Safari/iOS, pełnego audytu WCAG ani pomiarów Lighthouse. Stanów hover/reduced-motion nie zweryfikowano na wszystkich urządzeniach.
- Nie wysyłano poczty; testy API obejmują atrapy poprawnego i błędnego SMTP. Konfigurację rzeczywistego SMTP należy zweryfikować w kontrolowanym środowisku.
- GitHub może być niedostępny dla procesu Next.js w tym środowisku; fallback działa, parser i fetch są testowane, rzeczywisty release zweryfikowano oddzielnie. ISR zależy od ruchu i hostingu, nie jest precyzyjnym zegarem publikacji. Nie przeprowadzono 30-minutowego testu na wdrożeniu.
- Publiczna produkcja przekierowywała domenę bez www na www, podczas gdy zadanie wskazuje `https://nurbyte.dev`. Kod canonical/tożsamości jest spójny na domenie bez www. Docelowy hosting wymaga uporządkowania domen/redirectu; nie dodano ryzyka pętli w aplikacji i nie zmieniano hostingu.
- CAPTCHA nie ma magazynu jednorazowego wykorzystania, a rozproszonego rate limitingu nie zweryfikowano w hostingu.
- Istniejące ikony technologii korzystają z wcześniejszych zewnętrznych adresów; fonty są teraz lokalne. Nie twierdzimy, że usunięto wszystkie połączenia zewnętrzne.
- Źródło aplikacji desktopowej nie było dostarczone jako osobny projekt roboczy. Nie zmodyfikowano aplikacji Electron ani nie testowano instalatorów. Precyzyjna specyfikacja osobnego komunikatu jest w `docs/HOSTS-EDITOR-UPDATE-MANAGER.md`.

## Uruchomienie i kompletność

Wymagany Node 22+ i Yarn 4.12.0. `yarn install --immutable`, `yarn test`, `yarn lint`, `yarn typecheck`, `yarn build`, `node scripts/check-build.mjs`, `yarn start`. Weryfikację końcową wykonano także bezpośrednio lokalnymi CLI Node, ponieważ polecenie Yarn nie było dostępne w PATH wznowionej sesji; nie zmieniono managera projektu ani lockfile.

Uzupełnić prywatnie `.env.local` według `.env.example`. Oryginalnych sekretów nie dołączono. Paczka zawiera pełne źródło i konfigurację, oryginalne grafiki, fonty i licencje, testy i dokumentację. Wyklucza node_modules, .next, .git, cache, QA-only harness i pliki tymczasowe. Lista zmian: `docs/changed-files.json`. Nie wykonano deploymentu ani pushowania.
