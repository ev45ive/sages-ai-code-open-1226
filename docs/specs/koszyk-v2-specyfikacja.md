# Koszyk zakupowy v2 – specyfikacja (model danych i use cases)

| Pole | Wartość |
|---|---|
| Nazwa dokumentu | Koszyk zakupowy v2 – specyfikacja |
| Wersja | 0.1 (szkic do dyskusji) |
| Autor | ev45ive (przygotowane z pomocą AI assistant – Copilot SDK w VS Code) |
| Data | 2026-12-02 |
| Status | Draft |
| Zakres | Minimalne use cases, model danych (baza PostgreSQL), założenia, otwarte decyzje |

> Dokument powstał od zera. Nie opiera się na istniejącym kodzie legacy i nie definiuje kontraktów API ani kodu aplikacji.

---

## 1. Cel

Nowy koszyk dla sklepu online firmy odzieżowej. Koszyk:

- przechowuje warianty produktów (rozmiar, kolor) wraz z ilością,
- utrzymuje cenę i dostępność w sposób przewidywalny (cena „zamrożona” na moment dodania, rezerwacja stanu w określonych sytuacjach),
- obsługuje gościa (anonimowego) i zalogowanego klienta, z możliwością scalenia koszyków,
- stanowi bazę dla checkout (zamówienie powstaje z koszyka).

---

## 2. Minimalne use cases

### 2.1 Lista aktorów

| Aktor | Opis |
|---|---|
| Gość | Niezalogowany klient, identyfikowany tokenem/cookie koszyka |
| Klient | Zalogowany użytkownik |
| System | Procesy automatyczne (wygasanie koszyków, przeliczanie) |

### 2.2 Use cases

| ID | Use case | Aktor | Opis | Warunki wstępne | Wynik |
|---|---|---|---|---|---|
| UC-01 | Dodanie pozycji do koszyka | Gość, Klient | Dodanie wariantu produktu (SKU) w ilości N | Wariant aktywny, dostępny w magazynie | Pozycja w koszyku, cena zapisana |
| UC-02 | Zmiana ilości pozycji | Gość, Klient | Zwiększenie/zmniejszenie ilości; 0 usuwa pozycję | Pozycja istnieje w koszyku | Nowa ilość, przeliczona suma |
| UC-03 | Usunięcie pozycji | Gość, Klient | Usunięcie pozycji z koszyka | Pozycja istnieje | Pozycja usunięta |
| UC-04 | Wyczyszczenie koszyka | Gość, Klient | Usunięcie wszystkich pozycji | Koszyk nie jest pusty | Koszyk pusty |
| UC-05 | Przeglądanie koszyka | Gość, Klient | Pozycje, ilości, ceny, suma | Koszyk istnieje | Widok aktualnego stanu |
| UC-06 | Scalenie koszyka gościa z koszykiem klienta po logowaniu | System | Połączenie pozycji z koszyka anonimowego z koszykiem klienta | Klient zalogowany, koszyk gościa istnieje | Jeden aktywny koszyk klienta |
| UC-07 | Wygaśnięcie koszyka | System | Oznaczenie nieaktywnego koszyka jako wygasłego i zwolnienie rezerwacji | Koszyk bez aktywności > limit | Koszyk wygasły, rezerwacje zwolnione |
| UC-08 | Rezerwacja stanu przy przejściu do płatności | System | Blokada ilości na czas checkout | Koszyk zawiera pozycje, stan wystarczający | Aktywna rezerwacja z terminem ważności |
| UC-09 | Przeliczenie cen | System | Wykrycie zmiany ceny katalogowej względem ceny w koszyku | Pozycja w koszyku | Oznaczenie zmiany ceny dla klienta |
| UC-10 | Zamknięcie koszyka po złożeniu zamówienia | System | Koszyk przechodzi w stan `converted` | Zamówienie utworzone z koszyka | Koszyk zamknięty, rezerwacje zamienione na zamówienie |

### 2.3 Poza zakresem v2 (minimum)

- Kupony i promocje wieloelementowe (do osobnego dokumentu).
- Koszyk wielowalutowy i wielosklepowy.
- Zapisane koszyki („wish list”) i udostępnianie koszyka.

---

## 3. Założenia

| ID | Założenie |
|---|---|
| A-01 | Jednostką sprzedaży jest wariant produktu (SKU = produkt + rozmiar + kolor). |
| A-02 | Ceny w groszach (`integer`), waluta jednowalutowa (PLN) w v2. |
| A-03 | Ceny katalogowe żyją w osobnym module katalogu; koszyk przechowuje **cenę z chwili dodania** oraz osobno snapshot ostatnio widzianej ceny. |
| A-04 | Stan magazynowy jest zarządzany poza koszykiem; koszyk tylko **rezerwuje** ilości na określony czas. |
| A-05 | Jeden aktywny koszyk na gościa (token) lub na klienta. Gość po logowaniu jest scalany. |
| A-06 | Koszyk gościa wygasa po 30 dniach bez aktywności (wartość do potwierdzenia). |
| A-07 | Rezerwacja trwa 15 minut od rozpoczęcia checkout, z możliwością przedłużenia (do potwierdzenia). |
| A-08 | Usunięcie produktu z katalogu nie kasuje pozycji w koszyku historycznym; pozycja w aktywnym koszyku staje się niedostępna. |
| A-09 | Historia koszyków nie jest usuwana fizycznie w ciągu v2 (soft-status). |
| A-10 | Wszystkie znaczniki czasu w UTC (`timestamptz`). |
| A-11 | Identyfikatory: `uuid` (generowane po stronie bazy). |

