# RouteWeave

Compare a delivery list with the shortest straight-line round trip through up to ten stops.

![Example screen](preview.png)

## Run locally

Download and extract this repository. Open `index.html` in a modern browser. No build step, server, API key or internet connection is needed. Inputs stay in the current tab.

## How it works

Enter the depot first. The route must visit each remaining row once and return to the depot. The algorithm builds a Haversine distance matrix and solves the traveling salesman problem with Held–Karp dynamic programming in O(n² 2ⁿ) time. The limit is ten deliveries plus a depot.

The schematic stretches each axis independently. Coincident markers can overlap. This is a distance model, not road navigation. It ignores traffic, streets, delivery windows and vehicle constraints.

## Implementation

Vanilla JavaScript, semantic HTML and responsive CSS. The UI lives in `index.html`, the calculations and rendering in `app.js`, and the layout in `style.css`.

## Browser tests

With Python 3.10+ installed, run these commands from the project folder.

```sh
python -m pip install playwright
python -m playwright install chromium
python test_app.py
```

The tests use a local file URL and check example results, edge cases and mobile layout. Set the optional `CHROMIUM` environment variable to use an existing Chromium executable.
