# Weryfikacja P03

## Punkt odniesienia

- Czysty commit `44c83668d09d7d6f5e29a800396c1f4608e17123`, drzewo `4d81c1e57f24e5b81e999ca8fbd39bacc5b06788`, aktywna gałąź `hotfix/1.0.1/seo-performance-terminal`. Produkcja odpowiada na `https://www.nurbyte.dev/`. Zastane zmiany obejmują wersję roboczą 1.0.0, `.gitignore` oraz lokalne katalogi workflow. Pomiary punktu odniesienia odnoszą się do czystego commitu.
- Codex Cloud CLI `codex cloud list --limit 3` zwrócił błąd transportu dla `/backend-api/wham/tasks/list`. Playwright MCP otworzył produkcję. Autoryzowany Vercel Sandbox `nurbyte-p03-verification`, sesja `sbx_17mbtzEk3klBXJQLyDPSVkn2fJbz` (iad1, amd64, 2 vCPU/4 GiB), odpowiedział z Node 24.23.0, Corepack 0.36.0 i Yarn 4.12.0 w katalogu repozytorium. Odczyt GitHub podał oczekiwany HEAD. Produkcyjny build używał Next 16.3.6. Playwright 1.65.2 w Sandboxie uruchomił Chromium 159.0.8154.6 po instalacji brakujących linuksowych bibliotek. Osobny Playwright MCP działał na Chromium 158.0.8127.108.

- Czysty build Next 16.3.6 uruchomił się w Sandboxie. `curl` do portu aplikacji zwrócił 200; Playwright MCP na udostępnionym adresie `vercel.run` zobaczył 200, oczekiwany tytuł i H1. W benchmarku używamy osobnego procesu tej samej wersji ze stałą odpowiedzią fixtures v2.3.3 i cache przeglądarki wyłączonym dla każdego wejścia.

## Stan produkcji przed zmianą

| Żądanie | Wynik |
|---|---|
| `/` | 200 po przekierowaniu na www. Surowy HTML ma H1. Bez JavaScript dostępne CTA sekcji i odnośniki do produktów. |
| `/docflow` | 200 po przekierowaniu na www. Odrębny tytuł, H1, canonical, Open Graph, odnośniki do aplikacji i Hosts Editor. JSON-LD SoftwareApplication, BreadcrumbList, FAQPage. |
| `/hosts-editor` | 200 po przekierowaniu na www. Odrębny tytuł, H1, canonical, Open Graph, odnośniki do GitHub i dokumentacji. JSON-LD SoftwareApplication, BreadcrumbList, FAQPage. |
| `/robots.txt` | 200, dopuszcza indeksowanie, wskazuje sitemapę na domenie apex. |
| `/sitemap.xml` | 200, dokładnie trzy wpisy. Wpis główny używa apex bez końcowego ukośnika. |
| `/social-preview.jpeg` | 200, `image/jpeg`. |
| `/p03-missing-audit` | 404, H1 i odnośnik powrotu do strony głównej. Dwie wartości robots w dokumencie, `noindex` oraz `index, follow`, oraz canonical wskazujący stronę główną. |

Wszystkie trzy metadane canonical w punkcie odniesienia używały `https://nurbyte.dev`, zgodnie z pierwotnym kontraktem OpenSpec. Domena apex przekierowywała na www także przy pobieraniu zasobów. Po tym ustaleniu użytkownik zatwierdził zmianę kanonicznego hosta na `www.nurbyte.dev`.

## Referencja interakcji

Playwright otworzył aktualny home w 320, 390, 768 i 1440 CSS px. Produkcja pokazuje intro przy pierwszym wejściu, po przejściu intro ponowne wczytanie w tej samej sesji pokazuje bezpośrednio hero. Pierwszy fokus klawiatury przypada na odnośnik pomijający nawigację. Punkty odniesienia to istniejące CTA View Projects i Learn More, mobilna nawigacja, scena oraz obecna ramka terminala. Terminal będzie statycznie gotowy do przyjęcia danych. Stan gotowości pokazuje prompt i listę poleceń, fokus korzysta z widocznego obrysu, wynik pokazuje opis i odnośniki, a błąd pozostaje w ramce i kieruje do help. Na wąskim ekranie terminal ma pozostać częścią hero po głównych CTA. Weryfikacja działania kandydata będzie oddzielna.

