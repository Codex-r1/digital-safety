# Digital Safety Ambassador

A mobile-first field guide for the KGGA digital safety pilot. This React and Vite scaffold includes a sample phishing lesson with answer feedback, a group mission, and a read-only example activity log. Four additional lesson topics are listed as planned.

## Run locally

Use Node.js 22.12 or newer and npm. Copy the files into your repository, then run:

```sh
npm ci
npm run dev
```

## Check the PWA

```sh
npm run build
npm run preview
```

Open the preview at localhost. After the service worker activates, disable the network in browser DevTools and reload. The guide, sample lesson, and mission should still open. Try home-screen installation in a supported browser. The scaffold assumes deployment at the root of an HTTPS origin. The development server skips service worker registration.

## Development map

- `src/content.js` holds the sample lesson and mission data.
- `src/main.jsx` holds the screen flow and in-memory lesson completion.
- `src/components/button.jsx` uses the shadcn-style Radix Slot pattern to render consistent links and buttons.
- `src/styles.css` contains the theme tokens, layouts and focus styles.
- `scripts/build-service-worker.js` generates a versioned cache for the built public guide files. Future account and activity API responses should stay online.

## Pilot work

Add the remaining lessons, authentication, online progress persistence, ambassador recognition, and the private activity log. The preview resets lesson completion on reload and accepts no activity submissions. Review the learning materials and referral information with KGGA before the pilot.
