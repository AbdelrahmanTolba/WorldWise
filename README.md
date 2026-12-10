# The World Wise 🌐 ([Live Server](https://world-wise-eta.vercel.app/))

> A world map that tracks your footsteps into every city you can think of. Never forget your wonderful experiences, and show your friends how you have wandered the world.

![WorldWise-Keep-track-for-your-adventures-app](https://github.com/AbdelrahmanTolba/WorldWise/assets/90225424/89adf074-4d5f-49a5-ba25-04957f1416d8)

## What it does

- Click a city on the map to add it to your list, with a date and a note.
- See your cities as a list, as countries, and as pins on the map.
- Every account has its own private list. Sign up, sign in, sign out.

## Built with

- [React](https://react.dev) 18, with `useReducer` and context for state (no Redux)
- [React Router](https://reactrouter.com/en/main) 6
- [Firebase Authentication](https://firebase.google.com/docs/auth) (email and password)
- [Cloud Firestore](https://firebase.google.com/docs/firestore)
- [Leaflet](https://leafletjs.com) with [React Leaflet](https://react-leaflet.js.org)
- [Vite](https://vite.dev)
- Hosted on [Vercel](https://www.vercel.com)

## Getting started

```sh
npm install
npm run dev
```

The app talks to the Firebase project `worldwise-1cea4`. Its web config lives in
`firebase/firebase.js`; those keys are public by design and grant nothing on
their own. Access is enforced by Firebase Auth and `firestore.rules`.

### Firebase setup, once per project

1. **Authentication → Sign-in method**: enable **Email/Password**.
2. **Firestore Database**: create the database if it does not exist.
3. **Rules**: publish `firestore.rules`, either in the console or with the CLI:

   ```sh
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules
   ```

   `.firebaserc` already points at `worldwise-1cea4`.

Without steps 1 and 3, signing up fails with "Email and password sign-in is not
enabled for this Firebase project yet", and loading cities fails with a
permission error.

### Local development against the emulators

No Firebase project and no network needed:

```sh
npx firebase emulators:start --only auth,firestore
VITE_USE_EMULATORS=true npm run dev
```

The emulators use the same `firestore.rules` file, so the rules are exercised
locally too. Emulator data is thrown away when the emulator stops.

## Data model

One collection, `cities`. Each document:

| Field | Example | Notes |
| --- | --- | --- |
| `cityName` | `"Lisbon"` | |
| `country` | `"Portugal"` | |
| `emoji` | `"PT"` | the country code, turned into a flag in the UI |
| `date` | `"2024-05-18T00:00:00.000Z"` | ISO string |
| `notes` | `"Pasteis de nata"` | may be empty |
| `position` | `{ lat: 38.72, lng: -9.13 }` | |
| `uid` | `"0Xk...9f"` | the owner's Firebase Auth uid |

`firestore.rules` allows a user to read, update and delete only documents whose
`uid` matches their own, and requires `uid` to equal the writer's uid on create.

Documents written before per-user scoping have no `uid`, so nobody can read
them. If you want old data back, add the owner's uid to those documents in the
console.

## Deploying

Vercel builds `main` on every push. `vercel.json` rewrites unknown paths to
`index.html` so client-side routes work. Firebase Hosting is not used.

## Screenshots

### Home page
![Landing page](https://github.com/AbdelrahmanTolba/WorldWise/assets/90225424/cc2a87de-a0fc-4e17-bd21-84c0979660fa)

### Products page
![Products](https://github.com/AbdelrahmanTolba/WorldWise/assets/90225424/f8b971ec-00a2-4408-8713-628ef5cda5)

### Login page
![WorldWise-Keep-track-for-your-adventures-Login](https://github.com/AbdelrahmanTolba/WorldWise/assets/90225424/05b01340-1d45-4bcf-9607-d9f9f7677a81)

### Main app page
![App](https://github.com/AbdelrahmanTolba/WorldWise/assets/90225424/d55ef496-5160-49f0-9dab-a9f5337f8eff)

### Countries section
![Countires](https://github.com/AbdelrahmanTolba/WorldWise/assets/90225424/fc998fab-3c35-4643-976a-fcb7fa1510a2)

### Add cities section
![Add Cities](https://github.com/AbdelrahmanTolba/WorldWise/assets/90225424/cb9c1259-94d7-47b9-b15b-ec107e6f6faf)
