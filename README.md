# CINEVERSE — AI-Powered Movie Discovery & Recommendation Platform

A cinematic movie & TV discovery platform built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, and Recharts.

## Features Implemented (Frontend)

- **Home Dashboard**: Dynamic cycling Hero Banner, genre quick-filter, and 9 horizontal Netflix-style carousels (*Recommended For You*, *Because You Watched*, *Trending This Week*, *Popular*, *Top Rated*, *Recently Released*, *Hidden Gems*, *Your Favourite Genres*, and *Most Watched in Your Region*).
- **Discover & AI Search**: Multi-dimensional filtering (format, genre, language, IMDb rating, release year, runtime, sort) plus natural-language query parsing (e.g. `"Recommend movies like Interstellar"`, `"Psychological thrillers after 2015"`).
- **For You (Hybrid AI Feed)**: Configurable Content-Based vs. Collaborative Filtering weighting slider, *"Why We Recommend This"* cards, *Surprise Me* picker, and interactive feedback (*More Like This*, *Already Watched*, *Not Interested*, *Less Genre*).
- **Mood-Based Discovery**: *"What Are You in the Mood For?"* mood selector combinable with genres.
- **Movie Details & Modals**: Full details page with cast, production info, similar titles, community reviews, ratings, custom collections, quick-view modal, interactive trailer preview modal, side-by-side title comparison, and 4-step taste calibration onboarding.
- **Watchlist & Watch History**: Persistent `localStorage` watchlist, custom themed collections, and watch history tracking.
- **Profile & Taste Analytics**: Editable user profile and live **Taste DNA** charts powered by Recharts.

## Project Structure

```text
cineverse/
└── frontend/
    ├── public/backdrops/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── data/
    │   ├── pages/
    │   ├── types/
    │   └── utils/
    └── package.json
```

## Running Locally

```bash
cd cineverse/frontend
npm install
npm run dev
```
