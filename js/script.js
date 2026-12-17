/* ==========================================================
   LONDRINA CITY GUIDE - script.js
   Vanilla JavaScript (DOM manipulation only, no libraries)

   Every part follows the same 3 steps we practised in class:
     1. Get the HTML elements
     2. Listen for an event (click, input, change, submit)
     3. Change the page (show, hide or create elements)

   This file is loaded on all 5 pages. Some parts only exist
   on one page, so they first check if their element is there.

   PART 1  - Helper functions (text search and favourites storage)
   PART 2  - Mobile menu
   PART 3  - Favourites counter in the menu
   PART 4  - Simple analytics (page views)
   PART 5  - Home search with suggestions
   PART 6  - Home: photo slideshow
   PART 7  - Home: boxes appear when scrolling
   PART 8  - Attractions: filter and search
   PART 9  - Attractions: View Details
   PART 10 - Attractions: open a card from the Home page
   PART 11 - Attractions: Add to Favourites
   PART 12 - Attractions: map
   PART 13 - Favourites: show and remove favourites
   PART 14 - Contact: form validation
   PART 15 - Cookie banner (Google Analytics consent)
   PART 16 - Language buttons (EN / PT / ES)
   ========================================================== */


/* ----------------------------------------------------------
   PART 1 - HELPER FUNCTIONS
   Small functions used by several parts of the website.
   ---------------------------------------------------------- */

// Information about every attraction (used by the header search
// and by the Favourites page). The key is the id of the card.
// credit = photo credit shown on the image (left out when unknown).
const ATTRACTIONS = {
    'lago': { name: 'Igapó Lake', category: 'Parks', image: 'lago-igapo.jpg', credit: '© MARCELO | Adobe Stock', location: 'Centre / Gleba Palhano' },
    'cathedral': { name: 'Metropolitan Cathedral', category: 'Landmark', image: 'cathedral.jpg', credit: '© Jair | Adobe Stock', location: 'City Centre' },
    'zerao': { name: 'Zerão - Recreation and Leisure Area Luigi Borghesi', category: 'Landmark', image: 'zerao.jpg', credit: 'Celso Felizardo | Folha de Londrina', location: 'Londrina' },
    'museum': { name: 'Historical Museum of Londrina', category: 'Culture', image: 'historical-museum.jpg', credit: 'Josiel Aparecido | Folha de Londrina', location: 'City Centre (old station)' },
    'artmuseum': { name: 'Art Museum of Londrina', category: 'Culture', image: 'art-museum.jpg', credit: 'Vivian Honorato / Arquivo | Blog Londrina', location: 'City Centre (Rua Sergipe)' },
    'arthur': { name: 'Arthur Thomas Park', category: 'Parks', image: 'arthur-thomas-lake.jpg', credit: '© Daniel Almeida | Adobe Stock', location: 'South Zone' },
    'botanical': { name: 'Londrina Botanical Garden', category: 'Parks', image: 'botanical-garden.jpg', credit: 'Alexandre Lima | Blog Cidade Oferta', location: 'North Zone' },
    'strassberg': { name: 'Strassberg German Delights', category: 'Food', image: 'strassberg.jpg', credit: 'Divulgação / Arquivo | G1', location: 'Londrina' },
    'casarao': { name: 'O Casarão Restaurant', category: 'Food', image: 'casarao.jpg', credit: 'Visitor photo | Google Maps', location: 'Av. Maringá, Vitória' },
    'boussole': { name: 'Boussolé Rooftop Restaurant', category: 'Food', image: 'boussole-rooftop.jpg', credit: 'Divulgação / Arquivo | Tripadvisor', location: 'Av. Maringá, Vitória' },
    'catuai': { name: 'Catuaí Shopping', category: 'Shopping', image: 'catuai-shopping.jpg', credit: 'Divulgação / Arquivo | Catuaí Shopping (ALLOS)', location: 'Rodovia Celso Garcia Cid, Gleba Palhano' },
    'boulevard': { name: 'Boulevard Londrina Shopping', category: 'Shopping', image: 'boulevard-shopping.jpg', credit: 'Divulgação / Arquivo | Portal o Bonde', location: 'Londrina' },
    'aurora': { name: 'Aurora Shopping', category: 'Shopping', image: 'aurora-shopping.jpg', credit: 'Gabriel Teixeira | STUDIOOMDA', location: 'Av. Ayrton Senna, Gleba Palhano' },
    'calcadao': { name: 'Calçadão (Londrina High Street)', category: 'Shopping', image: 'calcadao.jpg', credit: 'Wilson Grandi (@wilsongrandi) | Instagram', location: 'City Centre (Avenida Paraná)' }
};

