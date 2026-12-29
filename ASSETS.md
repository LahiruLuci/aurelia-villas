# Asset sources and licences

All photography is served from the Unsplash CDN
(`images.unsplash.com`) under the
[Unsplash Licence](https://unsplash.com/license), which permits free
commercial use without attribution. Photographer names were not verified
from the CDN URLs used, so none are claimed here. No protected hotel
photography is used.

For a commercial launch, replace these with the property's own photography.

| Use | Unsplash photo ID (CDN) | Subject |
| --- | --- | --- |
| Hero slide 1 — Oceanfront Arrival | `photo-1540541338287-41700207dee6` | Infinity pool, coconut palms and Indian Ocean horizon |
| Hero slide 2 — Private Sanctuary | `photo-1582719478250-c89cae4dc85b` | Villa bedroom, white linen, warm wood, morning light |
| Hero slide 3 — Golden Evening | `photo-1561501900-3701fa6a0864` | Infinity pool and villa terrace at golden hour |
| Full-screen menu | `photo-1584132967334-10e028bd69f7` | Shaded infinity pool deck overlooking the ocean |
| Villa: The Ocean Villa (Phase 3 cover) | `photo-1582719508461-905c673771fd` | Infinity pool deck and loungers facing the ocean at sunrise |
| Villa: The Palm Villa (Phase 3 cover) | `photo-1600585154340-be6161a56a0c` | Timber and glass villa glowing at dusk beneath a garden tree |
| Villa: The Sunset Villa (Phase 3 cover) | `photo-1551882547-ff40c63fe5fa` | White villa, palms and still pool under a pink sunset sky |
| Ocean Villa gallery | `photo-1520250497591-112f2f40a3f4`, `photo-1618773928121-c32242e63f39`, `photo-1584622650111-993a426fbf0a` | Palm pool terrace; warm bedroom; bright bathroom detail |
| Palm Villa gallery | `photo-1611892440504-42a792e24d32`, `photo-1600210492486-724fe5c67fb0`, `photo-1615874959474-d609969a20ed` | Timber bedroom; plant-filled living space; garden bedroom |
| Sunset Villa gallery | `photo-1571003123894-1f0594d2b5d9`, `photo-1571896349842-33c89424de2d`, `photo-1618221195710-dd6b41faaea6` | Pool cabanas at dusk; illuminated evening pool; warm living room |
| Phase 2 discovery property photograph | `photo-1566073771259-6a8506099945` | Warm timber private villa, curved infinity pool, sun loungers, coconut palm, ocean beyond the terrace (distinct from hero photography) |

Each CDN URL follows the pattern
`https://images.unsplash.com/<photo-id>?q=80&w=<width>&auto=format&fit=crop`.
Mobile hero crops add a portrait height (`h=1620` at `w=1080`) for
art-directed portrait framing. `src/lib/imageLoader.ts` rewrites width,
height and quality per device so `next/image` serves a responsive srcset
directly from the CDN (WebP/AVIF via `auto=format`).

The discovery photograph is lazy-loaded below the hero with separate
desktop (16:9) and mobile (4:5) crops via CSS object-position; hotspot
coordinates in `src/data/propertyDiscovery.ts` are calibrated to those
crops. No video assets are used.

Phase 3 villa covers use separate desktop (4:3/5:4) and mobile portrait
(4:5) CDN crops with per-villa object-position in `src/data/villas.ts`;
gallery photographs are lazy-loaded and captioned generically
(Exterior / Interior / Terrace / Detail) as demonstration imagery.


## Phase 4 — A Day at Aurelia (supplied local photographs)

Five matched lighting states of the same fictional villa, supplied by
the project owner as AI-generated demonstration visuals (not a real
property; minor detail shifts are possible). Desktop 1672x941 and
mobile 752x940 sets: `dawn`, `morning`, `golden-hour`, `twilight`,
`night` in `public/images/day-experience/` (+ `mobile/`). Sky, stars,
villa lighting and pool reflections are baked into the images; no
additional environmental effects are layered on top.

The binary WebP files cannot travel through this repo's text-only
GitHub snapshot push, so base64 text copies live in
`assets/day-experience/` and `scripts/decode-day-images.mjs` restores
them before dev/build (see README). Replace with a real property's
matched photography before commercial launch.

## Phase 5 — The Art of Dining (Unsplash CDN)

| Use | Unsplash photo ID (CDN) | Subject |
| --- | --- | --- |
| Dining introduction (portrait) | `photo-1414235077428-338989a2e8c0` | Candlelit fine-dining table, wine glasses, plated dish |
| Dining detail | `photo-1509358271058-acd22cc93898` | Ground island spices in spoons on a dark surface |
| The Morning Table | `photo-1493770348161-369560ae357d` | Bright breakfast table with fruit bowls, eggs and tea |
| Island Flavours | `photo-1631452180519-c014fe946bc7` | Coconut curry with fragrant rice and crisp papadum |
| Dinner Under the Stars | `photo-1559339352-11d035aa65de` | Oceanfront dining terrace at dusk (graded darker in CSS) |

Authenticity note: the Island Flavours photograph shows a coconut curry,
rice and papadum in a South Asian style; it is not verified as a
specifically Sri Lankan dish, and no banana-leaf rice-and-curry photograph
with a clear licence was found. The Morning Table image is a breakfast
table rather than a poolside setting, and Dinner Under the Stars is an
oceanfront terrace at dusk rather than a private table for two on the
beach. Replace with the property's own food photography before launch.


## Phase 06 — Wellness Sanctuary (remote Unsplash CDN)

Licence: Unsplash License (free commercial use, no attribution required).
Photographer names were not verified, so none are claimed. Replace with
real property photography before commercial launch.

- Arch sanctuary: `photo-1596178065887-1198b6148b2b` (tropical gardens,
  still pool, coconut palms, ocean beyond; portrait crop, slight
  desaturation grade). Compromise: resort garden/pool rather than an
  open-air spa pavilion treatment bed.
- Detail: `photo-1608571423902-eed4a5ad8108` (amber botanical oil bottle,
  palm-leaf shadows).
- The Island Ritual: `photo-1544161515-4ab6ce6db874` (warm oil massage).
- Botanical Renewal: `photo-1596040033229-a9821ebd058d` (spices/herbs
  flat-lay; ingredients rather than a treatment scene).
- Ocean Serenity: `photo-1560750588-73207b1ef5b8` (garden plunge-pool
  pavilion; compromise — no ocean in frame).
- Morning Stillness: `photo-1544367567-0f2fcb009e0b` (yoga silhouette
  beside the ocean at sunrise).

## Phase 07 — Beyond Aurelia / Discover Sri Lanka (remote Pexels CDN)

Licence: Pexels License (free commercial use, no attribution required).
Photographs are served from the Pexels CDN (`images.pexels.com`) through
the same responsive loader as Unsplash; desktop and mobile portrait crops
use CDN parameters with per-destination object-position in
`src/data/experiences.ts`. Replace with the property's own destination
photography before commercial launch.

| Destination | Pexels photo ID | Subject |
| --- | --- | --- |
| The Wild South — Yala National Park | `26847447` | Sri Lankan elephant among green foliage in Yala |
| Beneath the Blue — Mirissa | `35637889` | Coconut Tree Hill bay, palms and turquoise water, Mirissa |
| Echoes of History — Galle Fort | `39422968` | White Galle Fort lighthouse with palm trees |
| A Moment in Nature — Kanneliya Rainforest | `29352864` | Stream over rocks beneath rainforest canopy |
| The Art of Tea — Southern Tea Country | `15275027` | Terraced tea rows on a Sri Lankan hillside |
| Chasing the Sunset — Southern Coast | `319976` | Golden sunset with palm silhouettes, Unawatuna |

Authenticity notes: the rainforest photograph was taken at Illukkumbura
in Sri Lanka's Central Province, not inside Kanneliya Rainforest itself;
it shows the same kind of lowland rainforest stream and canopy. The tea
photograph shows terraced tea rows in Sri Lanka, but the exact estate is
not specified by the source and it is not verified as southern
low-country tea. The sunset photograph is Unawatuna on the southern
coast, captioned generically as Southern Coast. No distances, travel
times, prices or wildlife-sighting guarantees are claimed anywhere in
the section.

## Phase 08 — The Aurelia Gallery

The 24-photograph collection in `src/data/gallery.ts` deliberately reuses
the exceptional frames already documented above (Unsplash License and
Pexels License) so the exhibition reads as one property and one island:
7 featured frames form the desktop floating composition and mobile
magazine layout; the full collection is browsable in the viewer across
The Villas (5), By the Water (5), The Table (5), Stillness (4) and
Island Life (5). No new sources were introduced. Captions are editorial
and generic; replace with the property's own photography before launch.

## Phase 09 — The Journey to Aurelia (location)

Map outline: Sri Lanka polygon from **Natural Earth** (public domain),
via the world-atlas TopoJSON distribution (`countries-50m`), projected
equirectangularly with cos(latitude) correction into SVG in
`src/data/locations.ts`. Markers are projected from real coordinates
(Bandaranaike International Airport, Colombo, Galle, Mirissa, Kandy).
Aurelia itself is a fictional demonstration: the destination is only a
broad southern-coastal region, routes are illustrative, and no address,
distances, durations or directions are shown. Set
`propertyLocation.isDemo = false` with a real address/coordinates in
`src/data/locations.ts` to enable Google Maps directions.

Arrival photography: Colombo skyline/Lotus Tower Pexels `33511789`,
Kandy Lake sunrise Pexels `39797656` (both visually verified genuine),
Galle Fort lighthouse Pexels `39422968` and Mirissa bay Pexels
`35637889` reused from Phase 07; the airport arrival frame reuses the
timber-villa-at-dusk Unsplash photo (`1600585154340-be6161a56a0c`)
captioned as the retreat arrival, not as the airport.

## Phase 10 — Final reservation & footer

Closing photograph: Unsplash `photo-1571003123894-1f0594d2b5d9`
(Unsplash License) — infinity pool and cabanas at blue hour with palm
silhouettes over a calm ocean horizon, visually inspected. Distinct
from the hero frames; previously used small in the Sunset Villa gallery.
Served as a responsive `<picture>` (portrait crop on mobile) from
`siteConfig.closing` in `src/config/site.ts`. No new contact, social or
legal details were invented: the footer Connect column and privacy/terms
links render only when configured in `src/config/site.ts`.
