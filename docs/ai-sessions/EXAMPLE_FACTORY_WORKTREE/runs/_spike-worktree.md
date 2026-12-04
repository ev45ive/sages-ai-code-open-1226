# Spike: bootstrap worktree fabryki (krok 2, 2026-12-04)

Decyzja: **pnpm** (`nodeLinker: hoisted`, `virtualStoreType: project`, `allowBuilds` po nazwie pakietu, cache `pnpm import` po hashu `package-lock.json`). Fallback: `npm ci` (`--installer npm`). Junction odrzucony (wspólny klient Prisma).

| Kryterium | Wynik |
|---|---|
| 2 worktree + main równolegle, osobne porty i bazy | ✅ E2E 5/5 w spike-b (:3102) i spike-c (:3103) jednocześnie, 44 s; `server.json` wskazuje właściwy workspace |
| `prisma generate` w worktree nie zmienia klienta main ani innych worktree | ✅ spike-a: hash klienta c493…, main/spike-b/spike-c: e3be… bez `SpikeProbe`; `@prisma/client` realpath w worktree |
| Czas bootstrapu | pnpm zimny 35 s, pnpm ciepły 23 s, npm ci 83 s; setup (generate+push+seed) 8–13 s |
| `remove` sprząta | ✅ worktree, gałąź, port; zabija drzewo procesu z `.workshop/server.json` |
| Guard `db-sync` | ✅ odmawia dla głównego checkoutu |

Obserwacje:
- `package.json` `allowScripts` ma nieaktualne wersje (prisma 7.8.0, esbuild 0.28.1) względem `package-lock.json` (7.10.1, 0.28.2) — sugestia poza zakresem.
- Natywne zależności przechodnie `@bytebase/dbhub` (oracledb, ssh2, cpu-features) blokowane w `allowBuilds`.
- Na `[::1]:3000` działa serwer Next głównego checkoutu (uruchomiony 3.12, nie przez fabrykę) — `gate.mjs` musi sprawdzać, że port worktree jest wolny przed E2E.
- Po E2E Playwright zostawia `server.json` z martwym PID — `dev.mjs` traktuje to poprawnie.
