# Sailaxman Koppula, portfolio

A one-page personal portfolio with a trading-card theme. Plain HTML, CSS and a small script, with no framework and no build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All page content |
| `styles.css` | All styles. Colors and fonts are set at the top |
| `script.js` | Flips the player card and tilts cards toward the mouse |
| `favicon.svg` | Mini trading card icon |
| `assets/` | Headshot, project images, link-preview image and fonts |

The fonts are Shrikhand and Archivo, both under the SIL Open Font License.

## Run locally

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to Vercel

```bash
vercel        # preview
vercel --prod # production
```

## Editing content

- Keep every fact and number in line with the current resume.
- Don't add a phone number, home address or city.
- The five numbers on the back of the card are in `index.html` under `class="stats"`. Four of them also appear in the career record, so change both places.
