# Londrina City Guide

A responsive front-end city guide website for Londrina, Paraná, Brazil.

Built using only HTML, CSS and JavaScript (DOM manipulation). No frameworks or external libraries.

CPU4104 Web Development – Daniel Camargo Moreira – ID G1418730

## Folder Structure

```
londrina-city-guide/
├── pages/
│   ├── index.html          Home: slideshow, search, featured attractions, Plan Your Trip
│   ├── attractions.html    14 attractions with search, category filter, details and map
│   ├── favourites.html     Saved attractions (My Places)
│   ├── about.html          About Londrina and image credits
│   └── contact.html        Enquiry form with validation
├── css/
│   └── style.css           One stylesheet, mobile-first
├── js/
│   └── script.js           One script for all pages (DOM manipulation only)
├── media/
│   └── images/             Photos, logos and favicon, edited for the web
├── evidence/               Lighthouse and W3C before/after screenshots (Problem1.png, Fix1.png...)
│                           Google Analytics and Figma screenshots (see evidence-log.md)
└── README.md
```

## Features

- Responsive mobile-first design (breakpoints at 768px and 1024px)
- Semantic HTML (header, nav, main, section, article, figure, footer)
- Home page slideshow with pause button and search suggestions
- Favourites system (add/remove + dynamic counter) using localStorage
- Search (accent-insensitive) and category filter on the Attractions page: Landmark, Parks, Culture, Food, Shopping
- Show/hide attraction details and a Google Map linked to each attraction
- Contact form validation with error messages and a character counter
- Accessible elements (alt text, labels, ARIA, skip link, keyboard focus, colour contrast)
- SEO: meta description, keywords and Open Graph tags on every page
- Google Analytics 4 with a cookie consent banner (analytics only runs after "Accept")
- Language buttons (EN / PT / ES) in the menu: translate every page into Portuguese or Spanish with vanilla JavaScript; the choice is saved in localStorage

## Design (Figma)

The website was designed in Figma before coding, in three sizes:
desktop (1440px), tablet (768px) and mobile (375px), with shared components
(header, footer, cards, buttons, form fields) and colour variables.

- Figma file: https://www.figma.com/design/hd2sqvJsqIfkTLI5kR5qGO/Londrina-City-Guide?m=auto&t=Wl2RIgFx5nRtNET9-1
- Password: my student ID number
- Screenshots of the three versions: `evidence/figma/`

## How to run

1. Download or clone the project.
2. Open `pages/index.html` in a modern web browser.
3. For best experience, use a local server (e.g. Live Server in VS Code), so the map and Google Analytics work.

## Testing

- Google Chrome Lighthouse (accessibility audit, before and after): see `evidence/`
- W3C Nu Html Checker: all five pages and the CSS have no errors
- Tested on mobile (375px, 440px), tablet (768px) and desktop (1280px+)

## Image credits

All photographs belong to their authors and are credited on each photo and in the table on the About page.
