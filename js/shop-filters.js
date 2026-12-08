// ==============================================================
// js/shop-filters.js  -  SHOP PAGE SEARCH, CATEGORY FILTER AND SORT
// initShopFilters() - called from js/app.js. Does nothing on pages without #shop-fruit-grid.
// Cards are read from shop.html (data-category, data-price, data-rating, <h3>, <p>).
//
// The wave animation after filtering is in js/shop-animations.js.
// ==============================================================

// Initialize Shop Search, Category Filtering, and Sorting
function initShopFilters() {
    const searchInput = document.getElementById('shop-search');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const sortSelect = document.getElementById('shop-sort');
    const fruitGrid = document.getElementById('shop-fruit-grid');
    const noResultsMsg = document.getElementById('no-results-msg');

    if (!fruitGrid) return;

    // Remember the original card order so the "Featured" sort can restore it
    const originalCards = Array.from(fruitGrid.querySelectorAll('.fruit-card'));
    let activeCategory = 'all';

    // Runs on every search / category / sort change: filter -> sort -> redraw the grid
    function filterAndSortFruits() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        const sortBy = sortSelect ? sortSelect.value : 'default';

        // Filter cards
        const visibleCards = originalCards.filter(card => {
            const title = card.querySelector('h3').textContent.toLowerCase();
            const desc = card.querySelector('p').textContent.toLowerCase();
            const category = card.getAttribute('data-category');

            const matchesSearch = title.includes(query) || desc.includes(query);
            const matchesCategory = activeCategory === 'all' || category === activeCategory;

            return matchesSearch && matchesCategory;
        });

        // Sort matching cards
        visibleCards.sort((a, b) => {
            const priceA = parseFloat(a.getAttribute('data-price'));
            const priceB = parseFloat(b.getAttribute('data-price'));
            const ratingA = parseFloat(a.getAttribute('data-rating'));
            const ratingB = parseFloat(b.getAttribute('data-rating'));

            if (sortBy === 'price-asc') return priceA - priceB;
            if (sortBy === 'price-desc') return priceB - priceA;
            if (sortBy === 'rating-desc') return ratingB - ratingA;
            return originalCards.indexOf(a) - originalCards.indexOf(b);
        });

        // Re-render DOM
        fruitGrid.innerHTML = '';
        visibleCards.forEach(card => fruitGrid.appendChild(card));

        if (noResultsMsg) {
            noResultsMsg.classList.toggle('hidden', visibleCards.length > 0);
        }
    }

    // Connect the controls: search box, category buttons, sort dropdown
    if (searchInput) {
        searchInput.addEventListener('input', filterAndSortFruits);
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.getAttribute('data-category');
            filterAndSortFruits();
        });
    });

    if (sortSelect) {
        sortSelect.addEventListener('change', filterAndSortFruits);
    }
}