// Lowercase text without accents, so "igapo" finds "Igapó"
// and "calcadao" finds "Calçadão"
function simplify(text) {
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/* Favourites storage
   localStorage keeps data in the browser, even after the
   page is closed. It only stores text, so we use JSON to
   change the list into text and back again.
   The list keeps the ids of the saved places, e.g. ["lago", "zerao"]. */

// Read the saved list (or an empty list if nothing is saved yet)
function getFavourites() {
    try {
        const saved = localStorage.getItem('londrinaFavourites');

        if (saved === null) {
            return [];
        }

        return JSON.parse(saved);
    } catch (error) {
        // Storage blocked or broken: start with an empty list
        return [];
    }
}

// Save the list
function saveFavourites(list) {
    try {
        localStorage.setItem('londrinaFavourites', JSON.stringify(list));
    } catch (error) {
        // Storage blocked: the list is not kept after the page closes
    }
}

// Send an event to Google Analytics (gtag is created in the <head> of each page).
// Example: trackEvent('add_to_favourites', { attraction_id: 'lago' })
function trackEvent(eventName, details) {
    if (typeof gtag === 'function') {
        gtag('event', eventName, details);
    }
}

// Check if a place is already saved
function isSaved(id) {
    return getFavourites().includes(id);
}

// Remove one place from the list
function removeFavourite(id) {
    const favourites = getFavourites();
    const newList = [];

    // Keep every place except the one we want to remove
    for (let placeId of favourites) {
        if (placeId !== id) {
            newList.push(placeId);
        }
    }

    saveFavourites(newList);
}

// Show the number of saved places in the menu badge
function updateCounter() {
    const badge = document.getElementById('fav-count');
    badge.textContent = getFavourites().length;
}


/* ----------------------------------------------------------
   PART 2 - MOBILE MENU
   On small screens the menu is hidden. The ☰ button
   adds or removes the class "active" to show it.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get HTML elements
    const menuButton = document.querySelector('.menu-toggle');
    const menu = document.querySelector('#main-nav ul');

    // Listen for button clicks
    menuButton.addEventListener('click', () => {

        // Show or hide the menu
        menu.classList.toggle('active');

        // Tell screen readers if the menu is open or closed
        if (menu.classList.contains('active')) {
            menuButton.setAttribute('aria-expanded', 'true');
        } else {
            menuButton.setAttribute('aria-expanded', 'false');
        }

    });

});


/* ----------------------------------------------------------
   PART 3 - FAVOURITES COUNTER
   The badge next to "Favourites" shows how many places
   are saved. It runs on every page.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    updateCounter();

});


/* ----------------------------------------------------------
   PART 4 - SIMPLE ANALYTICS
   Counts how many pages this browser opened on the website
   and shows it in the footer.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get the footer paragraph
    const pageViews = document.getElementById('page-views');

    let views = 1;

    try {
        // Read the old number (0 if this is the first visit), add 1 and save it again
        views = Number(localStorage.getItem('londrinaPageViews')) + 1;
        localStorage.setItem('londrinaPageViews', views);
    } catch (error) {
        // Storage blocked: just show 1
    }

    // Show the result
    pageViews.textContent = 'Page views on this device: ' + views;

});


/* ----------------------------------------------------------
   PART 5 - HOME SEARCH WITH SUGGESTIONS
   The search box is in the Home banner (hero).
   While the visitor types, up to 5 matching attractions
   appear under the box. Each one links to
   attractions.html?q=name (read in PART 8).
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get HTML elements
    const searchBox = document.getElementById('site-search');
    const suggestions = document.getElementById('site-search-results');

    // Stop here if this page has no search box (only the Home page has one)
    if (!searchBox) {
        return;
    }

    // Hide the list of suggestions
    function closeSuggestions() {
        suggestions.hidden = true;
        searchBox.setAttribute('aria-expanded', 'false');
    }

    // Listen for typing
    searchBox.addEventListener('input', () => {

        const searchText = simplify(searchBox.value);

        // Clear the old suggestions
        suggestions.innerHTML = '';

        // Wait until there are at least 2 letters
        if (searchText.length < 2) {
            closeSuggestions();
            return;
        }

        // Find the attractions whose name or category match
        let found = 0;

        for (let id in ATTRACTIONS) {
            const place = ATTRACTIONS[id];
            const text = simplify(inAllLanguages(place.name) + ' ' + inAllLanguages(place.category));

            if (text.includes(searchText) && found < 5) {

                // Create: <li><a href="...">Name <span>Category</span></a></li>
                const item = document.createElement('li');
                const link = document.createElement('a');
                link.href = 'attractions.html?q=' + encodeURIComponent(place.name);
                link.textContent = place.name;

                const category = document.createElement('span');
                category.textContent = place.category;

                link.appendChild(category);
                item.appendChild(link);
                suggestions.appendChild(item);

                found = found + 1;
            }
        }

        // Nothing found
        if (found === 0) {
            const item = document.createElement('li');
            item.className = 'no-suggestion';
            item.textContent = 'No attractions found';
            suggestions.appendChild(item);
        }

        // Show the list
        suggestions.hidden = false;
        searchBox.setAttribute('aria-expanded', 'true');

    });

    // Close the list with the Escape key or by clicking somewhere else
    searchBox.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeSuggestions();
        }
    });

    document.addEventListener('click', (event) => {
        if (!event.target.closest('.hero-search')) {
            closeSuggestions();
        }
    });

});


/* ----------------------------------------------------------
   PART 6 - HOME: PHOTO SLIDESHOW
   The photos change by themselves every 6 seconds.
   The CSS fades them in and makes them zoom slowly.
   The dots let the visitor choose a photo.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get all slideshow photos
    const slides = document.querySelectorAll('.hero-slide');

    // Stop here if this page has no slideshow
    if (slides.length === 0) {
        return;
    }

    // Load photos 2 to 7 only after the page has finished loading,
    // so the first photo appears faster (their address is in data-src)
    window.addEventListener('load', () => {
        document.querySelectorAll('.hero-slide img[data-src]').forEach((img) => {
            img.src = img.getAttribute('data-src');
            img.removeAttribute('data-src');
        });
    });

    // Get the caption, the dots box and the pause button
    const caption = document.getElementById('hero-caption');
    const dotsBox = document.querySelector('.hero-dots');
    const pauseButton = document.querySelector('.hero-pause');

    let current = 0;        // number of the photo on screen
    let paused = false;
    let timer = null;
    const dots = [];

    // Show the photo with this number
    function showSlide(number) {

        // Hide the current photo and its dot
        slides[current].classList.remove('is-active');
        dots[current].setAttribute('aria-current', 'false');

        // Go back to the first photo after the last one
        current = number;
        if (current === slides.length) {
            current = 0;
        }

        // Show the new photo and its dot
        slides[current].classList.add('is-active');
        dots[current].setAttribute('aria-current', 'true');

        // Change the caption text (and add the credit if there is one)
        const text = slides[current].getAttribute('data-caption');
        const credit = slides[current].getAttribute('data-credit');

        if (credit === '') {
            caption.textContent = text;
        } else {
            caption.textContent = text + ' · Photo: ' + credit;
        }
    }

    // Show the next photo
    function showNextSlide() {
        showSlide(current + 1);
    }

    // Create one dot button for each photo
    slides.forEach((slide, number) => {

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'hero-dot';
        dot.setAttribute('aria-label', 'Show photo ' + (number + 1) + ': ' + slide.getAttribute('data-caption'));
        dot.setAttribute('aria-current', number === 0 ? 'true' : 'false');

        // Clicking a dot shows its photo and restarts the 6 seconds
        dot.addEventListener('click', () => {
            showSlide(number);

            if (!paused) {
                clearInterval(timer);
                timer = setInterval(showNextSlide, 6000);
            }
        });

        dotsBox.appendChild(dot);
        dots.push(dot);

    });

    // Pause / Play button
    function pause() {
        clearInterval(timer);
        pauseButton.textContent = '▶ Play';
        pauseButton.setAttribute('aria-pressed', 'true');
        paused = true;
    }

    function play() {
        timer = setInterval(showNextSlide, 6000);
        pauseButton.textContent = '❚❚ Pause';
        pauseButton.setAttribute('aria-pressed', 'false');
        paused = false;
    }

    pauseButton.addEventListener('click', () => {

        if (paused) {
            play();
        } else {
            pause();
        }

    });

    // People who choose "reduce motion" start with the slideshow paused
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pause();
    } else {
        play();
    }

});


/* ----------------------------------------------------------
   PART 7 - HOME: BOXES APPEAR WHEN SCROLLING
   IntersectionObserver tells us when a box with the class
   "reveal" comes onto the screen. Then we add "is-visible"
   and the CSS makes it fade up.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get the boxes
    const boxes = document.querySelectorAll('.reveal');

    // Stop here if this page has none
    if (boxes.length === 0) {
        return;
    }

    // Old browsers without IntersectionObserver: show everything
    if (!('IntersectionObserver' in window)) {
        for (let box of boxes) {
            box.classList.add('is-visible');
        }
        return;
    }

    // Watch the boxes
    const observer = new IntersectionObserver((entries) => {

        for (let entry of entries) {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);   // only once
            }
        }

    }, { threshold: 0.15 });

    for (let box of boxes) {
        observer.observe(box);
    }

});


/* ----------------------------------------------------------
   PART 8 - ATTRACTIONS: FILTER AND SEARCH
   Same idea as Task B (search) and Task C (filter) from
   class. A card is shown only if it matches BOTH the
   chosen category and the search text.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get the search input
    const searchInput = document.getElementById('search');

    // Stop here if this is not the Attractions page
    if (searchInput === null) {
        return;
    }

    // Get the other HTML elements
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('#attractions-container .card');
    const noResults = document.getElementById('no-results');

    let selectedCategory = 'all';

    // Show or hide each card
    function updateCards() {

        // Search text without accents and in lowercase
        const searchText = simplify(searchInput.value);
        let visible = 0;

        // Loop through all cards
        for (let card of cards) {

            // Get the category and the text of each card
            const category = card.getAttribute('data-category');
            const text = simplify(card.textContent + ' ' + englishTextOf(card));

            // Check the category and the search text
            const matchesCategory = selectedCategory === 'all' || category === selectedCategory;
            const matchesSearch = text.includes(searchText);

            if (matchesCategory && matchesSearch) {
                // Show matching cards
                card.style.display = '';
                visible = visible + 1;
            } else {
                // Hide cards that do not match
                card.style.display = 'none';
            }

        }

        // Show "No attractions match" when nothing matches
        if (visible === 0) {
            noResults.classList.remove('hidden');
        } else {
            noResults.classList.add('hidden');
        }
    }

    // Loop through each filter button
    filterButtons.forEach(button => {

        // Listen for button clicks
        button.addEventListener('click', () => {

            // Remove the blue "active" style from all buttons
            for (let btn of filterButtons) {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            }

            // Add it to the button that was clicked
            button.classList.add('active');
            button.setAttribute('aria-pressed', 'true');

            // Get the selected category and update the cards
            selectedCategory = button.getAttribute('data-category');
            updateCards();

        });

    });

    // Listen for typing in the search box
    searchInput.addEventListener('input', () => {
        updateCards();
    });

    // If the visitor used the search box in the header,
    // the address ends with ?q=word. We read that word here.
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');

    if (query !== null) {
        searchInput.value = query;
        updateCards();

        // Tell Google Analytics what was searched on the Home page
        trackEvent('search', { search_term: query });
    }

    // Tell Google Analytics what was searched here
    // ('change' runs when the visitor presses Enter or leaves the box)
    searchInput.addEventListener('change', () => {
        if (searchInput.value.trim() !== '') {
            trackEvent('search', { search_term: searchInput.value.trim() });
        }
    });

});


/* ----------------------------------------------------------
   PART 9 - ATTRACTIONS: VIEW DETAILS
   Each card has a hidden box with the class "details".
   The View Details button shows or hides it.
   ---------------------------------------------------------- */

// Open or close the details of one card (also used by PART 10)
function toggleDetails(card) {

    const details = card.querySelector('.details');
    const button = card.querySelector('.view-details');

    if (details.classList.contains('hidden')) {
        // Show the box
        details.classList.remove('hidden');
        button.textContent = 'Hide Details';
        button.setAttribute('aria-expanded', 'true');
    } else {
        // Hide the box
        details.classList.add('hidden');
        button.textContent = 'View Details';
        button.setAttribute('aria-expanded', 'false');
    }
}

document.addEventListener('DOMContentLoaded', () => {

    // Get all View Details buttons
    const detailButtons = document.querySelectorAll('.view-details');

    detailButtons.forEach(button => {

        // Listen for button clicks
        button.addEventListener('click', () => {
            toggleDetails(button.closest('.card'));
        });

    });

});


/* ----------------------------------------------------------
   PART 10 - ATTRACTIONS: OPEN A CARD FROM THE HOME PAGE
   The Featured cards on the Home page link to
   attractions.html#zerao (for example). The part after
   # is the id of the card. We scroll to it, highlight it and
   open its details.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Stop here if the address has no #
    if (window.location.hash === '') {
        return;
    }

    // Remove the # to get the id
    const cardId = window.location.hash.substring(1);
    const card = document.getElementById(cardId);

    // Only continue if that id belongs to an attraction card
    if (card === null || !card.classList.contains('card')) {
        return;
    }

    // Open the details, highlight the card and scroll to it
    toggleDetails(card);
    card.classList.add('highlight');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });

});


/* ----------------------------------------------------------
   PART 11 - ATTRACTIONS: ADD TO FAVOURITES
   Each "Add to Favourites" button has a data-id with the
   id of the place. Click once to save, again to remove.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get all favourite buttons
    const favButtons = document.querySelectorAll('.add-fav');

    // Change the button text to show if the place is saved
    function showButtonState(button, saved) {
        if (saved) {
            button.textContent = '✓ Saved';
            button.classList.add('saved');
            button.setAttribute('aria-pressed', 'true');
        } else {
            button.textContent = 'Add to Favourites';
            button.classList.remove('saved');
            button.setAttribute('aria-pressed', 'false');
        }
    }

    favButtons.forEach(button => {

        const id = button.getAttribute('data-id');

        // If the place is already saved, show it on the button
        showButtonState(button, isSaved(id));

        // Listen for button clicks
        button.addEventListener('click', () => {

            if (isSaved(id)) {

                // Already saved: remove it
                removeFavourite(id);
                showButtonState(button, false);

            } else {

                // Not saved yet: add the id to the list and save
                const favourites = getFavourites();
                favourites.push(id);
                saveFavourites(favourites);
                showButtonState(button, true);

                // Tell Google Analytics
                trackEvent('add_to_favourites', { attraction_id: id });
            }

            // Update the number in the menu
            updateCounter();

        });

    });

});


/* ----------------------------------------------------------
   PART 12 - ATTRACTIONS: MAP
   The map is a Google Maps <iframe>. To show another place
   we only change the address (src) of the iframe.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get the map
    const map = document.getElementById('attractions-map');

    // Stop here if this page has no map
    if (map === null) {
        return;
    }

    // Get the dropdown list, the Map buttons and the map section
    const mapSelect = document.getElementById('map-select');
    const mapButtons = document.querySelectorAll('.map-btn');
    const mapSection = document.getElementById('map-section');

    // Change the map to a new place (zoom 12 = whole city, 16 = one place)
    function showOnMap(place, zoom) {
        map.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(place) + '&z=' + zoom + '&output=embed';

        // Use the name from the list (some places are saved as coordinates)
        const placeName = mapSelect.options[mapSelect.selectedIndex].text;
        map.title = 'Google Map of ' + placeName;
    }

    // When a place is chosen in the dropdown list
    mapSelect.addEventListener('change', () => {

        // The first option is "All of Londrina"
        if (mapSelect.selectedIndex === 0) {
            showOnMap(mapSelect.value, 12);
        } else {
            showOnMap(mapSelect.value, 16);
        }

    });

    // When a "Map" button on a card is clicked
    mapButtons.forEach(button => {

        button.addEventListener('click', () => {

            const place = button.getAttribute('data-map');

            mapSelect.value = place;
            showOnMap(place, 16);

            // Tell Google Analytics
            trackEvent('view_on_map', { attraction: mapSelect.options[mapSelect.selectedIndex].text });

            // Scroll down to the map
            mapSection.scrollIntoView({ behavior: 'smooth' });

        });

    });

});


/* ----------------------------------------------------------
   PART 13 - FAVOURITES: SHOW AND REMOVE FAVOURITES
   Same idea as Task A (add items) from class: we create
   new elements with createElement and add them to the page
   with appendChild.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get HTML elements
    const list = document.getElementById('favourites-list');

    // Stop here if this is not the Favourites page
    if (list === null) {
        return;
    }

    const total = document.getElementById('fav-total');
    const emptyMessage = document.getElementById('favourites-empty');

    // Build the list of saved places
    function showFavourites() {

        const favourites = getFavourites();

        // Clear the list before building it again
        list.innerHTML = '';

        // Update the counters
        total.textContent = favourites.length;
        updateCounter();

        // Show a message if nothing is saved
        if (favourites.length === 0) {
            emptyMessage.hidden = false;
            return;
        }

        emptyMessage.hidden = true;

        // Create one card for each saved place
        for (let id of favourites) {

            const place = ATTRACTIONS[id];

            // Skip ids that no longer exist
            if (place === undefined) {
                continue;
            }

            // Create the card
            const card = document.createElement('article');
            card.className = 'card';

            // Create the image
            const image = document.createElement('img');
            image.src = '../media/images/' + place.image;
            image.alt = 'Photo of ' + place.name;
            image.loading = 'lazy';

            // Box around the image, so it can zoom without leaving the card
            const imageBox = document.createElement('figure');
            imageBox.className = 'card-image';
            imageBox.appendChild(image);

            // Photo credit on the image (only if we know who took it)
            if (place.credit) {
                const credit = document.createElement('figcaption');
                credit.className = 'photo-credit';
                credit.textContent = 'Photo: ' + place.credit;
                imageBox.appendChild(credit);
            }

            // Create the text area
            const body = document.createElement('div');
            body.className = 'card-content';

            const category = document.createElement('span');
            category.className = 'category';
            category.textContent = place.category;

            const title = document.createElement('h3');
            title.textContent = place.name;

            const location = document.createElement('p');
            location.className = 'location';
            location.textContent = '📍 ' + place.location;

            // Create the buttons
            const actions = document.createElement('div');
            actions.className = 'card-actions';

            const detailsLink = document.createElement('a');
            detailsLink.href = 'attractions.html#' + id;
            detailsLink.className = 'btn btn-small btn-map';
            detailsLink.textContent = 'View Details';

            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.className = 'btn btn-small btn-danger';
            removeButton.textContent = 'Remove';

            // Remove this place when the button is clicked
            removeButton.addEventListener('click', () => {
                removeFavourite(id);
                showFavourites();
            });

            // Put everything together
            actions.appendChild(detailsLink);
            actions.appendChild(removeButton);
            body.appendChild(category);
            body.appendChild(title);
            body.appendChild(location);
            body.appendChild(actions);
            card.appendChild(imageBox);
            card.appendChild(body);

            // Add the card to the page
            list.appendChild(card);
        }
    }

    showFavourites();

});


/* ----------------------------------------------------------
   PART 14 - CONTACT: FORM VALIDATION
   We check every field when the form is sent. Errors and
   the success message are shown on the page (no reload).
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    // Get the form
    const form = document.getElementById('enquiry-form');

    // Stop here if this is not the Contact page
    if (form === null) {
        return;
    }

    // Get the fields
    const firstName = document.getElementById('first-name');
    const lastName = document.getElementById('last-name');
    const email = document.getElementById('visitor-email');
    const phone = document.getElementById('visitor-phone');
    const phoneLabel = document.querySelector('label[for="visitor-phone"]');
    const phoneHint = document.getElementById('phone-required-hint');
    const travelMonth = document.getElementById('travel-month');
    const message = document.getElementById('visitor-message');
    const consent = document.getElementById('consent');
    const visitedDetails = document.getElementById('visited-details');
    const counter = document.getElementById('message-counter');
    const feedback = document.getElementById('form-feedback');

    // Get all error messages
    const errorMessages = form.querySelectorAll('.error-msg');

    // Email must look like name@example.com
    // (text, then @, then text, then a dot and at least 2 letters)
    const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    // Phone: digits, spaces, +, - and brackets (8 to 20 characters)
    const phonePattern = /^\+?[0-9\s()-]{8,20}$/;

    // Show an error under a field and give the field a red border
    // (aria-invalid also tells screen readers the field is wrong)
    function showError(field, errorId, text) {
        document.getElementById(errorId).textContent = text;
        field.setAttribute('aria-invalid', 'true');
    }

    // Clear all error messages and red borders
    function clearErrors() {
        for (let error of errorMessages) {
            error.textContent = '';
        }

        const redFields = form.querySelectorAll('[aria-invalid="true"]');
        for (let field of redFields) {
            field.removeAttribute('aria-invalid');
        }

        feedback.innerHTML = '';
        feedback.className = 'form-feedback';
    }

    // Check the email as soon as the visitor leaves the field ("blur"),
    // so they do not have to wait until they press Send
    email.addEventListener('blur', () => {

        const value = email.value.trim();

        if (value !== '' && !emailPattern.test(value)) {
            showError(email, 'visitor-email-error', 'Please enter a valid email address, e.g. name@example.com.');
        } else {
            document.getElementById('visitor-email-error').textContent = '';
            email.removeAttribute('aria-invalid');
        }

    });

    // Show the extra question only for people who visited before
    const visitedRadios = form.querySelectorAll('input[name="visited"]');

    visitedRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'yes') {
                visitedDetails.hidden = false;
            } else {
                visitedDetails.hidden = true;
            }
        });
    });

    // The phone becomes required when the visitor wants a call back
    const replyRadios = form.querySelectorAll('input[name="contact-method"]');

    function updatePhone() {
        const byPhone = document.getElementById('reply-phone').checked;

        phone.required = byPhone;
        phoneHint.hidden = !byPhone;

        if (byPhone) {
            phoneLabel.textContent = 'Phone number *';
        } else {
            phoneLabel.textContent = 'Phone number';
        }
    }

    replyRadios.forEach(radio => {
        radio.addEventListener('change', updatePhone);
    });

    // Count the characters left in the message (red when 50 or fewer)
    function updateMessageCounter() {
        const left = 500 - message.value.length;
        counter.textContent = left + ' characters left';

        if (left <= 50) {
            counter.classList.add('warning');
        } else {
            counter.classList.remove('warning');
        }
    }

    message.addEventListener('input', updateMessageCounter);
    updateMessageCounter();

    // Check the form when it is sent
    form.addEventListener('submit', (event) => {

        // Stop the page from reloading
        event.preventDefault();

        clearErrors();
        let isValid = true;

        // First name and last name need at least 2 letters
        if (firstName.value.trim().length < 2) {
            showError(firstName, 'first-name-error', 'Please enter your first name.');
            isValid = false;
        }

        if (lastName.value.trim().length < 2) {
            showError(lastName, 'last-name-error', 'Please enter your last name.');
            isValid = false;
        }

        // Email cannot be empty and must match the pattern
        if (email.value.trim() === '') {
            showError(email, 'visitor-email-error', 'Please enter your email address.');
            isValid = false;
        } else if (!emailPattern.test(email.value.trim())) {
            showError(email, 'visitor-email-error', 'Please enter a valid email address, e.g. name@example.com.');
            isValid = false;
        }

        // Phone is needed only if the visitor wants a reply by phone
        const phoneValue = phone.value.trim();
        const byPhone = document.getElementById('reply-phone').checked;

        if (byPhone && phoneValue === '') {
            showError(phone, 'visitor-phone-error', 'Please enter a phone number so we can call you.');
            isValid = false;
        } else if (phoneValue !== '' && !phonePattern.test(phoneValue)) {
            showError(phone, 'visitor-phone-error', 'Please use digits only, e.g. +55 43 99999 9999.');
            isValid = false;
        }

        // One "visited before" option must be chosen
        const visited = form.querySelector('input[name="visited"]:checked');
        if (visited === null) {
            showError(document.getElementById('visited-no'), 'visited-group-error', 'Please choose one option.');
            isValid = false;
        }

        // The travel month cannot be in the past
        if (travelMonth.value !== '') {
            const today = new Date();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const thisMonth = today.getFullYear() + '-' + month;   // e.g. "2026-12"

            if (travelMonth.value < thisMonth) {
                showError(travelMonth, 'travel-month-error', 'Please choose this month or a future month.');
                isValid = false;
            }
        }

        // At least one interest must be ticked
        const interests = form.querySelectorAll('input[name="interests"]:checked');
        if (interests.length === 0) {
            showError(document.getElementById('int-parks'), 'interests-group-error', 'Please tick at least one interest.');
            isValid = false;
        }

        // Message must have at least 10 characters
        if (message.value.trim().length < 10) {
            showError(message, 'visitor-message-error', 'Your message must be at least 10 characters.');
            isValid = false;
        }

        // Consent box must be ticked
        if (!consent.checked) {
            showError(consent, 'consent-error', 'Please tick this box so we can reply to you.');
            isValid = false;
        }

        // If something is wrong, show a message, go to the first error and stop
        if (!isValid) {
            const wrongFields = form.querySelectorAll('[aria-invalid="true"]');
            feedback.textContent = 'Please correct the ' + wrongFields.length + ' highlighted field(s).';
            feedback.classList.add('is-error');
            wrongFields[0].focus();
            return;
        }

        // Everything is correct: build the success message
        const title = document.createElement('strong');
        title.textContent = 'Thank you, ' + firstName.value.trim() + '! Your enquiry has been received.';

        // Make a list with the chosen interests (the text next to each box)
        const interestNames = [];
        for (let box of interests) {
            interestNames.push(box.parentElement.textContent.trim());
        }

        // How we will reply
        let reply = 'email you at ' + email.value.trim();
        if (byPhone) {
            reply = 'call you on ' + phoneValue;
        }

        const details = document.createElement('p');
        details.textContent = 'We will ' + reply + ' with tips about: ' + interestNames.join(', ') + '.';

        // Tell Google Analytics that a form was sent (no personal data)
        trackEvent('contact_form_submit', { interests: interestNames.length });

        // Clear the form, then show the success message
        form.reset();
        visitedDetails.hidden = true;
        updatePhone();
        updateMessageCounter();

        feedback.appendChild(title);
        feedback.appendChild(details);
        feedback.classList.add('is-success');
        feedback.focus();

    });

});


/* ----------------------------------------------------------
   PART 15 - COOKIE BANNER (GOOGLE ANALYTICS CONSENT)
   Google Analytics only uses cookies after the visitor
   clicks "Accept". The choice is saved in localStorage
   and can be changed with the "Cookie settings" button
   in the footer.
   ---------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {

    const CONSENT_KEY = 'londrinaCookieConsent';

    // Read the saved choice ('accepted', 'declined' or null)
    function getConsent() {
        try {
            return localStorage.getItem(CONSENT_KEY);
        } catch (error) {
            return null;
        }
    }

    // Save the choice and tell Google Analytics
    function setConsent(choice) {
        try {
            localStorage.setItem(CONSENT_KEY, choice);
        } catch (error) {
            // Storage blocked: the choice only lasts for this page
        }

        if (typeof gtag === 'function') {
            gtag('consent', 'update', {
                analytics_storage: choice === 'accepted' ? 'granted' : 'denied'
            });
        }
    }

    // Create the banner:
    // <section class="cookie-banner"><p>...</p><div><button>Decline</button><button>Accept</button></div></section>
    function showBanner() {

        // Only one banner at a time
        if (document.querySelector('.cookie-banner') !== null) {
            return;
        }

        const banner = document.createElement('section');
        banner.className = 'cookie-banner';
        banner.setAttribute('aria-label', 'Cookie consent');

        const text = document.createElement('p');
        text.textContent = 'We use Google Analytics cookies to see which pages visitors use, so we can improve this guide. Do you accept analytics cookies?';

        const buttons = document.createElement('div');
        buttons.className = 'cookie-buttons';

        const declineButton = document.createElement('button');
        declineButton.type = 'button';
        declineButton.className = 'btn btn-small cookie-decline';
        declineButton.textContent = 'Decline';

        const acceptButton = document.createElement('button');
        acceptButton.type = 'button';
        acceptButton.className = 'btn btn-small';
        acceptButton.textContent = 'Accept';

        declineButton.addEventListener('click', () => {
            setConsent('declined');
            banner.remove();
        });

        acceptButton.addEventListener('click', () => {
            setConsent('accepted');
            banner.remove();
        });

        buttons.appendChild(declineButton);
        buttons.appendChild(acceptButton);
        banner.appendChild(text);
        banner.appendChild(buttons);
        document.body.appendChild(banner);
    }

    // Show the banner if the visitor has not chosen yet
    if (getConsent() === null) {
        showBanner();
    }

    // Add a "Cookie settings" button to the footer to change the choice
    const copyright = document.querySelector('.copyright');

    if (copyright !== null) {
        const settingsButton = document.createElement('button');
        settingsButton.type = 'button';
        settingsButton.className = 'cookie-settings';
        settingsButton.textContent = 'Cookie settings';
        settingsButton.addEventListener('click', showBanner);
        copyright.appendChild(settingsButton);
    }

});

/* ----------------------------------------------------------
   PART 16 - LANGUAGE BUTTONS (EN / PT / ES)
   The website is written in English. The EN, PT and ES
   buttons in the menu translate every text on the page,
   using the list of translations below (no libraries).
   The choice is saved in localStorage, so the next page
   opens in the same language.
   ---------------------------------------------------------- */

// Each English text with its Portuguese (Brazil) and Spanish translation
const TRANSLATIONS = {
    "Londrina City Guide | Home": ["Londrina City Guide | Início", "Londrina City Guide | Inicio"],
    "Attractions | Londrina City Guide": ["Atrações | Londrina City Guide", "Atracciones | Londrina City Guide"],
    "Favourites | Londrina City Guide": ["Favoritos | Londrina City Guide", "Favoritos | Londrina City Guide"],
    "About Londrina | City Guide": ["Sobre Londrina | City Guide", "Sobre Londrina | City Guide"],
    "Contact & Visitor Enquiries | Londrina City Guide": ["Contato e dúvidas de visitantes | Londrina City Guide", "Contacto y consultas de visitantes | Londrina City Guide"],
    "Skip to main content": ["Pular para o conteúdo principal", "Saltar al contenido principal"],
    "Toggle menu": ["Abrir ou fechar o menu", "Abrir o cerrar el menú"],
    "Home": ["Início", "Inicio"],
    "Attractions": ["Atrações", "Atracciones"],
    "Favourites": ["Favoritos", "Favoritos"],
    "About": ["Sobre", "Sobre"],
    "Contact": ["Contato", "Contacto"],
    "Language": ["Idioma", "Idioma"],
    "SOUTHERN BRAZIL • PARANÁ": ["SUL DO BRASIL • PARANÁ", "SUR DE BRASIL • PARANÁ"],
    "Discover Londrina": ["Descubra Londrina", "Descubre Londrina"],
    "Your complete guide to the Coffee City: lakes, parks, modernist landmarks and great food in the north of Paraná.": ["Seu guia completo da Cidade do Café: lagos, parques, marcos modernistas e ótima comida no norte do Paraná.", "Tu guía completa de la Ciudad del Café: lagos, parques, monumentos modernistas y buena comida en el norte de Paraná."],
    "Search attractions": ["Buscar atrações", "Buscar atracciones"],
    "Search attractions…": ["Buscar atrações…", "Buscar atracciones…"],
    "Search attractions...": ["Buscar atrações...", "Buscar atracciones..."],
    "Slideshow photos": ["Fotos da apresentação", "Fotos de la presentación"],
    "❚❚ Pause": ["❚❚ Pausar", "❚❚ Pausar"],
    "▶ Play": ["▶ Continuar", "▶ Reanudar"],
    "Igapó Lake at sunset": ["Lago Igapó ao pôr do sol", "Lago Igapó al atardecer"],
    "Lago Igapó at sunset": ["Lago Igapó ao pôr do sol", "Lago Igapó al atardecer"],
    "Igapó Lake and its dam from above": ["Lago Igapó e sua barragem vistos de cima", "Lago Igapó y su presa vistos desde arriba"],
    "Historical Museum in the old railway station": ["Museu Histórico na antiga estação ferroviária", "Museo Histórico en la antigua estación de tren"],
    "Zerão amphitheatre": ["Anfiteatro do Zerão", "Anfiteatro del Zerão"],
    "No attractions found": ["Nenhuma atração encontrada", "No se encontraron atracciones"],
    "Why Visit Londrina": ["Por que visitar Londrina", "Por qué visitar Londrina"],
    "Four things that make the Coffee City different from other Brazilian cities.": ["Quatro coisas que tornam a Cidade do Café diferente de outras cidades brasileiras.", "Cuatro cosas que hacen que la Ciudad del Café sea distinta de otras ciudades brasileñas."],
    "Built on coffee": ["Construída pelo café", "Construida con café"],
    "Fertile red soil once made it the “World Coffee Capital”.": ["A terra roxa e fértil já a fez a “Capital Mundial do Café”.", "Su fértil tierra roja la convirtió en la “Capital Mundial del Café”."],
    "A lake in the city": ["Um lago na cidade", "Un lago en la ciudad"],
    "Igapó Lake is perfect for walks, bikes and sunsets.": ["O Lago Igapó é perfeito para caminhadas, bicicleta e pôr do sol.", "El Lago Igapó es perfecto para pasear, ir en bici y ver el atardecer."],
    "British roots": ["Raízes britânicas", "Raíces británicas"],
    "“Londrina” means little London, and it shows in the red phone boxes.": ["“Londrina” significa pequena Londres, e isso aparece nas cabines telefônicas vermelhas.", "“Londrina” significa pequeña Londres, y se nota en las cabinas telefónicas rojas."],
    "Forest in town": ["Floresta na cidade", "Bosque en la ciudad"],
    "Arthur Thomas Park and the Botanical Garden protect Atlantic Forest.": ["O Parque Arthur Thomas e o Jardim Botânico protegem a Mata Atlântica.", "El Parque Arthur Thomas y el Jardín Botánico protegen la Mata Atlántica."],
    "Featured Attractions": ["Atrações em destaque", "Atracciones destacadas"],
    "Six of Londrina's best-loved places. Select one to see its details, tips and the map.": ["Seis dos lugares mais queridos de Londrina. Escolha um para ver detalhes, dicas e o mapa.", "Seis de los lugares más queridos de Londrina. Elige uno para ver sus detalles, consejos y el mapa."],
    "Londrina's skyline reflected in Igapó Lake at sunset": ["Os prédios de Londrina refletidos no Lago Igapó ao pôr do sol", "Los edificios de Londrina reflejados en el Lago Igapó al atardecer"],
    "Londrina's skyline reflected in Lago Igapó at sunset": ["Os prédios de Londrina refletidos no Lago Igapó ao pôr do sol", "Los edificios de Londrina reflejados en el Lago Igapó al atardecer"],
    "Parks": ["Parques", "Parques"],
    "Igapó Lake": ["Lago Igapó", "Lago Igapó"],
    "The city's most famous landmark. Ideal for walking, cycling and watching the sunset with the skyline reflected on the water.": ["O cartão-postal mais famoso da cidade. Ideal para caminhar, pedalar e ver o pôr do sol com os prédios refletidos na água.", "El lugar más famoso de la ciudad. Ideal para caminar, ir en bici y ver el atardecer con los edificios reflejados en el agua."],
    "View Details": ["Ver detalhes", "Ver detalles"],
    "Hide Details": ["Ocultar detalhes", "Ocultar detalles"],
    "Aerial view of the Metropolitan Cathedral with its tall stained-glass front and pointed roof": ["Vista aérea da Catedral Metropolitana, com sua alta fachada de vitrais e telhado pontiagudo", "Vista aérea de la Catedral Metropolitana, con su alta fachada de vitrales y su tejado en punta"],
    "Landmark": ["Marco", "Monumento"],
    "Metropolitan Cathedral": ["Catedral Metropolitana", "Catedral Metropolitana"],
    "Modern architectural landmark in the city centre, dedicated to the Sacred Heart of Jesus, with striking stained glass.": ["Marco da arquitetura moderna no centro da cidade, dedicado ao Sagrado Coração de Jesus, com vitrais impressionantes.", "Monumento de arquitectura moderna en el centro, dedicado al Sagrado Corazón de Jesús, con impresionantes vitrales."],
    "The old railway station building, with steep tiled roofs, that houses the Historical Museum": ["O prédio da antiga estação ferroviária, com telhados íngremes, onde fica o Museu Histórico", "El edificio de la antigua estación de tren, con tejados empinados, donde está el Museo Histórico"],
    "Culture": ["Cultura", "Cultura"],
    "Historical Museum of Londrina": ["Museu Histórico de Londrina", "Museo Histórico de Londrina"],
    "Located in the old railway station. Learn about the colonisation and the coffee era that shaped the city.": ["Fica na antiga estação ferroviária. Conheça a colonização e a era do café que formaram a cidade.", "Está en la antigua estación de tren. Conoce la colonización y la época del café que formaron la ciudad."],
    "Calm lake surrounded by Atlantic Forest in Arthur Thomas Park": ["Lago tranquilo cercado pela Mata Atlântica no Parque Arthur Thomas", "Lago tranquilo rodeado de Mata Atlántica en el Parque Arthur Thomas"],
    "Arthur Thomas Park": ["Parque Arthur Thomas", "Parque Arthur Thomas"],
    "The green heart of Londrina – 85 hectares of Atlantic Forest with trails, wildlife and leisure areas.": ["O coração verde de Londrina – 85 hectares de Mata Atlântica com trilhas, fauna e áreas de lazer.", "El corazón verde de Londrina: 85 hectáreas de Mata Atlántica con senderos, fauna y zonas de ocio."],
    "Strassberg German Delights, a German-style building with painted murals on its front": ["Strassberg Delícias Alemãs, um prédio em estilo alemão com murais pintados na fachada", "Strassberg Delicias Alemanas, un edificio de estilo alemán con murales pintados en la fachada"],
    "Food": ["Gastronomia", "Gastronomía"],
    "Strassberg German Delights": ["Strassberg Delícias Alemãs", "Strassberg Delicias Alemanas"],
    "German-style café and restaurant known for its cakes, apple strudel and traditional German dishes.": ["Café e restaurante em estilo alemão, conhecido pelas tortas, pelo strudel de maçã e por pratos alemães tradicionais.", "Café y restaurante de estilo alemán, conocido por sus tartas, su strudel de manzana y sus platos alemanes tradicionales."],
    "German-style cafe and restaurant known for its cakes, apple strudel and traditional German dishes.": ["Café e restaurante em estilo alemão, conhecido pelas tortas, pelo strudel de maçã e por pratos alemães tradicionais.", "Café y restaurante de estilo alemán, conocido por sus tartas, su strudel de manzana y sus platos alemanes tradicionales."],
    "Entrance of Catuaí Shopping with palm trees and tropical gardens": ["Entrada do Catuaí Shopping com palmeiras e jardins tropicais", "Entrada del Catuaí Shopping con palmeras y jardines tropicales"],
    "Shopping": ["Compras", "Compras"],
    "One of the city's best-known shopping malls, with a wide range of shops, restaurants and leisure options.": ["Um dos shoppings mais conhecidos da cidade, com muitas lojas, restaurantes e opções de lazer.", "Uno de los centros comerciales más conocidos de la ciudad, con muchas tiendas, restaurantes y opciones de ocio."],
    "See all attractions": ["Ver todas as atrações", "Ver todas las atracciones"],
    "Plan Your Trip": ["Planeje sua viagem", "Planifica tu viaje"],
    "Useful official links for getting to Londrina, getting around and finding somewhere to stay.": ["Links oficiais úteis para chegar a Londrina, se locomover e encontrar onde ficar.", "Enlaces oficiales útiles para llegar a Londrina, moverse por la ciudad y encontrar alojamiento."],
    "Airport": ["Aeroporto", "Aeropuerto"],
    "Londrina–Governador José Richa Airport (LDB) is about 3 km from the city centre, with domestic flights to São Paulo, Campinas and Curitiba.": ["O Aeroporto de Londrina–Governador José Richa (LDB) fica a cerca de 3 km do centro, com voos nacionais para São Paulo, Campinas e Curitiba.", "El Aeropuerto de Londrina–Governador José Richa (LDB) está a unos 3 km del centro, con vuelos nacionales a São Paulo, Campinas y Curitiba."],
    "Airport operator website": ["Site da administradora do aeroporto", "Web del operador del aeropuerto"],
    "(new tab)": ["(nova aba)", "(nueva pestaña)"],
    "Airport on Google Maps": ["Aeroporto no Google Maps", "Aeropuerto en Google Maps"],
    "Where to Stay": ["Onde ficar", "Dónde alojarse"],
    "The Centro is close to the cathedral and museums. Gleba Palhano puts you near Lago Igapó, the big shopping malls and many restaurants.": ["O Centro fica perto da catedral e dos museus. A Gleba Palhano deixa você perto do Lago Igapó, dos grandes shoppings e de muitos restaurantes.", "El Centro está cerca de la catedral y los museos. Gleba Palhano te deja cerca del Lago Igapó, los grandes centros comerciales y muchos restaurantes."],
    "Hotels in the centre": ["Hotéis no centro", "Hoteles en el centro"],
    "(Google Maps, new tab)": ["(Google Maps, nova aba)", "(Google Maps, nueva pestaña)"],
    "Hotels in Gleba Palhano": ["Hotéis na Gleba Palhano", "Hoteles en Gleba Palhano"],
    "Public Transport": ["Transporte público", "Transporte público"],
    "CMTU manages the city's buses. Routes, timetables and real-time arrivals are on the MOV Londrina website and app.": ["A CMTU administra os ônibus da cidade. Linhas, horários e chegadas em tempo real estão no site e no app MOV Londrina.", "La CMTU gestiona los autobuses de la ciudad. Rutas, horarios y llegadas en tiempo real están en la web y la app MOV Londrina."],
    "CMTU (official)": ["CMTU (oficial)", "CMTU (oficial)"],
    "MOV: routes and timetables": ["MOV: linhas e horários", "MOV: rutas y horarios"],
    "Tourism Information": ["Informações turísticas", "Información turística"],
    "The City Council's website lists events and public services. Paraná's state tourism site covers trips beyond Londrina.": ["O site da Prefeitura lista eventos e serviços públicos. O site de turismo do Paraná cobre passeios além de Londrina.", "La web del Ayuntamiento muestra eventos y servicios públicos. La web de turismo de Paraná cubre viajes fuera de Londrina."],
    "Londrina City Council (official)": ["Prefeitura de Londrina (oficial)", "Ayuntamiento de Londrina (oficial)"],
    "Viaje Paraná (state tourism)": ["Viaje Paraná (turismo estadual)", "Viaje Paraná (turismo del estado)"],
    "An independent visitor guide to Londrina, the Coffee City of northern Paraná.": ["Um guia independente para visitantes de Londrina, a Cidade do Café do norte do Paraná.", "Una guía independiente para visitantes de Londrina, la Ciudad del Café del norte de Paraná."],
    "Contact Us": ["Fale conosco", "Contáctanos"],
    "Email:": ["E-mail:", "Correo:"],
    "Phone:": ["Telefone:", "Teléfono:"],
    "Address: Av. Higienópolis, 100 – Centro, Londrina – PR, Brazil": ["Endereço: Av. Higienópolis, 100 – Centro, Londrina – PR, Brasil", "Dirección: Av. Higienópolis, 100 – Centro, Londrina – PR, Brasil"],
    "Social media": ["Redes sociais", "Redes sociales"],
    "Contact details are fictional (student project).": ["Os dados de contato são fictícios (projeto de estudante).", "Los datos de contacto son ficticios (proyecto de estudiante)."],
    "Useful Links": ["Links úteis", "Enlaces útiles"],
    "Airport (LDB)": ["Aeroporto (LDB)", "Aeropuerto (LDB)"],
    "Hotels in Londrina": ["Hotéis em Londrina", "Hoteles en Londrina"],
    "Public transport (CMTU)": ["Transporte público (CMTU)", "Transporte público (CMTU)"],
    "Londrina City Council": ["Prefeitura de Londrina", "Ayuntamiento de Londrina"],
    "Quick Links": ["Acesso rápido", "Accesos rápidos"],
    "All attractions": ["Todas as atrações", "Todas las atracciones"],
    "My favourites": ["Meus favoritos", "Mis favoritos"],
    "About Londrina": ["Sobre Londrina", "Sobre Londrina"],
    "Send an enquiry": ["Enviar uma mensagem", "Enviar una consulta"],
    "Image credits": ["Créditos das imagens", "Créditos de las imágenes"],
    "© 2026 Londrina City Guide. All rights reserved.": ["© 2026 Londrina City Guide. Todos os direitos reservados.", "© 2026 Londrina City Guide. Todos los derechos reservados."],
    "Cookie settings": ["Configurar cookies", "Configurar cookies"],
    "Cookie consent": ["Consentimento de cookies", "Consentimiento de cookies"],
    "We use Google Analytics cookies to see which pages visitors use, so we can improve this guide. Do you accept analytics cookies?": ["Usamos cookies do Google Analytics para ver quais páginas os visitantes usam e assim melhorar este guia. Você aceita os cookies de análise?", "Usamos cookies de Google Analytics para ver qué páginas usan los visitantes y así mejorar esta guía. ¿Aceptas las cookies de análisis?"],
    "Decline": ["Recusar", "Rechazar"],
    "Accept": ["Aceitar", "Aceptar"],
    "Attractions in Londrina": ["Atrações em Londrina", "Atracciones en Londrina"],
    "Discover the best places to visit in the Coffee City.": ["Descubra os melhores lugares para visitar na Cidade do Café.", "Descubre los mejores lugares para visitar en la Ciudad del Café."],
    "All": ["Todas", "Todas"],
    "No attractions match your search.": ["Nenhuma atração corresponde à sua busca.", "Ninguna atracción coincide con tu búsqueda."],
    "Centre / Gleba Palhano": ["Centro / Gleba Palhano", "Centro / Gleba Palhano"],
    "Map": ["Mapa", "Mapa"],
    "Add to Favourites": ["Adicionar aos favoritos", "Añadir a favoritos"],
    "✓ Saved": ["✓ Salvo", "✓ Guardado"],
    "Remove": ["Remover", "Quitar"],
    "Opening hours:": ["Horário:", "Horario:"],
    "Open daily, best at sunrise and sunset.": ["Aberto todos os dias; melhor ao nascer e ao pôr do sol.", "Abierto todos los días; mejor al amanecer y al atardecer."],
    "Tip:": ["Dica:", "Consejo:"],
    "Rent a pedal boat or cycle the full length of the lake.": ["Alugue um pedalinho ou pedale por toda a extensão do lago.", "Alquila un hidropedal o recorre en bici todo el lago."],
    "City Centre": ["Centro", "Centro"],
    "Daily for visits and masses.": ["Todos os dias, para visitas e missas.", "Todos los días, para visitas y misas."],
    "Best photographed from the nearby squares in the morning light.": ["Fica melhor nas fotos tiradas das praças próximas, com a luz da manhã.", "Sale mejor en fotos tomadas desde las plazas cercanas, con la luz de la mañana."],
    "Aerial view of the Zerão open-air amphitheatre surrounded by trees and city buildings": ["Vista aérea do anfiteatro ao ar livre do Zerão, cercado por árvores e prédios", "Vista aérea del anfiteatro al aire libre del Zerão, rodeado de árboles y edificios"],
    "Zerão - Recreation and Leisure Area Luigi Borghesi": ["Zerão - Área de Recreação e Lazer Luigi Borghesi", "Zerão - Área de Recreación y Ocio Luigi Borghesi"],
    "Open-air amphitheatre and leisure area, used for concerts, events and weekend walks.": ["Anfiteatro ao ar livre e área de lazer, usado para shows, eventos e passeios de fim de semana.", "Anfiteatro al aire libre y zona de ocio, usado para conciertos, eventos y paseos de fin de semana."],
    "What to expect:": ["O que esperar:", "Qué esperar:"],
    "Tiered seating facing a white shell-shaped stage, surrounded by trees.": ["Arquibancadas de frente para um palco branco em forma de concha, cercadas por árvores.", "Gradas frente a un escenario blanco en forma de concha, rodeadas de árboles."],
    "Check the city's events calendar for shows.": ["Confira a agenda de eventos da cidade para ver os shows.", "Consulta la agenda de eventos de la ciudad para ver los espectáculos."],
    "City Centre (old station)": ["Centro (antiga estação)", "Centro (antigua estación)"],
    "Full name:": ["Nome completo:", "Nombre completo:"],
    "Historic Museum of Londrina Padre Carlos Weiss.": ["Museu Histórico de Londrina Padre Carlos Weiss.", "Museo Histórico de Londrina Padre Carlos Weiss."],
    "Focus:": ["Foco:", "Enfoque:"],
    "Coffee history, colonisation and local heritage.": ["História do café, colonização e patrimônio local.", "Historia del café, colonización y patrimonio local."],
    "Check current opening times as the museum has undergone renovations.": ["Confira o horário atual, pois o museu passou por reformas.", "Consulta el horario actual, ya que el museo ha estado en obras."],
    "Front of the Art Museum of Londrina": ["Fachada do Museu de Arte de Londrina", "Fachada del Museo de Arte de Londrina"],
    "Art Museum of Londrina": ["Museu de Arte de Londrina", "Museo de Arte de Londrina"],
    "Housed in the city's former bus station, a modernist building designed by architect Vilanova Artigas and listed as national heritage.": ["Fica na antiga rodoviária da cidade, um prédio modernista projetado pelo arquiteto Vilanova Artigas e tombado como patrimônio nacional.", "Está en la antigua estación de autobuses, un edificio modernista diseñado por el arquitecto Vilanova Artigas y declarado patrimonio nacional."],
    "City Centre (Rua Sergipe)": ["Centro (Rua Sergipe)", "Centro (Rua Sergipe)"],
    "Entry:": ["Entrada:", "Entrada:"],
    "Free.": ["Gratuita.", "Gratuita."],
    "Check opening times before visiting, as the museum has closed temporarily in the past.": ["Confira o horário antes de ir, pois o museu já fechou temporariamente no passado.", "Consulta el horario antes de ir, ya que el museo ha cerrado temporalmente en el pasado."],
    "South Zone": ["Zona Sul", "Zona Sur"],
    "Highlights:": ["Destaques:", "Lo mejor:"],
    "Trails, a forest lake and birdwatching.": ["Trilhas, um lago na mata e observação de aves.", "Senderos, un lago en el bosque y observación de aves."],
    "Perfect for a morning walk or picnic.": ["Perfeito para uma caminhada de manhã ou um piquenique.", "Perfecto para un paseo por la mañana o un pícnic."],
    "Stone entrance gate of Parque Arthur Thomas with its armadillo mascot statue": ["Portão de pedra na entrada do Parque Arthur Thomas, com a estátua do tatu mascote", "Puerta de piedra en la entrada del Parque Arthur Thomas, con la estatua del armadillo mascota"],
    "Aerial view of the Botanical Garden's curved lakes, lawns and visitor building": ["Vista aérea dos lagos curvos, gramados e prédio de visitantes do Jardim Botânico", "Vista aérea de los lagos curvos, el césped y el edificio de visitantes del Jardín Botánico"],
    "Londrina Botanical Garden": ["Jardim Botânico de Londrina", "Jardín Botánico de Londrina"],
    "A large conservation and leisure area with lakes, trails, themed gardens and native Atlantic Forest.": ["Uma grande área de preservação e lazer com lagos, trilhas, jardins temáticos e Mata Atlântica nativa.", "Una gran zona de conservación y ocio con lagos, senderos, jardines temáticos y Mata Atlántica nativa."],
    "North Zone": ["Zona Norte", "Zona Norte"],
    "Opening:": ["Funcionamento:", "Apertura:"],
    "Tuesday to Sunday, free entry.": ["De terça a domingo, entrada gratuita.", "De martes a domingo, entrada gratuita."],
    "Ideal for photography and family outings.": ["Ideal para fotografia e passeios em família.", "Ideal para la fotografía y las salidas en familia."],
    "Strassberg café, a German-style building with painted murals on its front": ["Café Strassberg, um prédio em estilo alemão com murais pintados na fachada", "Café Strassberg, un edificio de estilo alemán con murales pintados en la fachada"],
    "Alpine-style building, garden seating and German décor.": ["Prédio em estilo alpino, mesas no jardim e decoração alemã.", "Edificio de estilo alpino, mesas en el jardín y decoración alemana."],
    "Try a slice of German cake with coffee in the afternoon.": ["Prove uma fatia de torta alemã com café à tarde.", "Prueba un trozo de tarta alemana con café por la tarde."],
    "O Casarão Restaurant, a brick building with arched windows at dusk": ["Restaurante O Casarão, um prédio de tijolos com janelas em arco ao entardecer", "Restaurante O Casarão, un edificio de ladrillo con ventanas en arco al anochecer"],
    "O Casarão Restaurant": ["Restaurante O Casarão", "Restaurante O Casarão"],
    "A traditional, family-friendly restaurant with a varied Brazilian menu, from pizza and pasta to grilled meats and a buffet.": ["Um restaurante tradicional e familiar, com cardápio brasileiro variado: de pizza e massas a carnes grelhadas e bufê.", "Un restaurante tradicional y familiar, con un menú brasileño variado: desde pizza y pasta hasta carnes a la parrilla y bufé."],
    "Good for:": ["Bom para:", "Ideal para:"],
    "Family lunches and group dinners.": ["Almoços em família e jantares em grupo.", "Comidas en familia y cenas en grupo."],
    "Open-air rooftop terrace with palm trees, wooden tables and colourful sofas": ["Terraço ao ar livre no alto do prédio, com palmeiras, mesas de madeira e sofás coloridos", "Terraza al aire libre en la azotea, con palmeras, mesas de madera y sofás de colores"],
    "Boussolé Rooftop Restaurant": ["Restaurante Boussolé Rooftop", "Restaurante Boussolé Rooftop"],
    "Rooftop restaurant with an Italian-inspired menu, cocktails and an open-air terrace, ideal for sunset dinners.": ["Restaurante no alto de um prédio, com cardápio de inspiração italiana, drinques e terraço ao ar livre, ideal para jantar ao pôr do sol.", "Restaurante en una azotea, con menú de inspiración italiana, cócteles y terraza al aire libre, ideal para cenar al atardecer."],
    "Book ahead for a table at sunset.": ["Reserve antes para conseguir mesa ao pôr do sol.", "Reserva con antelación para tener mesa al atardecer."],
    "A good option on rainy or very hot days.": ["Uma boa opção em dias de chuva ou de muito calor.", "Una buena opción en días de lluvia o de mucho calor."],
    "Boulevard Londrina Shopping at night, its façade painted in red, white and blue stripes": ["Boulevard Londrina Shopping à noite, com a fachada pintada em listras vermelhas, brancas e azuis", "Boulevard Londrina Shopping de noche, con la fachada pintada a rayas rojas, blancas y azules"],
    "Modern shopping centre whose façade echoes the British flag, a nod to the name Londrina, “little London”.": ["Shopping moderno cuja fachada lembra a bandeira britânica, uma referência ao nome Londrina, “pequena Londres”.", "Centro comercial moderno cuya fachada recuerda la bandera británica, un guiño al nombre Londrina, “pequeña Londres”."],
    "Visit at night to see the façade lit up.": ["Visite à noite para ver a fachada iluminada.", "Visítalo de noche para ver la fachada iluminada."],
    "Aurora Shopping, a modern stone and glass building with lines of yellow light": ["Aurora Shopping, um prédio moderno de pedra e vidro com linhas de luz amarela", "Aurora Shopping, un edificio moderno de piedra y cristal con líneas de luz amarilla"],
    "Modern ten-floor mall in Gleba Palhano with around 150 shops, restaurants and services.": ["Shopping moderno de dez andares na Gleba Palhano, com cerca de 150 lojas, restaurantes e serviços.", "Centro comercial moderno de diez plantas en Gleba Palhano, con unas 150 tiendas, restaurantes y servicios."],
    "Combine it with a walk around nearby Lago Igapó.": ["Combine com uma caminhada no Lago Igapó, que fica perto.", "Combínalo con un paseo por el cercano Lago Igapó."],
    "Tree-lined pedestrian street on Avenida Paraná with benches, bike racks and shops": ["Rua de pedestres arborizada na Avenida Paraná, com bancos, bicicletários e lojas", "Calle peatonal con árboles en la Avenida Paraná, con bancos, aparcabicis y tiendas"],
    "Calçadão (Londrina High Street)": ["Calçadão de Londrina", "Calçadão (calle comercial de Londrina)"],
    "The main pedestrian shopping area in the city centre, famous for its red London-style telephone boxes.": ["A principal área de compras para pedestres do centro, famosa pelas cabines telefônicas vermelhas no estilo de Londres.", "La principal zona comercial peatonal del centro, famosa por sus cabinas telefónicas rojas al estilo de Londres."],
    "City Centre (Avenida Paraná)": ["Centro (Avenida Paraná)", "Centro (Avenida Paraná)"],
    "Shops, cafés, street life and photo opportunities with the red phone boxes.": ["Lojas, cafés, movimento de rua e boas fotos com as cabines telefônicas vermelhas.", "Tiendas, cafés, ambiente callejero y buenas fotos con las cabinas telefónicas rojas."],
    "Find Them on the Map": ["Encontre no mapa", "Encuéntralas en el mapa"],
    "Choose an attraction, or press \"Map\" on any card above, to see where it is in Londrina.": ["Escolha uma atração, ou clique em \"Mapa\" em qualquer card acima, para ver onde ela fica em Londrina.", "Elige una atracción, o pulsa \"Mapa\" en cualquier tarjeta de arriba, para ver dónde está en Londrina."],
    "Show on the map": ["Mostrar no mapa", "Mostrar en el mapa"],
    "All of Londrina": ["Toda Londrina", "Toda Londrina"],
    "Restaurante O Casarão": ["Restaurante O Casarão", "Restaurante O Casarão"],
    "Calçadão (Pedestrian Street)": ["Calçadão (rua de pedestres)", "Calçadão (calle peatonal)"],
    "Google Map of Londrina": ["Mapa do Google de Londrina", "Mapa de Google de Londrina"],
    "My Favourites": ["Meus favoritos", "Mis favoritos"],
    "You have": ["Você tem", "Tienes"],
    "saved attractions.": ["atrações salvas.", "atracciones guardadas."],
    "No favourites yet. Visit the": ["Ainda não há favoritos. Visite a página de", "Aún no hay favoritos. Visita la página de"],
    "page to add some.": ["para adicionar alguns.", "para añadir algunos."],
    "Saved attractions": ["Atrações salvas", "Atracciones guardadas"],
    "What Makes Londrina Distinctive": ["O que torna Londrina única", "Qué hace única a Londrina"],
    "Founded in 1934 in the north of Paraná, Londrina grew from a planned frontier town into one of southern Brazil's largest inland cities, known for coffee, green spaces and modern architecture.": ["Fundada em 1934 no norte do Paraná, Londrina passou de cidade planejada de fronteira a uma das maiores cidades do interior do Sul do Brasil, conhecida pelo café, pelas áreas verdes e pela arquitetura moderna.", "Fundada en 1934 en el norte de Paraná, Londrina pasó de ser una ciudad planificada de frontera a una de las mayores ciudades del interior del sur de Brasil, conocida por el café, las zonas verdes y la arquitectura moderna."],
    "Londrina's high-rise skyline reflected in a lake surrounded by trees": ["Os prédios altos de Londrina refletidos em um lago cercado por árvores", "Los edificios altos de Londrina reflejados en un lago rodeado de árboles"],
    "Aerial view of the modern skyscrapers in Londrina, Brazil, under clear blue skies.": ["Vista aérea dos arranha-céus modernos de Londrina, Brasil, sob um céu azul limpo.", "Vista aérea de los rascacielos modernos de Londrina, Brasil, bajo un cielo azul despejado."],
    "A Planned City with British Roots": ["Uma cidade planejada com raízes britânicas", "Una ciudad planificada con raíces británicas"],
    "Londrina was laid out by the British-funded Companhia de Terras Norte do Paraná. Its name means “little London”, a link still echoed by the red telephone boxes on the Calçadão.": ["Londrina foi planejada pela Companhia de Terras Norte do Paraná, financiada por britânicos. O nome significa “pequena Londres”, ligação que ainda aparece nas cabines telefônicas vermelhas do Calçadão.", "Londrina fue trazada por la Companhia de Terras Norte do Paraná, financiada por británicos. Su nombre significa “pequeña Londres”, un vínculo que aún recuerdan las cabinas telefónicas rojas del Calçadão."],
    "The Coffee Capital": ["A Capital do Café", "La Capital del Café"],
    "The region's fertile red soil (": ["A terra roxa e fértil da região (", "La fértil tierra roja de la región ("],
    ") attracted coffee planters, and by the 1940s Londrina was known as the “World Coffee Capital”.": [") atraiu os cafeicultores, e nos anos 1940 Londrina já era conhecida como a “Capital Mundial do Café”.", ") atrajo a los cafeteros, y en los años 40 Londrina ya era conocida como la “Capital Mundial del Café”."],
    "Built Around the Railway": ["Crescida em torno da ferrovia", "Creció alrededor del ferrocarril"],
    "The first train reached Londrina in 1935. The later station building, with its steep tiled roofs, now houses the Historical Museum.": ["O primeiro trem chegou a Londrina em 1935. O prédio posterior da estação, com seus telhados íngremes, hoje abriga o Museu Histórico.", "El primer tren llegó a Londrina en 1935. El edificio posterior de la estación, con sus tejados empinados, hoy alberga el Museo Histórico."],
    "A Lake in the Heart of the City": ["Um lago no coração da cidade", "Un lago en el corazón de la ciudad"],
    "Lago Igapó, an artificial lake formed by damming the Cambé stream, is the city's favourite place to walk, cycle and watch the sunset over the Gleba Palhano skyline.": ["O Lago Igapó, um lago artificial formado pelo represamento do ribeirão Cambé, é o lugar preferido da cidade para caminhar, pedalar e ver o pôr do sol sobre os prédios da Gleba Palhano.", "El Lago Igapó, un lago artificial formado al represar el arroyo Cambé, es el lugar favorito de la ciudad para caminar, ir en bici y ver el atardecer sobre los edificios de Gleba Palhano."],
    "Modernist Architecture": ["Arquitetura modernista", "Arquitectura modernista"],
    "The former bus station designed by Vilanova Artigas, now the Art Museum, was the first building in northern Paraná to be listed as national heritage.": ["A antiga rodoviária projetada por Vilanova Artigas, hoje Museu de Arte, foi o primeiro prédio do norte do Paraná tombado como patrimônio nacional.", "La antigua estación de autobuses diseñada por Vilanova Artigas, hoy Museo de Arte, fue el primer edificio del norte de Paraná declarado patrimonio nacional."],
    "A Multicultural University City": ["Uma cidade universitária e multicultural", "Una ciudad universitaria y multicultural"],
    "Japanese, Italian, German and other immigrant families helped build the city, and the State University of Londrina (UEL) keeps it young and lively.": ["Famílias de imigrantes japoneses, italianos, alemães e de outros países ajudaram a construir a cidade, e a Universidade Estadual de Londrina (UEL) a mantém jovem e animada.", "Familias de inmigrantes japoneses, italianos, alemanes y de otros países ayudaron a construir la ciudad, y la Universidad Estatal de Londrina (UEL) la mantiene joven y animada."],
    "Aerial view of central Londrina with the Metropolitan Cathedral surrounded by trees and tall buildings": ["Vista aérea do centro de Londrina com a Catedral Metropolitana cercada por árvores e prédios altos", "Vista aérea del centro de Londrina con la Catedral Metropolitana rodeada de árboles y edificios altos"],
    "Central Londrina, with the Metropolitan Cathedral at its heart.": ["O centro de Londrina, com a Catedral Metropolitana no meio.", "El centro de Londrina, con la Catedral Metropolitana en su corazón."],
    "Branches of a coffee plant heavy with red and green coffee cherries": ["Galhos de um pé de café carregados de frutos vermelhos e verdes", "Ramas de un cafeto cargadas de cerezas de café rojas y verdes"],
    "Coffee shaped the city's early growth and gave Londrina its nickname, the “Coffee City”.": ["O café moldou o crescimento inicial da cidade e deu a Londrina o apelido de “Cidade do Café”.", "El café marcó el primer crecimiento de la ciudad y le dio a Londrina su apodo, la “Ciudad del Café”."],
    "Image Credits": ["Créditos das imagens", "Créditos de las imágenes"],
    "All photographs belong to their authors and are used for this non-commercial student project.": ["Todas as fotos pertencem aos seus autores e são usadas neste projeto de estudante sem fins comerciais.", "Todas las fotos pertenecen a sus autores y se usan en este proyecto de estudiante sin fines comerciales."],
    "Photographs used on this website, with author and source": ["Fotos usadas neste site, com autor e fonte", "Fotos usadas en este sitio, con autor y fuente"],
    "Image": ["Imagem", "Imagen"],
    "Used on": ["Usada em", "Usada en"],
    "Author": ["Autor", "Autor"],
    "Source": ["Fonte", "Fuente"],
    "Lago Igapó skyline at sunset": ["Prédios do Lago Igapó ao pôr do sol", "Edificios del Lago Igapó al atardecer"],
    "Home banner, Home, Attractions": ["Banner do Início, Início, Atrações", "Banner de Inicio, Inicio, Atracciones"],
    "Home, Attractions": ["Início, Atrações", "Inicio, Atracciones"],
    "Modern skyscrapers in Londrina": ["Arranha-céus modernos em Londrina", "Rascacielos modernos en Londrina"],
    "Historical Museum (old railway station)": ["Museu Histórico (antiga estação ferroviária)", "Museo Histórico (antigua estación de tren)"],
    "Art Museum": ["Museu de Arte", "Museo de Arte"],
    "Arthur Thomas Park lake": ["Lago do Parque Arthur Thomas", "Lago del Parque Arthur Thomas"],
    "Arthur Thomas Park entrance": ["Entrada do Parque Arthur Thomas", "Entrada del Parque Arthur Thomas"],
    "Attractions (details)": ["Atrações (detalhes)", "Atracciones (detalles)"],
    "Disclosure / Archive": ["Divulgação / Arquivo", "Divulgación / Archivo"],
    "Botanical Garden": ["Jardim Botânico", "Jardín Botánico"],
    "Visitor": ["Visitante", "Visitante"],
    "Boussolé Rooftop restaurant": ["Restaurante Boussolé Rooftop", "Restaurante Boussolé Rooftop"],
    "Igapó Lake and dam (aerial)": ["Lago Igapó e barragem (vista aérea)", "Lago Igapó y presa (vista aérea)"],
    "Home slideshow": ["Apresentação do Início", "Presentación de Inicio"],
    "Londrina skyline over the lake": ["Prédios de Londrina sobre o lago", "Edificios de Londrina sobre el lago"],
    "Coffee plant": ["Pé de café", "Cafeto"],
    "Freepik / Bank of Images": ["Freepik / Banco de imagens", "Freepik / Banco de imágenes"],
    "Londrina City Guide logo": ["Logo do Londrina City Guide", "Logo de Londrina City Guide"],
    "Header, Footer": ["Cabeçalho, Rodapé", "Cabecera, Pie de página"],
    "AI-generated with Google Gemini (“Nano Banana”)": ["Gerado por IA com Google Gemini (“Nano Banana”)", "Generado con IA con Google Gemini (“Nano Banana”)"],
    "Visitor Enquiries": ["Dúvidas de visitantes", "Consultas de visitantes"],
    "Planning a trip to Londrina? Tell us a little about your visit and we will reply with tips. Fields marked * are required.": ["Planejando uma viagem a Londrina? Conte um pouco sobre sua visita e responderemos com dicas. Os campos marcados com * são obrigatórios.", "¿Planeas un viaje a Londrina? Cuéntanos un poco sobre tu visita y te responderemos con consejos. Los campos marcados con * son obligatorios."],
    "First name *": ["Nome *", "Nombre *"],
    "Last name *": ["Sobrenome *", "Apellido *"],
    "Email address *": ["E-mail *", "Correo electrónico *"],
    "Phone number": ["Telefone", "Teléfono"],
    "Phone number *": ["Telefone *", "Teléfono *"],
    "Required because you chose to be contacted by phone.": ["Obrigatório porque você escolheu ser contatado por telefone.", "Obligatorio porque elegiste que te contactemos por teléfono."],
    "Have you visited Londrina before? *": ["Você já visitou Londrina? *", "¿Has visitado Londrina antes? *"],
    "No, this will be my first visit": ["Não, esta será minha primeira visita", "No, será mi primera visita"],
    "Yes, I have been before": ["Sim, já estive aí", "Sí, ya he estado"],
    "I live in Londrina": ["Moro em Londrina", "Vivo en Londrina"],
    "Which places did you visit last time?": ["Quais lugares você visitou da última vez?", "¿Qué lugares visitaste la última vez?"],
    "We will suggest something new for your next trip.": ["Vamos sugerir algo novo para a sua próxima viagem.", "Te sugeriremos algo nuevo para tu próximo viaje."],
    "When are you planning to travel?": ["Quando você pretende viajar?", "¿Cuándo piensas viajar?"],
    "Who are you travelling with?": ["Com quem você vai viajar?", "¿Con quién viajas?"],
    "On my own": ["Sozinho(a)", "Solo/a"],
    "With a partner": ["Com o(a) parceiro(a)", "En pareja"],
    "Family with children": ["Família com crianças", "Familia con niños"],
    "Group of friends": ["Grupo de amigos", "Grupo de amigos"],
    "Business trip": ["Viagem de trabalho", "Viaje de negocios"],
    "What are you interested in? *": ["No que você tem interesse? *", "¿Qué te interesa? *"],
    "Parks & nature": ["Parques e natureza", "Parques y naturaleza"],
    "Landmarks & architecture": ["Marcos e arquitetura", "Monumentos y arquitectura"],
    "Museums & culture": ["Museus e cultura", "Museos y cultura"],
    "Food & drink": ["Comida e bebida", "Comida y bebida"],
    "Coffee heritage & history": ["História e herança do café", "Historia y herencia del café"],
    "What is your enquiry about?": ["Sobre o que é a sua mensagem?", "¿Sobre qué es tu consulta?"],
    "Help planning an itinerary": ["Ajuda para montar um roteiro", "Ayuda para planificar un itinerario"],
    "General travel advice": ["Dicas gerais de viagem", "Consejos generales de viaje"],
    "Accessibility information": ["Informações de acessibilidade", "Información de accesibilidad"],
    "Group or school visit": ["Visita em grupo ou escolar", "Visita en grupo o escolar"],
    "Feedback about this guide": ["Opinião sobre este guia", "Opinión sobre esta guía"],
    "Your message *": ["Sua mensagem *", "Tu mensaje *"],
    "How should we reply?": ["Como devemos responder?", "¿Cómo te respondemos?"],
    "By email": ["Por e-mail", "Por correo"],
    "By phone": ["Por telefone", "Por teléfono"],
    "Send me the monthly \"What's on in Londrina\" email": ["Quero receber o e-mail mensal \"O que acontece em Londrina\"", "Envíame el correo mensual \"Qué pasa en Londrina\""],
    "I agree to be contacted about this enquiry *": ["Concordo em ser contatado(a) sobre esta mensagem *", "Acepto que me contacten sobre esta consulta *"],
    "Send Enquiry": ["Enviar mensagem", "Enviar consulta"],
    "Please enter a valid email address, e.g. name@example.com.": ["Digite um e-mail válido, por exemplo nome@exemplo.com.", "Escribe un correo válido, por ejemplo nombre@ejemplo.com."],
    "Please enter your first name.": ["Digite seu nome.", "Escribe tu nombre."],
    "Please enter your last name.": ["Digite seu sobrenome.", "Escribe tu apellido."],
    "Please enter your email address.": ["Digite seu e-mail.", "Escribe tu correo electrónico."],
    "Please enter a phone number so we can call you.": ["Digite um telefone para podermos ligar para você.", "Escribe un teléfono para que podamos llamarte."],
    "Please use digits only, e.g. +55 43 99999 9999.": ["Use apenas números, por exemplo +55 43 99999 9999.", "Usa solo números, por ejemplo +55 43 99999 9999."],
    "Please choose this month or a future month.": ["Escolha este mês ou um mês futuro.", "Elige este mes o un mes futuro."],
    "Your message must be at least 10 characters.": ["Sua mensagem precisa ter pelo menos 10 caracteres.", "Tu mensaje debe tener al menos 10 caracteres."],
    "Please tick this box so we can reply to you.": ["Marque esta caixa para podermos responder.", "Marca esta casilla para que podamos responderte."]
};

// Texts that change (numbers, names, emails) are translated with patterns.
// $1 and $2 keep that part as it is. {t1} translates that part.
// {l2} translates a list separated by commas.
const TRANSLATION_PATTERNS = [
    { find: /^Page views on this device: (\d+)$/, pt: "Visualizações neste dispositivo: $1", es: "Visitas en este dispositivo: $1" },
    { find: /^Photo: (.+)$/, pt: "Foto: $1", es: "Foto: $1" },
    { find: /^(.+) · Photo: (.+)$/, pt: "{t1} · Foto: $2", es: "{t1} · Foto: $2" },
    { find: /^📍 (.+)$/, pt: "📍 {t1}", es: "📍 {t1}" },
    { find: /^Show photo (\d+): (.+)$/, pt: "Mostrar foto $1: {t2}", es: "Mostrar foto $1: {t2}" },
    { find: /^Photo of (.+)$/, pt: "Foto de {t1}", es: "Foto de {t1}" },
    { find: /^Google Map of (.+)$/, pt: "Mapa do Google: {t1}", es: "Mapa de Google: {t1}" },
    { find: /^(\d+) characters left$/, pt: "$1 caracteres restantes", es: "Quedan $1 caracteres" },
    { find: /^Please correct the (\d+) highlighted field\(s\)\.$/, pt: "Corrija o(s) $1 campo(s) destacado(s).", es: "Corrige el/los $1 campo(s) marcado(s)." },
    { find: /^Thank you, (.+)! Your enquiry has been received\.$/, pt: "Obrigado, $1! Recebemos sua mensagem.", es: "¡Gracias, $1! Hemos recibido tu consulta." },
    { find: /^We will email you at (.+) with tips about: (.+)\.$/, pt: "Vamos enviar um e-mail para $1 com dicas sobre: {l2}.", es: "Te escribiremos a $1 con consejos sobre: {l2}." },
    { find: /^We will call you on (.+) with tips about: (.+)\.$/, pt: "Vamos ligar para $1 com dicas sobre: {l2}.", es: "Te llamaremos al $1 con consejos sobre: {l2}." }
];

// The language that is showing now ('en', 'pt' or 'es')
let currentLanguage = 'en';

// The English text of every translated element, so we can go back to it
const englishTexts = new WeakMap();

// Same list the other way round (Portuguese or Spanish -> English)
const backToEnglish = {};
for (let english in TRANSLATIONS) {
    backToEnglish[TRANSLATIONS[english][0]] = english;
    backToEnglish[TRANSLATIONS[english][1]] = english;
}

// Find the English version of a text (it may already be translated)
function toEnglish(text) {
    return backToEnglish[text] || text;
}

// Translate one English text into the chosen language
function translateText(text, language) {

    // English, or an empty text: nothing to do
    if (language === 'en' || text.trim() === '') {
        return text;
    }

    // Keep the spaces before and after the text
    const start = text.match(/^\s*/)[0];
    const end = text.match(/\s*$/)[0];
    const english = toEnglish(text.trim().replace(/\s+/g, ' '));
    const index = language === 'pt' ? 0 : 1;

    // 1. The whole text is in the list
    if (TRANSLATIONS[english]) {
        return start + TRANSLATIONS[english][index] + end;
    }

    // 2. The text matches one of the patterns
    for (let pattern of TRANSLATION_PATTERNS) {
        const parts = english.match(pattern.find);

        if (parts !== null) {
            let result = pattern[language];

            for (let i = 1; i < parts.length; i++) {
                const list = parts[i].split(', ').map(item => translateText(item, language));
                result = result.replace('$' + i, parts[i]);
                result = result.replace('{t' + i + '}', translateText(parts[i], language));
                result = result.replace('{l' + i + '}', list.join(', '));
            }

            return start + result + end;
        }
    }

    // 3. Names of places, people and websites stay the same
    return text;
}

// Translate one text node (the words between HTML tags)
function translateNode(node) {
    let saved = englishTexts.get(node);

    // A new text, or one that JavaScript changed: remember it in English
    if (saved === undefined || node.nodeValue !== saved.shown) {
        saved = { english: toEnglish(node.nodeValue), shown: '' };
    }

    const newText = translateText(saved.english, currentLanguage);

    if (node.nodeValue !== newText) {
        node.nodeValue = newText;
    }

    saved.shown = newText;
    englishTexts.set(node, saved);
}

// Translate the attributes that people (or screen readers) can see
const TRANSLATED_ATTRIBUTES = ['alt', 'placeholder', 'aria-label', 'title'];

function translateAttributes(element) {
    let saved = englishTexts.get(element);

    if (saved === undefined) {
        saved = {};
        englishTexts.set(element, saved);
    }

    for (let name of TRANSLATED_ATTRIBUTES) {
        const value = element.getAttribute(name);

        if (value === null || element.classList.contains('lang-btn')) {
            continue;
        }

        if (saved[name] === undefined || value !== saved[name].shown) {
            saved[name] = { english: toEnglish(value), shown: '' };
        }

        const newValue = translateText(saved[name].english, currentLanguage);

        if (value !== newValue) {
            element.setAttribute(name, newValue);
        }

        saved[name].shown = newValue;
    }
}

// Translate an element and everything inside it
function translateElement(root) {

    // Do not translate code or the text a visitor types
    if (root.nodeType === Node.ELEMENT_NODE && root.closest('script, style, textarea')) {
        return;
    }

    if (root.nodeType === Node.TEXT_NODE) {
        translateNode(root);
        return;
    }

    translateAttributes(root);

    for (let element of root.querySelectorAll('*')) {
        if (!element.closest('script, style, textarea')) {
            translateAttributes(element);
        }
    }

    // Walk through all text nodes inside the element
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();

    while (node !== null) {
        if (!node.parentElement.closest('script, style, textarea')) {
            translateNode(node);
        }
        node = walker.nextNode();
    }
}

// The English text of an element (used by the search in PART 8,
// so "Igapó Lake" is still found when the page is in Portuguese)
function englishTextOf(element) {
    let text = '';
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();

    while (node !== null) {
        const saved = englishTexts.get(node);
        text = text + ' ' + (saved ? saved.english : node.nodeValue);
        node = walker.nextNode();
    }

    return text;
}

// A text in all 3 languages (used by the Home search in PART 5)
function inAllLanguages(text) {
    return text + ' ' + translateText(text, 'pt') + ' ' + translateText(text, 'es');
}

// Read and save the chosen language (try/catch: storage can be blocked)
function getSavedLanguage() {
    try {
        return localStorage.getItem('londrinaLanguage') || 'en';
    } catch (error) {
        return 'en';
    }
}

function saveLanguage(language) {
    try {
        localStorage.setItem('londrinaLanguage', language);
    } catch (error) {
        // Storage is blocked: the language only changes on this page
    }
}

document.addEventListener('DOMContentLoaded', () => {

    // Get HTML elements
    const languageButtons = document.querySelectorAll('.lang-btn');
    const englishTitle = document.title;
    const htmlLanguages = { en: 'en-GB', pt: 'pt-BR', es: 'es' };

    // Show the page in one language
    function setLanguage(language) {
        currentLanguage = language;

        // Tell the browser and screen readers which language the page is in
        document.documentElement.lang = htmlLanguages[language];
        document.title = translateText(englishTitle, language);

        translateElement(document.body);

        // Mark the button of the chosen language
        for (let button of languageButtons) {
            const chosen = button.getAttribute('data-lang') === language;
            button.setAttribute('aria-pressed', chosen ? 'true' : 'false');
        }
    }

    // Listen for clicks on the EN / PT / ES buttons
    languageButtons.forEach(button => {
        button.addEventListener('click', () => {
            const language = button.getAttribute('data-lang');
            saveLanguage(language);
            setLanguage(language);
            trackEvent('change_language', { language: language });
        });
    });

    // Texts that JavaScript adds later (error messages, favourites,
    // cookie banner...) are translated as soon as they appear
    const watcher = new MutationObserver(changes => {
        if (currentLanguage === 'en') {
            return;
        }

        for (let change of changes) {
            if (change.type === 'characterData') {
                translateElement(change.target);
            } else if (change.type === 'attributes') {
                translateAttributes(change.target);
            } else {
                change.addedNodes.forEach(node => translateElement(node));
            }
        }
    });

    watcher.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: TRANSLATED_ATTRIBUTES
    });

    // Open the page in the language chosen before
    const savedLanguage = getSavedLanguage();

    if (savedLanguage !== 'en') {
        setLanguage(savedLanguage);
    }

});
