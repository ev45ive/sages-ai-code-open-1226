# Otwarte pytania: ulubione produkty

Specyfikacja: [ulubione-specyfikacja.md](ulubione-specyfikacja.md). Źródło pytań: brief przebiegu `ulubione-f1` (2026-12-04) i przegląd kodu. Rekomendacje otwartych pytań są propozycjami, nie decyzjami. P1–P7 rozstrzygnął człowiek na bramce specyfikacji 2026-12-04 (akceptacja w sesji orchestratora: przyjęte rekomendacje).

| ID | Pytanie | Faza | Dotyczy | Status |
|---|---|---|---|---|
| P1 | Czy produkt kliknięty przez gościa trafia do ulubionych po zalogowaniu? | 1 | K17 | rozstrzygnięte 2026-12-04 (A) |
| P2 | Co zawiera pozycja listy ulubionych? | 1 | K14 | rozstrzygnięte 2026-12-04 (A) |
| P3 | Kolejność listy ulubionych | 1 | K13 | rozstrzygnięte 2026-12-04 (A) |
| P4 | Potwierdzenie usunięcia z listy | 1 | K7 | rozstrzygnięte 2026-12-04 (A) |
| P5 | Limit liczby ulubionych | 1, 2 | U5 | rozstrzygnięte 2026-12-04 (A) |
| P6 | Ulubione dla produktu niedostępnego | 1 | K15 | rozstrzygnięte 2026-12-04 (A) |
| P7 | Wejście na listę ulubionych | 1 | K16 | rozstrzygnięte 2026-12-04 (A) |
| P8 | Ulubione w przeglądarce po scaleniu i wylogowaniu | 2 | K23 | otwarte |
| P9 | Lista ulubionych gościa | 2 | K24 | otwarte |
| P10 | Scalanie produktu usuniętego z katalogu | 2 | K25 | otwarte |

## P1: Dodanie produktu po logowaniu wymuszonym sercem

- Status: rozstrzygnięte (2026-12-04)
- Kontekst i źródło: brief mówi tylko, że gość klikający serce „trafia do logowania”. Logowanie wraca na adres z `next` ([login/page.tsx](../../app/(auth)/login/page.tsx)), ale nie wiadomo, czy kliknięty produkt ma zostać dodany.
- Opcje i konsekwencje:
  - A. Tylko powrót na stronę, bez dodawania. Najprostsze; użytkownik klika serce drugi raz.
  - B. Automatyczne dodanie klikniętego produktu po zalogowaniu. Wygodniejsze; wymaga przeniesienia informacji o produkcie przez logowanie (np. parametr w adresie) i obsługi nieudanego logowania; częściowo dubluje fazę 2.
- Rekomendacja: A (faza 2 i tak wprowadza zapis gościa i scalanie).
- Wpływ na pracę: dotyczy K17 (już nie blokuje).
- Odpowiedź i data: A, 2026-12-04 (bramka specyfikacji, przyjęta rekomendacja). Serce kliknięte przez gościa przed logowaniem nie dodaje produktu automatycznie. Przeniesione do specyfikacji: „Faza 1: gość” pkt 3, K17.

## P2: Zawartość pozycji na liście ulubionych

- Status: rozstrzygnięte (2026-12-04)
- Kontekst i źródło: brief nie określa wyglądu listy. Pewne minimum (nazwa z linkiem, „Usuń z ulubionych”) jest w K5.
- Opcje i konsekwencje:
  - A. Zdjęcie, nazwa z linkiem, cena, oznaczenie „Niedostępny” przy stanie 0, przycisk usuwania.
  - B. Jak A plus przycisk „Dodaj do koszyka”. Wiąże listę z regułami koszyka (limit 5 produktów, limit ilości, komunikaty z [koszyk-specyfikacja.md](koszyk-specyfikacja.md)); więcej kryteriów i testów.
  - C. Tylko minimum z K5.
