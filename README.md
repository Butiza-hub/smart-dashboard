# Smart Dashboard

[![CI](https://github.com/Butiza-Hub/smart-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/Butiza-Hub/smart-dashboard/actions/workflows/ci.yml)

A personal dashboard for the things I check every day: the time, the weather, the news, the markets, a daily quote and what's on at the cinema. It works on a desktop and on a phone, in portrait and landscape.

**Live site: [smart-dashboard-btz.netlify.app](https://smart-dashboard-btz.netlify.app/)**

<p align="center">
  <img src="docs/landing-day.png" alt="The landing page by day: a large clock over a seaside town in bright light, the temperature, and the navigation buttons" width="240">
  &nbsp;&nbsp;
  <img src="docs/landing-night.png" alt="The landing page at night: the same seaside town with its lights on" width="240">
  &nbsp;&nbsp;
  <img src="docs/weather.png" alt="The Weather page: current conditions and a 7-day forecast" width="240">
</p>

## What it does

- **Landing page:** the clock and the temperature over a seaside scene that follows the sun. It fades from day to night around sunrise and sunset at the place the weather is for.
- **Time:** a world clock alongside your local time.
- **Weather:** current conditions and a 7-day forecast. It shows Johannesburg at first, and asks for your location only if you tap **Use my location**.
- **News:** headlines from the BBC.
- **Markets:** live market widgets from TradingView.
- **Inspiration:** a quote of the day.
- **Movies:** film lists by region, from TMDB.
- **Settings:** units (including °F), a fixed city and other preferences, saved in your browser.

The layout adapts to phones. In landscape on a phone there is a full-screen button in the top right corner, which hides the browser's address bar. Keyboard focus is always visible, and animations are switched off for visitors who ask their device for reduced motion.

## Built with

- [React](https://react.dev/) and [Vite](https://vitejs.dev/)
- [React Router](https://reactrouter.com/)
- [Netlify](https://www.netlify.com/) for hosting and serverless functions
- [Vitest](https://vitest.dev/) and [React Testing Library](https://testing-library.com/) for tests
- [GitHub Actions](https://github.com/features/actions) for continuous integration
- Data from Open-Meteo, BBC News, ZenQuotes, TMDB and TradingView (see Credits)

## Run it locally

You need Node.js and a free [TMDB API key](https://www.themoviedb.org/settings/api).

```bash
git clone https://github.com/Butiza-Hub/smart-dashboard.git
cd smart-dashboard
npm install
```

Create a file called `.env` in the project root with one line:

```
TMDB_API_KEY=your_key_here
```

Then start the site with the Netlify tool, so the server functions run too:

```bash
npx netlify dev --offline
```

Open <http://localhost:8888>.

`npm run dev` also works, but it starts only the front end. News, Movies and Inspiration need the functions, so they won't load that way.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server (front end only) |
| `npm run build` | Builds the site into `dist` |
| `npm run preview` | Serves the built site locally |
| `npm run lint` | Checks the code with ESLint |
| `npm test` | Runs the tests with Vitest |

## How it's built

**Server functions.** News, Movies and Inspiration don't call their sources straight from the browser. They go through three small functions in `netlify/functions`, for a few reasons:

- The TMDB key stays on the server, in an environment variable. It is never shipped to visitors.
- The functions check what they receive. The movies function rejects an unknown list and returns a clear error when the key is missing. A region that isn't two letters is ignored and left out of the request. The news function rejects an unknown region and drops any link that isn't `https`.
- The quote function has a fallback. If ZenQuotes fails, it asks DummyJSON, and if both fail, the page shows a plain message instead of breaking.

**Day and night scene.** Two pictures of the same view, one by day and one at night, sit on top of each other. The night picture fades in and out as the sun rises and sets. The sunrise and sunset times, and the place's UTC offset, come from Open-Meteo, so the scene follows the place's own clock and not the visitor's. If a place has no sunrise or sunset, it assumes 06:00 to 18:00. To preview it, add `?hour=3` or `?hour=13` to the landing page address. The preview changes only what is shown and stores nothing.

**Phone layout.** The site was designed on a desktop first, then adapted with a set of rules for narrow screens and for short, wide ones (a phone on its side). I tested it on a real phone rather than only in a browser's device mode, because address bars, fonts and tap sizes behave differently on the real thing.

**Hosting.** Netlify rebuilds and publishes the site on every push to `main`. The free plan adds a "Powered by Netlify" badge at the bottom right. It can't be moved, so the layout leaves room for it.

## Tests

```bash
npm test
```

There are 93 Vitest tests. They cover:

- the three server functions, with the network faked so the real code runs
- the settings store, including tampered or blocked browser storage
- the day and night logic and the small weather and date helpers
- the background scene and full-screen button components

GitHub Actions runs lint, the tests and a build on every push and pull request.

## Credits

- The background images were generated with AI.
- Weather data: [Open-Meteo](https://open-meteo.com/).
- News: [BBC News](https://www.bbc.co.uk/news).
- Quotes: [ZenQuotes](https://zenquotes.io/), with [DummyJSON](https://dummyjson.com/) as a backup.
- Market widgets: [TradingView](https://www.tradingview.com/).
- This product uses the TMDB API but is not endorsed or certified by [TMDB](https://www.themoviedb.org/).

## Author

Built by Daniel Buti Dipeere. See more of my work in my [portfolio](https://butiza-hub.github.io/portfolio-website-dipeere/).
