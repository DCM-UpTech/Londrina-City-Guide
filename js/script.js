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
            const text = simplify(place.name + ' ' + place.category);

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
            const text = simplify(card.textContent);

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
