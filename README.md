# Naresh Kumar · Data Science Portfolio

[Open the constellation](https://nareshkumar17.netlify.app/) · [Résumé](public/resume.pdf) · [LinkedIn](https://www.linkedin.com/in/naresh-kumar-ds) · [Email](mailto:wdnaresh@gmail.com)

I'm Naresh, a data science student at FAST-NUCES Karachi. These are four experiments from my portfolio. **Pick a question, make a prediction, then expand the result** to see what happened.

[Crash severity](#crash-severity) · [Digit recognition](#digit-recognition) · [Karachi air quality](#karachi-air-quality) · [Dataset Doctor](#dataset-doctor) · [Run locally](#run-locally)

[![Open the live portfolio. A rotating constellation connects my skills, projects and résumé.](docs/preview/orbit.gif)](https://nareshkumar17.netlify.app/)

## Crash severity

**What changes when the same crash happens at 1 a.m.?** Start with two vehicles on a dry, 30 mph urban road in clear weather. Open both times to compare the random forest's predictions.

<details>
<summary><strong>14:00</strong> · Afternoon</summary>

The model predicts **slight**. The severe score is **39.5%**.

[![Afternoon result with a 60.5% slight score and 39.5% severe score. Open the crash demo.](docs/preview/afternoon.png)](https://nareshkumar17.netlify.app/projects/road-accident-severity)

</details>

<details>
<summary><strong>01:00</strong> · Night with streetlights</summary>

The severe score rises to **55.2%**, crossing the model's 50% threshold. The predicted class changes to **severe**.

[![Night result with a 44.8% slight score and 55.2% severe score. Open the crash demo.](docs/preview/road.png)](https://nareshkumar17.netlify.app/projects/road-accident-severity)

</details>

**Pick the weather** to explore all 64 [saved model results](src/data/roadSeverityScenarios.ts). Each cell shows the severe score. **Bold** values cross the classification threshold.

<details>
<summary><strong>Clear</strong> · compare 16 scenarios</summary>

| Road surface | 08:00 | 14:00 | 18:00 | 01:00 |
| --- | ---: | ---: | ---: | ---: |
| Dry | 38.8% | 39.5% | 45.7% | **55.2%** |
| Wet or damp | 37.8% | 38.8% | 47.2% | **54.2%** |
| Frost or ice | 37.9% | 40.2% | 46.8% | **55.2%** |
| Snow | 34.2% | 35.6% | 41.9% | **52.5%** |

</details>

<details>
<summary><strong>Rain</strong> · compare 16 scenarios</summary>

| Road surface | 08:00 | 14:00 | 18:00 | 01:00 |
| --- | ---: | ---: | ---: | ---: |
| Dry | 37.6% | 37.9% | 43.9% | 49.2% |
| Wet or damp | 37.4% | 38.0% | 45.9% | 48.0% |
| Frost or ice | 35.9% | 37.8% | 44.2% | 48.6% |
| Snow | 33.5% | 34.5% | 40.8% | 47.9% |

</details>

<details>
<summary><strong>Fog or mist</strong> · compare 16 scenarios</summary>

| Road surface | 08:00 | 14:00 | 18:00 | 01:00 |
| --- | ---: | ---: | ---: | ---: |
| Dry | 39.1% | 39.9% | 46.2% | **51.4%** |
| Wet or damp | 39.4% | 39.7% | 47.6% | 49.6% |
| Frost or ice | 36.4% | 38.7% | 45.3% | 49.6% |
| Snow | 33.0% | 34.3% | 40.6% | 48.2% |

</details>

<details>
<summary><strong>Snow</strong> · compare 16 scenarios</summary>

| Road surface | 08:00 | 14:00 | 18:00 | 01:00 |
| --- | ---: | ---: | ---: | ---: |
| Dry | 33.6% | 35.4% | 41.0% | 47.3% |
| Wet or damp | 31.1% | 33.0% | 40.8% | 44.9% |
| Frost or ice | 29.6% | 33.0% | 39.0% | 45.7% |
| Snow | 26.7% | 29.1% | 34.9% | 44.0% |

</details>

The training sample contains equal numbers of slight and severe UK injury crashes. These scores describe the classifier's output for a reported crash. They don't estimate the chance of a crash happening.

[Change the conditions in the demo →](https://nareshkumar17.netlify.app/projects/road-accident-severity) · [Project source](https://github.com/Naresh-Kumar17/Road-Accident-Severity)

## Digit recognition

**Will this stroke still look like a seven at 8 × 8 pixels?** The support vector machine sees just 64 intensity values.

<a href="https://nareshkumar17.netlify.app/projects/svm-handwritten-digits"><img src="docs/preview/input.png" width="140" alt="A hand-drawn seven on the drawing pad. Open the digit demo."></a>

<details>
<summary><strong>Reveal the 8 × 8 input and prediction</strong></summary>

The classifier returned **7**. The horizontal bar and diagonal stroke both survive the reduction. Try adding a crossbar, then compare the two pixel grids.

[![The original seven next to its 8 by 8 representation and the model prediction of 7. Open the drawing pad.](docs/preview/digit.png)](https://nareshkumar17.netlify.app/projects/svm-handwritten-digits)

</details>

[Draw your own digit →](https://nareshkumar17.netlify.app/projects/svm-handwritten-digits) · [Project source](https://github.com/Naresh-Kumar17/svm-handwritten-digits)

## Karachi air quality

**When did the forecast miss by the most?** Compare three PM₂.₅ readings from 10 July 2026. Choose a time to check the forecast made a day earlier.

<details>
<summary><strong>07:00 PKT</strong> · Morning</summary>

SARIMA predicted **21.76 µg/m³** against a CAMS reference of **16.50 µg/m³**. It overshot by **5.26 µg/m³**.

</details>

<details>
<summary><strong>13:00 PKT</strong> · Afternoon</summary>

SARIMA predicted **26.45 µg/m³** against **25.10 µg/m³**. An absolute error of **1.35 µg/m³** makes this the closest of the three.

</details>

<details>
<summary><strong>19:00 PKT</strong> · Evening</summary>

The evening peak produced the largest miss of the three. SARIMA predicted **26.89 µg/m³** against **32.60 µg/m³**, an underestimate of **5.71 µg/m³**.

[![Karachi forecast replay with the evening peak selected. Open the interactive chart.](docs/preview/air.png)](https://nareshkumar17.netlify.app/projects/air-quality-forecasting)

</details>

The [historical comparison](src/data/airQualityBacktest.ts) uses CAMS model estimates as its reference.

[Move the time slider →](https://nareshkumar17.netlify.app/projects/air-quality-forecasting) · [Project source](https://github.com/Naresh-Kumar17/Air_Quality_Forcasating-)

## Dataset Doctor

**Which value belongs in order 1043?** A delivery log uses `-999` for missing times. Use the median to repair the training data without letting the held-out order influence your answer.

| Split | Delivery times in minutes |
| --- | --- |
| Training | 12, 18, **−999**, 30, 84 |
| Held out | 150 |

<details>
<summary><strong>Check the repair</strong> · 24 or 30 minutes?</summary>

**24 minutes.** Remove the missing-value code and take the mean of the two middle training values, 18 and 30. Including the held-out order would shift the median to 30 and leak information from the test set.

[![Dataset Doctor replaces the missing code for order 1043 with 24 minutes. Open the repair demo.](docs/preview/repair.png)](https://nareshkumar17.netlify.app/projects/dataset-doctor)

</details>

[Compare before and after →](https://nareshkumar17.netlify.app/projects/dataset-doctor) · [Project source](https://github.com/Naresh-Kumar17/Dataset-Doctor)

## Run locally

<details>
<summary><strong>Install, build and preview</strong> · React, TypeScript and Vite</summary>

Use npm with Node.js 22.12 or later. The portfolio runs as a static web app. The demos use data and model files included in the repository.

```bash
git clone https://github.com/Naresh-Kumar17/portoflio_naresh.git
cd portoflio_naresh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually [http://localhost:5173](http://localhost:5173).

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with Oxlint |
| `npm run build` | Type-check the app and build the production site in `dist/` |
| `npm run preview` | Serve the production build locally after building |

</details>

<details>
<summary><strong>Explore the graph controls and source files</strong></summary>

The home page connects my background, skills, and projects in an interactive graph. Select a node to open its details, or use the **Naresh**, **Skills**, **Projects**, and **Resume** buttons to go directly to a section.

| Action | Control |
| --- | --- |
| Rotate the view | Drag empty space |
| Rearrange the graph | Drag a node. The browser saves its position locally. |
| Zoom | Scroll or use **+** and **−** |
| Restore the view | **Center** resets the camera. **Reset layout** also restores the original node positions. |
| Open the command palette | **Ctrl+K** on Windows or Linux, **⌘K** on macOS |
| Close an open project | **Esc** |

## How the graph works

React and TypeScript manage the interface, and React Router gives each project a shareable URL. The graph uses the browser's Canvas 2D API. Each frame, the renderer projects 3D coordinates onto the screen and uses those positions for drawing, pointer interaction, and label placement.

On portrait phones, the constellation turns to use the longer screen dimension. The renderer also respects the system's reduced-motion preference.

### Where to make changes

| File | What it controls |
| --- | --- |
| [SuperpowerCosmos.tsx](src/components/SuperpowerCosmos.tsx) | Nodes, routes, camera, labels, and interactions |
| [SuperpowerCosmos.css](src/components/SuperpowerCosmos.css) | Responsive layout, controls, and project panels |
| [cosmosFilaments.ts](src/components/cosmosFilaments.ts) | Animated connections between nodes |
| [projects.ts](src/data/projects.ts) | Project descriptions, links, and findings |
| [profile.ts](src/data/profile.ts) | Profile and contact details |

When publishing, serve `dist/` and route unknown paths to `index.html` so direct project links work on refresh. The [Netlify redirects](public/_redirects) already handle this. For Vercel, add a fallback rewrite to the existing [headers configuration](vercel.json).

</details>
