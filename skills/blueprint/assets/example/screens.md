# Screens

- required-states: default, empty, loading, error

### S-01 · Counters
- purpose: count with one tap and see today's totals
- components: C-01, C-02
- primary-action: tap + on a counter
- state.default: one row per counter: name, today's count in large tabular numbers, − and +
- state.empty: "No counters yet" and a filled "New counter" button
- state.loading: n/a: local storage, rows render synchronously
- state.error: banner "Couldn't load your counters. Retry" above an empty list
- copy.title: Today

```text
desktop                                mobile
+--------------------------------+     +-------------------+
| Today.                 [New]   |     | Today.      [New] |
| Water           7      [-][+]  |     | Water   7  [-][+] |
| Pages          24      [-][+]  |     | Pages  24  [-][+] |
+--------------------------------+     +-------------------+
```

### S-02 · New counter
- purpose: name a new counter
- components: C-01, C-03
- primary-action: Save
- state.default: name field focused, Save disabled until the name is valid
- state.empty: n/a: same as default, the form starts empty
- state.loading: Save shows "Saving…" and is disabled
- state.error: field error "Use 1–40 characters" under the input
- copy.title: New counter