## Metryka wybrana przed zmianą kodu

Pięć zimnych wejść na produkcyjny home w Playwright (390 × 844, DPR 1, CPU ×4, RTT 120 ms, 200 kB/s odczytu) zwróciło LCP 1564, 1560, 1540, 1536 i 1552 ms. W każdym wejściu LCP wskazywał obraz postaci o szerokości 480 px. Przeglądarka pobierała również wariant 640 px. Skompresowany rozmiar odpowiedzi wynosił odpowiednio 29 246 i 48 364 B, razem 77 610 B na wejście. Wariant 640 px startował 10–12 ms przed wariantem 480 px, a oba żądania nakładały się czasowo. Główna metryka to całkowity `encodedBodySize` żądań obrazu LCP `home-characters-primary.webp` w mobilnym home. Kierunek prac obejmował zbadanie dodatkowego żądania z zachowaniem responsywnego rozmiaru i wysokiego priorytetu widocznego obrazu.

## Próby implementacji

- Eager loading bez jawnego `priority` oraz osobny `<picture>` nadal pobierały warianty 480/640 w Chromium MCP. Native lazy loading ograniczał liczbę requestów do jednego, ale w dopasowanej próbie opóźniał start requestu z około 629 do 1765 ms. W oknie pierwszego pomiaru obserwator LCP widział zastępczy obraz SVG. Zachowano pierwotne `priority`, `fetchPriority` i `sizes`. Zmieniono wyłącznie jakość kodowania WebP hero z 55 na 40 i dopuszczono tę wartość w istniejącej konfiguracji optymalizatora.
- Chromium 159 w Sandboxie pobierał jeden wariant 480 w obu buildach. Wstępny pomiar 30+30 pokazał 29 246 → 25 246 B na pięciu mobilnych wejściach na home, czyli −13,68%. Próba była podstawą iteracji, a końcowa regresja wymaga dokładnego drzewa i poprawionego pomiaru Event Timing oraz TBT od FCP.
- Playwright wykrył odziedziczoną regułę ukrywającą terminal na telefonie oraz kolizję klasy viewportu z Tech Inspectorem. Usunięto reguły ukrywania bohaterowego terminala i zmieniono klasę transcriptu w zakresie hero. Na drzewie `52b678138a846ddfe2c07222f32467a008725f6c` Playwright potwierdził panel na 320, 390, 768 i 1440 CSS px oraz prawidłowe działanie poleceń, touch i focus. Reviewer znalazł aktywny formularz w odpowiedzi SSR bez JavaScript. Kontrolki są wyłączone w HTML i aktywują się po hydratacji, z informacją `noscript`.

## Pierwszy sprawdzony kandydat 1.0.1, przed zatwierdzeniem www

Drzewo kodu objętego zmianą `0e2acc0f2a96697ba4bb005aeda2deea864cd9b7`, baza `44c83668d09d7d6f5e29a800396c1f4608e17123`. Zestaw poleceń obejmował `yarn lint`, `yarn typecheck`, `yarn test` (34 testy), `yarn build`, `git diff --check` oraz `openspec validate improve-site-seo-performance-terminal --strict`. Build i uruchomienie produkcyjnego Next 16.3.6 wykonano w Sandboxie z Node 24.23.0, Corepack 0.36.0 i Yarn 4.12.0. Immutable install zgłosił istniejące ostrzeżenie peer dependencies YN0086 również w bazie. Lokalny klient OpenSpec wyświetlił eksperymentalne ostrzeżenie Undici dotyczące skonfigurowanego proxy.

