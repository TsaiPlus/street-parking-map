# Data

Pulled from NYC Open Data on December 30 and 31, 2026.

| Data | Dataset |
|---|---|
| Parking signs | `nfid-uabd` Parking Regulation Locations and Signs |
| Street lines and directions | `inkn-q76z` Centerline |
| Meter hours and zone numbers | `693u-uax6` Parking Meters Locations and Status |
| Meter rates | `e7yp-wx55` ParkNYC Block Faces |
| Cleaning holidays | NYC DOT 2027 alternate side parking calendar |
| Cameras | `https://webcams.nyctmc.org/api/cameras` |

## Coordinates

Feet, from New York State Plane (EPSG:2263) minus an origin of x 988500, y 189000. `loc()` in `js/app.js` converts GPS to this grid with a straight-line approximation that is only good near this neighborhood.

## What is included

- Free curbs whose only daytime rule is street cleaning
- Meter curbs with no other rule, such as truck loading, on the same stretch
- Space counts are curb length / 20 ft x 0.75, a rough allowance for hydrants and driveways

## Known limits

- Signs change. City records can differ from the street.
- Lawrence, Bridge and Duffield street lines are approximate.
- Hydrants, driveways, temporary signs and snow suspensions are not included.

## Yearly update

Replace `CLEANING_OFF` and `METERS_OFF` in `js/data.js` each December. Dates past 2027 have no holidays yet.
