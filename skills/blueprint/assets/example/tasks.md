# Tasks

## M-01 · Walking skeleton

- [ ] **T-01** · Tokens, base components and the Counters reference screen
  - covers: DS, C-01, C-02, S-01
  - route: ui
  - size: m
  - depends: —
  - paths: src/tokens/**, src/components/**, src/screens/Counters*
  - done-when: S-01 in every state, both themes, 375 and 1280, from tokens only; user approved it
- [ ] **T-02** · Counter storage
  - covers: E-01, F-01
  - route: data
  - size: s
  - depends: —
  - paths: src/data/**
  - done-when: counts persist across reload; unit tests for the zero floor
- [ ] **T-03** · Wire counting into S-01
  - covers: F-01, S-01
  - route: ui
  - size: s
  - depends: T-01, T-02
  - paths: src/screens/Counters*
  - done-when: TP-01 passes

## M-02 · MVP

- [ ] **T-04** · New counter sheet
  - covers: F-02, S-02, C-03
  - route: ui
  - size: s
  - depends: T-03
  - paths: src/screens/NewCounter*
  - done-when: TP-02 passes; S-02 in every state
- [ ] **T-05** · Visual pass suite
  - covers: S-01, S-02
  - route: test
  - size: s
  - depends: T-04
  - paths: tests/visual/**
  - done-when: TP-03 runs and passes
