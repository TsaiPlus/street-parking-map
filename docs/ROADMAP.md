# Roadmap

1. **Move-your-car reminders.** A static page cannot send alerts while closed. Simplest option: a button that makes a calendar file (.ics) with alarms the night before and 30 minutes before. Push notifications would need a small server.
2. **Automatic data refresh.** Write a script that pulls signs, meters and rates from the datasets in `docs/DATA.md`, rebuilds `js/data.js`, and flags curbs whose rules changed. Run it weekly with GitHub Actions and open a pull request rather than pushing straight to `main`.
3. **Personal sign corrections.** Let a visitor override a curb's hours when the street sign differs. Save it in their browser only.
4. **Snow and emergency suspensions.** Find an official live source before building. Until then the page points to 311.
5. **Real-phone GPS check.** Only tested with a simulated location so far. Check accuracy between tall buildings, battery use, and which side of the street it picks.
6. **Wider area.** Needs the refresh script first, and a proper coordinate conversion in `loc()`.
