# Data model

### E-01 · Counter
- fields: id (uuid), name (1–40), counts (date → int ≥ 0), created_at
- rules: counts never go below zero; names are trimmed
- owner: the device (no accounts)
