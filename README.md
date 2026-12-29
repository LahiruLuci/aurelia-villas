# AURELIA — Private Ocean Villas

A premium demonstration website for a fictional ultra-luxury boutique villa
brand on Sri Lanka's southern coast. Built to show hotel and villa owners an
international-standard hospitality experience: cinematic full-screen hero,
integrated guest reflections, editorial typography and calm, expensive motion.

**Phase 1:** design system, premium navigation + full-screen menu,
cinematic three-scene hero with synchronised sample testimonials,
pointer/scroll motion, villa preview panel and a functional reservation
inquiry panel.

**Phase 2:** THE AURELIA EXPERIENCE discovery section below the hero —
editorial introduction ("A little closer to paradise."), a
scroll-controlled expanding property photograph, interactive hotspots
(pool / villas / terrace) with a desktop information panel and mobile
panel + feature selector, and a quiet closing action that opens the
villa preview.

**Phase 3:** THE VILLA COLLECTION interactive showcase
("Find your kind of escape.") — editorial villa selector with sliding
underline, cinematic layered photograph transitions, up-next preview,
per-villa galleries, detail drawer and reservation preselection, with a
dedicated swipeable mobile experience.

**Phase 4:** A DAY AT AURELIA — a scroll-controlled
day-to-night transformation of one matched villa photograph set
(dawn → morning → golden hour → twilight → night), with an interactive
draggable timeline, animated clock and dedicated mobile experience.
Chapter copy/times live in `src/data/dayExperience.ts`.

Day-experience photographs are supplied local WebP files. Because the
GitHub snapshot push for this repo is text-only, they are stored as
base64 text in `assets/day-experience/` and restored into
`public/images/day-experience/` by `scripts/decode-day-images.mjs`
(runs automatically via `predev`/`prebuild`). If the WebP files are
later uploaded to GitHub directly, delete the `.b64` files, the script
and the pre-hooks.

**Phase 5:** THE ART OF DINING — deep-evergreen editorial
section ("Flavours of the island. Moments to savour.") with asymmetric
photography, an interactive three-chapter dining accordion with
synchronised photograph transitions, a parchment sample-menu booklet
(five categories, no prices) and a private dining enquiry with preview
and copy. Content lives in `src/data/dining.ts`.

**Phase 6:** THE WELLNESS SANCTUARY — natural-linen
editorial section ("The luxury of slowing down.") with an arch-shaped
photograph reveal, original botanical line art, an optional 30-second
breathing moment, and a "How would you like to feel?" ritual selector
(four configurable rituals, details drawer, wellness enquiry with
preview and copy). Content lives in `src/data/wellness.ts`.

**Phase 7:** BEYOND AURELIA — DISCOVER SRI LANKA, an
ivory editorial section ("Beyond the villa. Into the island.") with a
pinned horizontal journey through six configurable Sri Lanka
destinations on desktop (progress route line, arrows, skip, internal
parallax, Explore cursor), a native swipe gallery on touch/small
screens, immersive destination details, and an island-journey enquiry
with multi-select experiences, preview and copy. Content lives in
`src/data/experiences.ts`; photography is from the Pexels CDN (see
`ASSETS.md` for sources and authenticity notes).

**Phase 8 (this release):** THE AURELIA GALLERY — a midnight-evergreen
floating photography exhibition ("A collection of moments.") with
multi-layer scroll/pointer parallax, a View cursor, shared-element
expansion into a full-screen viewer (24 photographs, five categories,
filmstrip, keyboard/swipe, zoom), and a dedicated mobile magazine
composition. Content lives in `src/data/gallery.ts`. Remaining homepage
sections come later.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS v4
- GSAP + ScrollTrigger + `@gsap/react` (primary animation engine)
- Lucide React icons
- Cormorant Garamond + Manrope via `next/font`
- Photography from the Unsplash and Pexels CDNs (see `ASSETS.md`)

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
npm run lint
npx tsc --noEmit
```

Deploy: import this repository into Vercel (framework preset: Next.js) and
deploy — no environment variables are required.

## Customise for another hotel

Brand content is separated from components. Edit these files only:

| What | File |
| --- | --- |
| Hotel name, subtitle, location, SEO title/description, contact + WhatsApp number, autoplay timing | `src/config/site.ts` |
| Menu items (future sections are "coming soon" until built) | `src/config/navigation.ts` |
| Hero slides: headlines, copy, CTA, photographs, overlay strength | `src/data/heroSlides.ts` |
| Guest testimonials (replace samples with verified reviews) | `src/data/testimonials.ts` |
| Villa collection: names, categories, copy, capacities, amenities, cover + gallery photographs (single source of truth for showcase, preview panel and reservation) | `src/data/villas.ts` |
| Gallery photographs, captions, categories, featured placement | `src/data/gallery.ts` |
| Discovery section copy, property photograph, hotspot titles/descriptions/coordinates | `src/data/propertyDiscovery.ts` (recalibrate hotspot % coordinates against any new photograph, desktop and mobile crops separately) |
| Colours and typography scale | `src/app/globals.css` (`:root` variables) |
| Fonts | `src/app/layout.tsx` |

Components live in `src/components/` (`layout/`, `hero/`, `discovery/`,
`booking/`, `villas/`, `ui/`), shared logic in `src/lib/`, types in
`src/types/`.

### WhatsApp inquiries

Set `contact.whatsappNumber` in `src/config/site.ts` (international format,
digits only, e.g. `94771234567`) and the reservation panel will open a
pre-filled WhatsApp inquiry. While it is empty, guests see an inquiry
preview with a copy button — nothing is sent, and no availability or
booking is ever falsely confirmed.

## Location / arrival (Phase 09)

`src/data/locations.ts` holds the illustrated Sri Lanka map (Natural
Earth outline), arrival points with real coordinates, and the property
location config. It ships in demonstration mode (`isDemo: true`):
illustrative southern-coastal region and routes, no invented address,
distances or directions. A real owner sets `isDemo: false` plus a real
address/coordinates (and optional verified distance/duration per
arrival point) to enable the Google Maps directions action.

## Final reservation & footer (Phase 10)

The closing section (`#reserve`) and signature footer (`#contact`)
complete the homepage. One inquiry state (dates, guests, preferred villa,
message) is shared by the floating reservation bar, the reservation
panel and villa-collection preselection — edit capacities in
`src/data/villas.ts`, the closing photograph and footer/contact/social/
legal configuration in `src/config/site.ts`. The custom date-range
calendar validates against the property timezone (`Asia/Colombo`) and
never implies real availability, prices or confirmation; with no
WhatsApp number configured it produces a copyable enquiry preview.

## Important limitations (demonstration build)

- **Fictional brand.** Aurelia does not exist; the site is set to `noindex`
  until a real property provides genuine details.
- **Sample testimonials.** The guest reflections are clearly labelled
  sample reviews. Replace them with verified reviews before launch; do not
  add platform ratings or badges that are not real.
- **Remote photography.** Images are served from the Unsplash CDN with a
  responsive `next/image` loader (`src/lib/imageLoader.ts`). For a real
  launch, replace them with the property's own photography in
  `public/images/` and remove the loader. Sources/licence: `ASSETS.md`.
- **No booking engine.** The reservation panel prepares an inquiry only —
  no payments, no availability database yet.
- **No video.** The hero uses cinematic still photography with slow camera
  movement; there is intentionally no "Watch the Film" button until real
  footage exists.