- Rekomendacja: A; „Dodaj do koszyka” w kolejnej fazie.
- Wpływ na pracę: dotyczy K14 (już nie blokuje).
- Odpowiedź i data: A, 2026-12-04 (bramka specyfikacji, przyjęta rekomendacja). Pozycja: zdjęcie, nazwa z linkiem, cena w formacie sklepu, „Niedostępny” przy stanie 0, przycisk usuwania; bez przycisku koszyka. Przeniesione do specyfikacji: „Faza 1: zalogowany użytkownik” pkt 4, „Poza zakresem”, K14.

## P3: Kolejność listy ulubionych

- Status: rozstrzygnięte (2026-12-04)
- Kontekst i źródło: brief nie określa kolejności; test listy z wieloma pozycjami musi ją znać.
- Opcje i konsekwencje:
  - A. Najnowsze dodane na górze. Wymaga zapamiętania momentu dodania.
  - B. Alfabetycznie po nazwie produktu.
- Rekomendacja: A.
- Wpływ na pracę: dotyczy K13 (już nie blokuje).
- Odpowiedź i data: A, 2026-12-04 (bramka specyfikacji, przyjęta rekomendacja). Najnowsze dodane na górze. Przeniesione do specyfikacji: „Faza 1: zalogowany użytkownik” pkt 4, K13.

## P4: Potwierdzenie usunięcia z listy

- Status: rozstrzygnięte (2026-12-04)
- Kontekst i źródło: brief: „usuwa z niej produkty”, bez wzmianki o potwierdzeniu.
- Opcje i konsekwencje:
  - A. Usunięcie natychmiast po kliknięciu „Usuń z ulubionych”, bez potwierdzenia i bez cofania. Spójne z usuwaniem sercem.
  - B. Okno potwierdzenia przed usunięciem. Dodatkowy krok i teksty UI do ustalenia.
  - C. Natychmiast, z możliwością „Cofnij” w powiadomieniu. Dodatkowe zachowanie i kryteria.
- Rekomendacja: A.
- Wpływ na pracę: dotyczy K7 (już nie blokuje).
- Odpowiedź i data: A, 2026-12-04 (bramka specyfikacji, przyjęta rekomendacja). Usunięcie bez potwierdzenia. Przeniesione do specyfikacji: „Faza 1: zalogowany użytkownik” pkt 6, K7.

## P5: Limit liczby ulubionych

- Status: rozstrzygnięte (2026-12-04)
- Kontekst i źródło: koszyk ma limit 5 różnych produktów ([koszyk-specyfikacja.md](koszyk-specyfikacja.md), zasada 1); brief nie wspomina limitu dla ulubionych.
- Opcje i konsekwencje:
  - A. Brak limitu. Brak dodatkowych kryteriów.
  - B. Limit N (wartość do ustalenia) z komunikatem przy przekroczeniu i regułą dla scalania w fazie 2 (analogicznie do koszyka). Nowe kryteria w obu fazach.
- Rekomendacja: A.
- Wpływ na pracę: nie blokuje istniejących kryteriów; wybór B doda nowe kryteria.
- Odpowiedź i data: A, 2026-12-04 (bramka specyfikacji, przyjęta rekomendacja). Brak limitu. Przeniesione do specyfikacji: zasada U5.

## P6: Ulubione dla produktu niedostępnego

- Status: rozstrzygnięte (2026-12-04)
- Kontekst i źródło: karta produktu ze stanem 0 pokazuje „Niedostępny” zamiast „Dodaj do koszyka” ([ProductCard.tsx](../../components/products/ProductCard.tsx)); brief nie mówi, czy serce jest wtedy dostępne.
- Opcje i konsekwencje:
  - A. Serce dostępne niezależnie od stanu. Użytkownik może obserwować produkt, który wróci do sprzedaży.
  - B. Serce ukryte lub nieaktywne przy stanie 0. Trzeba ustalić, co z produktem, który już jest w ulubionych i stracił dostępność.
