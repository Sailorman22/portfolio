# Sailaxman Koppula, portfolio

A one-page personal portfolio with a dark, foil trading-card theme. Plain HTML, CSS and a small script, with no framework and no build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All page content |
| `styles.css` | All styles. Colors and fonts are set at the top |
| `script.js` | Card flip and glimmer, mouse tilt, and everything that follows the scroll: highlights tape, project cards, chart and play diagram |
| `favicon.svg` | Mini trading card icon |
| `assets/` | Card photo (`scene.webp`) and the same photo with the background removed (`player.webp`), so the foil can sit between them, project images, link-preview image and font |

The font is Saira, under the SIL Open Font License. Visitors who ask for reduced motion get a still version of the page.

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
- The numbers on the back of the card are in `index.html` under `class="stats"`. Most also appear in the highlights tape and the experience list, so change every copy.
- The chart reads `data-month` and `data-total` from each item in the experience list. To add a role, add an item with the new running total. If the total passes 12 or the date passes December 2026, also update the chart scale in `drawChart()`.
