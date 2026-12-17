# Accessibility audit evidence – Londrina City Guide

Audits run on 9–10 December 2026 with Google Chrome Lighthouse (DevTools, mobile view, iPhone 16 Pro Max 440 × 956) and the W3C Nu Html Checker (validator.w3.org/nu, vnu 26.12.9).

Screenshots are named as the assignment brief asks: `ProblemN.png` (before) and `FixN.png` (after).

| # | Page | Problem (before) | Fix applied | After |
|---|---|---|---|---|
| 1 | index.html | Lighthouse Accessibility **95**: `[aria-*] attributes do not match their roles`. The search input used `aria-expanded`, which a search box does not support. | The input was given the combobox role (`role="combobox"`, `aria-autocomplete="list"`), so `aria-expanded` and `aria-controls` are now allowed. Screen readers now announce the suggestion list. | **100** |
| 2 | attractions.html | Lighthouse Accessibility **99**: `Heading elements are not in a sequentially-descending order`. The page jumped from `<h1>` straight to the card titles in `<h3>`. | A level-2 heading, "All attractions", was added before the cards. It is visually hidden (`.sr-only`) but read by screen readers, so the heading outline is h1 → h2 → h3. | **100** |
| 3 | favourites.html | Lighthouse Accessibility **98**: same heading-order problem (`<h1>` followed by `<h3>` card titles). | A visually hidden `<h2>Saved attractions</h2>` was added before the list. | **100** |
| 4 | index.html | W3C validator errors: `aria-expanded not allowed on element input`, then (full report in `Problem4-full-validator-report.pdf`) `img is missing src` ×4 and `bad value search for attribute type`. | The search input changed to `type="text"` with `role="combobox"` and `enterkeyhint="search"`. Each delayed slideshow image got a 1 × 1 transparent placeholder in `src`, and JavaScript loads the real photo from `data-src` after the page has loaded. | **No errors** |

## Other results (no problems found)

- `lighthouse/` – about.html and contact.html scored 100 for accessibility both before and after.
- `w3c-validator/` – attractions, favourites, about and contact pages: no errors or warnings.

## Analytics evidence

| File | What it shows |
|---|---|
| `Analytics1-active-user.png` | The website (Safari, right) open next to Google Analytics 4 (property "Londrina City Guide", ID G-5MBW9X3YEJ, left). After the visitor accepted cookies, Analytics shows **1 active user in the last 30 minutes (United Kingdom)**, confirming that the tracking code works. |
| `Analytics2-events.png` | Google Analytics **Realtime overview → Event count by Event name** next to the Attractions page. After the visitor pressed **Map** for the Metropolitan Cathedral, the custom event **`view_on_map`** appears alongside the automatic `page_view` and `user_engagement` events. This shows that the site's own JavaScript (`trackEvent()` in `js/script.js`) sends user actions to Analytics. |

How analytics is set up:
- Google Analytics 4 (gtag.js) sits in the `<head>` of every page.
- Consent Mode keeps analytics cookies off until the visitor clicks **Accept** in the cookie banner (UK GDPR / PECR). The choice can be changed later with **Cookie settings** in the footer.
- `js/script.js` sends four custom events: `search`, `view_on_map`, `add_to_favourites` and `contact_form_submit` (no personal data).
- The footer also shows a simple local page-view counter (localStorage).

## Design evidence (Figma)

| File | What it shows |
|---|---|
| `figma/Figma-desktop-1440.png` | The five pages as designed in Figma at desktop size (1440px), with the new logo in the header (blue) and footer (white). |
| `figma/Figma-tablet-768.png` | The same five pages at tablet size (768px): header on two lines, cards in two columns. |
| `figma/Figma-mobile-375.png` | The five pages at mobile size (375px), plus the Home page with the ☰ menu open. |

The images were exported from the Figma file on 11 December 2026. Header, footer, cards, buttons and form fields are shared components, so the new logo changed on every page at once.

Figma file: https://www.figma.com/design/hd2sqvJsqIfkTLI5kR5qGO/Londrina-City-Guide?m=auto&t=Wl2RIgFx5nRtNET9-1 (password: my student ID number)
