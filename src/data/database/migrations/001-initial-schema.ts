
export const initialSchema = `
  CREATE TABLE IF NOT EXISTS properties (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    address TEXT NOT NULL,

    purchase_price_cents INTEGER CHECK (
      purchase_price_cents IS NULL OR (
        typeof(purchase_price_cents) = 'integer'
        AND purchase_price_cents >= 0
        AND purchase_price_cents <= 9007199254740991
      )
    ),

    purchase_date TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,

    kind TEXT NOT NULL CHECK (
      kind IN (
        'expense',
        'income',
        'reimbursement',
        'principal',
        'escrow'
      )
    ),

    is_system INTEGER NOT NULL DEFAULT 0
      CHECK (is_system IN (0, 1)),

    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    UNIQUE(name, kind)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY NOT NULL,
    property_id TEXT NOT NULL,
    category_id TEXT NOT NULL,

    amount_cents INTEGER NOT NULL CHECK (
      typeof(amount_cents) = 'integer'
      AND amount_cents > 0
      AND amount_cents <= 9007199254740991
    ),

    date TEXT NOT NULL,
    description TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,

    FOREIGN KEY (property_id)
      REFERENCES properties(id)
      ON DELETE RESTRICT,

    FOREIGN KEY (category_id)
      REFERENCES categories(id)
      ON DELETE RESTRICT
  );

  CREATE INDEX IF NOT EXISTS
    idx_transactions_property_date
    ON transactions(property_id, date);

  CREATE INDEX IF NOT EXISTS
    idx_transactions_category
    ON transactions(category_id);
`;