- Rekomendacja: A.
- Wpływ na pracę: dotyczy K15 (już nie blokuje).
- Odpowiedź i data: A, 2026-12-04 (bramka specyfikacji, przyjęta rekomendacja). Serce dostępne także dla produktu ze stanem 0. Przeniesione do specyfikacji: „Faza 1: zalogowany użytkownik” pkt 7, K15.

## P7: Wejście na listę ulubionych

- Status: rozstrzygnięte (2026-12-04)
- Kontekst i źródło: menu konta ma pozycje „Profil”, „Historia zamówień”, „Program lojalnościowy” ([account/layout.tsx](../../app/(shop)/account/layout.tsx)); brief podaje tylko adres `/account/favorites`.
- Opcje i konsekwencje:
  - A. Pozycja „Ulubione” w menu konta.
  - B. A plus link w nagłówku sklepu ([Header.tsx](../../components/layout/Header.tsx)). Zmiana nagłówka dla wszystkich stron.
  - C. Brak linku (tylko bezpośredni adres). Funkcja trudna do odnalezienia.
- Rekomendacja: A.
- Wpływ na pracę: dotyczy K16 (już nie blokuje).
- Odpowiedź i data: A, 2026-12-04 (bramka specyfikacji, przyjęta rekomendacja). Pozycja „Ulubione” w menu konta prowadząca do `/account/favorites`. Przeniesione do specyfikacji: „Faza 1: zalogowany użytkownik” pkt 8, „Teksty UI”, K16.

## P8: Ulubione w przeglądarce po scaleniu i wylogowaniu

- Status: otwarte
- Kontekst i źródło: brief fazy 2: scalanie bez duplikatów; nie mówi, co zostaje w przeglądarce. Koszyk: wylogowanie nie przenosi koszyka konta do gościa ([koszyk-specyfikacja.md](koszyk-specyfikacja.md), K4).
- Opcje i konsekwencje:
  - A. Po scaleniu ulubione w przeglądarce są czyszczone; wylogowanie nie kopiuje ulubionych konta do przeglądarki. Gość po wylogowaniu zaczyna od pustych ulubionych. Spójne z koszykiem.
  - B. Po scaleniu przeglądarka zachowuje kopię; po wylogowaniu gość widzi poprzednie ulubione gościa. Ryzyko pokazania ulubionych poprzedniego użytkownika na wspólnym komputerze.
- Rekomendacja: A.
- Wpływ na pracę: blokuje K23.
- Odpowiedź i data: —

## P9: Lista ulubionych gościa

- Status: otwarte
- Kontekst i źródło: `/account/*` wymaga sesji ([proxy.ts](../../proxy.ts)); brief fazy 2 nie mówi, gdzie gość ogląda swoje ulubione.
- Opcje i konsekwencje:
  - A. Brak listy dla gościa; ulubione widać tylko po sercach. `/account/favorites` przekierowuje na logowanie.
  - B. Publiczna strona listy (np. `/favorites`) dla gościa i zalogowanego. Nowa trasa, pusty stan i kryteria dla gościa.
  - C. `/account/favorites` dostępne dla gościa. Wyjątek w ochronie tras `/account`.
- Rekomendacja: A w fazie 2; B rozważyć później.
- Wpływ na pracę: blokuje K24.
- Odpowiedź i data: —

## P10: Scalanie produktu usuniętego z katalogu

- Status: otwarte
- Kontekst i źródło: ulubione w przeglądarce mogą wskazywać produkt, którego już nie ma w katalogu.
- Opcje i konsekwencje:
  - A. Produkt pominięty przy scaleniu, bez komunikatu; pozostałe scalone.
  - B. Scalanie przerwane z komunikatem błędu. Gorsze doświadczenie, łatwe do wywołania starymi danymi.
- Rekomendacja: A (analogicznie do pomijania pozycji przy łączeniu koszyka).
- Wpływ na pracę: blokuje K25.
- Odpowiedź i data: —
