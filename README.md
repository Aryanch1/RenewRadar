# RenewRadar

Never get caught expired. RenewRadar is a document and licence expiry tracker: track expiry dates for your passport, driving licence, car registration, insurance, permits, memberships and warranties, and always know how many days you have left.

## Who it helps

Anyone whose life runs on documents with expiry dates: drivers, travellers, homeowners, renters, professionals with licences, and families juggling several people's paperwork. Instead of finding out at a counter, a border or a traffic stop that something expired, RenewRadar keeps every date on one radar and warns you in big plain numbers.

## Features

- Home radar: a horizontal 12 month timeline strip plus status counts (urgent or expired, renew soon, safe).
- Big days left numbers on file folder shaped document cards, sorted by nearest expiry, with a clear status on each: Safe, Renew soon, Urgent or Expired.
- Add a document: name, type, issuer, issue date, expiry date, renewal cost and notes, with date validation.
- Document detail: a full screen countdown with a coloured status banner, the document facts, and one tap into the renewal guide.
- AI renewal guide: pick a document or a document type, paste a renewal notice if you have one, and get plain steps, the documents typically needed, a typical timeline and a fees note. Output is labelled DEMO or LIVE AI honestly.
- Timeline: every expiry across the next 12 months, month by month, with expired items called out first.
- Accounts: the standard sign in system — Continue with Google, Create account, Log in with a forgot password flow, or Continue without an account as a per visit guest. Signed in users stay signed in, can edit their profile picture and display name, and keep their data under their own account only.
- Demo data: 6 seeded demo documents, labelled DEMO, clearable in Settings.
- History: added documents and built guides are saved for one tap reuse, with a clear history control in Settings. Guide picks start fresh every visit.

General information only, always confirm renewal details with the issuing authority.

## Live web app

Live link: added by the publishing run when the deploy lands.

## Design

Design source of truth: DESIGN.md in this repo.

Figma design: https://www.figma.com/design/b3HKFGDbQ52g7Z2jDqaJOy (RenewRadar — Daily App; Tokens & Components page populated, DESIGN.md remains the source of truth for screens).

Official document desk identity: cool paper ground, cobalt blue and alert orange, Libre Franklin display type, a flat labelled bottom tab bar, file folder cards, a 12 month timeline strip and a radar sweep refresh motif. Responsive from small phones through foldables and tablets to desktop widths.

## Run it

- Web: npm install, then npx expo start --web (or export with npx expo export --platform web).
- Android: Expo Go, or the preview APK build (eas.json, preview profile; GitHub Actions workflow in .github/workflows).
- iOS: Expo Go or the live web app from the same codebase.

## Tech stack

React Native, Expo, TypeScript, Expo Router, Reanimated, Firebase Authentication and Firestore (per user data under users/{uid} with owner only rules), Google Gemini (gemini-3.5-flash-lite) through the Java backend in backend/ with the key held server side only. When no key or project is configured, the app runs fully in local and guest demo mode.

## Backend

Java (Spring Boot 3.3.5, in backend/): POST /api/guide validates its input (400 on empty input), GET /health reports status, and the service answers with a live Gemini guide when GEMINI_API_KEY is set server side, otherwise with its rule based demo guide. Build-verified only in this build: the service is compiled and tested locally and is not hosted; the app falls back to its on-device demo guide whenever the service does not answer, and labels that output DEMO. See backend/README.md.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See LICENSE.
