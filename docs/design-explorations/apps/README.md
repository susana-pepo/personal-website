# My apps: three variants

Study: open `apps-section.html` through the dev server (`npm run dev`, then
<http://localhost:5173/docs/design-explorations/apps/apps-section.html>) so it loads the Geist fonts from
`src/assets/fonts`. Every mockup is live. Nothing under `src/` was changed.

The brief: a new section, "My apps", a little like an app store. Six apps (Sleep Score, Cycle tracker,
Wardrobe, Sideryus, Apartment studio, Habit tracker), each with a page holding a screenshot slider and
two short lines: the problem and what was built. Work stays as it is.

| Variant | Idea | Score |
| --- | --- | --- |
| A · The store list | List of apps; choosing one pushes its page (‹ My apps top left) | 73 |
| B · Search results | Every app inline with its screens and both lines | 54 |
| C · Icon row | Six icons as tabs, the chosen app's page below | 66 |

Both independent critics (design system and code; UX and owner fit) picked A, with each row's second
line being the problem itself. The study shows that refined A live.

Before building, the slider must claim its own drag (as `.crate` does in `usePanelGestures.ts`):
today a swipe that reaches a scroller's end turns the panel to the next section. It needs 44px
buttons for pointer devices only, a clipped peek (no bleed past the page), alt text per screen, live
reduced motion, and lazy images with a final-size placeholder. "My apps" would be the first section
no room object opens, so the genie's no-object path and a seventh tab on tablets need checking.

Open decisions: A refined or C; how visitors find the section (tab only, a painted object later, a
masthead link); real screenshots with demo data for Sleep and Cycle (they would otherwise show real
health data) and stand-in clothes for Wardrobe; all copy, which is draft; Sideryus or Sidereus.

Side finding: DESIGN.md §4 still describes the old Work tablet (three files, chevrons, dots).
