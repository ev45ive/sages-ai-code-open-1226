# Koszyk: gość i zalogowany użytkownik

Status: uzgodniona w zakresie fazy 1 (decyzje z 2026-12-04, zob. [koszyk-otwarte-pytania.md](koszyk-otwarte-pytania.md)); kod nie jest jeszcze zgodny ze wszystkimi punktami.  
Źródła: decyzje właściciela produktu z 2026-12-04; stan obecny z przeglądu kodu (2026-12-04); ręczne testy scenariuszy z 2026-12-03 (opisane w tym dokumencie, bez zewnętrznych odwołań).

Realizacja w kodzie: [koszyk-technical-design.md](koszyk-technical-design.md).

## Cel i zakres

Klient może dodać produkty do koszyka jako gość albo zalogowany, zmieniać ilości i zobaczyć sumę. Po zalogowaniu koszyk gościa jest łączony z koszykiem konta.

- Aktorzy: gość, zalogowany użytkownik.
- Poza zakresem fazy 1: checkout, płatność, zamówienia, licznik pozycji w nagłówku (faza 2), plan Premium.

## Zasady koszyka (uzgodnione)

1. **Limit różnych produktów: 5** dla gościa i dla konta. Ta sama wartość wszędzie.
2. **Limit ilości: 10 szt. na pozycję** i nie więcej niż stan magazynowy. Obowiązuje przy dodaniu i przy każdej zmianie ilości w koszyku.
3. **Gość jest objęty limitem 5 także po stronie serwera.** Konsekwencja: serwer musi mieć sposób na rozpoznanie koszyka gościa. Wybór mechanizmu należy do dokumentu technicznego.
4. **Łączenie, ten sam produkt na koncie i w koszyku gościa:** wynikowa ilość to **większa z dwóch wartości** (nie suma).
5. **Łączenie, pozycja ponad limit 5:** pozycja jest pomijana, znika z koszyka gościa i nie trafia na konto. Użytkownik nie dostaje komunikatu.
6. **Komunikat o limicie** informuje, że osiągnięto limit 5 różnych produktów, i sugeruje usunięcie produktu. Treść bez wzmianki o Premium.

## Scenariusze i reguły

### Gość

1. Koszyk gościa jest zapisany w przeglądarce i nie jest widoczny na innym urządzeniu.
2. Dodanie produktu już obecnego w koszyku zwiększa jego ilość, z zachowaniem zasad 2 i 1.
3. Szósty różny produkt jest odrzucony z komunikatem (zasady 1 i 6).
4. Zmiana ilości i usunięcie pozycji działają zgodnie z zasadą 2.

### Zalogowany użytkownik

1. Dodanie produktu zapisuje pozycję na koncie (zasady 1 i 2).
2. Produktu niedostępnego w magazynie nie da się dodać; komunikat: „Produkt jest chwilowo niedostępny.”.
3. Zmiana ilości zapisuje się i jest widoczna po ponownym wejściu na `/cart`.
4. Wylogowanie nie przenosi koszyka konta do koszyka gościa.

### Łączenie koszyka gościa z kontem

1. Po zalogowaniu pozycje gościa trafiają do koszyka konta z zachowaniem ilości (wymaganie; obecnie niespełnione, zob. K2).
2. Ten sam produkt: ilość = większa z dwóch wartości (zasada 4).
3. Pozycja ponad limit 5: pomijana, usuwana z koszyka gościa, bez komunikatu (zasada 5).

### Ilość na pozycję

- W karcie produktu: wybór od 1 do min(10, stan magazynowy) (zasada 2).
- W koszyku: zwiększanie ilości nie przekracza min(10, stan magazynowy) (zasada 2).

## Kryteria akceptacji

| # | Kryterium | Stan obecny | Podstawa |
|---|---|---|---|
| K1 | Gość: max 5 różnych produktów; szósty odrzucony z komunikatem (zasady 1, 6) | spełnione | test ręczny 2026-12-03 |
| K2 | Po zalogowaniu pozycje gościa trafiają na konto z tymi samymi ilościami | **niespełnione**: przy pierwszym łączeniu zniknęły 2 pozycje gościa (Donica ×2, Zestaw noży ×1), mimo wolnego limitu; przyczyna niepotwierdzona | test ręczny 2026-12-03 |
| K3 | Zmiana ilości po zalogowaniu zapisuje się | spełnione | test ręczny 2026-12-03 |
| K4 | Wylogowanie nie przenosi koszyka konta do gościa | spełnione | test ręczny 2026-12-03 |
| K5 | Ten sam produkt po łączeniu: ilość = większa z dwóch wartości (zasada 4) | **niespełnione**: wynik zależy od kolejności pozycji (np. Świeca: konto ×2, gość ×4, wynik ×2) | test ręczny 2026-12-03 |
| K6 | Pozycja ponad limit przy łączeniu znika bez komunikatu (zasada 5) | **zgodne z zasadą** (decyzja Q3) | test ręczny 2026-12-03 |
| K7 | Gość dodaje produkt i widzi zawartość `/cart` | spełnione | test ręczny 2026-12-03 |
| K8 | Limit 10 szt. i stan magazynowy obowiązują także przy zmianie ilości w koszyku (zasada 2) | **niespełnione**: brak kontroli przy zmianie | przegląd kodu 2026-12-04 |
| K9 | Gość: limit 5 egzekwowany także po stronie serwera (zasada 3) | **niespełnione**: tylko w przeglądarce | przegląd kodu 2026-12-04 |

Uwaga: K1–K7 pochodzą z ręcznych testów z 2026-12-03, K8 i K9 z przeglądu kodu. Testów automatycznych nie uruchamiano.

## Poza zakresem fazy 1

- Licznik pozycji koszyka w nagłówku przy linku „Koszyk” (propozycja do fazy 2).
- Plan Premium i wzmianki o nim w komunikatach (do kolejnej wersji specyfikacji).

## Zależności

- Decyzje i historia pytań: [koszyk-otwarte-pytania.md](koszyk-otwarte-pytania.md).
- Realizacja i znane wady: [koszyk-technical-design.md](koszyk-technical-design.md).