- Playwright wykonał interakcje terminala w 320, 390, 768 i 1440 CSS px. Zweryfikowano pięć poleceń, Enter, przyciski dotykowe, odnośnik `#about`, wielkość liter, białe znaki, pusty, wieloliniowy, nadmierny i HTML-podobny input, powtórki, czyszczenie, reset po przeładowaniu oraz brak żądań sieciowych od poleceń. Panel nie poszerzał strony przy 320 px. Tab opuścił panel, zmiana rozmiaru zachowała układ, przewijanie transkryptu pozostało lokalne, a komunikaty trafiały do `role=status`. Obrys fokusu ma 3 px, tryb wysokiego kontrastu pokazał biel i czerń w stosunku 21:1 oraz pomarańczowy fokus. Tryb zredukowanego ruchu miał statyczny wynik i zero aktywnych animacji. Intro pojawiło się w nowej sesji, jego pominięcie umożliwiło dostęp do hero, a przeładowanie w tej samej sesji pominęło intro.
- CTA pozostawały w pierwszym widoku po intro. Przy wysokości 700 CSS px y CTA wyniosło około 566 px na 320/390 oraz 650 px na 768. Przy wysokości 900 CSS px na desktopie CTA miało y około 841 px. Zrzuty [390 przed](hero-390-baseline.png), [390 po](hero-390-candidate.png), [1440 przed](hero-1440-baseline.png) i [1440 po](hero-1440-candidate.png) pokazują tę samą geometrię, kadr i zachowane kontury oraz detale obrazu. Chromium 158 pobrał oba mobilne warianty, z 77 610 do 67 294 B łącznie (−13,29%). Na desktopie pobrał wariant 1080 z 106 180 do 92 742 B (−12,66%). Oszczędność pochodzi z kodowania WebP, przy zachowanym priorytecie i zachowanym doborze wariantów.
- Na obu trasach produktowych Playwright w 390 i 1440 CSS px porównał załadowany obraz po dekodowaniu i załadowaniu fontów w trybie zredukowanego ruchu. Źródło, wariant responsywny, jakość 75, wymiary, pozycja i kadrowanie były jednakowe w obu buildach. Mobilny DocFlow użył wariantu 480 px, Hosts Editor 384 px, a oba produkty na desktopie 750 px. Strony nie miały poziomego overflow.
- Bez JavaScript trzy trasy mają H1, czytelne treści i rzeczywiste odnośniki. HTML zawiera pojedynczy canonical właściwej trasy, jej metadane społecznościowe i poprawny JSON-LD. Sitemap zawiera trzy kanoniczne wpisy, plik robots i obraz społecznościowy zwracają 200. Nieznana ścieżka zwraca 404, ma wyłącznie `noindex` oraz działające przejście na stronę główną. Terminal bez JavaScript ma wyłączone kontrolki i widoczną informację. Kliknięcie obszaru Run nie wywołało nawigacji. Bezpośrednie odpowiedzi builda z `VERCEL_ENV=production` nie mają nagłówka X-Robots-Tag. Publiczna domena apex nadal przekierowuje 308 na www dla tras i zasobów. To otwarta część punktu 2.1, związana z konfiguracją domeny wdrożenia.
- Playwright przeszedł nawigację, menu mobilne i przywrócenie fokusu, CTA hero, karuzelę i szczegóły projektu, Tech Inspector, walidację kontaktu i rzeczywisty POST z danymi syntetycznymi. Fixture SMTP dała odpowiedź 200 z `confirmationSent: true`, a UI potwierdził wysyłkę. Na trasach produktów sprawdzono sekcje, FAQ, powroty i przejścia z przycisków do aplikacji DocFlow oraz repozytorium Hosts Editor. Fixture Hosts Editor v2.3.3 zwróciła wszystkie 12 wariantów. Wszystkie 12 faktycznych publicznych adresów instalatorów osiągnęło status 200 po przekierowaniach w próbie HEAD.
- Ten sam kod zbudowano jako preview z symulowaną niedostępnością danych wydania. Playwright zweryfikował bezpośrednio na porcie aplikacji (z pominięciem proxy) X-Robots-Tag `noindex, nofollow` na trzech trasach, robots, sitemap, obrazie społecznościowym i brakującej ścieżce 404. Na Hosts Editor dotknięcie głównego CTA otworzyło sekcję pobierania z komunikatem niedostępności. Był dostępny działający odnośnik do oficjalnych releases, brak bezpośrednich instalatorów oraz brak downloadUrl i softwareVersion w JSON-LD.

## Benchmark pierwszego kandydata

Dwie serie po 30 zimnych wejść na czysty baseline i dokładnego kandydata z tą samą stałą fixture w Vercel Sandbox. Każda seria obejmuje pięć wejść na trasę i profil, z nowym kontekstem i wyłączonym cache przeglądarki. Playwright 1.65.2 / Chromium 159.0.8154.6, DPR 1. Mobilny 390 × 844, CPU ×4, RTT 120 ms, odczyt 200 kB/s. Desktop 1440 × 900, CPU ×1, RTT 20 ms, odczyt 1250 kB/s. Obserwacja ładowania trwała 7,5 s. TBT obejmuje część zadań powyżej 50 ms od FCP do końca tego okna. Pomiar interakcji używa czasu Event Timing od zdarzenia do kolejnej prezentacji, z uwzględnieniem input delay. Test potwierdził faktyczną zmianę fragmentu i wejście sekcji do viewportu. Na telefonie we wszystkich 30 próbach zarejestrowano `click` z niezerowym `interactionId`, a na desktopie `keydown` po wciśnięciu Enter. Wybrane działania to View Projects, Explore features i Download.

