# Pytania: koszyk

Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md) (zachowanie, uzgodnione zasady), [koszyk-technical-design.md](koszyk-technical-design.md) (realizacja).

Wszystkie pytania fazy 1 rozstrzygnięte 2026-12-04 w rozmowie z właścicielem produktu.

## Rozstrzygnięte

### Q1: Czy limit 5 różnych produktów jest regułą biznesową?

- Status: rozstrzygnięte
- Odpowiedź: tak, 5 dla gościa i konta.
- Wpływ: zasada 1 w [specyfikacji](koszyk-specyfikacja.md).

### Q2: Łączenie, ten sam produkt: suma czy większa wartość?

- Status: rozstrzygnięte
- Odpowiedź: większa z dwóch wartości.
- Wpływ: zasada 4; kryterium K5 (realizacja niezgodna, zob. [technical design](koszyk-technical-design.md)).

### Q3: Pozycja ponad limit przy łączeniu: co z nią?

- Status: rozstrzygnięte
- Odpowiedź: pominięta, bez komunikatu, znika z koszyka gościa.
- Wpływ: zasada 5; kryterium K6 zgodne z tą decyzją.

### Q4: Czy limit 10 szt. i stan magazynowy obowiązują przy zmianie ilości?

- Status: rozstrzygnięte
- Odpowiedź: tak, w obu miejscach (dodanie i zmiana ilości w koszyku).
- Wpływ: zasada 2; kryterium K8.

### Q5: Czy limit gościa obowiązuje także po stronie serwera?

- Status: rozstrzygnięte
- Odpowiedź: tak, jak dla konta.
- Wpływ: zasada 3; kryterium K9. Konsekwencja techniczna: serwer musi rozpoznawać koszyk gościa. Wybór mechanizmu w [technical design](koszyk-technical-design.md) (do ustalenia).

### Q6: Czy komunikat o limicie ma wspominać Premium?

- Status: rozstrzygnięte
- Odpowiedź: nie. Premium jest poza fazą 1 i trafi do kolejnej wersji specyfikacji.
- Wpływ: zasada 6; sekcja „Poza zakresem fazy 1”.

### Q7: Czy licznik pozycji koszyka ma być w nagłówku?

- Status: rozstrzygnięte
- Odpowiedź: nie w fazie 1; propozycja do fazy 2.
- Wpływ: sekcja „Poza zakresem fazy 1”.

## Do ustalenia poza tą rozmową

- Mechanizm rozpoznawania koszyka gościa po stronie serwera (wymagany przez Q5). Dotyczy dokumentu technicznego.
- Treść komunikatu o limicie (zasada 6 mówi o zawartości, nie o dokładnym tekście).
