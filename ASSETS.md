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
| Villa: The Ocean Villa | `photo-1520250497591-112f2f40a3f4` | Tropical villa pool among coconut palms |
| Villa: The Palm Villa | `photo-1611892440504-42a792e24d32` | Villa bedroom in warm wood, soft evening light |
| Villa: The Sunset Villa | `photo-1571003123894-1f0594d2b5d9` | Pool cabanas at dusk |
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