Pełne rekordy wejść, zasobów, long tasks i zdarzeń zachowano w [baseline-runs.jsonl.gz](baseline-runs.jsonl.gz) i [candidate-runs.jsonl.gz](candidate-runs.jsonl.gz). Lokalne wyciągi Playwright trace i Resource Timing dla hero zachowano w [baseline-mobile-home-hero.json](baseline-mobile-home-hero.json) i [candidate-mobile-home-hero.json](candidate-mobile-home-hero.json). Przy pierwszej próbie każdej grupy zebrano również pełny trace w efemerycznym Sandboxie. Lokalne [manifest bazowy](baseline-traces.txt) i [manifest kandydata](candidate-traces.txt) zapisują jego plik, rozmiar i SHA-256. Pełne archiwa ZIP kończą żywot z tymczasowym runnerem, a lokalnie pozostają wyciągi i surowe pomiary wszystkich prób.

| Profil i trasa | LCP ms | TBT ms | CLS | Transfer B | Skompresowany JS B | Interakcja ms |
|---|---:|---:|---:|---:|---:|---:|
| Mobilny `/` | 1316 → 1344 | 158 → 134 | 0 → 0 | 714 963 → 712 123 | 161 410 → 162 048 | 184 → 144 |
| Mobilny `/docflow` | 780 → 740 | 157 → 177 | 0 → 0 | 755 512 → 756 316 | 170 387 → 171 028 | 32 → 48 |
| Mobilny `/hosts-editor` | 856 → 948 | 174 → 198 | 0 → 0 | 767 531 → 768 334 | 170 387 → 171 028 | 48 → 40 |
| Desktop `/` | 816 → 784 | 15 → 21 | 0 → 0 | 1 656 945 → 1 644 667 | 161 410 → 162 048 | 144 → 160 |
| Desktop `/docflow` | 492 → 700 | 0 → 103 | 0 → 0 | 766 966 → 767 770 | 170 387 → 171 028 | 16 → 16 |
| Desktop `/hosts-editor` | 296 → 288 | 3 → 11 | 0 → 0 | 775 121 → 775 924 | 170 387 → 171 028 | 8 → 16 |

Mediana wcześniej wskazanej metryki obrazu na mobilnym home spadła z 29 246 do 25 246 B, czyli o 13,68% wobec celu 10%. W Chromium 159 ten sam widoczny wariant 480 px był jedynym requestem obrazu w obu buildach i w każdej próbie stanowił LCP. W pozostałych pomiarach pierwszej serii wszystkie grupy uzyskały wyniki w budżecie z wyjątkiem desktopowego DocFlow, gdzie LCP wzrósł o 208 ms przy tolerancji 100 ms, a TBT o 103 ms przy tolerancji 50 ms. Serie parowane w kolejności przeplatanej badają, czy to powtarzalny wynik.

W pierwszej kontroli desktopowego DocFlow każde z pięciu zestawień uruchamiano naprzemiennie bazowy build i kandydata z odwracaną kolejnością. Mediana LCP wyniosła 700 → 760 ms, a TBT 0 → 0 ms. Identyczny 750 px obraz produktu kosztował 18 516 B transferu w obu buildach. Zachowano wszystkie [10 prób kontroli parowanej](desktop-docflow-paired.jsonl.gz).

Druga kontrola zmieniła kolejność startową par i wyłączyła trace po pierwszej parze. Mediana LCP wyniosła 736 → 684 ms, TBT 0 → 10,9 ms, a Enter 16 → 16 ms. Zachowano [10 prób z drugiej kontroli](desktop-docflow-paired-reversed.jsonl.gz). Pula wszystkich 15 prób na build, obejmująca również pierwszą serię sekwencyjną, daje mediany LCP 700 → 700 ms, TBT 0 → 0 ms, CLS 0 → 0, transferu 766 966 → 767 770 B, JavaScript 170 387 → 171 028 B i interakcji 16 → 16 ms. W obu przeplatanych kontrolach i pełnej puli wszystkie mierzone wskaźniki desktopowego DocFlow mieszczą się w budżecie. Początkowe przekroczenie LCP i TBT nie powtórzyło się.

