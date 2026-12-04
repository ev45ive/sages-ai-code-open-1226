# Ulubione produkty

Status: szkic (fabryka `ulubione-f1`, tryb szkic, 2026-12-04). Wymaga akceptacji kryteriów i odpowiedzi na pytania z [ulubione-otwarte-pytania.md](ulubione-otwarte-pytania.md).  
Źródła: brief właściciela produktu (przebieg `ulubione-f1`, 2026-12-04); stan kodu: [ProductCard.tsx](../../components/products/ProductCard.tsx), [products/[slug]/page.tsx](../../app/(shop)/products/[slug]/page.tsx), [account/layout.tsx](../../app/(shop)/account/layout.tsx), [account/orders/page.tsx](../../app/(shop)/account/orders/page.tsx), [proxy.ts](../../proxy.ts), [login/page.tsx](../../app/(auth)/login/page.tsx), [schema.prisma](../../prisma/schema.prisma).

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

### Stan obecny (fakty)

- Brak funkcji ulubionych w kodzie i w modelu danych ([schema.prisma](../../prisma/schema.prisma)).
- Karta produktu występuje na `/` i `/products` ([page.tsx](../../app/(shop)/page.tsx), [products/page.tsx](../../app/(shop)/products/page.tsx)).
- Trasy `/account/*` są chronione: brak sesji → przekierowanie na `/login?next=<ścieżka>` ([proxy.ts](../../proxy.ts)). Po zalogowaniu formularz przechodzi na adres z `next` ([login/page.tsx](../../app/(auth)/login/page.tsx)).
- Menu konta zawiera: „Profil”, „Historia zamówień”, „Program lojalnościowy” ([account/layout.tsx](../../app/(shop)/account/layout.tsx)).
- Rejestracja nie loguje automatycznie; sesję tworzy tylko logowanie ([api/auth/login/route.ts](../../app/api/auth/login/route.ts)).

## Teksty UI

| Miejsce | Tekst |
|---|---|
| Serce, produkt spoza ulubionych (dostępna nazwa przycisku) | „Dodaj do ulubionych” |
| Serce, produkt w ulubionych (dostępna nazwa przycisku) | „Usuń z ulubionych” |
| Nagłówek strony listy | „Ulubione” |
| Pusty stan listy | „Nie masz jeszcze ulubionych produktów.” i link „Przejdź do sklepu →” do `/products` |
| Przycisk usuwania na liście | „Usuń z ulubionych” |

Stan serca jest rozpoznawalny dla czytników ekranu i testów: przycisk przełączający z `aria-pressed="true"` dla produktu w ulubionych i `"false"` poza nimi. Teksty wzorowane na pustym stanie historii zamówień ([account/orders/page.tsx](../../app/(shop)/account/orders/page.tsx)).

## Scenariusze i reguły

### Zasady

