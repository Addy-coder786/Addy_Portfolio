# Mobile test report

Date: 6 December 2026. Covers the responsive and mobile pass over the portfolio (`/`), the résumé (`/resume`) and the privacy page (`/privacy`).

## How it was tested

All testing was automated, in headless Chrome with mobile emulation: touch input, mobile viewport, and device pixel ratio 2. WebGL ran in software (SwiftShader), so frame rates are not representative of real phones. **No real device was tested, and neither were Safari or Firefox.**

Each page was loaded at every size below, scrolled top to bottom, and checked at each screen for:

- horizontal overflow and elements past the screen edge;
- tap targets under 40px on touch screens (24px with a mouse);
- text under 11px;
- text clipped with an ellipsis.

That is 17 sizes × 3 pages = 51 runs. Screenshots were taken screen by screen at 320, 390, 768 and 1440px wide.

| Group | Sizes (CSS px) |
|---|---|
| Phones, portrait | 320×568 (iPhone SE 1st gen), 360×780 (common Android), 375×667 (iPhone SE), 390×844 (iPhone 13/14/15), 414×896, 430×932 (Pro Max) |
| Phones, landscape | 667×375, 844×390, 932×430 |
| Tablets, touch | 600×960, 768×1024, 820×1180, 1024×1366 |
| Desktop | 1024×768, 1280×800, 1440×900, 1920×1080 |

Other checks run:

- **Build checks:** `npm run check` passes: typecheck, lint, 85 tests and the production build.
- **Touch suite (390px), 9 of 9 pass:**
  - Swiping over the 3D hero scrolls the page.
  - The menu opens and makes the page behind it inert.
  - Tab stays inside the open menu.
  - A menu link closes the menu and scrolls to its section.
  - Swiping moves the screenshot gallery.
  - No page errors.
- **Interaction suite:** all pass. It covers nav links, the active-section indicator, the project modal's focus handling, skills tabs, achievement filters, explore mode, the mobile menu, reduced motion and the no-WebGL fallbacks.
- **Deep links:** 20 of 20. Five sections, each on desktop and mobile, with and without reduced motion.
- **Content Security Policy:** no violations.
- **Hero layout:** no clash between the copy, nav and bottom bar at 1024×768, 1024×600, 820×1180, 768×1024, 390×844 and 360×640.

## Issues found

There was no horizontal overflow at any size, before or after the changes. The problems were these:

1. **Hero on short phones (320×568).** The copy was taller than the screen, because about 208px was held as padding for the desktop stats bar. That pushed the name up behind the nav.
2. **Hero on landscape phones.** The name was cut off at the top, and the floating 3D module labels sat on top of the introduction.
3. **Mobile menu.** It couldn't scroll: in landscape its content is 564px on a 375px-tall screen, so the last links were unreachable. Tab could also leave the open menu for the page behind it.
4. **Small tap targets:**
   - the Bit Flare "Also from the team" chips (30px);
   - "See the team's record" (20px);
   - the contact email link (28px);
   - the logo link (39px);
   - the menu footer links;
   - the hero module labels on touch tablets (29px);
   - the desktop nav on a touch iPad Pro (32px);
   - the résumé links (14–16px).
5. **Small text.** About 170 text elements per phone screen were under 11px, mostly the 9–10.5px mono labels.
6. **Achievements ledger.**
   - Event names and hosts were cut off with "…" on phones and at 1024px.
   - Each result's detail text existed only as a mouse-hover tooltip, so touch users couldn't see it.
7. **Project gallery.** Screenshots could only be changed with the arrow buttons. There was no swipe.
8. **Résumé on phones.** It kept its print type size (about 10.7px).
9. **3D on phones.**
   - Three scenes (hero, Bit Flare, Contact) rendered at pixel ratios up to 1.4–1.6.
   - Nothing adapted to the frame rate.
   - Scenes kept their GPU memory after you scrolled away.

## Fixes

