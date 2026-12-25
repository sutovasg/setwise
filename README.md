# Setwise

Plan a gym session by goal, experience, muscle group, equipment and time. Choose the exercises you want, check the form photos and log each set. Setwise estimates the time available for warm-up, exercise, rest and walking.

**Keep this repository private.** It contains 17 personal gym photos in `gym-images.json`. Workouts and profile settings stay in browser storage. A fresh install starts with an empty history and blank profile fields. Changing the browser, device or site address creates a separate history. Clearing site data can erase it.

## Run on your computer

Use Node.js 22 or newer with npm. No external packages or service keys are needed.

1. Open a terminal in the project folder.
2. Run `npm start`.
3. Open [Setwise locally](http://127.0.0.1:8080/). Stop it with Ctrl+C.

Run `npm start` again after editing the source. The preview listens only on this computer.

## Build and test

| Command | Result |
| --- | --- |
| `npm run build` | Produces the complete static app in `dist/`, including photos, icons and an offline cache manifest. |
| `npm test` | Rebuilds and checks planning, swaps, weight suggestions, timed holds, photo references, equipment and offline access. |
| `npm run portable` | Creates a single private `Setwise.html` for browsers that can run a local HTML file. |

The build expands the three image collections into individual files. The phone downloads photos as needed until you choose **Save offline**. All image data is included in this project. The packed source files keep the project small enough for a single browser upload.

## Phone access

Keeping a copy on GitHub does not change the live app. To run a separate copy on a phone, build with `npm run build` and serve only `dist/` from a private HTTPS host. Protect the whole site, including image URLs. The app itself has no login. Keep the source repository and any hosted copy private.

Open the hosted link in Safari on iPhone or Chrome on Android. Use **Add to Home Screen** or **Install app**. Launch from the new icon while online and tap **Save offline**. Wait for **Ready offline** before disconnecting. External reading links still require internet.

## Where to edit

| Files | Purpose |
| --- | --- |
| `training.js`, `planner.js`, `gym.js` | Catalogue, exercise selection, equipment, session timing and demo photos |
| `coaching.js`, `progress.js`, `sets.js` | Rep and load suggestions, rest, timed holds and logging |
| `app.js`, `art.js`, `index.html`, CSS files | Screens, controls, icons and layout |
| `phone.js`, `app.webmanifest`, `offline.js`, `offline-worker.js` | Installation and offline access |
| `build.cjs`, `offline-build.cjs`, `portable.cjs` | Build scripts for hosted and standalone copies |

## Credits and use

Exercise demonstration photos come from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db). DM Sans is distributed with its [font licence](DM-Sans-Licence.txt). The machine photos are private. Training references are linked from the app. Weight and rep suggestions are adjustable estimates. Stop if you feel pain or become unwell.
