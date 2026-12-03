---
paths:
  - "lib/**"
  - "app/api/**"
  - "proxy.ts"
---

# Backend

Szkielet do rozszerzania. Fakty ze źródłem; reszta = `TODO`.

- Server Actions: `lib/actions/<domena>.ts` z `'use server'`; wzorzec: [cart.ts](../../lib/actions/cart.ts) (sprawdzenie sesji przez `getSessionUser()`, `revalidatePath` po mutacji).
- Route Handlery: `app/api/<zasób>/route.ts`, cienkie, wołają akcje (np. [cart/route.ts](../../app/api/cart/route.ts)).
- Walidacja wejścia: zod w `lib/validations/`; stałe w `lib/constants/`.
- Sesja: [session.ts](../../lib/session.ts), [session-token.ts](../../lib/session-token.ts); ochrona tras w [proxy.ts](../../proxy.ts) (`/account`, `/checkout`).
- Reguły biznesowe oznaczone `BR-NN` w komentarzach; zachowuj oznaczenia przy zmianach.
- Nie loguj ani nie zwracaj sekretów i haseł.
- TODO: format błędów API, konwencja kodów statusu.
