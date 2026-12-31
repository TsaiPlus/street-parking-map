# Street parking map

A phone-friendly map of free and metered curbs in Downtown Brooklyn and Fort Greene. Pick a time and each curb shows whether you can park and when you would have to move.

- **Park:** free curbs colored by how long you can stay, with the date written on the curb
- **Meters:** hours, time limits, rates and ParkNYC zone numbers
- **Add reminder:** after you save your spot, a calendar event with alerts before you have to move
- **Follow me:** your position as a moving dot in the middle of the map, with the closest curbs listed
- **Cameras:** NYC DOT traffic cameras, refreshed every 5 seconds

Live: https://tsaiplus.github.io/street-parking-map/

The map shows where parking is legal, not which spaces are empty. The sign on the street always wins.

## Privacy

There are no accounts and no analytics. Your location and saved parking spot stay in your browser. Add reminder makes a calendar file on your device; once you add it, your calendar app may sync it. The page loads a font from Google and images from the NYC DOT camera site, so those services see a normal web request.

## Files

| Path | What it is |
|---|---|
| `index.html` | Page layout and text |
| `css/style.css` | Look |
| `js/data.js` | Streets, cleaning rules, meters, 2027 holidays |
| `js/app.js` | Parking rules, map, GPS and cameras |
| `docs/DATA.md` | Where the data comes from and how to refresh it |
| `docs/ROADMAP.md` | What to build next |
| `CLAUDE.md` | Working notes for Claude Code |
| `tests/smoke.py` | Opens the page in a browser and checks the main paths |

## Run it

```
python -m http.server 8000
```

Then open http://localhost:8000. Location needs `localhost` or an `https` address.
