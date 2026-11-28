# Gymetrix

Gymetrix is a mobile-friendly workout journal for planning a weekly gym routine and seeing how your lifts change over time.

- **Plan your week.** Choose exercises for each training day and arrange them in the order you do them.
- **Log your sets.** Record the weight for each set. When you repeat a workout the following week, you can refer to your previous weights as you log.
- **Track your progress.** Review your workout history and chart your lifts across all sessions or for a single weekday. Filter either chart by exercise.

Your journal stays in your browser’s `localStorage`. You can export a JSON backup to move it to another browser or restore it later.

## Tech stack

Vue 3 and TypeScript power the interface, Chart.js renders the progress charts, and Vite handles local development and static builds.

## Run locally

```sh
pnpm install
pnpm dev
```

Open the local URL printed in the terminal.

## Build for deployment

```sh
pnpm build
```

The static site is generated in `dist/` and can be hosted on GitHub Pages. Run `pnpm preview` to check the build locally.

## Exercise animations

The technique viewer uses explicit ExerciseDB V1 media IDs for all catalog exercises. GIFs load from the ExerciseDB CDN only when the viewer is opened and are removed when it closes. It requires an internet connection and provides retry on failure. Reduced-motion preferences disable autoplay.

Source: ExerciseDB V1 / AscendAPI, https://oss.exercisedb.dev/docs. The free V1 documentation specifies non-commercial use and attribution. Confirm an appropriate license before commercial distribution. The upstream demo API has strict rate limits; the app does not query it at runtime.
