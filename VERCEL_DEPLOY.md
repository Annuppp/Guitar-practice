# Deploy Tonewood on Vercel

The project is configured for a Vercel Vite deployment. Vercel builds `client/dist/` with `npm run build`, serves the React app over HTTPS, and runs chord analysis from `api/analyze.js`.

## First deployment

1. Open PowerShell in this project folder.
2. Run `npx vercel` and follow the prompts to sign in and create the Vercel project.
3. When the preview is ready, run `npx vercel --prod` to publish the production site.

No manual build settings are needed; they are in `vercel.json`. The HTTPS URL from Vercel supports camera access for the Gesture Synth.

The current production site is [mak-taupe.vercel.app](https://mak-taupe.vercel.app).

## Team development checks

Run these checks before opening a pull request:

```sh
npm run format
npm run format:check
npm test
npm run build
```

Chord analysis is shared by the browser fallback, the local Express API, and the Vercel API so those paths stay consistent.

## Practice data

Song records and practice sessions use a JSON model. The seven initial song records from `Song_Practice_Tracker.xlsx` are in `server/practice-data.json` for local development and in the app seed data for offline use. The local Express API saves updates back to that JSON file. On Vercel, practice entries, song links, and session logs are stored in the current browser on the current device; there is no shared database yet, so data does not sync across browsers or devices.

The workbook contains song details, not timed practice-session logs. Log sessions in the dashboard to track duration and focus. If you want to keep the initial song list private, enable Vercel Authentication for the production deployment before sharing its URL. Vercel documents this protection on its [Access Control page](https://vercel.com/docs/security/access-control).

For multi-device sync, connect a database such as Neon or Supabase and add authenticated read/write API routes before using the app from multiple devices.
