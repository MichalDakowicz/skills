# Test plan

### TP-01 · Counting end to end
- covers: F-01, S-01
- level: e2e
- how: built-in browser: tap + and −, reload, counts kept; − stops at zero

### TP-02 · Create counter validation
- covers: F-02, S-02
- level: e2e
- how: empty and 41-character names show the field error; a valid name adds a row

### TP-03 · Visual pass
- covers: S-01, S-02
- level: visual
- how: every state, light and dark, 375 and 1280, compared with the reference screen