## Niezależny przegląd

Reviewer zweryfikował dokładne drzewo `0e2acc0f2a96697ba4bb005aeda2deea864cd9b7` po korekcie formularza SSR i metod benchmarku. Niezależnie przeliczył 30 + 30 podstawowych prób oraz 20 prób parowanych i sprawdził identyfikatory zdarzeń, mediany oraz odtworzenie kontroli desktopowego DocFlow. Wynik przeglądu PASS dla 4.4. SHA-256 binarnego diffu śledzonego kodu kandydata jest taki sam lokalnie i w Sandboxie: `9e40ba95478ba5d79bd09bcab3e824a6b6612bcff565008f74057f344c95938a`.

## Kandydat po zatwierdzeniu kanonicznego www

Użytkownik wskazał `https://www.nurbyte.dev` jako kanoniczny origin. Centralna stała zmieniła canonical, Open Graph, Twitter, URL w JSON-LD i sitemap. Statyczne `robots.txt` i `llms.txt` wskazują ten sam host. Zmiana zachowuje adres aplikacji DocFlow i zewnętrzne adresy instalatorów. Otwarty wcześniej warunek dotyczył pierwotnego kontraktu apex, który zastąpiła ta decyzja.

- Dokładne drzewo wersji 1.0.1 to `d8ba921c2e49c5fe89887553bdd7a64e7cff459d`. Oba buildy, production i preview, potwierdziły ten sam identyfikator w Vercel Sandbox `nurbyte-p03-www-verification` (`sbx_DqV3FztwZWEfmUcplJ8D3AVQNXMZ`). SHA-256 lokalnego i zdalnego binarnego diffu kodu `27680c25c094e7f14ebd5f59fee8807a54fca4eed03b4c47a93843b8c1681229`.
- `yarn lint`, `yarn typecheck`, `yarn test` (34/34), `git diff --check` i ścisła walidacja OpenSpec zakończyły się kodem 0. Sandbox uruchomił buildy Next 16.3.6 pod Node 24.23.0, Corepack 0.36.0 i Yarn 4.12.0. Buildy production i preview zakończyły się uruchomieniem serwerów i odpowiedziami 200. Instalacja, podobnie jak poprzednio, zgłosiła istniejące ostrzeżenie peer dependencies YN0086.
- Sprawdzenie tylko do odczytu na produkcji wykazało bezpośrednie 200 z www oraz 308 z apex do identycznej ścieżki www dla `/`, `/docflow`, `/hosts-editor`, robots, sitemapy, llms i obrazu social.
- Playwright otworzył trzy trasy z wyłączonym JavaScript. Zweryfikował odrębne tytuły i opisy, H1, pojedynczy właściwy canonical, Open Graph, Twitter, odczyt obrazów social z odpowiednią treścią i URL w JSON-LD. Sitemap zawiera trzy dokładne adresy www, a robots i llms wskazują ten host. Brakująca trasa zwraca 404, tylko `noindex` w robots meta i działający powrót. Terminal SSR blokuje Run. Odpowiedzi bezpośrednio z portu preview zawierają `X-Robots-Tag: noindex, nofollow`, także na plikach discovery i 404. Te same ścieżki w buildzie production nie zawierają nagłówka.
- Browser acceptance powtórzono na tym drzewie w 320, 390, 768 i 1440 CSS px. Playwright przeszedł intro i ponowne wejście, skip link, CTA, menu i odtworzenie fokusu, terminal i linki w wynikach, karuzelę, szczegóły projektu oraz wybór React w Tech Inspectorze. Przeszedł nieprawidłowe i prawidłowe etapy kontaktu wraz z faktycznym POST 200 do lokalnej fixture SMTP i `confirmationSent: true`. W trybie wysokiego kontrastu fokus miał obrys 3 px, a przy zredukowanym ruchu terminal nie miał aktywnych animacji.
- Główne działania produktów i odnośniki powrotne przeszły Playwright. Sprawdzono rzeczywiste przejścia do logowania DocFlow i repozytorium Hosts Editor. Fixture poprawnego wydania zwróciła 12 instalatorów. Fixture preview bez wydania zwróciła komunikat z oficjalnym odnośnikiem i zero odnośników do instalatorów. Publiczne adresy instalatorów sprawdzono w audycie tylko do odczytu, zachowanym powyżej.

