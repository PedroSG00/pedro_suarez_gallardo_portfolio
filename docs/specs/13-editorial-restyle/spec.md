# Spec 13 — Editorial and responsive refinement

The existing portfolio should read as one editorial piece for recruiters and
potential clients. Keep the bilingual copy, cream/black palette, monospace
typography, numbered sections, and each section's signature interaction.

## Acceptance criteria

- At 1440 × 900 and 1366 × 768 the hero name, pitch and both actions share the
  first view with normal or reduced motion. On mobile the hero distributes its
  content across the first view, grows when needed and leads into About.
- All three lines of the name align to the left. The actions share the grid's
  right edge and sit side by side on short desktop screens.
- Section labels and content edges follow the same grid. One inset horizontal
  rule defines each section heading, with open margins along both sides. The
  technology canvas retains its drafting grid. About frames the original color
  portrait with a thin rule and uses the page surface inside the frame in both
  themes. Its reading column aligns the biography and qualities. Work keeps
  scannable rows and pointer-only inversion.
- Stack keeps a labelled view and list switch, with clear separation between
  controls, canvas and inspector. With WebGL, the drag hint sits in the empty
  slot in both projections. The inspector explains how to select a card. The
  list still works without WebGL and remains readable without JavaScript.
- Contact has a display headline and a primary, selectable email address.
  At narrow sizes the address can break at `@` before breaking inside a word.
  The footer keeps its links and address. Links retain their original
  theme-aware inversion on hover.
- In both languages, the hero identifies a full-stack web development profile
  and names the frontend and backend stack. About grounds those skills in
  real work, and Contact invites enquiries about roles and freelance web
  projects. The home title and description summarize that same profile.
- Localized 404 pages share the portfolio's visual style and provide a direct
  link back to the corresponding home. Their existing status and language
  switch are preserved.
- Validate both languages and themes, desktop/tablet/mobile, 320 CSS pixels,
  200% text, keyboard navigation, reduced motion and a separate scroll-motion
  fallback. Existing navigation, destinations, and motion acceptance tests
  still pass.

No new sections, dependencies, unverified claims, or global theme changes.
