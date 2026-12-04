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
- Wpływ: zasada 4; kryterium K5.

### Q3: Pozycja ponad limit przy łączeniu: co z nią?

- Status: rozstrzygnięte
- Odpowiedź: pominięta, bez komunikatu, znika z koszyka gościa.
- Wpływ: zasada 5; kryterium K6.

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

### Q8: Co przy dodaniu, które przekroczyłoby limit ilości na pozycji?

- Status: rozstrzygnięte
- Kontekst i źródło: przegląd specyfikacji z 2026-12-04; zasada 2 nie określała wyniku, np. 8 szt. w koszyku i dodanie kolejnych 5.
- Opcje i konsekwencje: odrzucenie z komunikatem (ilość bez zmian); przycięcie z komunikatem; przycięcie bez komunikatu (klient nie dostaje informacji, że dodano mniej).
- Wpływ: zasada 7; kryterium K14.
- Właściciel: produkt.
- Odpowiedź i data: przycięcie do maksimum bez komunikatu (2026-12-04).

### Q9: Co przy łączeniu, gdy wynikowa ilość przekracza 10 szt. lub stan magazynowy?

- Status: rozstrzygnięte
- Kontekst i źródło: przegląd specyfikacji z 2026-12-04; zasada 4 nie uwzględniała limitów z zasady 2.
- Opcje i konsekwencje: przycięcie bez komunikatu; przycięcie z komunikatem; pozostawienie ilości (limit nieegzekwowany przy łączeniu).
- Wpływ: zasady 4 i 8; kryteria K2 i K5 (zmieniona treść), K16.
- Właściciel: produkt.
- Odpowiedź i data: przycięcie bez komunikatu (2026-12-04).

### Q10: Co przy łączeniu z pozycją gościa, której stan magazynowy wynosi 0?

- Status: rozstrzygnięte
- Kontekst i źródło: przegląd specyfikacji z 2026-12-04; łączenie nie opisywało produktu niedostępnego.
- Opcje i konsekwencje: pominięcie bez komunikatu; przeniesienie jako niedostępnej; pominięcie z komunikatem.
- Wpływ: zasada 9; kryteria K2 (zmieniona treść), K17.
- Właściciel: produkt.
- Odpowiedź i data: pozycja gościa pominięta i usunięta z koszyka gościa, bez komunikatu; istniejąca pozycja konta zostaje bez zmian (2026-12-04).

## Do ustalenia poza tą rozmową

- Mechanizm rozpoznawania koszyka gościa po stronie serwera (wymagany przez Q5). Dotyczy dokumentu technicznego.
- Treść komunikatu o limicie (zasada 6 mówi o zawartości, nie o dokładnym tekście).