---

## 4. Model danych

### 4.1 Diagram ERD

```mermaid
erDiagram
    CUSTOMER ||--o{ CART : "posiada"
    CART ||--o{ CART_ITEM : "zawiera"
    CART ||--o{ CART_MERGE_LOG : "źródło/cel scalenia"
    PRODUCT_VARIANT ||--o{ CART_ITEM : "pozycja"
    PRODUCT_VARIANT ||--o{ STOCK_RESERVATION : "rezerwacja"
    CART_ITEM ||--o{ STOCK_RESERVATION : "rezerwuje"

    CUSTOMER {
        uuid id PK
        text email
    }
    CART {
        uuid id PK
        uuid customer_id FK
        text guest_token_hash
        text status
        timestamptz expires_at
    }
    CART_ITEM {
        uuid id PK
        uuid cart_id FK
        uuid variant_id FK
        int quantity
        int unit_price_at_add_gr
    }
    PRODUCT_VARIANT {
        uuid id PK
        text sku
    }
    STOCK_RESERVATION {
        uuid id PK
        uuid cart_item_id FK
        uuid variant_id FK
        int quantity
        text status
        timestamptz expires_at
    }
    CART_MERGE_LOG {
        uuid id PK
        uuid source_cart_id FK
        uuid target_cart_id FK
    }
```

> `CUSTOMER` i `PRODUCT_VARIANT` należą do innych modułów; w tym dokumencie są tylko referencjami.

### 4.2 Słownik stanów

| Tabela | Kolumna | Wartości | Znaczenie |
|---|---|---|---|
| `cart` | `status` | `active`, `merged`, `expired`, `converted` | Cykl życia koszyka |
| `stock_reservation` | `status` | `active`, `released`, `consumed`, `expired` | Cykl życia rezerwacji |

### 4.3 DDL (PostgreSQL)

```sql
-- Schemat dla modułu koszyka
CREATE SCHEMA IF NOT EXISTS cart;

-- Koszyk: jeden obiekt na gościa lub klienta
CREATE TABLE cart.cart (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),   -- identyfikator koszyka
    customer_id         uuid NULL,                                    -- zalogowany klient (NULL dla gościa); FK w migracji integracyjnej
    guest_token_hash    text NULL,                                    -- hash tokenu gościa (nigdy sam token)
    status              text NOT NULL DEFAULT 'active'                -- stan cyklu życia
                        CHECK (status IN ('active', 'merged', 'expired', 'converted')),
    currency            char(3) NOT NULL DEFAULT 'PLN',               -- waluta koszyka (v2: jednowalutowy)
    expires_at          timestamptz NULL,                             -- wygaśnięcie przy braku aktywności (gość)
    created_at          timestamptz NOT NULL DEFAULT now(),
    updated_at          timestamptz NOT NULL DEFAULT now(),
    -- Koszyk musi mieć właściciela: klienta albo gościa
    CONSTRAINT cart_owner_chk CHECK (customer_id IS NOT NULL OR guest_token_hash IS NOT NULL)
);

-- Co najwyżej jeden aktywny koszyk na klienta
CREATE UNIQUE INDEX cart_one_active_per_customer_uq
    ON cart.cart (customer_id)
    WHERE status = 'active' AND customer_id IS NOT NULL;

-- Co najwyżej jeden aktywny koszyk na token gościa
CREATE UNIQUE INDEX cart_one_active_per_guest_uq
    ON cart.cart (guest_token_hash)
    WHERE status = 'active' AND guest_token_hash IS NOT NULL;

-- Indeks pod zadanie wygaszania koszyków
CREATE INDEX cart_expiry_idx
    ON cart.cart (expires_at)
    WHERE status = 'active';

-- Pozycja koszyka: wariant produktu + ilość + cena z chwili dodania
CREATE TABLE cart.cart_item (
    id                          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id                     uuid NOT NULL REFERENCES cart.cart (id) ON DELETE CASCADE,
    variant_id                  uuid NOT NULL,                        -- wariant (SKU) z modułu katalogu
    quantity                    integer NOT NULL CHECK (quantity > 0 AND quantity <= 99),
    unit_price_at_add_gr        integer NOT NULL CHECK (unit_price_at_add_gr >= 0),   -- cena w groszach w chwili dodania
    last_seen_catalog_price_gr  integer NULL CHECK (last_seen_catalog_price_gr >= 0), -- ostatnio znana cena katalogowa (UC-09)
    price_changed_at            timestamptz NULL,                     -- kiedy wykryto zmianę ceny
    created_at                  timestamptz NOT NULL DEFAULT now(),
    updated_at                  timestamptz NOT NULL DEFAULT now(),
    -- Ten sam wariant w koszyku występuje jeden raz (ilość sumowana w pozycji)
    CONSTRAINT cart_item_variant_uq UNIQUE (cart_id, variant_id)
);

-- Rezerwacja stanu magazynowego powiązana z pozycją koszyka
CREATE TABLE cart.stock_reservation (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_item_id    uuid NOT NULL REFERENCES cart.cart_item (id) ON DELETE CASCADE,
    variant_id      uuid NOT NULL,                                    -- denormalizacja pod sumowanie rezerwacji per wariant
    quantity        integer NOT NULL CHECK (quantity > 0),
    status          text NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'released', 'consumed', 'expired')),
    expires_at      timestamptz NOT NULL,                             -- termin ważności rezerwacji (A-07)
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Najwyżej jedna aktywna rezerwacja na pozycję koszyka
CREATE UNIQUE INDEX stock_reservation_one_active_uq
    ON cart.stock_reservation (cart_item_id)
    WHERE status = 'active';

-- Indeks pod sumowanie aktywnych rezerwacji per wariant
CREATE INDEX stock_reservation_variant_active_idx
    ON cart.stock_reservation (variant_id)
    WHERE status = 'active';

-- Indeks pod zadanie zwalniania przeterminowanych rezerwacji
CREATE INDEX stock_reservation_expiry_idx
    ON cart.stock_reservation (expires_at)
    WHERE status = 'active';

-- Historia scaleń koszyków (UC-06) – audyt, bez kasowania
CREATE TABLE cart.cart_merge_log (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    source_cart_id  uuid NOT NULL REFERENCES cart.cart (id),          -- koszyk gościa po scaleniu
    target_cart_id  uuid NOT NULL REFERENCES cart.cart (id),          -- koszyk klienta
    merged_at       timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT cart_merge_distinct_chk CHECK (source_cart_id <> target_cart_id)
);
```

