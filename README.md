# Naresh Kumar · Data Science Portfolio

[Explore the portfolio](https://nareshkumar17.netlify.app/) · [View résumé (PDF)](public/resume.pdf) · [LinkedIn](https://www.linkedin.com/in/naresh-kumar-ds) · [Email](mailto:wdnaresh@gmail.com)

I'm Naresh, a data science student at FAST-NUCES Karachi. I built this portfolio so you can try my projects in your browser. Draw a digit, change the conditions of a sample road accident, or replay a day of air quality forecasts for Karachi.

## Try the demos

| Project | What to try | Source |
| --- | --- | --- |
| [Handwritten digit recognition](https://nareshkumar17.netlify.app/projects/svm-handwritten-digits) | Draw a digit and select **Predict**. Redraw it with a different stroke and compare the support vector machine's predictions. | [GitHub](https://github.com/Naresh-Kumar17/svm-handwritten-digits) |
| [Road accident severity](https://nareshkumar17.netlify.app/projects/road-accident-severity) | Change the weather, road surface, or time of day to see how a random forest classifies the same sample crash. | [GitHub](https://github.com/Naresh-Kumar17/Road-Accident-Severity) |
| [Air quality forecasting](https://nareshkumar17.netlify.app/projects/air-quality-forecasting) | Move through a historical replay and compare Karachi's 24-hour-ahead SARIMA forecasts for PM₂.₅ with Open-Meteo CAMS reference values. | [GitHub](https://github.com/Naresh-Kumar17/Air_Quality_Forcasating-) |
| [Dataset Doctor](https://nareshkumar17.netlify.app/projects/dataset-doctor) | Switch between **Before repair** and **After repair** to see how the example handles a missing delivery time. | [GitHub](https://github.com/Naresh-Kumar17/Dataset-Doctor) |

## Explore the constellation

The home page connects my background, skills, and projects in an interactive graph. Select a node to open its details, or use the **Naresh**, **Skills**, **Projects**, and **Resume** buttons to go directly to a section.

| Action | Control |
| --- | --- |
| Rotate the view | Drag empty space |
| Rearrange the graph | Drag a node. The browser saves its position locally. |
| Zoom | Scroll or use **+** and **−** |
| Restore the view | **Center** resets the camera. **Reset layout** also restores the original node positions. |
| Open the command palette | **Ctrl+K** on Windows or Linux, **⌘K** on macOS |
| Close an open project | **Esc** |

## Run locally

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
