# Stan realizacji kryteriów — procedura i checklista

Prowadź stan oddzielnie od specyfikacji. Kryteria definiuje specyfikacja; tu odwołuj się do ich ID i nie kopiuj pełnej treści. Status zmieniaj tylko na podstawie wykonanej czynności i podaj jej metodę. Przegląd kodu nie jest testem działania.

- [ ] Każde kryterium ze specyfikacji ma wiersz i status: `spełnione`, `niespełnione` albo `nie sprawdzono`.
- [ ] Każdy status inny niż `nie sprawdzono` ma metodę, datę i dowód lub obserwację.
- [ ] Status uwzględnia całą treść kryterium; częściowe spełnienie to `niespełnione` z opisem, co działa.
- [ ] Kryteria, których treść się zmieniła, wróciły do `nie sprawdzono` lub zostały ponownie sprawdzone.
- [ ] Dokument pozostaje zrozumiały, gdy podlinkowany zapis testu zniknie.
