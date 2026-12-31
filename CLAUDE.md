# Street parking map

Phone-first map of free and metered curbs in Downtown Brooklyn and Fort Greene. Live at https://tsaiplus.github.io/street-parking-map/ (GitHub Pages, `main` branch, root folder). Every push to `main` goes live, and the repository is public.

## Working rules

- No build step and no framework. Plain HTML, CSS and JavaScript.
- Never commit personal details: addresses, usual parking spots, plates, saved locations. Location and saved spot stay in the visitor's browser (`localStorage` key `parkcar`).
- The map shows where parking is legal, never which spaces are empty. Keep the wording honest about that.
- Plain language, short text, readable at arm's length on a 390 px phone. The date goes on the curb, not only in a legend.
- Drawings stay to scale, with a scale bar.
- Run `python tests/smoke.py` before pushing. Add a case for any rule you change.

## How it works

- `js/data.js`: `S` street lines, `RAW` free curbs, `METERS` meter curbs, `CLEANING_OFF` and `METERS_OFF` holidays. Line formats are in the comments above each block.
- `js/app.js`: `clean()` finds the next street cleaning, `stay()` handles free curbs, `stayM()` handles meters, `draw()` updates the page, `labels()` places dates without overlap, `loc()` converts GPS to map feet, `alertsFor()` and `icsFor()` build the calendar reminder. `AREA` limits panning and zoom; `follow` keeps the GPS dot centered until the map is dragged.
- Colors: red is no parking or under a day, yellow is a few days, green is 5.5 days or more, white is a meter good for under a day.

## Rules the code encodes

- Cleaning bans last the full posted time, even after the sweeper passes.
- Cleaning is off on the city's listed holidays. Meters are off on Sundays and major legal holidays only.
- A meter's hour limit applies while meters run. If the limit reaches closing time, the car can stay until meters restart or cleaning begins.
- Reminders: free curbs alert at 8 pm the night before and 30 minutes before, meters 15 minutes before. Alerts already in the past are left out.

## Pitfalls already hit

- Sign records carry an arrow direction. A sign covers only the stretch its arrow points to, so work out rules between neighboring signs, not per block.
- Sign coordinates sit on the street centerline. `curbAt()` pushes them to the correct side using `side_of_street`, not the raw point.
- Some blocks repeat one coordinate for every sign (Fleet Pl east side, some of Adelphi and S Elliott). Check a face's length against its coordinates before drawing it.
- City records can disagree with the sign on the street. The sign wins.
- State Plane x/y is missing on some rows, so guard against NaN.
- A nearby-homes measure of competition was tried and changed a lot with the search radius. Test any such score at several distances before showing it.

See `docs/DATA.md` for sources and `docs/ROADMAP.md` for next steps.