## Dopasowany benchmark wersji 1.0.1 z kanonicznym www

Playwright 1.65.2 i Chromium 159.0.8154.6 powtórzyły pomiary na bazowym drzewie `4d81c1e57f24e5b81e999ca8fbd39bacc5b06788` i drzewie kandydata `d8ba921c2e49c5fe89887553bdd7a64e7cff459d`. Każda kombinacja profilu i trasy miała pięć zimnych par. Kolejność bazowego buildu i kandydata odwracano w następnej parze. Cache przeglądarki był wyłączony, oba optymalizatory obrazów rozgrzano i oba buildy używały tej samej fixture wydania. Profile, okno 7,5 s i obliczanie TBT od FCP zachowano z opisanej wyżej metodologii. Każda z 30 prób dotykowych zarejestrowała zdarzenie `click` z niezerowym `interactionId`, a każda z 30 prób klawiaturowych zdarzenie `keydown`. Test czekał na zmianę fragmentu adresu oraz wejście docelowej sekcji do viewportu.

| Profil i trasa | LCP ms | TBT ms | CLS | Transfer B | Skompresowany JS B | Interakcja ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobilny `/` | 1188 → 1140 | 72 → 57 | 0 → 0 | 714 965 → 712 127 | 161 410 → 162 048 | 112 → 88 |
| Mobilny `/docflow` | 656 → 680 | 89 → 85 | 0 → 0 | 755 514 → 756 319 | 170 387 → 171 028 | 32 → 32 |
| Mobilny `/hosts-editor` | 664 → 756 | 95 → 86 | 0 → 0 | 767 534 → 768 340 | 170 387 → 171 028 | 40 → 32 |
| Desktop `/` | 704 → 628 | 0 → 0 | 0 → 0 | 1 656 947 → 1 644 671 | 161 410 → 162 048 | 112 → 112 |
| Desktop `/docflow` | 312 → 332 | 29 → 0 | 0 → 0 | 766 968 → 767 773 | 170 387 → 171 028 | 16 → 8 |
| Desktop `/hosts-editor` | 236 → 236 | 0 → 0 | 0 → 0 | 775 124 → 775 930 | 170 387 → 171 028 | 16 → 16 |

Wszystkie grupy spełniają budżety regresji. Główna metryka obrazu LCP na mobilnym home spadła z 29 246 do 25 246 B, czyli o 13,68% przy wymaganym 10%. W każdym buildzie Chromium 159 pobrał jeden wariant obrazu o szerokości 480 px. Przeglądarka wskazała plik WebP jako LCP w czterech próbach bazowych i wszystkich pięciu próbach kandydata. W pozostałej próbie bazowej LCP był placeholder SVG tego samego elementu, a WebP przesłał tyle samo bajtów jak w innych próbach bazowych. Mediany obejmują wszystkie próby.

Lokalne dowody obejmują [30 prób bazowych](www-baseline-runs.jsonl.gz), [30 prób kandydata](www-candidate-runs.jsonl.gz), wyciągi Playwright trace i Resource Timing dla hero [przed](www-baseline-mobile-home-hero.json) i [po](www-candidate-mobile-home-hero.json), a także SHA-256 i rozmiary pełnych śladów z pierwszej pary każdej grupy [przed](www-baseline-traces.txt) i [po](www-candidate-traces.txt). Pełne archiwa z trace były przechowywane w tymczasowym Sandboxie.

Niezależny przegląd dokładnego drzewa `d8ba921c2e49c5fe89887553bdd7a64e7cff459d` zakończył się wynikiem PASS. Reviewer potwierdził zgodność binarnego diffu z runnerem, poprawność zakresu zmian SEO i runtime, zgodność median i sześć budżetów po ponownym przeliczeniu wszystkich rekordów, fragmenty akcji i identyfikatory zdarzeń oraz sześć wpisów w każdym manifeście trace. Potwierdził też pojedynczy bazowy LCP z placeholderem SVG oraz spadek transferu WebP o 13,68%.
