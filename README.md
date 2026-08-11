# Cash Pie — deploy to Firebase Hosting

This folder is a complete, ready-to-deploy project: the Cash Pie web app
(landing page, sign in/up, dashboard, transfers, activity, settings) plus a
Cloud Function that powers the "Ask Cash Pie" AI assistant without exposing
your API key in the browser.

I can't run these commands for you — deploying requires your own Google
account login and your own Anthropic API key — but every file is ready, and
this whole process takes about 5 minutes.

## Prerequisites

- [Node.js](https://nodejs.org) 18 or later installed
- A free [Google account](https://accounts.google.com) (for Firebase)
- An [Anthropic API key](https://console.anthropic.com/settings/keys) (only
  needed if you want the AI assistant to work live — the rest of the app
  works without it)

## 1. Install dependencies

```bash
npm install
cd functions && npm install && cd ..
```

## 2. Log in to Firebase

```bash
npm install -g firebase-tools
firebase login
```

This opens a browser window to sign in with your Google account.

## 3. Create your Firebase project

Go to [console.firebase.google.com](https://console.firebase.google.com),
click "Add project," and follow the prompts (the free Spark plan works for
Hosting; the "Blaze" pay-as-you-go plan is required for Cloud Functions —
it has a generous free tier, so a demo app like this should cost nothing in
normal use).

Then connect this folder to that project:

```bash
firebase use --add
```

Pick your new project when prompted.

## 4. Add your Anthropic API key as a secret

```bash
firebase functions:secrets:set ANTHROPIC_API_KEY
```

Paste your key when prompted. This keeps it out of your code and out of the
browser entirely.

## 5. Build and deploy

```bash
npm run build
firebase deploy
```

When it finishes, the terminal prints your live link — something like:

```
Hosting URL: https://cash-pie-xxxxx.web.app
```

That's your working link. Open it on any device.

## Updating later

After editing anything in `src/`, just re-run:

```bash
npm run build
firebase deploy
```

## Notes

- Sign-up/sign-in and portfolio data are stored in the browser's
  `localStorage` — fine for demoing, but it's per-browser/per-device, not a
  real shared database, and passwords are stored in plain text. For a real
  product, swap `loadUsers`/`saveUsers`/`loadSession`/`saveSession` in
  `src/App.jsx` for a real backend — Firestore pairs naturally with Firebase
  Hosting. Ask me if you want this wired up.
- Deposits/withdrawals are fully simulated — no real payment or bank
  information is collected anywhere in this codebase.
- This is a demo/prototype, not a registered investment product. See the
  disclaimer text in the app footer.
