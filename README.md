# Day Planner

A calm, private, open-source day planner for tasks, habits, goals, and journal notes.

It runs entirely in the browser. There is no account, no tracking, and no server: your data stays in your browser's local storage unless you export it.

## Features

- Plan any day with a date picker and a Monday-to-Sunday week view
- Add, complete, and delete tasks
- Move unfinished tasks to tomorrow in one click
- Track daily habits with streaks
- Track goals with progress bars
- Write a journal note for each day
- Export and import your planner data as JSON
- Light and dark themes
- Responsive, keyboard-friendly interface
- No dependencies and no build step

## Run it locally

Clone the repository, then start a small local server from the project folder:

```bash
npm start
```

Open <http://localhost:8000>.

You can also use any static file server. A server is recommended because the app uses JavaScript modules.

## Test it

```bash
npm test
```

The tests cover date handling, week calculation, habit streaks, moving unfinished tasks, and goal progress.

## Privacy

Planner data is stored under the `open-source-day-planner:v1` key in your browser's local storage. Clearing site data will remove it, so use **Export** if you want a backup or want to move your data to another browser.

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Licence

MIT. See [LICENSE](LICENSE).
