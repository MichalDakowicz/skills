# Design system

### DS · Foundations
- direction: calm counter: quiet chrome, big bold numbers, one green accent
- references: Streaks (one-tap rows), Things 3 (calm spacing)
- signature-moves: oversized tabular numbers; accent full stop in the wordmark
- themes: light, dark
- breakpoints: 375, 1280
- font: Inter, tabular numbers on counts
- type-scale: 12, 14, 16, 20, 32, 48
- spacing: 4, 8, 12, 16, 24, 32
- radius: 8
- accent: #1F9D55 (light), #3CCB7F (dark)
- neutrals: #0E1110, #F6F7F6 and 7 steps between
- danger: #C93B3B
- elevation: only the New counter sheet
- motion: 120ms ease-out on count change, no bounce
- icons: Lucide 1.5px, 20px
- voice: short, plain, no exclamation marks

### C-01 · Button
- variants: primary, ghost, icon
- states: default, hover, focus, active, disabled
- tokens: radius 8, spacing 8/16, accent fill on primary

### C-02 · Counter row
- variants: default
- states: default, hover, focus, saving, error
- tokens: spacing 16, count at 48

### C-03 · Text field
- variants: default
- states: default, focus, error, disabled
- tokens: radius 8, spacing 12
