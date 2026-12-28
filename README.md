# Sailaxman Koppula, portfolio

A one-page personal portfolio styled like the player screen in a sports video game. Plain HTML, CSS and a small script, with no framework and no build step.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All page content |
| `styles.css` | All styles. Colors and fonts are set at the top |
| `script.js` | Player builds and rating count-up, highlights tape, project rows, chart and play diagram |
| `favicon.svg` | Player icon |
| `assets/` | The Golden Gate photo as a gray background (`bridge.webp`) and the person cut from it in color (`player.webp`), project images, link-preview image and font |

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
- The four player builds are in `index.html` under `class="builds"`. To change a rating, edit both the number and its `--v` value, then set the overall to the average of the four ratings, in the build and in its tab.
- The headline is a player archetype. Foil colors for each build are the `--r1` to `--r4` values at the top of `styles.css`.
- Ratings are self-assessed. The fact under each one must be true.
- The chart reads `data-month` and `data-total` from each item in the experience list. To add a role, add an item with the new running total. If the total passes 12 or the date passes December 2026, also update the chart scale in `drawChart()`.