1. **U1. Ulubione należą do konta** (faza 1). Zapisane ulubione widzi tylko ich właściciel, na każdym urządzeniu po zalogowaniu.
2. **U2. Bez duplikatów.** Produkt jest w ulubionych najwyżej raz. Ponowne dodanie produktu już obecnego nie tworzy drugiej pozycji.
3. **U3. Jeden stan wszędzie.** Serce na karcie produktu, serce na stronie produktu i lista `/account/favorites` pokazują ten sam zapisany stan; po przeładowaniu strony stan serca odpowiada zapisanym ulubionym.
4. **U4. Zapis tylko z sesją** (faza 1). Dodanie lub usunięcie ulubionego bez ważnej sesji jest odrzucane po stronie serwera i nic nie zapisuje.
5. **U5. Limit liczby ulubionych:** nierozstrzygnięty, zob. [P5](ulubione-otwarte-pytania.md#p5-limit-liczby-ulubionych). Do decyzji brak limitu nie jest wymaganiem.

### Faza 1: zalogowany użytkownik

1. Na karcie produktu (`/`, `/products`) i na stronie produktu (`/products/<slug>`) jest przycisk serca.
2. Kliknięcie serca produktu spoza ulubionych dodaje go do ulubionych; serce zmienia stan na aktywne.
3. Kliknięcie aktywnego serca usuwa produkt z ulubionych; serce wraca do stanu nieaktywnego.
4. `/account/favorites` pokazuje listę ulubionych. Każda pozycja ma nazwę produktu z linkiem do `/products/<slug>` i przycisk „Usuń z ulubionych”. Pozostała zawartość pozycji: [P2](ulubione-otwarte-pytania.md#p2-zawartość-pozycji-na-liście-ulubionych). Kolejność: [P3](ulubione-otwarte-pytania.md#p3-kolejność-listy-ulubionych).
5. Pusta lista pokazuje pusty stan (tabela „Teksty UI”).
6. Usunięcie z listy: pozycja znika, a serce tego produktu na karcie i stronie produktu jest nieaktywne. Potwierdzenie: [P4](ulubione-otwarte-pytania.md#p4-potwierdzenie-usunięcia-z-listy).
7. Dostępność serca dla produktu niedostępnego (stan 0): [P6](ulubione-otwarte-pytania.md#p6-ulubione-dla-produktu-niedostępnego).
8. Wejście na listę z menu konta: [P7](ulubione-otwarte-pytania.md#p7-wejście-na-listę-ulubionych).

### Faza 1: gość

1. Gość widzi serce w stanie nieaktywnym na karcie i stronie produktu.
2. Kliknięcie serca przez gościa przekierowuje na `/login?next=<bieżąca ścieżka>`; nic nie jest zapisywane. Po zalogowaniu użytkownik wraca na tę ścieżkę (istniejące zachowanie logowania).
3. Czy produkt kliknięty przed logowaniem trafia do ulubionych po zalogowaniu: [P1](ulubione-otwarte-pytania.md#p1-dodanie-produktu-po-logowaniu-wymuszonym-sercem).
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

Dane przykładowe: konto z seeda `test@shopeasy.pl` (Jan Testowy); produkty A i B to dowolne dwa różne produkty z katalogu ze stanem > 0 (np. pierwsze dwie karty na `/products`). Konto B w K11 to dodatkowe konto utworzone w teście.

### Faza 1

| ID | Warunek | Działanie | Oczekiwany wynik | Reguła | Zależy od |
|---|---|---|---|---|---|
| K1 | Zalogowany, produkt A nie jest w ulubionych | Na `/products` klika serce na karcie A | Serce A ma `aria-pressed="true"` i nazwę „Usuń z ulubionych”; A jest zapisany w ulubionych konta | F1 zalogowany 1–2 | — |
| K2 | Zalogowany, produkt A nie jest w ulubionych | Na `/products/<slug A>` klika serce | Serce ma `aria-pressed="true"` i nazwę „Usuń z ulubionych”; A jest zapisany w ulubionych konta | F1 zalogowany 1–2 | — |
| K3 | Zalogowany, A jest w ulubionych | Klika aktywne serce A na karcie (`/products`), a w drugim przypadku na `/products/<slug A>` | Serce ma `aria-pressed="false"` i nazwę „Dodaj do ulubionych”; A nie ma w ulubionych konta | F1 zalogowany 3 | — |
| K4 | Zalogowany; dodał A sercem na karcie, B nie jest w ulubionych | Przeładowuje `/products`, potem otwiera `/products/<slug A>` i `/products/<slug B>` | Po przeładowaniu serce A aktywne, B nieaktywne; na stronie A serce aktywne, na stronie B nieaktywne. Analogicznie po usunięciu A: po przeładowaniu serce A nieaktywne | U3 | — |
| K5 | Zalogowany, w ulubionych są A i B | Otwiera `/account/favorites` | Nagłówek „Ulubione”; dokładnie 2 pozycje: nazwy A i B, każda z linkiem do `/products/<slug>` i przyciskiem „Usuń z ulubionych” | F1 zalogowany 4 | — |
| K6 | Zalogowany, brak ulubionych | Otwiera `/account/favorites` | Widzi „Nie masz jeszcze ulubionych produktów.” i link „Przejdź do sklepu →” prowadzący do `/products`; brak pozycji listy | F1 zalogowany 5 | — |
| K7 | Zalogowany, w ulubionych są A i B | Na `/account/favorites` klika „Usuń z ulubionych” przy A | A znika z listy, B zostaje; po przeładowaniu A nie wraca; serce A na `/products/<slug A>` ma `aria-pressed="false"`. Usunięcie ostatniej pozycji pokazuje pusty stan z K6 | F1 zalogowany 6 | P4 |
| K8 | Gość na `/products` | Klika serce na karcie A; w drugim przypadku na `/products/<slug A>` | Przekierowanie na `/login?next=%2Fproducts` (odpowiednio `/login?next=%2Fproducts%2F<slug A>`); żaden ulubiony nie jest zapisany. Po zalogowaniu jako `test@shopeasy.pl` użytkownik jest na stronie, z której kliknął | F1 gość 2 | — |
| K9 | Gość | Otwiera `/account/favorites` | Przekierowanie na `/login?next=%2Faccount%2Ffavorites`; po zalogowaniu widzi listę ulubionych | F1 gość 4 | — |
| K10 | Brak sesji (lub sesja wygasła) | Wywołuje po stronie serwera dodanie i usunięcie ulubionego A | Operacja odrzucona; ulubione żadnego konta się nie zmieniają | U4 | — |
| K11 | Konto `test@shopeasy.pl` ma w ulubionych A; konto B nie ma ulubionych | Konto B otwiera `/account/favorites` i `/products/<slug A>` | Konto B widzi pusty stan z K6, serce A nieaktywne | U1 | — |
| K12 | Zalogowany, A jest w ulubionych | Dodanie A wykonane ponownie (np. drugie dodanie po stronie serwera albo z drugiej karty przeglądarki z nieodświeżonym sercem) | Na `/account/favorites` A występuje dokładnie raz; brak komunikatu o błędzie | U2 | — |
| K13 | Zalogowany; dodał najpierw A, potem B | Otwiera `/account/favorites` | Kolejność pozycji zgodna z decyzją P3 (rekomendacja: B przed A, najnowsze na górze) | F1 zalogowany 4 | P3 |
| K14 | Zalogowany, A w ulubionych | Otwiera `/account/favorites` | Pozycja A zawiera elementy wybrane w P2 (rekomendacja: zdjęcie, cena w formacie sklepu, informacja „Niedostępny” przy stanie 0) | F1 zalogowany 4 | P2 |
| K15 | Zalogowany, produkt C ma stan 0 | Otwiera `/products` i `/products/<slug C>` | Zachowanie serca C zgodne z P6 (rekomendacja: serce dostępne, dodanie i usunięcie działa jak w K1–K3) | F1 zalogowany 7 | P6 |
| K16 | Zalogowany | Otwiera `/account/profile` | Wejście na listę zgodne z P7 (rekomendacja: w menu konta pozycja „Ulubione” prowadząca do `/account/favorites`) | F1 zalogowany 8 | P7 |
| K17 | Gość kliknął serce A na `/products/<slug A>` i został przekierowany na logowanie | Loguje się jako `test@shopeasy.pl` | Stan ulubionych zgodny z P1 (rekomendacja: A nie jest dodany automatycznie; serce A nieaktywne) | F1 gość 3 | P1 |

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

- Pytania, opcje i rekomendacje: [ulubione-otwarte-pytania.md](ulubione-otwarte-pytania.md). Kryteria zależne: K7 (P4), K13 (P3), K14 (P2), K15 (P6), K16 (P7), K17 (P1), K23 (P8), K24 (P9), K25 (P10). P5 nie blokuje żadnego kryterium.
- Powiązanie z koszykiem: scalanie w fazie 2 jest analogiczne do łączenia koszyka gościa ([koszyk-specyfikacja.md](koszyk-specyfikacja.md), K2, K4), ale ulubione nie mają ilości ani limitu 5.
- Rejestracja nie loguje, więc scalanie (faza 2) następuje przy logowaniu, nie przy rejestracji.
- Realizacja (model danych, mechanizm zapisu w przeglądarce, akcje serwera): przyszły dokument `ulubione-technical-design.md`.
