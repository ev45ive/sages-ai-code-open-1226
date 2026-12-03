---
paths:
  - "app/**/*.tsx"
  - "components/**"
  - "hooks/**"
  - "store/**"
---

# Frontend

Szkielet do rozszerzania. Fakty ze źródłem; reszta = `TODO`.

- Next.js 16 App Router, React 19 + React Compiler (`babel-plugin-react-compiler` w [package.json](../../package.json)). Komponenty serwerowe domyślnie; `'use client'` tylko tam, gdzie potrzebny stan/zdarzenia.
- Komponenty domenowe: `components/<domena>/PascalCase.tsx`; prymitywy shadcn: `components/ui/*.tsx` (konfiguracja: [components.json](../../components.json)).
- Stan klienta: zustand w `store/`, dostęp przez hooki w `hooks/` (wzorzec: `store/cart.ts` + `hooks/useCart.ts`).
- Formularze: react-hook-form + `@hookform/resolvers` + schematy zod z `lib/validations/`.
- Powiadomienia: `sonner`. Style: Tailwind 4, klasy łączone przez `cn` z `lib/utils.ts`.
- TODO: konwencje dostępności, i18n, obsługa błędów UI.
