# RenewRadar — Design

Design source of truth for RenewRadar. Figma file: https://www.figma.com/design/b3HKFGDbQ52g7Z2jDqaJOy ("RenewRadar — Daily App"; Tokens & Components page populated).

## Identity: official document desk

RenewRadar looks like a calm, official document desk: cool paper, cobalt ink, alert orange used only where a date demands attention. The home screen leads with data, not decoration: a horizontal 12 month timeline strip and big days left numbers on file folder shaped cards.

- Layout structure: data first home — timeline strip, status counts, then folder cards sorted by nearest expiry.
- Navigation: FLAT labelled bottom tab bar (Documents / Add / Timeline / Settings) with a cobalt active pill. No top segmented control, no floating pill bar.
- Hero treatment: typographic hero ("Never get caught expired.") plus the timeline strip as the data hero. No photo hero, no overlapping sheet.
- Card shapes: file folder cards — a small tab edge on top of a 24px radius card.
- Detail: full screen takeover with a big coloured status banner (huge days number on a tinted ground per status).
- Display font: Libre Franklin 700/800 via @expo-google-fonts/libre-franklin — a new family, never used by a previous app.
- Palette: cobalt #1D4ED8 primary, alert orange #EA580C, cool paper #EEF4FF ground, ink #16233F. Status colours: green Safe, orange Renew soon / Urgent, red Expired.
- Refresh motif: a radar sweep — a rotating sweep arc inside a ringed circle (header radar button on web, pull to refresh on native).

## Tokens

- Colors: ground #EEF4FF, groundDeep #DCE8FB, paper #FFFFFF, cobalt #1D4ED8, cobaltDeep #12307A, alert #EA580C, alertDeep #C2410C, ink #16233F, inkSoft #4A5B7A, inkLight #8A9BB8, ok #15803D, error #B91C1C, line rgba(29,78,216,0.16).
- Type: Libre Franklin 800 for display (36/50), titles (24) and big numbers (52 on cards, 84 on the detail banner); system sans for body (15/22), captions (12) and labels (11, letterspaced).
- Spacing: 8 point grid (4/8/16/24/32/48). Radii: cards 24, sheets 36, inputs 22, pills fully round.
- Shadows: soft cobalt tinted card shadow; primary CTA carries a cobalt glow shadow.
- Glass: any frosted surface uses the two layer structure — outer view carries background and shadow, inner overflow hidden view clips the blur layer — so Android never paints a hard plate.
- Buttons: primary = cobalt gradient pill with glow and a spring press (scale 0.95, light haptic); secondary = frosted or plain paper pill; chips pop with a scale bounce when selected; loading shows bouncing dots, never a frozen button.

## Screen inventory and flow

1. Splash: cool paper ground, radar mark, app name.
2. Welcome (gate): radar mark, headline, intro, then exactly four options — Continue with Google; Create account (display name, email, password, confirm with match check); Log in (email and password) with Forgot password (reset email); Continue without an account (guest, per visit only).
3. Home (Documents): typographic hero + radar refresh button, 12 month timeline strip, three status counts, folder cards sorted by expiry with big days left numbers and status pills; empty state with an Add call to action.
4. Add document: name, type chips, issuer, issue date, expiry date (YYYY-MM-DD), renewal cost, notes; inline validation errors; saving lands on the new document detail.
5. Document detail: full screen takeover — coloured status banner with the huge countdown, document facts, Get the renewal guide, Remove document; missing document empty state.
6. Renewal guide: document chips or type only, type chips, paste a renewal notice, Build button with bouncing dots while working; result card with DEMO or LIVE AI badge, summary, numbered steps, documents needed, typical timeline, fees note, disclaimer.
7. Timeline: expired section first, then 12 month cards listing each expiry with a status dot; empty state.
8. History: saved added documents and guides, tap to reopen the document, clear history.
9. Settings / profile: signed in profile (avatar, display name edit, email, sign in method, password reset, sign out) or guest account card; documents summary; demo data clear; history list with reuse and clear; help and about with the version read from app config.
10. Help: questions and answers, disclaimer up top.
11. Empty states: no documents (home, timeline), no history, missing document (detail).

## Transition and animation plan

- Gate: until auth state is ready (authStateReady awaited) a plain ground screen shows, so a restored session never flashes the Welcome screen.
- Navigation: stack slide from right; bottom tab switches are instant with a haptic tap and the cobalt pill moving to the active label.
- Lists: cards rise and fade in with a spring, staggered by index.
- Press: every tappable springs to about 0.95 and settles; chips pop to 1.12 then back when selected.
- Refresh: the radar sweep rotates while refreshing; content settles with a spring when it ends. On web the header radar button runs the same animation.
- Guide: bouncing dots while the guide builds; the result card fades and rises in.

## Responsive plan

Driven by useWindowDimensions breakpoints:
- Under 600dp: single column, full width folder cards, bottom tab bar.
- 600 to 840dp: content capped at 620, folder cards in a 2 column wrap.
- 840 to 1280dp: two pane feel — content capped at 980, cards in 2 columns, wider type scale.
- 1280dp and up: centred shell capped at 1080, cards in a 3 column capable wrap.
No horizontal scrolling in content (the month strip scrolls horizontally by design), tap targets at least 44px, nothing clipped under system bars.

## Self check: quality and distinctness vs FocusGarden

FocusGarden: warm paper #FFF8EC, forest green and marigold, Poppins, top segmented control, no bottom bar, circular timer dial, sprout refresh, round garden cards.

| Screen | Premium quality (of 10) | Distinctness vs FocusGarden (of 10) | Notes |
| --- | --- | --- | --- |
| Welcome | 8 | 9 | Same proven gate flow, fully re skinned: cool paper, radar mark, Libre Franklin. |
| Home (Documents) | 9 | 10 | Timeline strip + folder cards + big days numbers share nothing with the timer dial home. |
| Add document | 8 | 9 | Form card in the desk identity, type chips in cobalt. |
| Document detail | 9 | 10 | Full screen status banner takeover; FocusGarden has no equivalent screen. |
| Renewal guide | 8 | 9 | Steps and documents layout, DEMO / LIVE AI badge, notice paste field. |
| Timeline | 9 | 10 | Month by month expiry ledger; no FocusGarden analogue. |
| History | 8 | 8 | Shared pattern, re skinned and re worded for documents and guides. |
| Settings | 8 | 8 | Standard profile system in the new identity. |
| Help | 8 | 8 | Glass question cards in cobalt and cool paper. |

No screen could be mistaken for FocusGarden: different ground, palette, font, navigation chrome (bottom tab bar vs top segmented control), home structure (data strip and folder cards vs timer dial), and refresh motif (radar sweep vs sprout).