| Area | Change | Files |
|---|---|---|
| Hero, short portrait phones | Spacing reclaimed from the hidden stats bar. The scroll cue is dropped, the buttons share one row, and the name size follows screen width. | `src/styles/index.css`, `src/sections/Hero/Hero.tsx` |
| Hero, landscape phones | A layout for the shape: name on the left, introduction on the right, actions underneath. The module labels and scroll cue are hidden there. | `src/styles/index.css`, `src/sections/Hero/ModuleLabels.tsx` |
| Mobile menu | Scrolls when taller than the screen, with link size following screen height. The page behind is inert while open, and Tab cycles inside the menu. Footer links are 44px targets, and the menu respects notches and the home indicator. | `src/components/navigation/Navbar.tsx` |
| Nav bar | Respects notch insets in landscape. The logo link is 44px. On touch tablets the desktop nav links grow to 44px. | `src/components/navigation/Navbar.tsx` |
| Tap targets | On touch screens these grow to 44px: the Bit Flare chips, the "See the team's record" link and the hero module labels. The contact email link gets padding. | `BitFlare.tsx`, `Achievements.tsx`, `ModuleLabels.tsx`, `Contact.tsx` |
| Small text | Phones get an 11px floor for the small mono labels. Desktop sizes are unchanged. | `src/styles/index.css`, `src/sections/Projects/Projects.tsx` |
| Achievements ledger | Each row is a native expandable row that works with tap, click and keyboard. Text wraps instead of truncating, the badge sits above the name on phones, and the detail shows when opened. | `src/sections/Achievements/Achievements.tsx` |
| Project gallery | Swipe left or right to change screenshot, with a "swipe for more" hint on touch screens. Bottom padding clears the home indicator. | `src/sections/Projects/ProjectModal.tsx` |
| Résumé | On screens up to 860px wide the page is scaled up 1.14× and its links get taller tap areas. Printing is unchanged. | `src/resume/resume.css` |

## Performance

On phones and tablets ("mid" tier):

- **Pixel ratio capped at 1.25.** It was 1.4 for the hero, 1.6 for Bit Flare and 1.5 for Contact. A 3× phone screen otherwise renders over twice the pixels.
- **Adaptive resolution in all five 3D scenes.** A frame-rate monitor steps the resolution down in 0.25 steps to 1× when a device struggles, and back up when it recovers (`src/scenes/shared/quality.tsx`).
- **Lighter scenes:**
  - hero particles 220 → 120, and its reflection map 128 → 64px;
  - Bit Flare particles 160 → 70.
- **Contact scene off on phones and tablets.** It's a faint backdrop behind text, so its static ring is used instead. That's one less WebGL context.
- **GPU memory freed off-screen.** The hero and Bit Flare scenes unmount when more than 1500px off-screen, then cross-fade back in on return (`src/components/three/SceneSlot.tsx`).

Already in place, and checked:

- Each scene's code loads only when the scene nears the screen.
- Rendering pauses off-screen.
- Low-end devices, no-WebGL browsers and `?lite` get static illustrations.
- Reduced motion is respected.
- Images are WebP and lazy-loaded.
- Fonts are self-hosted and preloaded.

## Remaining limitations

- No real phone, tablet, Safari or Firefox has been tested. Real-device frame rates are unmeasured.
- Notch and home-indicator spacing (`env(safe-area-inset-*)`) can't be verified in Chrome emulation, where the insets are zero. It needs a check on an iPhone.
- The 3D library (about 244 kB gzipped) still loads on phones, because the hero renders in 3D there.
- The QueueLess screenshot frame's address text is cut off with "…" on phones. It's decorative.
- The flagship cards' buttons measure 40px while the cards are stacked, because the stack draws cards slightly scaled down. The buttons themselves are 44px.
- Résumé links are 36–39px tall on phones. That's above the 24px WCAG 2.2 minimum but below the 44px Apple recommends.
- The audit still lists résumé text as small, because CSS `zoom` isn't reflected in computed font sizes. Rendered, it's about 12px.
- The site has no forms, so on-screen keyboard behaviour didn't apply.
