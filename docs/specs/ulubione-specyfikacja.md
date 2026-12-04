# Ulubione produkty

Status: faza 1 uzgodniona (bramka specyfikacji, 2026-12-04; decyzje P1–P7 w [ulubione-otwarte-pytania.md](ulubione-otwarte-pytania.md)); faza 2 szkic (fabryka `ulubione-f1`, tryb szkic), wymaga odpowiedzi na P8–P10.  
Źródła: brief właściciela produktu (przebieg `ulubione-f1`, 2026-12-04); decyzje człowieka z bramki specyfikacji (2026-12-04); stan kodu: [ProductCard.tsx](../../components/products/ProductCard.tsx), [products/[slug]/page.tsx](../../app/(shop)/products/[slug]/page.tsx), [account/layout.tsx](../../app/(shop)/account/layout.tsx), [account/orders/page.tsx](../../app/(shop)/account/orders/page.tsx), [proxy.ts](../../proxy.ts), [login/page.tsx](../../app/(auth)/login/page.tsx), [format.ts](../../lib/format.ts), [schema.prisma](../../prisma/schema.prisma).

Dokument opisuje stan docelowy. Nie podaje, czy kryteria są spełnione.

## Cel i zakres

Klient zaznacza produkty, które go interesują, i wraca do nich później z jednej listy.

- Aktorzy: gość (niezalogowany), zalogowany użytkownik.
- Faza 1: ulubione tylko dla zalogowanego użytkownika; przycisk serca na karcie produktu i na stronie produktu; lista na `/account/favorites` z pustym stanem i usuwaniem; gość klikający serce trafia do logowania.
- Faza 2: gość też dodaje ulubione (zapis w przeglądarce); po zalogowaniu ulubione gościa są scalane z kontem bez duplikatów.

### Poza zakresem

- Udostępnianie listy ulubionych innym osobom, wiele list, notatki do pozycji.
- Powiadomienia o zmianie ceny lub dostępności ulubionego produktu.
- Licznik ulubionych w nagłówku sklepu.
- Komunikat typu toast po dodaniu lub usunięciu z ulubionych (jedyną wymaganą informacją zwrotną jest stan serca). Propozycja, do potwierdzenia przy akceptacji.
- Ulubione warianty produktu (`ProductVariant`); ulubione dotyczą produktu jako całości.
- Faza 1: jakikolwiek zapis ulubionych gościa.
- Faza 1: przycisk „Dodaj do koszyka” na liście ulubionych (decyzja P2).
- Faza 1: link do ulubionych w nagłówku sklepu (decyzja P7).

### Stan obecny (fakty)

- Brak funkcji ulubionych w kodzie i w modelu danych ([schema.prisma](../../prisma/schema.prisma)).
- Karta produktu występuje na `/` i `/products` ([page.tsx](../../app/(shop)/page.tsx), [products/page.tsx](../../app/(shop)/products/page.tsx)). Pokazuje zdjęcie, cenę w formacie sklepu (`formatPrice`, np. „129,99 zł”, [format.ts](../../lib/format.ts)) i „Niedostępny” przy stanie 0 ([ProductCard.tsx](../../components/products/ProductCard.tsx)).
- Trasy `/account/*` są chronione: brak sesji → przekierowanie na `/login?next=<ścieżka>` ([proxy.ts](../../proxy.ts)). Po zalogowaniu formularz przechodzi na adres z `next` ([login/page.tsx](../../app/(auth)/login/page.tsx)).
- Menu konta zawiera: „Profil”, „Historia zamówień”, „Program lojalnościowy” ([account/layout.tsx](../../app/(shop)/account/layout.tsx)).
- Rejestracja nie loguje automatycznie; sesję tworzy tylko logowanie ([api/auth/login/route.ts](../../app/api/auth/login/route.ts)).

## Teksty UI

