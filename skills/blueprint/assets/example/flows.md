# Flows

### FL-01 · Count something
- features: F-01
- screens: S-01
- errors: save fails → count rolls back and an inline "Couldn't save. Retry" shows

1. User opens the app on S-01.
2. Taps + on a counter; the number goes up at once.

### FL-02 · Add a counter
- features: F-02
- screens: S-01, S-02
- errors: empty or too long name → field error under the input, Save disabled

1. User taps "New counter" on S-01; S-02 opens as a sheet.
2. Types a name, taps Save, lands back on S-01 with the new counter last.
