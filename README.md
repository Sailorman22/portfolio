# Sailaxman Koppula · Portfolio

A one-page personal portfolio. Plain static HTML and CSS: no framework, no build step, and no JavaScript.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page: Hero, About, Projects, Experience, Contact |
| `styles.css` | All styles (dark theme, responsive down to 375px) |
| `favicon.svg` | "SK" monogram favicon |
| `assets/` | Project images (`grudge-hero.png`, `santa-og.png`) |
| `BRIEF.md` | The content brief and source of truth for all copy |

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to Vercel (static)

There is no build step. From this folder:

```bash
vercel        # preview
vercel --prod # production
```

Or import the folder or repo in the Vercel dashboard with Framework Preset **Other**, no build command, and output directory `.`.

## After deploying

- **Open Graph image:** `og:image` uses a relative path (`assets/grudge-hero.png`). Many link-preview scrapers need an absolute URL, so change it to `https://<your-domain>/assets/grudge-hero.png` once the domain is known. Adding `og:url` at the same time is also a good idea.
- **Image weight:** `assets/grudge-hero.png` is about 1.3 MB (2400×900). It is lazy-loaded, but converting it to WebP or a smaller PNG would make the page load faster.

## Editing content

All copy comes from `BRIEF.md`. Follow its hard rules when editing: no added facts, metrics or awards, no phone number, address or city, and no photos of people.
