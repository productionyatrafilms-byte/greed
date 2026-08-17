# what-is-greed.html — Build Instructions

## Source
Figma file `120Fs07u1tbBmfMDub7AF8` (GREED), canvas 1920x1080 per frame.
Read via figma-desktop MCP `get_metadata` (exact x/y/w/h/layer-names for every node below —
confirmed live). `get_design_context` (code-gen / exact hex & font values) timed out
repeatedly on this file in this session — colors/fonts below are therefore inferred from
this project's ALREADY-ESTABLISHED palette (assets/css/globle.css, assets/css/style.css)
rather than pulled fresh from Figma. Re-run `get_design_context` per-node later and correct
any color/font drift once the desktop plugin responds.

## Navigation
← from: index.html (topic-1 card)
→ to: what-are-we-greedy-for.html

## What this page actually is
NOT a Swiper slider. It is a 2-step animated "treasure chest" story with a fill-progress
dot indicator (`POINT LAVEL`: two `Ellipse` dots joined by a `Rectangle 28` fill-bar that
grows from ~11% to 100% width as the story advances from step 1 to step 2). Left/right
`NAVIGATION` instances (971,941 / 179,941 screen-relative) step forward/back through the
2 steps (and out to prev/next topic page at the ends); the top-left instance (65,34) is the
back-button to index.html; top-right `LANG` (1649,44) is the existing global language
switcher — reuse `.language-container` from index.html verbatim, do not rebuild.

Across every frame the chest ("visual" group) animates in place: closed box (`peti 1` +
`petii_1 1`) → lid separates (`COVER 1` + `BOX 1`) → fully open, tall reveal (`Mask group`
grows, `jwl 1` jewel + `green 1` gem + `rock 1` become visible). The chest container itself
also moves position/size between steps (bottom-anchored small in step 1 start states,
moves up and grows tall mid-animation, returns to a bottom position in step 2).

Frames 110 (`101:5524`) and 118 (`109:5986`) are bare "point 1 bg" background-only nodes —
these are transition/hold frames with no unique content; skip them as distinct HTML states,
they're covered by the CSS transition between the surrounding states.

## Frame Guidelines

### Step 1 — "Greed is when you always want more and more of something, even if you already
have enough" (node-id=115-7049 → 115-7178 → 105-6121 → 109-5827 → 109-5747)

  1- read frame 123 (node-id=115-7049) as the step-1 REST state
    1.1- `visual` (chest) — bottom-anchored: left 34.4%, top 87.1%, width 35.6%, height 41.3%
      (Figma x660 y941 w683 h446 / 1920x1080). Closed-box state: `peti 1` (lid) + `petii_1 1`
      (base) only, `jwl 1`/`green 1`/`rock 1` hidden or minimized.
    1.2- `TITLE` pill — top 2.8%, left 34.9%, width 30.2%, height 7.8% (x669 y30 w580 h84).
      Text "1.What is Greed ?" → compose from existing `num-1` + `title-1` i18n keys
      (data.json) — do not duplicate the numeral/title as a new key.
    1.3- `text` panel — left 29%, top 76.9% (frame123) shifting to top 75.6% (frame116/117)
      as the chest rises, width 42%, height 18.3% (x557 w806 h198). New i18n key
      `wig-text-1` (added to data.json this pass — English confirmed from Figma; Hindi/
      Gujarati are draft translations flagged for native-speaker review, see report).
    1.4- `boy` instance — decorative character, slides in from off-canvas left (x=-547) in
      frame123 to on-canvas (x=273) in frame111+; animate translateX on scene entry.
    1.5- `POINT LAVEL` — fill-bar width 20/178 (~11%) at rest, i.e. first dot lit only.
  2- frame 124 (node-id=115-7178) — same content as frame123, `boy` mirrored/repositioned
     (x=273 vs -547) and a stray `NAVIGATION` in the top-left slot instead of `home` — treat
     as the same visual state, just confirms the back-button slot is a shared component.
  3- frame 110 (node-id=101-5524) — bare background transition frame, no unique markup.
  4- frame 111 (node-id=105-6121) — chest begins opening: `visual` moves to left 27.1%
     top 113.2%(off-bottom, mid-transition) width 45.1% height 20.6%; `peti`/`petii` swapped
     for `COVER 1`/`BOX 1` (lid lifted off base). Same TITLE/text/point-label as frame123.
  5- frame 116 (node-id=109-5827) — TWO `visual` groups present, one hidden (old closed
     state, for crossfade) one visible (opening state) at top 57.7% — confirms this is a
     crossfade, not a hard cut: implement with a CSS opacity crossfade between the closed
     and opening chest images, ~400-600ms.
  6- frame 115 (node-id=109-5747) — chest FULLY open, tall reveal: `visual` left 27.1%
     top 16.9% width 45.1% height 79.2% — `Mask group` grown to 815x734, `jwl 1`/`green 1`/
     `rock 1` all visible. This is the step-1 climax state; hold briefly then either
     auto-advance or wait for right `NAVIGATION` click to go to Step 2.

