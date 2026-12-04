# Motion plan

Three levels. Use the lowest level that achieves the effect.

| Level | Use for | Technology |
|---|---|---|
| 1. Micro-interactions | Buttons, links, cards, swatches, menus, drawers | CSS transitions (`--duration-fast`, `--duration-base`) |
| 2. Scroll reveal | Content below the first screen | `data-reveal` + IntersectionObserver in `theme.js` |
| 3. Signature moments (max 2) | Ingredient storytelling, routine sequence | GSAP + ScrollTrigger, loaded on demand from `assets/` |

## Hard rules

- Hero / first-screen image: no fade, no reveal, no lazy loading, `fetchpriority="high"`.
- Price, Add to cart, variant change feedback: never delayed by animation.
- Only `transform` and `opacity` are animated.
- Reduced motion (OS setting) or theme setting "Animations: off": every effect falls back to its end state instantly.
- Nothing depends on hover: every hover effect also has a `:focus-visible` equivalent and works on touch.
- Autoplay slideshows and videos are muted and have a visible pause control.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 200ms | Hover, focus, small state changes |
| `--duration-base` | 400ms | Drawers, accordions, reveals |
| `--duration-editorial` | 800ms | Level 3 storytelling only |
| `--ease-standard` | cubic-bezier(0.2, 0, 0, 1) | UI movement |
| `--ease-emphasis` | cubic-bezier(0.16, 1, 0.3, 1) | Reveals and editorial motion |
| `--reveal-distance` | 24px | Scroll reveal start offset |

## Element plan

