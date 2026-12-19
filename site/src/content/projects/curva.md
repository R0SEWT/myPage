---
title: "Curva"
tagline: "Electricity demand forecasts for Peru's national grid, by area, every 30 minutes, with their own error in plain sight."
result: "On the 2026 El Niño test, demand the model never saw: 29–58 % less error than the best naive reference at 1 h, and a 90 % range that covered about 90 % at 24 h."
status: "Live demo"
stack: ["Python", "scikit-learn", "XGBoost", "Chronos-2", "FastAPI", "Azure Container Apps", "GitHub Actions", "uv", "pytest"]
links:
  github: "https://github.com/R0SEWT/curva"
  demo: "https://curva.rosewt.dev"
media: "/assets/projects/curva-hero.webp"
mediaAlt: "Curva on desktop and on a phone, replaying 10 March 2026 at 10:30 in the Centre area: actual demand 4,910 MW next to the 4,916 MW forecast a day earlier, with its range, and the day's chart."
order: 2
---

## Problem

Peru's grid operator (COES) publishes demand for the three operating areas of the
national grid (SEIN): North, Centre and South. Curva forecasts each area 1 hour and
24 hours ahead, every 30 minutes, and asks one research question: does a
very-short-term forecast hold when demand reaches levels it never saw in training?
The 2026 El Niño gave that test a real event.

## Architecture

- **Data:** the COES daily report, ERA5 weather and El Niño indices, in bronze,
  silver and gold layers. Every file records its source path, sha256 and date.
- **Shared package:** ingestion, features, models and evaluation live in one Python
  package. The notebooks and the app run the same functions, and about 400 tests
  cover it.
- **Serving:** a FastAPI backend and a web frontend written without a framework.
  GitHub Actions builds the container image; the API runs on Azure Container Apps
  and the web on Netlify.

## Design decisions & constraints

- **An information rule:** a variable enters only with what was known at forecast
  time, with its real publication lag. The model predicts the ratio to the last
  24 hours, not the level, and each test compares it with the best of three naive
  references.
- **One method, three harder tests:** it was designed on Tetouan (Morocco),
  validated on Ceuta (Spain) and tested on the SEIN. Training uses 2016–2024, model
  selection uses 2025 only, and the test is 2026. Seven hypotheses about 2026 were
  written before any model was evaluated on it.
- **Forecasts logged before the facts:** each live forecast is written down before
  its actual exists and carries a label, so anything rebuilt after the fact is never
  counted as live.
- **A compute budget near zero:** the API scales to zero. It cost about USD 0.08 in
  its first month, load tests included. The price is a cold start of about 30 s,
  and the app says so while it waits.

## Evidence

- **2026 test against the best naive reference** (North / Centre / South): error
  52 / 58 / 29 % lower at 1 h and 34 / 42 / 12 % lower at 24 h. At 24 h the 90 %
  range covered 89.6–91.8 % of the test.
- **What did not hold:**
  - Three of the seven hypotheses failed.
  - Weather and El Niño indices changed the 24 h error by at most 1.7 %.
  - After the test, from 23 October to 12 November 2026, the 80 % range covered
    only 73–74 %. The app shows this.
- **Paper:** a short paper in IEEE format (in Spanish, a course paper, not
  peer-reviewed) and a full technical report that traces every figure to its
  source, both in the repository.