### Step 2 — "It's like having a big plate of your favourite cookies and still wanting the
whole box." (node-id=109-5905 → 109-5986 → 112-6560 → 112-6577 → 112-6613 → 112-6594 → 115-7311)

  7- frame 117 (node-id=109-5905) — chest resets toward closed (mirrors frame116's crossfade
     in reverse), text panel drops to bottom (top 108%), `boy`/`point 1 bg` hidden — this is
     the transition INTO step 2.
  8- frame 118 (node-id=109-5986) — bare background transition frame, skip as unique markup.
  9- frame 119 (node-id=112-6560) — Step-2 text swaps in: new i18n key `wig-text-2` (English
     confirmed from Figma; Hindi/Gujarati draft, flag for review). Chest crossfading again
     (two `visual` groups, one hidden bottom-anchored closed, one visible). `POINT LAVEL`
     fill-bar still ~11% (first dot) at the very start of step 2.
  10- frame 120 (node-id=112-6577) — three `Group 132131438[5,7,8]` instances appear
      off-canvas right (x=1965, just past the 1920 canvas edge) at top 36.4%/45.8%/55.3%,
      width 18.5% height 7.8% each — these are the "things we're greedy for" example
      cards, about to slide in. **Content of these 3 groups could not be read** —
      `get_design_context` timeout blocked reading their child text/icon layers. Built as
      placeholder cards (icon slot + "Example" label) — replace with real Figma content
      once the design-context tool responds again. `POINT LAVEL` fill-bar now 106/178
      (~60%) — mid-fill, confirms the bar fills WHILE step 2's content builds in, not as a
      discrete step-1→step-2 jump.
  11- frame 122 (node-id=112-6613, listed twice in the frame index — same node, one entry)
      — chest fully open/tall again (left 27.1% top 16.9% w45.1% h79.2%, same geometry as
      frame115's climax), the 3 Group cards have slid fully on-canvas (x=1535, top same
      rows) — animate translateX from x=1965→1535 (i.e. −430px ≈ −22.4vw) in sync with the
      fill-bar completing. `POINT LAVEL` fill-bar now 182/178 (100%, both dots lit).
  12- frame 121 (node-id=112-6594) — chest settles back to a bottom-anchored open state
      (left 27.1% top 112.3%(off-bottom again, or a shorter 414h variant — treat as the
      settle/rest pose), text panel bottom-anchored (top 112.6%), `boy`/`point 1 bg` hidden.
  13- frame 125 (node-id=115-7311) — final rest state: chest back to CLOSED (`peti 1`
      present again) at left 34.4% top 86.2%, text panel bottom (top 112.6%), decorative
      `boy srop` instance slides fully off-canvas right (x=2033) — this is the exit
      transition toward what-are-we-greedy-for.html when right `NAVIGATION` is clicked.

## Global elements (do not rebuild — reuse index.html's existing implementation)
  - Background image → `[bg-img]` (assets/images/bg-img.png via `main` background, same
    as index.html/style.css)
  - Back button (top-left, `home`/`NAVIGATION` slot at x65 y34) → reuse `.back-btn` pattern
    from globle.css, href="index.html", icon assets/images/back-btn.png
  - Language switch (top-right `LANG` slot) → reuse `.language-container` verbatim from
    index.html + assets/js/app.js + assets/json/data.json (data-lang-key mechanism)
  - Left/right `NAVIGATION` slots (x179/x1758, y941) → step prev/next arrows, assets/images/
    prev-btn.png + next-btn.png, wired to a small step-controller in a new
    assets/js/what-is-greed.js (prev at step 1 → index.html, next at step 2 → what-are-we-
    greedy-for.html)

## Known gaps for follow-up (see report to user)
  - Exact hex colors / font sizes for TITLE pill, text panel, and chest artwork are inferred
    from this project's existing palette, not freshly pulled from Figma (get_design_context
    timeout). Verify once the tool responds.
  - No PNG assets exist yet for peti/petii/COVER/BOX/jwl/rock/green layers — built as CSS
    shapes (placeholder chest/jewel/gem art) pending real exports into assets/images/.
  - Content of the 3 "Group 132131438x" example cards in step 2 is unknown — placeholder
    "Example" cards only.
  - Hindi/Gujarati copy for `wig-text-1`/`wig-text-2` are draft machine translations, not
    pulled from any Hindi/Gujarati Figma text layer (none were found) — flag for native
    review before shipping.