| Section / element | What moves | Trigger | Duration / easing | Tech | Reduced motion |
|---|---|---|---|---|---|
| Buttons | Background / color fade | Hover, focus | fast / standard | CSS | Instant |
| Product card | Second image fades in, slight image scale (1.03) | Hover, focus-within | base / standard | CSS | Second image shown without fade, no scale |
| Header | Hides on scroll down, shows on scroll up (setting: on-scroll-up) | Scroll | base / standard | CSS + small JS | Always visible |
| Header (transparent) | Background fades from transparent to frosted cream glass (88% opaque + blur) with a gold hairline once the page scrolls; gold reading-progress line grows with page scroll (CSS scroll-driven, where supported) | Scroll | base / standard | CSS + small JS | Instant; no progress line |
| Header menu panel | Opens like a curtain (clip-path from the top); Shop all, columns and arch card rise in with 60ms stagger; page behind dims | Click, Enter/Space | editorial / emphasis | CSS | Instant, no dim animation |
| Header logo / cart | Gold rule under the text logo widens on hover; cart bubble pops on `cart:updated` | Hover, focus, event | base / emphasis | CSS + small JS | No pop |
| Header panels (search, localization) | Panel fades in and drops 0.5rem; link underline grows from the center on hover/focus | Click, Enter/Space, hover | base / emphasis, fast / standard | CSS | Instant |
| Announcement bar | Messages roll: new one rises in from below, old one leaves upwards (reversed for previous); autoplay on by default (5s), pausable, pauses on hover/focus | Click / timer | fast / standard | CSS + small JS | Instant; autoplay never runs |
| Mega menu / drawers | Slide + fade | Click, Enter/Space | base / emphasis | CSS | Instant open/close |
| Hero (split slideshow) | No motion on the images on load (LCP); the gold seam line draws in from the top (1.4s). Curved seam bends toward the mouse / a focused corner link (rAF easing, fine pointers only). Seam shine: gold gradient line with warm glow and three resting sparkles; a glint sweeps down the line and the sparkles flare (finite, under 5s) after load, after each slide change and when the mouse enters (at most every 5s); a soft light follows the mouse along the seam. Slide change: new slide wipes in from the right edge (clip-path), seam line redraws; images settle from 1.08 scale; corner links fade in. Autoplay (setting, default 6s) with progress bar, pause button, pauses on hover/focus/hidden tab | Click / timer / pointer | editorial / emphasis | CSS + small JS | Instant change, no autoplay, no pause button, seam stays still |
| Stage hero (home v2) | Load and every shade change: product rises 48px into place (stays opaque: LCP), shadow widens, giant word letters rise in turn (60ms stagger), gold arch draws, ingredient shapes drift in, copy fades up. Then the product floats 3 cycles (about 5s) and stops. Shade change: new shade opens as a circle from the picked swatch (clip-path, 900ms), old product sinks. Pointer: product tilts up to 7deg, word / arch / shapes drift at different depths (fine pointers only). Scroll: product sinks and shrinks to 0.86, word rises faster (CSS scroll-driven, where supported). Autoplay (setting, default 6s): gold progress line fills, then the next shade wipes in from its swatch; pause button; holds while copy/swatches are hovered, focus is inside, tab hidden or hero off screen | Load / click, arrow keys / pointer / scroll | editorial / emphasis | CSS + small JS (no GSAP) | Everything in its end state, instant shade change, no tilt, no scroll effect, no autoplay, no pause button |
| Stage hero frame "halo" (default) | Disc grows in from 0.85 scale, gold ring draws round clockwise (1.6s), sparkle on the ring pops once, podium rises 28px with the product and sinks with the outgoing shade; disc and ring drift with the pointer at different depths | Load / shade change / pointer | editorial / emphasis | CSS | Everything static, fully drawn |
| Stage hero "Cream studio" (optional settings; not used on home v2) | Studio background stays still; arch panel in the shade colour grows in from its base (0.85 scale), offset gold outline and gold floor line come with it; product rises onto the floor line with a soft floor shadow (no podium). Slide change (transition "fade"): soft 1s crossfade of the whole shade, old product sinks | Load / shade change | 1s / standard | CSS | Everything static, instant shade change |
| Stage hero rail (interactive swatches) | Gold line links the swatches. Hover / focus / selected: swatch grows to 1.12, pales, and the slide's product peeks up inside it; label nudges 4px; product count opens under the label. Selected swatch: dark ring fills round it over one autoplay slide (same timer as the progress line, pauses with it) | Hover / focus / autoplay | base / emphasis; ring = autoplay duration, linear | CSS (@property --ring) | No movement; product shown in the selected swatch; full static ring |
| Stage hero pattern | Tone-on-tone arch lattice (or dots) settles in from 1.04 scale on load; drifts up to 10px with the pointer | Load / pointer | 1.6s / emphasis | CSS | Static pattern |
| Header logo (home v2, data-logo-reveal) | Hidden while the hero is on screen; once it scrolls away the FAIR letters drop in one by one (70ms stagger) and the gold rule draws; header stays shown 1.4s so the moment is seen | Scroll (IntersectionObserver) | editorial / emphasis | CSS + small JS | Logo appears instantly |
| Collection list (compact round row) | Items reveal with a stagger; on hover/focus the offset gold ring slides home around the photo and the photo zooms to 1.06 | Scroll / hover, focus | editorial / emphasis | Level 1 + 2 | No zoom, ring moves instantly |
| Featured collection (bestsellers) | Cards reveal with a stagger; product lifts 0.6rem + scale 1.03 on hover/focus; quick add slides up (always visible on touch); smooth scroll on prev/next; gold progress line follows scroll | Scroll / hover, focus / click | base / emphasis | Level 1 + 2, small JS | Instant, no smooth scroll |
| Ingredient spotlight | Photo settles from 1.06 scale, info card rises in, gold line grows under the selected active | Click, arrow keys | editorial / emphasis | CSS + component-tabs.js | Instant |
| Routine steps | Gold line draws, steps rise in order on reveal; on Morning/Evening switch the steps replay their rise; toggle thumb slides | Scroll / click, arrow keys | editorial / emphasis | Level 2 + CSS | Instant, line fully drawn |
| Statement | Section pins; words go from faint (3:1, large text) to full color in reading order; inline images/icons go from 35% to full opacity | Scroll | fast / standard per word | Level 2 JS (no GSAP) | Full color, normal height, no pinning |
| Statement film (home v2, data-film) | After the words are lit (first 25% of a 350vh pinned track, about 0.7 screens of scroll), the film rises 70vh from the bottom as an arch-topped card (32% wide) below the text, then grows to the full screen (clip-path inset to 0, radius to 0, video scale 1.18 to 1) while the text drifts up and fades. Video muted, plays only while visible, pause button follows the visible edge | Scroll | scroll-linked, ease-out cubic | Level 2 JS (no GSAP) | Film is a static 16:9 arch-topped block below the text, no autoplay, button plays it |
| Section headings and grids below the fold | Fade-up, 60ms stagger | Enter viewport | base / emphasis | Level 2 | Visible immediately |
| Ingredient spotlight | Pinned image, ingredient cards step through | Scroll | editorial / emphasis | GSAP ScrollTrigger | Plain stacked layout |
| Routine steps | Step line draws, steps appear in sequence | Enter viewport | editorial / emphasis | GSAP or Level 2 | Static list |
| Swatches | Selected ring scales in | Click, keyboard | fast / standard | CSS | Instant |
| Add to cart | Button loading state, cart count bump | Click | fast / standard | CSS | Instant |

Add a row for every new animated element before building it.
