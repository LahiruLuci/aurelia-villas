# Create an independent hotel website

Use the Aurelia demo as the master. Always start from the master to keep other clients’ photos and contact details out of new projects.

## 1. Create a local copy

From a Git checkout containing the template changes, run the following commands. Use a new lowercase folder name.

```sh
npm run client -- ocean-garden
cd ../ocean-garden
npm ci
npm run dev
```

The command copies the latest **committed** template into a new sibling folder and initializes an empty Git repository on main. It excludes the original history, remotes, environment files, deployment configuration in .vercel and installed dependencies. It refuses existing folders. It does not create an online repository, buy a domain, transfer credentials or publish anything. The folder name does not set the guest-facing brand.

## 2. Configure the property

Open `src/config/site.ts`. All settings here are public. Keep secrets outside the source.

- Set brand, subtitle, region, country, heading, timezone, SEO copy and the editorial lines. Review long names at phone widths.
- Set logo to a local mark such as `/images/mark.svg` saved under `public/images`. Leave it empty for the original sun symbol. The existing wordmark remains text.
- The ocean theme uses the original CSS. Optional modern, tropical, mountain and coastal presets change the main colors only. Use colors for additional overrides. Check contrast against the client's photos.
- Toggle discovery, villas, day, dining, wellness, experiences, gallery, location, booking and testimonials in sections. The villa switch controls the showcase. The booking switch independently controls stay enquiries and the reservation bar. Keep the room catalogue accurate if accepting enquiries. Other enabled sections retain their own enquiry forms.
- Add verified contacts, social links, policies and location. Use international digits for WhatsApp. Leave contact settings empty during demo testing. The illustrated map is designed for Sri Lanka. Use coordinates for an accurate marker, or turn off location if it is unsuitable. Route drawings are illustrative.
- Only enable verifiedReviews after replacing all sample testimonials with genuine, permitted reviews. Keep isDemo true while preparing the site. With isDemo false the sample disclosure is removed, directions can become available and unverified reviews are hidden.

## 3. Replace the content

The existing design reads these files under `src/data`.

| File | What to edit |
| --- | --- |
| heroSlides.ts and testimonials.ts | Desktop and phone crops, alt text, slide copy, menu image and review indexes |
| villas.ts | Names, capacity, bedrooms, amenities, photos and gallery captions. Keep id and reservationValue identical and unique. Add price and currency together for an optional nightly rate, for example price 120 and currency USD. Keep at least one villa with a photo when the showcase is enabled. |
| propertyDiscovery.ts | Photo and hotspot coordinates |
| dayExperience.ts | Five times and matching photo paths. Use new filenames for client assets because the build regenerates the demo files. |
| dining.ts and wellness.ts | Meals, menu, treatments and availability notes |
| experiences.ts and locations.ts | Local activities, arrival points and travel details |
| gallery.ts | Keep featured placements and mobile IDs consistent. A seed may provide custom with src, thumbnail, mobileSrc, source and licence instead of a stock ID. |

Review all enabled copy, including contextual references to Sri Lanka, villa terminology and any experiences pictured in the gallery. Disabling a section does not rewrite other photographs or prose. Use original or licensed photos, check ASSETS.md and remove unused demo media before delivery. The stay form prepares an enquiry. It does not check inventory or confirm a booking.

## 4. Preview and launch

1. Run `npm run lint` and `npm run build`. Check slides, skip links, all menu items, mobile layouts, dates, room capacity and enquiry previews. Review the destination before sending any message.
2. Create a separate empty private repository for the client. Review `git status`, commit the client files, then connect only that client's remote. Import that repository into a new Vercel project. Do not link the Aurelia project.
3. Connect the client's domain. Set SITE_URL to the verified HTTPS origin in the Vercel production environment. Confirm the client approves the content, switch isDemo to false and redeploy. Check the canonical URL, share image, page title and robots metadata. Indexing is enabled only for a non-demo HTTPS site in Vercel production.
4. Review the deployed website on a phone and desktop before handover. Changes in the master do not propagate automatically to independent copies.
