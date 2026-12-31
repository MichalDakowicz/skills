# UX Mapping, Navigation, and Functional App Design

## Top findings

1. **Object-Oriented UX (OOUX) + Wireflows + Screen Maps are the three highest-leverage maps an AI agent can build alone in under 15 minutes.** Extracting real-world nouns, relationships, attributes, and nested cross-links directly from a brief aligns frontend UI with backend models and eliminates dead-end screens without needing user interviews ([Prater 2015](https://alistapart.com/article/object-oriented-ux/)).
2. **Hiding primary navigation behind a hamburger menu cuts discoverability by >20% and slows desktop tasks by 39% (15% on mobile).** Show top-level links visibly on desktop (top bar or left sidebar); on mobile, keep 3–5 top destinations in a visible bottom bar and only hide overflow past 4–5 items ([NN/g 2016](https://www.nngroup.com/articles/hamburger-menus/)).
3. **Never put confirmation dialogs on reversible actions; execute immediately and offer Undo.** Humans habituate to "Are you sure?" modals and click through them on autopilot; reserve confirmations for genuinely irreversible, high-cost actions and force specific object naming or typed confirmation only on catastrophic deletes ([Raskin 2007](https://alistapart.com/article/neveruseawarning/); [NN/g 2018](https://www.nngroup.com/articles/confirmation-dialog/)).
4. **Latency thresholds are perceptual laws, not framework preferences: <100 ms feels direct, <400 ms sustains flow (Doherty), 1–10 s needs skeletons/spinners, >10 s demands determinate progress + cancel, >60 s must run in the background.** Showing a skeleton or spinner for <1 s loads actually makes an app feel slower by creating visual flash ([NN/g 1993/2014](https://www.nngroup.com/articles/response-times-3-important-limits/); [NN/g 2023](https://www.nngroup.com/articles/skeleton-screens/); [Ström-Awn 2024](https://mattstromawn.com/writing/ui-density/)).
5. **Touch precision is not uniform across a phone screen, and 33% of one-handed users use their left thumb.** Precision is highest in the center (27 px / 7 mm minimum) and worst at edges (42 px / 11 mm at top; 46 px / 12 mm at bottom), while 49% hold one-handed, 36% cradle, and 15% use two hands—switching grips every few seconds ([Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php); [Smashing 2023](https://www.smashingmagazine.com/2023/04/accessible-tap-target-sizes-rage-taps-clicks/)).
6. **UI density is Value divided by (Time × Space), not just tight padding.** Cutting latency, clicks, and useless chrome raises density more than shrinking fonts; dense pro screens succeed through strict alignment, typography, and progressive disclosure rather than removing meaningful whitespace ([Ström-Awn 2024](https://mattstromawn.com/writing/ui-density/)).
7. **Inline form validation fails when premature (`onChange` before completion) or sticky (failing to clear on keystroke once fixed).** Validate on `onBlur` (or at full expected length for fixed-format inputs), clear errors live on keystroke, and never rely solely on a top summary or hover tooltips ([Baymard 2024](https://baymard.com/blog/inline-form-validation); [NN/g 2019](https://www.nngroup.com/articles/errors-forms-design-guidelines/)).
8. **Miller's Law (7 ± 2) and the "3-click rule" are the two most misused UX myths.** Working memory without rehearsal is closer to 4 ± 1 chunks (Cowan) and only applies to *recall across screens*, not visible navigation lists; user abandonment tracks information scent and friction per click, not click count ([Laws of UX](https://lawsofux.com/millers-law/); [NN/g 2018](https://www.nngroup.com/articles/working-memory-external-memory/)).
9. **WCAG 2.2 adds hard, easily-broken functional gates for modern web apps:** 24 × 24 CSS px minimum target size (or 24 px spacing circle), single-pointer alternatives for every drag interaction, sticky bars never completely covering keyboard focus, zero redundant re-entry in a flow, and password-manager/paste-friendly auth ([W3C WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)).
10. **Horizontal filter bars break past 6–8 filter types because option counts stay hidden behind dropdowns and "All Filters" buttons are overlooked.** Default to a left filter sidebar for multi-attribute catalogs; reserve horizontal bars for visual grids with <=6 filter types ([Baymard 2025](https://baymard.com/blog/horizontal-filtering-sorting-design)).

---

## UX mapping methods for AI agents

AI coding agents rarely have live interview transcripts before building v1. Mapping methods split cleanly into **structural maps** an agent can derive accurately from a brief/schema in 5–15 minutes, and **research maps** that hallucinate fake feelings when generated without real user data ([NN/g Mapping Cheat Sheet](https://www.nngroup.com/articles/ux-mapping-cheat-sheet/); [Prater 2015](https://alistapart.com/article/object-oriented-ux/)).

| Method | Agent alone w/o users? | Value for small app (<8 screens) | When to use |
| :--- | :--- | :--- | :--- |
| **OOUX / Object Map** | **Yes (10–15 min)** | **High** | First step on any data-driven app; aligns UI objects with DB/API entities and prevents dead ends ([Prater 2015](https://alistapart.com/article/object-oriented-ux/)). |
| **Screen Map / Sitemap** | **Yes (5 min)** | **High** | Defines route tree, URL structure, and nav depth before picking a nav pattern ([NN/g IA](https://www.nngroup.com/articles/ia-vs-navigation/)). |
| **User Flow** | **Yes (5–10 min)** | **High** | Maps branching happy + failure paths for core jobs (auth, checkout, create/edit). |
| **Wireflow** | **Yes (10 min)** | **High (SPAs)** | Essential when 1–3 dynamic screens mutate in place via filters, drawers, or modes ([NN/g Wireflows](https://www.nngroup.com/articles/wireflows/)). |
| **Task Analysis (HTA)** | **Partial (hypothesis)** | **Medium** | Good for breaking complex multi-step workflows to cut redundant steps; mark assumptions ([NN/g Task Analysis](https://www.nngroup.com/articles/task-analysis/)). |
| **User Story Map** | **Yes (10 min)** | **Medium (MVP cut)** | Slices v1 vs v2 horizontally across user activities so MVP ships end-to-end ([NN/g Story Map](https://www.nngroup.com/articles/user-story-mapping/)). |
| **Mental Model Diagram** | **Partial (conventions)** | **Low–Medium** | Useful only when introducing a non-standard concept or translating legacy jargon ([NN/g Mental Models](https://www.nngroup.com/articles/mental-models/)). |
| **Customer Journey Map** | **Hypothesis only** | **Waste** | Needs real touchpoint/emotion data; agent-invented "feels frustrated" rows are theater unless grounded in support logs ([NN/g Cheat Sheet](https://www.nngroup.com/articles/ux-mapping-cheat-sheet/)). |
| **Service Blueprint** | **Only if multi-actor** | **Waste** | Overkill for single-user CRUD; valuable for marketplaces, approvals, or ops handoffs (frontstage/backstage/support) ([NN/g Cheat Sheet](https://www.nngroup.com/articles/ux-mapping-cheat-sheet/)). |
| **Empathy Map** | **No (avoid alone)** | **Waste** | Without interviews, Says/Thinks/Feels/Does becomes fictional stereotypes ([NN/g Cheat Sheet](https://www.nngroup.com/articles/ux-mapping-cheat-sheet/)). |
| **Experience Map** | **No (avoid alone)** | **Waste** | Product-agnostic macro human behavior research; irrelevant when coding a concrete app ([NN/g Cheat Sheet](https://www.nngroup.com/articles/ux-mapping-cheat-sheet/)). |

### Exact compact text formats (copy-ready for agent planning docs)

```text
# 1. OOUX Object Map (nouns -> core content | metadata [filter/sort] | nested objects | CTAs)
OBJECT Invoice [states: draft, sent, paid, overdue]
  content: number, line_items[], notes
  meta: status*, due_date*, total_cents*   (* = filter/sort)
  nests: Customer (1), Payment (0..n)      (cross-links = contextual nav)
  ctas: create, send, record_payment, void

# 2. Screen Map / Sitemap (URL + depth + primary nav tier)
/                   [Nav:1] Dashboard -> links: /invoices, /customers
/invoices           [Nav:1] List (filters in URL ?status=&q=)
  /invoices/:id     [Depth:2] Detail + inline edit + nested Payments
/settings           [Utility] Workspace -> /settings/billing, /settings/team

# 3. User Flow (trigger -> decision -> outcomes + error exit)
[Click "Send"] -> valid email? --yes--> POST /send -> toast "Sent" [Undo 5s] -> state:sent
                               --no---> inline focus email field + "Add recipient email"

# 4. Wireflow (same screen, dynamic state mutation + hotspot)
[Invoices Table] --hotspot:RowClick--> [Invoices Table + Right Drawer(:id)]
  --hotspot:"Mark Paid"--> [Drawer: optimistic badge=Paid + Undo toast]

# 5. Hierarchical Task Analysis (HTA: Goal -> numbered ops + plan)
Goal: Reconcile monthly expenses [Plan: 1, then 2a-2c per receipt, then 3]
  1. Import CSV  2. Match receipts (2a. review low-conf, 2b. assign category, 2c. flag missing)  3. Export

# 6. User Story Map (Activity > Steps > vertical priority slice)
Activity: Manage Invoices | Steps: Create -> Send -> Track
  v1 (MVP): [Manual form]    [Email PDF]    [Status filter]
  --- release line ---
  v2:       [Recurring]      [Auto-remind]  [Stripe webhook]

# 7. Service Blueprint (only for multi-actor / async ops)
Stage: Payout | User: Click Withdraw | Frontstage: Pending badge | Backstage: Stripe transfer | Support: Ledger webhook

# 8. Journey / Experience / Empathy / Mental Model (only when real user evidence exists)
Journey:     Phase | Action | Channel | Pain (evidence) | Fix
Experience:  Stage (brand-agnostic) | Human goal | Tools used | Friction | Unmet need
Empathy:     Says "" | Does <> | Thinks <> | Feels <> (source: interview #)
MentalModel: User belief ("Archive = trash") vs System reality ("Archive = hidden, searchable") -> Fix: rename/hint
```

Drop collection nouns like "Calendar", "Map", or "Library" from your Object Map—they are *views* of core objects (`Event`, `Location`, `Document`), not separate objects ([Prater 2015](https://alistapart.com/article/object-oriented-ux/)).

---

## Jobs-to-be-done & information architecture

- **Use Job Stories over fictional personas.** Write `"When [situation/trigger], I want to [motivation], so I can [outcome]"` rather than `"As Busy Bob, 34..."`. Situational triggers expose exact entry states, urgency, and device context without guessing demographics (Intercom/Klement JTBD, from search + synthesis `(inference)`).
- **Define IA before picking navigation UI.** IA is the invisible skeleton (content inventory, grouping, taxonomy, metadata); navigation is the UI skin. Picking an inverted-L (top bar + left rail) before auditing depth breaks if content exceeds 4 tiers ([NN/g IA vs Nav](https://www.nngroup.com/articles/ia-vs-navigation/)).
- **Balance flat vs. deep hierarchies.** Deep trees hide content behind vague parent labels; overly flat trees (>20–30 ungrouped links) cause scanning misses. Prefer **2–3 levels** with distinct, non-overlapping labels; when a flat menu exceeds ~10–12 items, visually chunk it with subheadings rather than pushing items deeper ([NN/g Flat vs Deep](https://www.nngroup.com/articles/flat-vs-deep-hierarchy/)).
- **Build contextual navigation into objects.** "We go to content on the page first; the top navigation is the fire escape." Cross-link related objects directly inside detail views (author -> all items by author; tag -> filtered list) so users traverse without climbing back to global nav ([Prater 2015](https://alistapart.com/article/object-oriented-ux/)).

---

## Navigation, wayfinding & browser mechanics

### Choosing a primary navigation pattern by numbers

| Pattern | Item count | Best viewport & app type | Avoid when |
| :--- | :--- | :--- | :--- |
| **Top horizontal bar** | **3–7 top links** | Marketing, consumer web, shallow apps (1–2 levels) | >7 items, long/dynamic user-created nav items, or deep workspace hierarchies ([NN/g Hamburger](https://www.nngroup.com/articles/hamburger-menus/)). |
| **Left sidebar & nested nav** | **5–15+ items**, max **2–3 nesting levels** (inverted-L max 4 tiers) | SaaS, dashboards, pro apps with workspaces/favorites (e.g., Linear capture: slim icon rail + collapsible workspace sidebar) ([NN/g IA](https://www.nngroup.com/articles/ia-vs-navigation/)) | Narrow single-purpose tools where horizontal canvas is paramount (collapse to 56–64 px icon rail or drawer), or >3 collapsible tree levels (use scoped sub-nav or search instead). |
| **Bottom nav bar** | **3–5 destinations** (never >5) | Mobile primary switching; sits in natural thumb zone (e.g., Airbnb mobile capture: 3 tabs) ([Smashing 2023](https://www.smashingmagazine.com/2023/04/accessible-tap-target-sizes-rage-taps-clicks/)) | Desktop viewports, >5 peers (use a 5th "More" bottom sheet, not 6 cramped icons), or actions instead of destinations (HIG). |
| **Navigation rail** | **3–7 items** | Tablet / medium viewports (600–1024 px) transitioning between bottom bar and full sidebar (M3). | Deep trees needing readable multi-word labels. |
| **In-page tabs** | **2–6 tabs**, 1–2 word labels | Switching related views of the *same* entity without page reload; never stack 2+ rows of tabs ([NN/g Tabs](https://www.nngroup.com/articles/tabs-used-right/)). | Users must compare content across tabs simultaneously, or labels need >2 words (use left sub-nav or accordions on mobile). |
| **Hub-and-spoke** | **4–12 distinct tools** | Utility suites / setup flows where tasks are independent and users return to home after each `(inference)` | Frequent lateral jumping between peer modules. |
| **Command palette (`Cmd/Ctrl+K`)** | **Unlimited** (actions + records + nav) | Accelerator for pro/daily apps alongside visible nav; auto-focus search, fuzzy match, show recent items, `Esc` restores prior focus `(inference)` | Sole way to discover primary features—never hide required navigation exclusively inside `Cmd+K`. |

- **Never mix navigation tabs and in-page tabs in one strip**, and use **at least two selection indicators** (e.g., high-contrast underline + bold text or background fill) so active state stays obvious even with only 2 tabs; avoid ALL CAPS tab labels ([NN/g Tabs](https://www.nngroup.com/articles/tabs-used-right/)).
- **Breadcrumbs:** Show *IA hierarchy*, never session history. Omit on flat 1–2 level apps; include current page as non-clickable plain text; include only nodes that have real pages; on mobile, never wrap to 2+ lines—truncate to a single parent link (`< Category`) with >=42 px touch height ([NN/g Breadcrumbs](https://www.nngroup.com/articles/breadcrumbs/)).
- **Wayfinding signals (the 4 questions):** Every screen must answer *Where am I?* (page title + highlighted nav + breadcrumb if depth >=3), *Where can I go?* (visible nav + contextual object links), *What state is this view in?* (active filter chips, sort indicator, unsaved badge), and *How do I get back?* (predictable Back).
- **Back button, URL state, deep links, scroll & focus restoration:**
  - Users click browser Back within **2–3 seconds** when a page disappoints, expecting Back to act like Undo to the previous screen—including **closing full-screen overlays/drawers** instead of jumping two pages back ([NN/g Mental Models](https://www.nngroup.com/articles/mental-models/)).
  - Put shareable view state in the URL: route for identity (`/projects/42/issues`), query params for filters, sort, tab, page, and open detail drawer (`?status=open&sort=updated&panel=ISS-9`). Reloading or pasting the URL into a new tab must reproduce the exact view `(inference)`.
  - Preserve scroll position per history entry on Back/Forward, and when closing a modal/drawer/command palette, programmatically restore keyboard focus to the exact trigger element that opened it `(inference)`:

```css
/* Prevent sticky headers/footers from obscuring keyboard focus (WCAG 2.4.11) */
html { scroll-padding-top: calc(var(--header-h, 64px) + 16px); scroll-padding-bottom: calc(var(--bottom-bar-h, 0px) + 16px); }
/* Align numeric table columns vertically for instant comparison */
td.num, .metric { text-align: right; font-variant-numeric: tabular-nums; }
```

---

## Search, filters, forms & input

- **One universal search box per page.** Two separate search boxes (e.g., "search docs" vs. "search workspace") cause users to type into the wrong one and conclude the content does not exist; use one search bar with optional scope chips inside results ([NN/g Mental Models](https://www.nngroup.com/articles/mental-models/)).
- **Filters vs. facets:** Use a **vertical left sidebar** whenever there are >6–8 filter types or users need to see available option counts before clicking; use a **horizontal filter toolbar** only for visual catalogs with <=6 filter types where full grid width matters ([Baymard 2025](https://baymard.com/blog/horizontal-filtering-sorting-design)). Always render active filters as dismissible chips above results plus a one-click `Clear all`.
- **Forms — "Reward early, punish late":**
  - **Never validate before the user finishes typing** (`onChange` errors on untouched/in-progress fields break flow and make users feel scolded). Trigger error validation on `onBlur` (or at exact length for fixed-format inputs like 3-digit CVC/ZIP), then **clear the error live on keystroke** the moment it becomes valid—including interdependent fields like confirm-password ([Baymard 2024](https://baymard.com/blog/inline-form-validation); [NN/g Form Errors](https://www.nngroup.com/articles/errors-forms-design-guidelines/)).
  - Place error messages directly beside/below the field using **color + icon + plain corrective text** (never tooltips/alert icons alone, never top summary alone). After 3 repeated errors on the same field, surface extra format help or support ([NN/g Form Errors](https://www.nngroup.com/articles/errors-forms-design-guidelines/)).
  - Follow **Postel's Law**: accept spaces, dashes, or parentheses in phone/card/ZIP inputs and normalize them in code instead of rejecting valid human formatting ([Laws of UX Postel](https://lawsofux.com/postels-law/)). Never block paste in password, email, or OTP fields (also required for WCAG 2.2 3.3.8).
  - Single-column forms beat multi-column forms for scannability; explicitly mark optional fields (or both required and optional when mixed) and keep submit enabled unless actively submitting, scrolling to and focusing the first invalid field on submit `(inference)`.

---

## Data views: lists, tables, split views & editors

- **Lists:** Keep scan rows to **1–3 lines max** (primary title + 1–2 high-signal metadata fields such as status and timestamp); make the entire row clickable (Fitts's Law), support `ArrowUp`/`ArrowDown` + `Enter` keyboard selection in workspace lists, stick group headers on scroll, and virtualize once lists exceed ~200 items `(inference)`.
- **Tables vs. cards:** Choose **tables** when users compare attributes across records or scan >10 multivariate rows (cards force spatial re-orientation on every jump and tax working memory). Choose **cards** when visual media dominates or records have heterogeneous fields ([NN/g Tables](https://www.nngroup.com/articles/data-tables/)).
- **Support all 4 core table tasks** ([NN/g Tables](https://www.nngroup.com/articles/data-tables/)):
  1. *Find:* First column must be a human-readable identifier (not a UUID); place high-signal columns adjacent; show clear filtered-state indicator.
  2. *Compare:* Freeze sticky header row and first identifier column on overflow; right-align numbers with `font-variant-numeric: tabular-nums`; allow hiding/reordering columns with a non-drag control and show count of hidden columns.
  3. *View/edit a single row:* Prefer a **non-modal side panel/drawer** over a centered modal—testing shows users constantly reference adjacent table rows to check valid value ranges while editing; reserve inline row editing for narrow tables with a clear edit-mode visual shift.
  4. *Act:* Avoid hover-only row icon clusters (users drift onto the wrong row and misclick); use 1–2 visible inline actions or a persistent `Actions` / split button, plus row checkboxes with a contextual bulk-action bar ([Smashing 2023](https://www.smashingmagazine.com/2023/04/accessible-tap-target-sizes-rage-taps-clicks/); [NN/g Tables](https://www.nngroup.com/articles/data-tables/)).
- **Split views & master-detail:** Use a 2-pane split view (list 280–360 px + detail fluid) when users triage >5 items in sequence (mail, issues, chats); collapse on <768 px into push-navigation (list -> full detail with Back).
- **Editors:** Auto-save locally to prevent work loss, display subtle state (`Saved`, `Saving...`, `Offline — saved locally`), support `Cmd/Ctrl+Z` undo stack across formatting and deletions, and warn before navigation *only* when unsaved changes cannot be persisted `(inference)`.

---

## Complete UI state matrix

Design the **Ideal State** first to set visual and structural tone, then explicitly build every remaining state so no screen ever shows an unexplained void or silent stall ([Hurff 2015](https://www.scotthurff.com/posts/why-your-user-interface-is-awkward-youre-ignoring-the-ui-stack/); [NN/g Empty States](https://www.nngroup.com/articles/empty-state-interface-design/)).

| State | What fails if ignored | Required UI behavior |
| :--- | :--- | :--- |
| **First-run empty** | Blank void ("No items") causes blank-page paralysis. | Explain what will live here + 1 primary creation CTA + optional "Load sample data" / template pathway ([NN/g Empty States](https://www.nngroup.com/articles/empty-state-interface-design/)). |
| **User-cleared empty** | Feels identical to never-started or broken. | Acknowledge completion ("All caught up") and offer the logical next action ([Hurff 2015](https://www.scotthurff.com/posts/why-your-user-interface-is-awkward-youre-ignoring-the-ui-stack/)). |
| **No search/filter results** | Dead end; user guesses if still loading. | State active query/filters explicitly + one-click `Reset filters` + closest fallback suggestions ([Hurff 2015](https://www.scotthurff.com/posts/why-your-user-interface-is-awkward-youre-ignoring-the-ui-stack/)). |
| **Loading** | Flashing "No records" before data arrives destroys trust ([NN/g Empty States](https://www.nngroup.com/articles/empty-state-interface-design/)). | Delay loader 150–300 ms to avoid <1 s flash; use content-shaped skeleton (never frame-only) for 1–10 s full loads, spinner for single module, determinate bar + cancel for >10 s ([NN/g Skeletons](https://www.nngroup.com/articles/skeleton-screens/)). |
| **Partial (1–2 items)** | Charts/grids look broken or comically stretched. | Cap max card width; gracefully render 1-point charts or low-count lists without awkward empty grid holes ([Hurff 2015](https://www.scotthurff.com/posts/why-your-user-interface-is-awkward-youre-ignoring-the-ui-stack/)). |
| **Error** | Cryptic codes or full-page crash wipes user input. | Keep user input intact; isolate failure to the affected panel; state what failed in plain words + `Retry` button + escape hatch. |
| **Offline / degraded** | Silent failed saves or lost edits. | Persistent non-blocking banner ("Offline — changes queued"), disable actions requiring live server with reason, auto-sync on reconnect `(inference)`. |
| **Conflict (concurrent edit)** | Silent last-write-wins overwrites teammate's work. | Detect stale version (`ETag`/revision), show diff or side-by-side "Keep mine / Load theirs / Copy mine" without discarding user's text `(inference)`. |
| **No permission (403)** | Generic 404 or broken disabled buttons with no reason. | Explain *which* role/permission is missing and provide a direct `Request access` or `Switch account` path. |
| **Too much content** | Uncapped strings break layout; 10k rows freeze DOM. | Test with 80-char names, 0 items, and 10,000 items: truncate with full-text tooltip/wrap policy, virtualize lists >200 rows, paginate or window tables `(inference)`. |

---

## Undo vs confirm, optimistic UI & latency thresholds

- **Default to Undo, not Confirmation.** Confirmation dialogs break flow and fail via habituation—users memorize "delete + OK" as one reflex ([Raskin 2007](https://alistapart.com/article/neveruseawarning/)). Execute reversible actions (archive, delete-to-trash, move, status change, even "Undo Send" with a 5–10 s buffer) immediately and show an accessible toast with an `Undo` button + `Cmd/Ctrl+Z` support.
- **When Confirmation IS justified** ([NN/g Confirmation](https://www.nngroup.com/articles/confirmation-dialog/)): action is truly irreversible *and* high-consequence (permanent data wipe, charging money, revoking live API keys). Rules when used:
  1. Name the exact object and scope ("Delete *Q4 Payroll* and 142 records?"), never "Are you sure?".
  2. Label buttons with specific verbs (`Delete project` / `Keep project`), never `Yes`/`No` or `OK`.
  3. Never pre-focus the destructive button as default `Enter`.
  4. For catastrophic/rare deletes, require a non-habitual check (typing the resource name); never overuse type-to-confirm or it becomes tedious noise.
- **Optimistic updates:** Apply immediately to local UI for high-success (>99%) low-risk mutations (likes, toggles, task checks, reorders, comments) so perceived latency stays <100 ms. On server failure, cleanly roll back the exact item, restore user text, and show an error toast with `Retry` `(inference)`. Never use optimistic UI for payments, irreversible deletes, or inventory-scarce bookings.
- **Perceptual latency budget** ([NN/g Response Times](https://www.nngroup.com/articles/response-times-3-important-limits/); [Laws of UX Doherty](https://lawsofux.com/doherty-threshold/); [Ström-Awn 2024](https://mattstromawn.com/writing/ui-density/)):
  - **<=100 ms:** Feels instantaneous/direct manipulation. Avoid decorative entry animations here—they make instant actions feel slower.
  - **100–400 ms (Doherty Threshold):** Still sustains flow; brief micro-transition bridges the gap without spinners.
  - **400 ms–1 s:** User notices delay; show subtle busy state if >300–500 ms, no full-screen blocker.
  - **1–10 s:** Show skeleton screen (full view) or spinner (single widget).
  - **>10 s:** Show determinate progress bar + step label + `Cancel`; assume user will context-switch.
  - **>60 s:** Move to background job, let user continue working, notify on completion.

---

## Input ergonomics, responsive restructuring & density

- **Touch targets & thumb zones:**
  - Real-world mobile grip breakdown (1,333 observations): **49% one-handed** (67% right thumb, **33% left thumb**—3x the left-handed population rate because the right hand carries things), **36% cradled** (72% thumb, 28% finger), **15% two-handed** (90% portrait) ([Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)).
  - Size touch targets by screen zone: **>=46 px (12 mm)** at bottom edges, **>=42 px (11 mm)** at top edges, **>=27–30 px (7 mm)** minimum in the high-precision screen center, and **>=44–48 px** for primary nav/buttons across the board; make list rows and accordion headers full-width hit areas ([Smashing 2023](https://www.smashingmagazine.com/2023/04/accessible-tap-target-sizes-rage-taps-clicks/)).
  - Never assume right-hand-only layouts or hide dangerous controls in top-left corners hoping they are unreachable—users switch grips every few seconds ([Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)).
- **Keyboard & gestures:** Every interactive element must work via `Tab`/`Shift+Tab`, `Enter`/`Space`, `Esc` (close overlays), and arrow keys inside menus/tabs/lists. Add single-key or `Cmd/Ctrl` accelerators in daily-use apps (visible in tooltips and a `?` cheat sheet), disabled while typing in inputs. Every swipe/long-press/drag gesture must have a visible single-tap equivalent (WCAG 2.2 2.5.7).
- **Responsive behavior that restructures instead of shrinking** ([Wroblewski 2012](https://www.lukew.com/ff/entry.asp?1514) + `_captures/`):
  - Don't shrink a 1440 px layout into miniature text on 390 px. Use **Layout Shifter** and **Off Canvas** patterns:
    - *Airbnb capture (`airbnb/1440` -> `390`):* Desktop 3-part search bar + 5 top tabs restructure into a single full-width `"Start your search"` trigger pill + horizontally scrolling category chips + a **3-item bottom tab bar** (`Explore`, `Wishlists`, `Log in`).
    - *Linear capture (`linear/1440` -> `390`):* Desktop dual-rail (icon rail + workspace sidebar) collapses the workspace sidebar on narrow screens while keeping the breadcrumb + pill tabs + content full width.
    - *Data tables on mobile:* Switch from 8-column tables to stacked key-value cards or a pinned-first-column horizontal scroll with an explicit scroll shadow; convert desktop sidebars into bottom sheets or off-canvas drawers.
- **Density:** Ström-Awn defines `UI Density = Value / (Time × Space)` across four lenses—visual, information (Tufte data-ink), design (Gestalt ratio), and temporal density ([Ström-Awn 2024](https://mattstromawn.com/writing/ui-density/)).
  - Match density to user frequency: **spacious** (48–56 px rows, generous copy) for consumer/infrequent/mobile flows; **compact** (32–36 px rows, 13–14 px UI text, tabular numbers, inline metadata like Linear) for daily expert workspaces; offer a persisted Compact/Comfortable toggle in heavy data apps `(inference)`.

---

## Onboarding, settings, defaults & WCAG 2.2

- **Skip upfront onboarding tours whenever possible.** Deck-of-cards carousels and multi-callout coach marks increase interaction cost, overload working memory, and fail to improve task performance ([NN/g Onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/)). Put users straight into the real UI. Use onboarding *only* when: (1) required setup/auth blocks value, (2) content must be tailored (e.g., picking a language/workspace), or (3) a workflow is genuinely novel—and then use **pull revelations** (contextual empty-state hints or a skippable 2-minute practice sandbox). Never force visual theme selection during first launch.
- **Settings & smart defaults:** Most users never change defaults—even in search, swapping rank #1 and #2 still left 34% clicking the top slot ([NN/g Defaults](https://www.nngroup.com/articles/the-power-of-defaults/)). Pre-populate safe, high-probability defaults (locale, timezone, currency, most common view), never pre-check opt-in consent/billing extras, organize settings by user task rather than backend tables, and auto-save toggles immediately with confirmation toast instead of making users hunt for a bottom "Save" button `(inference)`.
- **WCAG 2.2 essentials (9 new criteria; 4.1.1 Parsing removed)** ([W3C WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)):
  - **2.4.11 Focus Not Obscured (AA):** Sticky headers, footers, cookie banners, or chat widgets must never *completely* cover the focused element (use CSS `scroll-padding-top/bottom` matching sticky bar heights; AAA 2.4.12 = zero overlap).
  - **2.4.13 Focus Appearance (AAA, good target):** Focus ring area >=2 CSS px perimeter with >=3:1 contrast between focused and unfocused states.
  - **2.5.7 Dragging Movements (AA):** Every drag-and-drop, slider, or kanban move must have a single-pointer click/tap alternative (e.g., Up/Down buttons or "Move to..." menu).
  - **2.5.8 Target Size Minimum (AA):** Every pointer target >=24 × 24 CSS px, *or* a 24 px-diameter circle centered on it intersects no other target (exceptions: inline text links, native controls).
  - **3.2.6 Consistent Help (A):** Repeated help links/chat/docs stay in the same relative order across views.
  - **3.3.7 Redundant Entry (A):** Never ask users to re-type data already entered in the same process—auto-populate or let them select it.
  - **3.3.8 Accessible Authentication (AA):** No memory/transcription puzzles to sign in unless password managers and copy-paste work, or a passwordless alternative (magic link/passkey) exists (AAA 3.3.9 also removes object-recognition CAPTCHAs).

---

## Laws of UX: real numbers and common misuses

| Law | Real number / principle | Common misuse | Correct application |
| :--- | :--- | :--- | :--- |
| **Miller's Law / Cowan** | **4 ± 1 chunks** working memory (Cowan 2001); Miller's 7 ± 2 included rehearsal ([Laws of UX](https://lawsofux.com/millers-law/); [NN/g Working Memory](https://www.nngroup.com/articles/working-memory-external-memory/)). | Capping nav menus or dropdowns at 7 items. | Applies only when users must *recall* across screens (OTP, multi-step comparison). Provide external memory (comparison tables, pinned summaries) and chunk visible lists visually. |
| **Hick-Hyman Law** | Decision time grows logarithmically with choice count & complexity: `RT = a + b log₂(n + 1)` ([Laws of UX](https://lawsofux.com/hicks-law/)). | Hiding 12 clear links inside 3 vague nested menus. | Simplify *time-critical* decisions and highlight a recommended default; well-grouped visible lists beat opaque nested menus (which add clicks + memory load). |
| **Fitts's Law** | Acquisition time scales with distance / target width ([Laws of UX](https://lawsofux.com/fittss-law/)). | Shrinking icons to 16 px or placing Submit far from the last input. | Place primary actions adjacent to focus/thumb zone, use full-width clickable rows, and obey edge-zone touch minimums (42–46 px). |
| **Doherty Threshold** | **<400 ms** round-trip keeps human & system in synchronous flow ([Laws of UX](https://lawsofux.com/doherty-threshold/)). | Adding 500 ms decorative animations to 50 ms clicks. | Optimistically update UI <100 ms; reserve motion for bridging 100–400 ms gaps or signaling spatial state change. |
| **Jakob's Law** | Users spend most time on *other* sites; mental models have huge inertia ([NN/g Mental Models](https://www.nngroup.com/articles/mental-models/)). | Using Jakob's Law as an excuse for bland grey clones. | Keep *mechanics* conventional (Back, search, `Cmd+K`, cart, tabs) while putting brand personality into typography, color, copy, and signature moments `(inference)`. |
| **Tesler's Law** | Every process has irreducible complexity—either engineering or users pay it ([Laws of UX](https://lawsofux.com/teslers-law/)). | Stripping away needed power controls to look "minimal". | Absorb complexity in smart defaults, auto-formatting, and inference; progressively disclose advanced options instead of deleting them. |
| **Postel's Law** | Be liberal in input accepted, conservative in output sent ([Laws of UX](https://lawsofux.com/postels-law/)). | Rejecting `(555) 123-4567` because backend wants digits only. | Parse messy human input gracefully; emit clean, predictable UI states and API payloads. |
| **3-Click Myth** | Empirically false (NN/g). | Cramming everything onto the homepage to avoid a 4th click. | Optimize *information scent* and zero-dead-end progression per click; 4 effortless clicks beat 2 confusing ones. |

---

## Agent self-test procedure (find friction before shipping)

Run this 7-step Cognitive Walkthrough + Stress Audit on the live running app (desktop 1440 px and mobile 390 px) before handing off:

1. **First-time cognitive walkthrough (4 questions per step of top 3 Job Stories):** At every step ask: (a) Will a user know what to do next? (b) Is the control visible without hovering? (c) Does its label match the intended result? (d) Is post-action feedback unmistakable within 400 ms? (Adapted from Wharton/NN/g Cognitive Walkthrough `(inference)`).
2. **Keyboard-only pass:** Unplug the mouse mentally—complete every primary job with `Tab`, `Shift+Tab`, `Enter`, `Space`, arrows, and `Esc`. Verify focus ring visibility (WCAG 2.4.13) and confirm sticky headers/footers never fully hide focused elements (WCAG 2.4.11).
3. **URL & Back-button torture test:** Apply filters, open a drawer/tab, copy the URL into a fresh tab, and press Back/Forward twice. Verify state survives reload, Back closes full-screen overlays instead of skipping two routes, and scroll + trigger focus restore cleanly.
4. **Destructive & form edge-case pass:** Delete an item (verify Undo exists or specific confirmation names the item), focus-then-blur an empty required field (no premature error while typing, instant error clear on fix), paste messy formatted strings into inputs, and submit with network throttled/offline.
5. **State stress test:** Force every screen into **0 items**, **1 item**, **100+ items / 80-char unbroken titles**, **2-second slow network**, **500 API error**, and **403 forbidden**. Fix any layout break, "No records" loading flash, or dead-end copy.
6. **Touch & mobile restructuring check (390 × 844):** Inspect a real screenshot—confirm primary nav restructured (e.g., bottom bar or clean drawer, never shrunken desktop bar), no horizontal overflow, no wrapped multi-line breadcrumbs, and every interactive target >=24 px (AA) / >=44 px for primary & edge controls.
7. **Dragging & no-hover check:** Ensure zero essential actions appear *only* on `:hover`, and every drag/swipe interaction has a clickable button/menu alternative (WCAG 2.5.7).

---

## Decision rules for the skills

- `[functional]` **If** building a data-driven app with >=2 entity types, **then** write an OOUX Object Map + Screen Map + Wireflow (<=40 lines total) before coding any screen; **skip** Empathy Maps, Experience Maps, and Journey Maps unless the user provides real user research.
- `[functional]` **If** an app has 3–5 peer top-level destinations on mobile, **then** use a visible bottom tab bar (icon + 1-word label); **if** desktop, **then** show top nav (3–7 items) or a left sidebar (5+ or nested items)—never hide desktop primary nav behind a hamburger icon.
- `[both]` **If** a viewport drops below 768 px, **then** restructure navigation and multi-column patterns (top bar -> bottom bar/drawer; split view -> list/detail push; wide table -> cards or pinned-column scroll) rather than scaling desktop components down.
- `[functional]` **If** a user action can be reversed or staged (delete to trash, archive, move, send with 5 s delay), **then** execute optimistically and show an `Undo` toast instead of a confirmation modal; **if** truly irreversible and high-cost, **then** show a specific verb-labeled confirmation naming the exact affected object with no default-Enter on the destructive button.
- `[functional]` **If** an operation takes <100 ms, **then** render immediately with no loader or delay animation; **if** 1–10 s, **then** show a content-shaped skeleton (full page) or inline spinner (widget) delayed 150–300 ms; **if** >10 s, **then** show determinate progress + Cancel; **if** >60 s, **then** run in background and notify.
- `[functional]` **If** a screen has >6–8 filter facets, **then** use a vertical left filter sidebar with option counts; **if** <=6 facets on a visual grid, **then** a horizontal toolbar is acceptable. Always show active filter chips + `Clear all` and sync filter state to URL query params.
- `[functional]` **If** validating form inputs, **then** validate errors on `onBlur` (never mid-keystroke on first entry), clear errors live on keystroke once fixed, place icon + text beside the field, and normalize human formatting (spaces/dashes) before rejecting.
- `[functional]` **If** a view displays >=10 comparable multi-attribute records, **then** use a data table with frozen headers, tabular right-aligned numbers, a non-modal edit side panel, and an explicit `Actions` button (not hover-only icon clusters).
- `[functional]` **If** building any interactive screen, **then** implement all applicable states (first-run empty with CTA/sample data, cleared empty, no-results with reset, loading without "No records" flash, partial, error preserving input, offline, no-permission, overflow) before marking done.
- `[both]` **If** designing for daily expert use (IDE, issue tracker, ops dashboard), **then** target compact density (32–36 px rows, inline metadata, `Cmd/Ctrl+K` palette, single-key shortcuts); **if** infrequent/consumer/mobile, **then** use spacious defaults with progressive disclosure.
- `[functional]` **If** shipping any web UI, **then** enforce WCAG 2.2 AA gates: >=24 px target size/spacing (aim 44–48 px on touch edges), single-pointer alternatives to drag, `scroll-padding` so sticky bars never obscure focus, zero redundant re-entry, and paste/password-manager-compatible auth.
- `[functional]` **If** tempted to add an onboarding carousel or coach-mark tour, **then** cut it; fix unclear labels/defaults and teach in context via empty states and pull revelations instead.

---

## Disagreements and open questions

- **Type-to-confirm on catastrophic deletes:** Jakob Nielsen endorses MailChimp-style typed confirmation (`DELETE`) for rare, severe operations ([NN/g 2018](https://www.nngroup.com/articles/confirmation-dialog/)), while Aza Raskin argues non-habitual tasks distract users into focusing on the typing puzzle instead of the consequence, advocating universal Undo/backups instead ([Raskin 2007](https://alistapart.com/article/neveruseawarning/)). *Synthesis:* Use Undo/soft-delete whenever technically possible; use typed resource-name confirmation only when hard deletion is legally or architecturally irreversible.
- **Positive inline validation on every field vs. complex fields only:** Baymard recommends positive checkmarks across *all* form fields to reassure risk-averse users ([Baymard 2024](https://baymard.com/blog/inline-form-validation)), whereas NN/g warns positive indicators on trivial required fields add visual noise and should be reserved for complex inputs like usernames/passwords ([NN/g Form Errors](https://www.nngroup.com/articles/errors-forms-design-guidelines/)).
- **Destructive buttons in top-left corner on mobile:** Some thumb-zone guides recommend placing destructive actions in hard-to-reach top corners to prevent accidental taps, while Steven Hoober explicitly argues *against* this because users frequently cradle or shift grips to reach top controls anyway ([Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)).
- **Target size floor vs. touch ergonomics:** WCAG 2.2 AA sets a legal minimum of 24 × 24 CSS px (to allow dense desktop toolbars), while Hoober/Smashing/HIG/Material require 42–48 px for comfortable mobile touch—agents must not mistake 24 px WCAG compliance for good mobile ergonomics.
- **Open question for skills:** How should an AI agent automatically verify *URL scroll/focus restoration* and *WCAG 2.4.11 focus-not-obscured* in headless browser tests without false positives from dynamic sticky headers? Writing a small Playwright audit helper for `functional-ui-design` would turn those checks from prose into deterministic pass/fail gates `(inference)`.

---

## Sources

- [NN/g — UX Mapping Methods Compared](https://www.nngroup.com/articles/ux-mapping-cheat-sheet/): Taxonomy of empathy, journey, experience maps, and service blueprints + current/future & hypothesis/research framework.
- [A List Apart — Object-Oriented UX (Sophia V. Prater)](https://alistapart.com/article/object-oriented-ux/): 4-step OOUX object mapping process, dropping view nouns, and contextual cross-link navigation.
- [NN/g — Wireflows](https://www.nngroup.com/articles/wireflows/): Why wireflows beat wireframes and abstract flowcharts for dynamic SPAs and mobile apps.
- [NN/g — Mapping User Stories in Agile](https://www.nngroup.com/articles/user-story-mapping/): Activity/step/detail hierarchy, MVP release slicing, and story maps vs. journey maps.
- [NN/g — Task Analysis](https://www.nngroup.com/articles/task-analysis/): Hierarchical Task Analysis (HTA), plans for novice vs. expert paths, and goal vs. task distinction.
- [NN/g — Mental Models](https://www.nngroup.com/articles/mental-models/): Back button mental model (including overlays), single search bar rule, and mental-model inertia.
- [NN/g — IA vs Navigation](https://www.nngroup.com/articles/ia-vs-navigation/): Why IA must precede nav UI selection and the 4-tier limit of inverted-L layouts.
- [NN/g — Flat vs Deep Website Hierarchies](https://www.nngroup.com/articles/flat-vs-deep-hierarchy/): Breadth/depth tradeoffs, grouping long menus, and deep-hierarchy shortcuts.
- [NN/g — Hamburger Menus Hurt UX Metrics](https://www.nngroup.com/articles/hamburger-menus/): Quantitative study (179 users): hidden nav cuts discoverability >20% and slows desktop tasks 39% / mobile 15%.
- [NN/g — Tabs, Used Right](https://www.nngroup.com/articles/tabs-used-right/): Navigation vs. in-page tabs, >=2 selection indicators, single-row rule, no ALL CAPS, tabs vs. accordions.
- [NN/g — Breadcrumbs: 11 Design Guidelines](https://www.nngroup.com/articles/breadcrumbs/): Hierarchy vs. history rule, flat-site omission, and mobile single-parent truncation.
- [Baymard — Horizontal Filtering Toolbars](https://baymard.com/blog/horizontal-filtering-sorting-design): 24% adoption, 6–8 filter limit, and why hidden option counts hurt catalog overview.
- [Baymard — Inline Form Validation](https://baymard.com/blog/inline-form-validation): 31% lack inline validation; avoiding premature validation, live keystroke error removal, and positive validation.
- [NN/g — 10 Guidelines for Reporting Errors in Forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/): Inline placement, icon + color, no tooltip-only errors, and 3-error escalation rule.
- [NN/g — Data Tables: Four Major User Tasks](https://www.nngroup.com/articles/data-tables/): Tables vs. cards, frozen headers/columns, non-modal edit side panels over modals, and batch actions.
- [Scott Hurff — The UI Stack](https://www.scotthurff.com/posts/why-your-user-interface-is-awkward-youre-ignoring-the-ui-stack/): Five screen states (ideal, empty, loading, partial, error) and three subtypes of empty states.
- [NN/g — Designing Empty States in Complex Applications](https://www.nngroup.com/articles/empty-state-interface-design/): Pull revelations, direct task pathways, and avoiding false "No records" flashes during loading.
- [NN/g — Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens/): <1 s no-loader rule, 1–10 s skeleton vs. spinner split, >10 s progress bars, and why frame-only skeletons fail.
- [A List Apart — Never Use a Warning When You Mean Undo (Aza Raskin)](https://alistapart.com/article/neveruseawarning/): Habituation critique of confirmation dialogs and case for Undo-first design.
- [NN/g — Confirmation Dialogs](https://www.nngroup.com/articles/confirmation-dialog/): 8 guidelines for high-consequence confirmations, specific verb buttons, no default Yes, and non-standard confirms.
- [NN/g — Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/): 0.1 s, 1.0 s, and 10 s human perceptual limits and progress-indicator rules.
- [Matt Ström-Awn — UI Density](https://mattstromawn.com/writing/ui-density/): Visual, information, design, temporal, and value density formula + 100 ms / 1 s / 10 s / 60 s wait thresholds.
- [UXmatters — How Do Users Really Hold Mobile Devices? (Steven Hoober)](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php): 1,333-observation grip study (49% one-handed, 36% cradled, 15% two-handed; 33% left-thumb one-handed).
- [Smashing Magazine — Accessible Target Sizes Cheatsheet](https://www.smashingmagazine.com/2023/04/accessible-tap-target-sizes-rage-taps-clicks/): Hoober zone-based touch sizes (27 px center, 42 px top, 46 px bottom) and Actions button vs. table hover icons.
- [Luke Wroblewski — Multi-Device Layout Patterns](https://www.lukew.com/ff/entry.asp?1514): Five responsive restructuring patterns (Mostly Fluid, Column Drop, Layout Shifter, Tiny Tweaks, Off Canvas).
- [NN/g — Mobile-App Onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/): Why deck-of-cards tours fail, skipping onboarding by default, and when customization/walkthroughs are justified.
- [NN/g — The Power of Defaults](https://www.nngroup.com/articles/the-power-of-defaults/): Cornell clickthrough swap study (42%/34% top-slot bias) and how smart defaults act as inline instruction.
- [W3C — What's New in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/): Normative definitions of all 9 new WCAG 2.2 criteria (2.4.11–13, 2.5.7–8, 3.2.6, 3.3.7–9).
- [Laws of UX — Miller's Law](https://lawsofux.com/millers-law/), [Hick's Law](https://lawsofux.com/hicks-law/), [Fitts's Law](https://lawsofux.com/fittss-law/), [Doherty Threshold](https://lawsofux.com/doherty-threshold/), [Tesler's Law](https://lawsofux.com/teslers-law/), [Postel's Law](https://lawsofux.com/postels-law/): Quantitative origins (<400 ms Doherty, Miller 7 ± 2 + Cowan 4 chunks, Hick-Hyman, Fitts, Tesler, Postel).
- [NN/g — Working Memory and External Memory](https://www.nngroup.com/articles/working-memory-external-memory/): Baddeley & Hitch working memory limits, why developers overestimate user capacity, and external-memory UI patterns.
- Local captures inspected: `C:/skills/research/ui-design/_captures/airbnb/` and `linear/` (`1440-light-00.png`, `390-light-00.png`) for responsive nav restructuring and dense dual-rail workspace layout.
