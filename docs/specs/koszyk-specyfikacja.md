# Koszyk: gość i zalogowany użytkownik

Status: uzgodniona w zakresie fazy 1 (decyzje z 2026-12-04, zob. [koszyk-otwarte-pytania.md](koszyk-otwarte-pytania.md)).  
Źródła: decyzje właściciela produktu z 2026-12-04.

Dokument opisuje stan docelowy. Stan realizacji: [koszyk-status-ac.md](koszyk-status-ac.md).

## Cel i zakres

Klient może dodać produkty do koszyka jako gość albo zalogowany, zmieniać ilości i zobaczyć sumę. Po zalogowaniu koszyk gościa jest łączony z koszykiem konta.

- Aktorzy: gość, zalogowany użytkownik.
- Poza zakresem fazy 1: checkout, płatność, zamówienia, licznik pozycji w nagłówku (faza 2), plan Premium.

## Zasady koszyka (uzgodnione)

1. **Limit różnych produktów: 5** dla gościa i dla konta. Ta sama wartość wszędzie.
2. **Limit ilości: 10 szt. na pozycję** i nie więcej niż stan magazynowy. Obowiązuje przy dodaniu i przy każdej zmianie ilości w koszyku.
3. **Gość jest objęty limitem 5 także po stronie serwera.** Konsekwencja: serwer musi mieć sposób na rozpoznanie koszyka gościa. Wybór mechanizmu należy do dokumentu technicznego.
4. **Łączenie, ten sam produkt na koncie i w koszyku gościa:** wynikowa ilość to **większa z dwóch wartości** (nie suma), z zastrzeżeniem zasad 8 i 9.
5. **Łączenie, pozycja ponad limit 5:** pozycja jest pomijana, znika z koszyka gościa i nie trafia na konto. Użytkownik nie dostaje komunikatu.
6. **Komunikat o limicie** informuje, że osiągnięto limit 5 różnych produktów, i sugeruje usunięcie produktu. Treść bez wzmianki o Premium.
7. **Dodanie ponad limit ilości:** ilość na pozycji rośnie tylko do maksimum z zasady 2. Użytkownik nie dostaje komunikatu.
8. **Łączenie, ilość ponad limit:** wynikowa ilość jest zmniejszana do maksimum z zasady 2, bez komunikatu.
9. **Łączenie, produkt niedostępny (stan 0):** pozycja gościa jest pomijana i znika z koszyka gościa, bez komunikatu. Istniejąca pozycja konta zostaje bez zmian.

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
5. Usunięta pozycja nie wraca po ponownym wejściu na `/cart`.

### Suma koszyka

- Koszyk pokazuje sumę równą łącznej wartości pozycji (cena × ilość) i aktualizuje ją po zmianie ilości lub usunięciu pozycji.

### Łączenie koszyka gościa z kontem

1. Po zalogowaniu pozycje gościa trafiają do koszyka konta z zachowaniem ilości, z wyjątkami z zasad 4, 5, 8 i 9.
2. Ten sam produkt: ilość = większa z dwóch wartości (zasada 4).
3. Pozycja ponad limit 5: pomijana, usuwana z koszyka gościa, bez komunikatu (zasada 5).

### Ilość na pozycję

- W karcie produktu: wybór od 1 do min(10, stan magazynowy) (zasada 2).
- W koszyku: zwiększanie ilości nie przekracza min(10, stan magazynowy) (zasada 2).

## Kryteria akceptacji

| ID | Kryterium | Reguła |
|---|---|---|
| K1 | Gość: max 5 różnych produktów; szósty odrzucony z komunikatem | zasady 1, 6 |
| K2 | Po zalogowaniu pozycje gościa trafiają na konto z tymi samymi ilościami, z wyjątkami z zasad 4, 5, 8 i 9 | łączenie, pkt 1 |
| K3 | Zmiana ilości po zalogowaniu zapisuje się | zalogowany, pkt 3 |
| K4 | Wylogowanie nie przenosi koszyka konta do gościa | zalogowany, pkt 4 |
| K5 | Ten sam produkt po łączeniu: ilość = większa z dwóch wartości, z zastrzeżeniem zasad 8 i 9 | zasada 4 |
| K6 | Pozycja ponad limit przy łączeniu znika bez komunikatu | zasada 5 |
| K7 | Gość dodaje produkt i widzi go na `/cart` | gość, pkt 1–2 |
| K8 | Limit 10 szt. i stan magazynowy obowiązują także przy zmianie ilości w koszyku | zasada 2 |
| K9 | Gość: limit 5 egzekwowany także po stronie serwera | zasada 3 |
| K10 | Konto: max 5 różnych produktów; szósty odrzucony z komunikatem | zasady 1, 6 |
| K11 | Zalogowany nie może dodać produktu niedostępnego; widzi „Produkt jest chwilowo niedostępny.” | zalogowany, pkt 2 |
| K12 | Gość i zalogowany: usunięta pozycja znika i nie wraca po ponownym wejściu na `/cart` | gość, pkt 4; zalogowany, pkt 5 |
| K13 | W karcie produktu można wybrać od 1 do min(10, stan magazynowy) | zasada 2 |
| K14 | Dodanie do istniejącej pozycji ponad min(10, stan magazynowy) zwiększa ilość tylko do tego maksimum, bez komunikatu | zasada 7 |
| K15 | Suma koszyka = łączna wartość pozycji (cena × ilość), także po zmianie ilości i usunięciu | suma koszyka |
| K16 | Łączenie: ilość ponad min(10, stan magazynowy) jest zmniejszana do tego maksimum, bez komunikatu | zasada 8 |
| K17 | Łączenie: pozycja gościa ze stanem 0 znika bez komunikatu i nie zmienia koszyka konta | zasada 9 |

## Poza zakresem fazy 1

- Licznik pozycji koszyka w nagłówku przy linku „Koszyk” (propozycja do fazy 2).
- Plan Premium i wzmianki o nim w komunikatach (do kolejnej wersji specyfikacji).

## Zależności

- Decyzje i historia pytań: [koszyk-otwarte-pytania.md](koszyk-otwarte-pytania.md).
- Realizacja i znane wady: [koszyk-technical-design.md](koszyk-technical-design.md).
- Stan realizacji kryteriów: [koszyk-status-ac.md](koszyk-status-ac.md).
