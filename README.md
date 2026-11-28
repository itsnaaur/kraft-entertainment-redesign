# Kraft Events: homepage redesign

A redesign concept for the homepage of [Kraft Events](https://kraftevents.com/), a luxury wedding and event planner in New Jersey and New York, founded in 1996.

The original homepage looked dated, hid its photography in a small slider and gave visitors no way to enquire. This redesign turns it into an editorial, image led page built on Kraft's own brand colours and photography, ordered around the questions a prospective client asks.

## What's in this repository

| Folder | Contents |
|---|---|
| `kraft-redesign/` | The redesigned homepage: `index.html`, `styles.css`, `main.js` and optimised images |
| `case-study/` | The case study explaining the design decisions, as a PDF and its HTML source |

## View the homepage

No build step or dependencies. Serve the folder locally and open it in a browser:

```bash
cd kraft-redesign
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy on Vercel

Import the repository with the default settings: Framework Preset **Other**, no build command, Root Directory left as the repository root. The included `vercel.json` serves the homepage at `/` and the case study PDF at `/case-study`.

## Highlights

- Full screen hero slideshow of Kraft's own events
- Expanding photo panels for the four services
- Filterable portfolio with a full screen image viewer
- "How we work" told as four full screen chapters on scroll
- Enquiry form on the homepage itself
- Responsive from phone to desktop, keyboard accessible, and respects reduced motion settings
- Search ready: one focused H1, descriptive alt text, and LocalBusiness and FAQPage structured data

## Notes

- All photography comes from kraftevents.com. No stock or AI generated images are used.
- Photos are WebP in two or three widths each (`name-800.webp`, `name-1400.webp`, ...), and each device downloads only the size it needs. Images are cached for a year, so replace a photo under a new file name rather than overwriting it.
- The enquiry form validates and confirms on screen but is not connected to a backend.
- Navigation links point to Kraft's existing inner pages, as only the homepage was redesigned.

The full reasoning is in [`case-study/Kraft-Events-Homepage-Case-Study.pdf`](case-study/Kraft-Events-Homepage-Case-Study.pdf).