| Miejsce | Tekst |
|---|---|
| Serce, produkt spoza ulubionych (dostępna nazwa przycisku) | „Dodaj do ulubionych” |
| Serce, produkt w ulubionych (dostępna nazwa przycisku) | „Usuń z ulubionych” |
| Nagłówek strony listy | „Ulubione” |
| Pozycja menu konta prowadząca do `/account/favorites` | „Ulubione” |
| Pusty stan listy | „Nie masz jeszcze ulubionych produktów.” i link „Przejdź do sklepu →” do `/products` |
| Przycisk usuwania na liście | „Usuń z ulubionych” |
| Pozycja listy, produkt ze stanem 0 | „Niedostępny” |

Stan serca jest rozpoznawalny dla czytników ekranu i testów: przycisk przełączający z `aria-pressed="true"` dla produktu w ulubionych i `"false"` poza nimi. Teksty wzorowane na pustym stanie historii zamówień ([account/orders/page.tsx](../../app/(shop)/account/orders/page.tsx)) i karcie produktu ([ProductCard.tsx](../../components/products/ProductCard.tsx)).

## Scenariusze i reguły

### Zasady

1. **U1. Ulubione należą do konta** (faza 1). Zapisane ulubione widzi tylko ich właściciel, na każdym urządzeniu po zalogowaniu.
2. **U2. Bez duplikatów.** Produkt jest w ulubionych najwyżej raz. Ponowne dodanie produktu już obecnego nie tworzy drugiej pozycji.
3. **U3. Jeden stan wszędzie.** Serce na karcie produktu, serce na stronie produktu i lista `/account/favorites` pokazują ten sam zapisany stan; po przeładowaniu strony stan serca odpowiada zapisanym ulubionym.
4. **U4. Zapis tylko z sesją** (faza 1). Dodanie lub usunięcie ulubionego bez ważnej sesji jest odrzucane po stronie serwera i nic nie zapisuje.
5. **U5. Brak limitu liczby ulubionych** (decyzja [P5](ulubione-otwarte-pytania.md#p5-limit-liczby-ulubionych), 2026-12-04). Dodanie kolejnego produktu nie jest blokowane liczbą już zapisanych ulubionych.

### Faza 1: zalogowany użytkownik

1. Na karcie produktu (`/`, `/products`) i na stronie produktu (`/products/<slug>`) jest przycisk serca.
2. Kliknięcie serca produktu spoza ulubionych dodaje go do ulubionych; serce zmienia stan na aktywne.
3. Kliknięcie aktywnego serca usuwa produkt z ulubionych; serce wraca do stanu nieaktywnego.
4. `/account/favorites` pokazuje listę ulubionych. Każda pozycja ma: zdjęcie produktu, nazwę produktu z linkiem do `/products/<slug>`, cenę w formacie sklepu (jak na karcie produktu, np. „129,99 zł”), oznaczenie „Niedostępny” przy stanie 0 i przycisk „Usuń z ulubionych”. Pozycja nie ma przycisku „Dodaj do koszyka” (decyzja [P2](ulubione-otwarte-pytania.md#p2-zawartość-pozycji-na-liście-ulubionych)). Kolejność: najnowsze dodane na górze (decyzja [P3](ulubione-otwarte-pytania.md#p3-kolejność-listy-ulubionych)).
5. Pusta lista pokazuje pusty stan (tabela „Teksty UI”).
6. Usunięcie z listy następuje od razu po kliknięciu „Usuń z ulubionych”, bez okna potwierdzenia i bez możliwości cofnięcia (decyzja [P4](ulubione-otwarte-pytania.md#p4-potwierdzenie-usunięcia-z-listy)). Pozycja znika, a serce tego produktu na karcie i stronie produktu jest nieaktywne.
7. Serce jest dostępne także dla produktu niedostępnego (stan 0); dodanie i usunięcie działa jak dla produktu dostępnego (decyzja [P6](ulubione-otwarte-pytania.md#p6-ulubione-dla-produktu-niedostępnego)).
8. Menu konta ma pozycję „Ulubione” prowadzącą do `/account/favorites`, obok istniejących pozycji (decyzja [P7](ulubione-otwarte-pytania.md#p7-wejście-na-listę-ulubionych)).

### Faza 1: gość

1. Gość widzi serce w stanie nieaktywnym na karcie i stronie produktu.
2. Kliknięcie serca przez gościa przekierowuje na `/login?next=<bieżąca ścieżka>`; nic nie jest zapisywane. Po zalogowaniu użytkownik wraca na tę ścieżkę (istniejące zachowanie logowania).
3. Produkt kliknięty przez gościa przed logowaniem nie jest dodawany do ulubionych po zalogowaniu; użytkownik dodaje go, klikając serce ponownie (decyzja [P1](ulubione-otwarte-pytania.md#p1-dodanie-produktu-po-logowaniu-wymuszonym-sercem)).
4. Gość wchodzący na `/account/favorites` jest przekierowany na `/login?next=%2Faccount%2Ffavorites`.

### Faza 2: gość i scalanie

1. Gość dodaje i usuwa ulubione sercem jak zalogowany użytkownik, bez przekierowania na logowanie. Ulubione gościa są zapisane w przeglądarce i nie są widoczne na innym urządzeniu.
2. Po przeładowaniu strony serce gościa odpowiada ulubionym zapisanym w przeglądarce.
3. Gdzie gość widzi listę swoich ulubionych: [P9](ulubione-otwarte-pytania.md#p9-lista-ulubionych-gościa).
4. Po zalogowaniu ulubione gościa są dodawane do ulubionych konta. Produkt obecny w obu miejscach występuje na koncie raz (U2). Ulubione konta, których nie było u gościa, zostają.
5. Co dzieje się z ulubionymi w przeglądarce po scaleniu i po wylogowaniu: [P8](ulubione-otwarte-pytania.md#p8-ulubione-w-przeglądarce-po-scaleniu-i-wylogowaniu).
6. Produkt z ulubionych gościa, którego nie ma już w katalogu: [P10](ulubione-otwarte-pytania.md#p10-scalanie-produktu-usuniętego-z-katalogu).

W fazie 2 reguła „Faza 1: gość”, pkt 2 przestaje obowiązywać (zastępuje ją pkt 1 powyżej), a U4 dotyczy tylko zapisu na koncie.

## Kryteria akceptacji

Dane przykładowe: konto z seeda `test@shopeasy.pl` (Jan Testowy); produkty A i B to dowolne dwa różne produkty z katalogu ze stanem > 0 (np. pierwsze dwie karty na `/products`); produkt C to produkt ze stanem 0 (z seeda albo ustawiony w teście). Konto B w K11 to dodatkowe konto utworzone w teście.

### Faza 1

| ID | Warunek | Działanie | Oczekiwany wynik | Reguła | Zależy od |
|---|---|---|---|---|---|
| K1 | Zalogowany, produkt A nie jest w ulubionych | Na `/products` klika serce na karcie A | Serce A ma `aria-pressed="true"` i nazwę „Usuń z ulubionych”; A jest zapisany w ulubionych konta | F1 zalogowany 1–2 | — |
| K2 | Zalogowany, produkt A nie jest w ulubionych | Na `/products/<slug A>` klika serce | Serce ma `aria-pressed="true"` i nazwę „Usuń z ulubionych”; A jest zapisany w ulubionych konta | F1 zalogowany 1–2 | — |
| K3 | Zalogowany, A jest w ulubionych | Klika aktywne serce A na karcie (`/products`), a w drugim przypadku na `/products/<slug A>` | Serce ma `aria-pressed="false"` i nazwę „Dodaj do ulubionych”; A nie ma w ulubionych konta | F1 zalogowany 3 | — |
| K4 | Zalogowany; dodał A sercem na karcie, B nie jest w ulubionych | Przeładowuje `/products`, potem otwiera `/products/<slug A>` i `/products/<slug B>` | Po przeładowaniu serce A aktywne, B nieaktywne; na stronie A serce aktywne, na stronie B nieaktywne. Analogicznie po usunięciu A: po przeładowaniu serce A nieaktywne | U3 | — |
| K5 | Zalogowany, w ulubionych są A i B | Otwiera `/account/favorites` | Nagłówek „Ulubione”; dokładnie 2 pozycje: nazwy A i B, każda z linkiem do `/products/<slug>` i przyciskiem „Usuń z ulubionych” | F1 zalogowany 4 | — |
| K6 | Zalogowany, brak ulubionych | Otwiera `/account/favorites` | Widzi „Nie masz jeszcze ulubionych produktów.” i link „Przejdź do sklepu →” prowadzący do `/products`; brak pozycji listy | F1 zalogowany 5 | — |
| K7 | Zalogowany, w ulubionych są A i B | Na `/account/favorites` klika „Usuń z ulubionych” przy A | A znika z listy od razu, bez okna potwierdzenia (brak `role="dialog"`/`alertdialog`) i bez opcji „Cofnij”; B zostaje; po przeładowaniu A nie wraca; serce A na `/products/<slug A>` ma `aria-pressed="false"`. Usunięcie ostatniej pozycji (B) pokazuje pusty stan z K6 | F1 zalogowany 6 | — |
| K8 | Gość na `/products` | Klika serce na karcie A; w drugim przypadku na `/products/<slug A>` | Przekierowanie na `/login?next=%2Fproducts` (odpowiednio `/login?next=%2Fproducts%2F<slug A>`); żaden ulubiony nie jest zapisany. Po zalogowaniu jako `test@shopeasy.pl` użytkownik jest na stronie, z której kliknął | F1 gość 2 | — |
| K9 | Gość | Otwiera `/account/favorites` | Przekierowanie na `/login?next=%2Faccount%2Ffavorites`; po zalogowaniu widzi listę ulubionych | F1 gość 4 | — |
| K10 | Brak sesji (lub sesja wygasła) | Wywołuje po stronie serwera dodanie i usunięcie ulubionego A | Operacja odrzucona; ulubione żadnego konta się nie zmieniają | U4 | — |
| K11 | Konto `test@shopeasy.pl` ma w ulubionych A; konto B nie ma ulubionych | Konto B otwiera `/account/favorites` i `/products/<slug A>` | Konto B widzi pusty stan z K6, serce A nieaktywne | U1 | — |
| K12 | Zalogowany, A jest w ulubionych | Dodanie A wykonane ponownie (np. drugie dodanie po stronie serwera albo z drugiej karty przeglądarki z nieodświeżonym sercem) | Na `/account/favorites` A występuje dokładnie raz; brak komunikatu o błędzie | U2 | — |
| K13 | Zalogowany, brak ulubionych; dodaje sercem najpierw A, potem B | Otwiera `/account/favorites` | Pierwsza pozycja to B, druga A (najnowsze dodane na górze) | F1 zalogowany 4 | — |
| K14 | Zalogowany, w ulubionych są A (stan > 0) i C (stan 0) | Otwiera `/account/favorites` | Pozycja A ma zdjęcie produktu (alt = nazwa A), nazwę z linkiem do `/products/<slug A>`, cenę A w formacie sklepu taką jak na karcie A (np. „129,99 zł”) i przycisk „Usuń z ulubionych”; nie ma „Niedostępny”. Pozycja C zawiera „Niedostępny”. Żadna pozycja nie ma przycisku „Dodaj do koszyka” | F1 zalogowany 4 | — |
| K15 | Zalogowany, produkt C ma stan 0 i nie jest w ulubionych | Na `/products` klika serce C, przeładowuje; potem na `/products/<slug C>` klika aktywne serce | Serce C jest widoczne i klikalne na karcie i stronie produktu; po pierwszym kliknięciu `aria-pressed="true"`, nazwa „Usuń z ulubionych” i C jest w ulubionych konta (także po przeładowaniu); po drugim `aria-pressed="false"` i C nie ma w ulubionych | F1 zalogowany 7 | — |
| K16 | Zalogowany | Otwiera `/account/profile`, klika w menu konta „Ulubione” | Menu konta zawiera link „Ulubione” obok „Profil”, „Historia zamówień”, „Program lojalnościowy”; kliknięcie prowadzi do `/account/favorites` z nagłówkiem „Ulubione” | F1 zalogowany 8 | — |
| K17 | Gość kliknął serce A na `/products/<slug A>` i został przekierowany na logowanie | Loguje się jako `test@shopeasy.pl` (konto bez A w ulubionych) | Użytkownik jest na `/products/<slug A>`; serce A ma `aria-pressed="false"`; na `/account/favorites` brak A (A nie został dodany automatycznie) | F1 gość 3 | — |

### Faza 2

| ID | Warunek | Działanie | Oczekiwany wynik | Reguła | Zależy od |
|---|---|---|---|---|---|
| K18 | Gość, A nie jest w ulubionych | Klika serce A na `/products`, a w drugim przypadku na `/products/<slug A>` | Brak przekierowania na logowanie; serce A ma `aria-pressed="true"` i nazwę „Usuń z ulubionych”; po przeładowaniu stan zachowany; stan serca A jest taki sam na karcie i stronie produktu | F2 1–2 | — |
| K19 | Gość, A jest w ulubionych gościa | Klika aktywne serce A, przeładowuje stronę | Serce A ma `aria-pressed="false"`; po przeładowaniu nadal nieaktywne | F2 1–2 | — |
| K20 | Gość ma A w ulubionych w przeglądarce | Otwiera nowy kontekst przeglądarki (inne urządzenie) jako gość | Serce A nieaktywne | F2 1 | — |
| K21 | Gość ma w ulubionych A i B; konto `test@shopeasy.pl` ma w ulubionych B i C | Loguje się jako `test@shopeasy.pl`, otwiera `/account/favorites` | Lista zawiera dokładnie A, B i C; B występuje raz; brak komunikatu | F2 4, U2 | — |
| K22 | Gość ma A w ulubionych | Loguje się, otwiera `/account/favorites`, wylogowuje się, ponownie loguje | A występuje na liście dokładnie raz po każdym zalogowaniu (ponowne scalenie nie tworzy duplikatów) | F2 4, U2 | — |
| K23 | Gość ma A w ulubionych; scalenie się odbyło; konto ma też C | Wylogowuje się i jako gość otwiera `/products` | Stan serc A i C zgodny z P8 (rekomendacja: wszystkie serca nieaktywne; ulubione w przeglądarce wyczyszczone po scaleniu, ulubione konta nie są kopiowane do przeglądarki) | F2 5 | P8 |
| K24 | Gość | Otwiera miejsce listy ulubionych gościa | Zachowanie zgodne z P9 (rekomendacja: brak listy dla gościa; `/account/favorites` przekierowuje na logowanie jak w K9) | F2 3 | P9 |
| K25 | Gość ma w przeglądarce ulubiony produkt, którego nie ma już w katalogu, oraz A | Loguje się, otwiera `/account/favorites` | Wynik zgodny z P10 (rekomendacja: nieistniejący produkt pominięty bez komunikatu, A scalony) | F2 6 | P10 |

## Zależności i kwestie otwarte

- Pytania, opcje i rekomendacje: [ulubione-otwarte-pytania.md](ulubione-otwarte-pytania.md). P1–P7 rozstrzygnięte 2026-12-04; kryteria fazy 1 nie zależą od otwartych pytań. Otwarte (faza 2): K23 (P8), K24 (P9), K25 (P10).
- Powiązanie z koszykiem: scalanie w fazie 2 jest analogiczne do łączenia koszyka gościa ([koszyk-specyfikacja.md](koszyk-specyfikacja.md), K2, K4), ale ulubione nie mają ilości ani limitu (U5).
- Rejestracja nie loguje, więc scalanie (faza 2) następuje przy logowaniu, nie przy rejestracji.
- Realizacja (model danych, mechanizm zapisu w przeglądarce, akcje serwera): przyszły dokument `ulubione-technical-design.md`.
