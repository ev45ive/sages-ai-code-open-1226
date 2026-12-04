# Otwarte pytania: koszyk

Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md) (zachowanie), [koszyk-technical-design.md](koszyk-technical-design.md) (realizacja).

## Q1: Czy limit 5 różnych produktów i 10 szt. na pozycję to reguły biznesowe?

- Status: otwarte
- Kontekst i źródło: limit 5 (BR-01) występuje w kodzie zarówno po stronie serwera, jak i klienta; limit 10 sztuk występuje w UI. Szczegóły: [koszyk-technical-design.md](koszyk-technical-design.md), sekcja „Limity”. Glosariusza `BR-01` nie sprawdzono w tej sesji.
- Opcje i konsekwencje: (a) reguła biznesowa, wtedy trzeba ją uzgodnić i opisać w specyfikacji jako wymaganie; (b) wartość techniczna, wtedy można ją zmienić bez wpływu na biznes.
- Wpływ na pracę: bez odpowiedzi nie da się uzgodnić K1, K5 i zasady limitu ilości.
- Właściciel: nieznany.
- Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md), sekcja „Ilość na pozycję”.
- Odpowiedź i data: —

## Q2: Przy łączeniu koszyków: większa z wartości czy suma ilości?

- Status: otwarte
- Kontekst i źródło: obecnie wynik to większa z dwóch wartości. Handoff pyta, czy ma być suma ([handoff łączenie](../testy/handoffs/2026-12-03-laczenie-koszykow-gosc-konto.md)).
- Opcje i konsekwencje: większa wartość (obecne) nie powiela ilości; suma zwiększa łączną liczbę sztuk i może przekroczyć stan magazynowy.
- Wpływ na pracę: blokuje K5.
- Właściciel: nieznany.
- Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md), sekcja „Łączenie”.
- Odpowiedź i data: —

## Q3: Co ma się dziać z pozycjami ponad limit przy łączeniu?

- Status: otwarte
- Kontekst i źródło: obecnie pozycja jest pomijana i znika z koszyka gościa bez komunikatu (handoff, B3).
- Opcje i konsekwencje: (a) zostawić w koszyku gościa i pokazać informację; (b) pokazać listę pominiętych po zalogowaniu bez zmiany koszyka gościa; (c) obecne zachowanie (cicho usunąć).
- Wpływ na pracę: blokuje K6.
- Właściciel: nieznany.
- Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md), sekcja „Łączenie”; [koszyk-technical-design.md](koszyk-technical-design.md), sekcja „Znane wady”.
- Odpowiedź i data: —

## Q4: Czy limit ilości (10 szt.) i stan magazynowy mają obowiązywać przy zmianie ilości w koszyku?

- Status: otwarte
- Kontekst i źródło: obecnie ograniczenie działa w karcie produktu, a przy zmianie ilości w koszyku już nie. Szczegóły: [koszyk-technical-design.md](koszyk-technical-design.md), sekcja „Limity”.
- Opcje i konsekwencje: (a) egzekwować limit i stan przy każdej zmianie ilości; (b) zostawić obecne zachowanie.
- Wpływ na pracę: zakres zmiany i kryteria dla ilości.
- Właściciel: nieznany.
- Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md), sekcja „Ilość na pozycję”.
- Odpowiedź i data: —

## Q5: Czy limit dla gościa ma być egzekwowany także poza przeglądarką?

- Status: otwarte
- Kontekst i źródło: gość nie ma konta, więc serwer nie zna jego koszyka. Realizacja: [koszyk-technical-design.md](koszyk-technical-design.md), sekcja „Miejsca przechowywania”.
- Opcje i konsekwencje: (a) zaakceptować limit tylko w przeglądarce (obecne); (b) nie traktować limitu gościa jako twardej reguły.
- Wpływ na pracę: wpływa na zakres walidacji i na treść komunikatu.
- Właściciel: nieznany.
- Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md), sekcja „Gość”.
- Odpowiedź i data: —

## Q6: Czy komunikat o limicie ma wspominać „Premium” i „konto standardowe”?

- Status: otwarte
- Kontekst i źródło: komunikat mówi o koncie standardowym i o przejściu na Premium. W repo nie ma implementacji Premium. Handoff zwraca uwagę, że gość też widzi ten tekst.
- Opcje i konsekwencje: zostawić obecny tekst (plan na przyszłość) albo uprościć go do treści bez planu Premium.
- Wpływ na pracę: treść UI.
- Właściciel: nieznany.
- Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md), sekcja „Gość”.
- Odpowiedź i data: —

## Q7: Czy licznik koszyka ma być w nawigacji?

- Status: otwarte
- Kontekst i źródło: handoff (niezalogowany-koszyk) zauważa brak licznika przy linku „Koszyk”.
- Opcje i konsekwencje: dodać licznik (zmiana UI) albo pozostawić bez licznika.
- Wpływ na pracę: K7.
- Właściciel: nieznany.
- Powiązane dokumenty: [koszyk-specyfikacja.md](koszyk-specyfikacja.md).
- Odpowiedź i data: —

## Założenia do weryfikacji

- Założenie: „Premium” to planowana funkcja, a nie pozostałość. Do potwierdzenia przez właściciela produktu (Q6).
- Założenie o przyczynie B1 (utrata pozycji gościa przy łączeniu) jest w [koszyk-technical-design.md](koszyk-technical-design.md), bo to kwestia realizacji.