### 4.4 Reguły integralności (opisowo)

| Reguła | Realizacja |
|---|---|
| Koszyk ma właściciela (klient lub gość) | `cart_owner_chk` |
| Jeden aktywny koszyk na klienta / gościa | częściowe unikalne indeksy |
| Ilość w pozycji 1–99 | `CHECK` na `cart_item.quantity` |
| Ceny w groszach, nieujemne | `CHECK` na kolumnach cen |
| Brak duplikatów wariantu w koszyku | `cart_item_variant_uq` |
| Co najwyżej jedna aktywna rezerwacja na pozycję | częściowy unikalny indeks |
| Usunięcie koszyka usuwa pozycje i rezerwacje | `ON DELETE CASCADE` (fizyczne usuwanie tylko poza v2 – patrz A-09) |

---

## 5. Otwarte decyzje

| ID | Pytanie | Opcje | Proponowana wartość | Właściciel |
|---|---|---|---|---|
| OD-01 | Czy limit ilości w pozycji to 99? | 99 / konfigurowalny per produkt | 99 | Produkt |
| OD-02 | Czy koszyk gościa przechowywać w bazie, czy w Redis/cache? | Postgres / Redis | Postgres (prostota, audyt) | Architektura |
| OD-03 | Jak długo trwa rezerwacja i czy można ją przedłużać? | 15 min bez przedłużenia / 15 min z przedłużeniem / 30 min | 15 min z przedłużeniem | Magazyn |
| OD-04 | Czy rezerwacja powstaje już przy dodaniu do koszyka, czy dopiero przy checkout? | Przy dodaniu / przy checkout | Przy checkout (UC-08) | Biznes |
| OD-05 | Czy token gościa przechowujemy jako hash (proponowane) czy w formie jawnej? | hash / plain | hash | Bezpieczeństwo |
| OD-06 | Co z pozycją, której wariant został wycofany z katalogu? | Usuń automatycznie / oznacz jako niedostępną | Oznacz (wymaga kolumny statusu pozycji) | Produkt |
| OD-07 | Czy cena w koszyku ma być blokowana (gwarancja) przez N godzin? | Nie / tak (N=?) | Nie w v2, tylko informacja o zmianie (UC-09) | Biznes |
| OD-08 | Czy potrzebujemy wielu koszyków na klienta (np. „zapisany koszyk”)? | Nie / tak | Nie (poza zakresem v2) | Produkt |
| OD-09 | Czy `expires_at` na koszyku ma być wymagany dla klienta zalogowanego? | Nie / tak | Nie (tylko gość) | Biznes |
| OD-10 | Czy FK do `customer` i `product_variant` dodajemy w tej bazie, czy w migracjach integracyjnych między modułami? | Lokalne FK / bez FK | Bez FK w module koszyka, FK w migracjach integracyjnych | Architektura |

---

## 6. Kolejne kroki

1. Zatwierdzić założenia A-01 … A-11 i rozstrzygnąć OD-01 … OD-10.
2. Potwierdzić z zespołem magazynu model rezerwacji (UC-08, OD-03, OD-04).
3. Po akceptacji modelu – przygotować właściwe migracje i kolejną specyfikację (kontrakty) w osobnych dokumentach.
