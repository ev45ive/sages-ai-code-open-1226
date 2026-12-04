# Koszyk: gość i zalogowany użytkownik

Status: szkic (opis zachowania obecnego, bez uzgodnionych zmian)  
Źródła i data: kod z 2026-12-04; ręczne testy z 2026-12-03 ([niezalogowany-koszyk](../testy/handoffs/2026-12-03-niezalogowany-koszyk.md), [łączenie koszyków](../testy/handoffs/2026-12-03-laczenie-koszykow-gosc-konto.md)).

Legenda: **Fakt** = potwierdzone w kodzie lub testach ręcznych (źródło w nawiasie). **Założenie** = niepotwierdzone. Nieuzgodnione kwestie: [koszyk-otwarte-pytania.md](koszyk-otwarte-pytania.md). Realizacja w kodzie: [koszyk-technical-design.md](koszyk-technical-design.md).

## Cel i zakres

Klient może dodać produkty do koszyka jako gość albo zalogowany, zmieniać ilości i zobaczyć sumę. Po zalogowaniu koszyk gościa jest łączony z koszykiem konta.

- Aktorzy: gość, zalogowany użytkownik.
- Poza zakresem: checkout, płatność, zamówienia, licznik koszyka w nawigacji (brak, zob. Q7).

## Scenariusze i reguły

### Gość

1. Koszyk gościa jest zapisany w przeglądarce i nie jest widoczny na innym urządzeniu (Fakt: realizacja w [koszyk-technical-design.md](koszyk-technical-design.md)).
2. Dodanie produktu już obecnego w koszyku zwiększa jego ilość (Fakt: kod).
3. Koszyk może zawierać najwyżej 5 różnych produktów. Szósty produkt jest odrzucony z komunikatem po polsku (Fakt: handoff łączenie, AK1). Treść komunikatu: Q6.
4. Ilość można zmienić; usunięcie pozycji działa (Fakt: kod; brak limitu ilości, zob. Q1).

### Zalogowany użytkownik

1. Dodanie produktu zapisuje pozycję na koncie (Fakt: kod).
2. Produktu niedostępnego w magazynie nie da się dodać (Fakt: kod, komunikat „Produkt jest chwilowo niedostępny.”).
3. Koszyk konta może zawierać najwyżej 5 różnych produktów (Fakt: kod, BR-01; Q1).
4. Zmiana ilości zapisuje się i jest widoczna po ponownym wejściu na `/cart` (Fakt: handoff łączenie, AK3).
5. Wylogowanie nie przenosi koszyka konta do koszyka gościa (Fakt: handoff łączenie, AK4).

### Łączenie koszyka gościa z kontem

1. Po zalogowaniu pozycje z koszyka gościa trafiają do koszyka konta (Fakt: kod; handoff AK2 — **niespełnione**, zob. K2).
2. Produkt obecny już na koncie: obecnie wynikowa ilość to większa z dwóch wartości, nie suma (Fakt: kod; Q2).
3. Nowy produkt, gdy koszyk konta ma już 5 różnych pozycji: pozycja jest pomijana i znika z koszyka gościa bez komunikatu (Fakt: handoff łączenie, B3; Q3).

### Ilość na pozycję

- W karcie produktu użytkownik wybiera ilość od 1 do 10 lub do stanu magazynowego, jeśli jest mniejszy (Fakt: UI).
- W koszyku przycisk zwiększania ilości jest nieaktywny od 10 szt. (Fakt: UI).
- Czy limit 10 szt. i kontrola stanu mają obowiązywać także przy zmianie ilości w koszyku — Q4.

## Kryteria akceptacji (stan obecny)

| # | Kryterium | Stan | Źródło |
|---|---|---|---|
| K1 | Gość może mieć max 5 różnych produktów; szósty jest odrzucony z komunikatem | spełnione (test ręczny) | handoff łączenie, AK1 |
| K2 | Po zalogowaniu koszyk gościa trafia do konta z tymi samymi ilościami | **niespełnione** (utrata 2 pozycji przy pierwszym łączeniu) | handoff łączenie, AK2, B1 |
| K3 | Zmiana ilości po zalogowaniu zapisuje się | spełnione | handoff łączenie, AK3 |
| K4 | Wylogowanie nie przenosi koszyka konta do gościa | spełnione | handoff łączenie, AK4 |
| K5 | Przy łączeniu ilość produktu wynosi większą z wartości (konto, gość) | **niespełnione** (wynik zależy od kolejności pozycji) | handoff łączenie, AK5, B2 |
| K6 | Przy łączeniu użytkownik wie o pominiętych pozycjach | **niespełnione** (brak informacji) | handoff łączenie, AK6, B3 |
| K7 | Gość dodaje produkt i widzi zawartość `/cart` | spełnione; licznik w nawigacji niewidoczny | handoff niezalogowany, krok 2 |

Uwaga: wyniki pochodzą z ręcznych testów opisanych w handoffach. Testów automatycznych nie uruchamiałem.

## Zależności i kwestie otwarte

- Pytania i założenia dotyczące zachowania: [koszyk-otwarte-pytania.md](koszyk-otwarte-pytania.md).
- Realizacja i znane wady: [koszyk-technical-design.md](koszyk-technical-design.md).
- Założenie: „Premium” w komunikacie to planowana funkcja. Brak implementacji w repo (Q6).
