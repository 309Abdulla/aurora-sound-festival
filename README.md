# Aurora Sound Festival 2027

A responsive, multi-page music festival website created as a collaborative university Web Design project. Aurora is a fictional three-day festival concept set in Prague, Czech Republic.

## Overview

The project explores how a festival website can help visitors discover artists, browse performances, plan their weekend and navigate simulated ticketing and account services through a concert-inspired interface.

## Features

- 16 interconnected HTML pages with responsive navigation.
- Three-day programme with 60 illustrative performances across two stages.
- Programme filters, site-wide search, artist profiles and stage information.
- Personal schedules with overlapping-performance conflict prevention.
- Demo registration, login and account settings using browser-local storage.
- Simulated ticket booking and wallet functionality.
- Dark/light themes, animated interfaces and multimedia controls.
- Keyboard-oriented interface features and reduced-motion considerations.

## Technologies

HTML5 · CSS3 · Vanilla JavaScript · JSON · Web Storage API · Web Crypto API

## Run locally

Clone or download this repository, then run a static HTTP server from the repository root:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000> in your browser. No build step or package installation is required. Use localhost or HTTPS for the demo authentication functions.

## Deploy with GitHub Pages

In the repository, open **Settings → Pages**. Select **Deploy from a branch**, choose `main` and `/(root)`, then save. GitHub displays the published URL after deployment.

## Project structure

```text
index.html          Homepage
programme.html      Festival programme
performers.html     Artist lineup
my-schedule.html    Personal schedule
booking.html        Simulated booking
account.html        Demo account
wallet.html         Demo wallet
css/                Styles and responsive layouts
js/                 Application logic and festival dataset
images/             Visual assets
media/              Demo audio and animation
data.json           Structured festival dataset
```

## Educational demo and limitations

This is a fictional event; artist names and schedules are illustrative, not confirmed appearances or endorsements. All account, booking, ticket and wallet features are browser-side simulations, not production authentication or payment services. Do not enter real payment or sensitive personal information. Some media is loaded from external providers and may be unavailable.

This is a collaborative academic project. See [media attribution](MEDIA-ATTRIBUTION.md) for source references. Third-party assets are subject to their respective rights and licenses; no blanket open-source license is asserted for them.
