// js/shop-animations.js  -  SHOP PAGE ANIMATIONS (loaded on shop.html only; load after app.js)
//   1. Scroll reveal for fruit cards
//   2. Wave animation after search / filter / sort (the filtering itself is in shop-filters.js)
//   3. "Add to Cart" button pulse
//   4. Dot that flies from the button to the cart icon

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('shop-fruit-grid');
    if (!grid) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = Array.from(grid.querySelectorAll('.fruit-card'));

    // ---- Scroll reveal: cards fade up, staggered across each row ----
    if (!reduceMotion && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        cards.forEach((card, i) => {
            card.style.setProperty('--reveal-delay', `${(i % 4) * 0.09}s`);
            card.classList.add('reveal');
            observer.observe(card);
        });
    }

    // ---- Re-play a quick wave after search / filter / sort ----
    // shop-filters.js already re-rendered the grid by the time these handlers run.
    function playShuffle() {
        if (reduceMotion) return;
        grid.querySelectorAll('.fruit-card').forEach((card, i) => {
            card.classList.add('in');                    // show right away, even if never scrolled to
            card.style.setProperty('--reveal-delay', '0s');
            card.style.setProperty('--i', i);
            card.classList.remove('shuffle');
            void card.offsetWidth;                       // restart the animation
            card.classList.add('shuffle');
        });
    }

    const search = document.getElementById('shop-search');
    const sort = document.getElementById('shop-sort');
    if (search) search.addEventListener('input', playShuffle);
    if (sort) sort.addEventListener('change', playShuffle);
    document.querySelectorAll('.filter-btn').forEach(btn => btn.addEventListener('click', playShuffle));

    // ---- "Add to Cart" button confirms with a short pulse ----
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('added')) return;
            const original = btn.textContent;
            btn.classList.add('added');
            btn.textContent = 'Added';
            setTimeout(() => {
                btn.classList.remove('added');
                btn.textContent = original;
            }, 900);
        });
    });

    // ---- A dot flies from the button to the cart ----
    function flyToCart(fromEl) {
        const cartLink = document.querySelector('header .cart');
        if (!cartLink || reduceMotion) return;

        const from = fromEl.getBoundingClientRect();
        const to = cartLink.getBoundingClientRect();
        const dot = document.createElement('div');
        dot.className = 'fly-dot';
        dot.style.left = `${from.left + from.width / 2 - 9}px`;
        dot.style.top = `${from.top + from.height / 2 - 9}px`;
        document.body.appendChild(dot);

        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);
        requestAnimationFrame(() => {
            dot.style.transform = `translate(${dx}px, ${dy}px) scale(0.4)`;
            dot.style.opacity = '0.3';
        });

        setTimeout(() => {
            dot.remove();
            cartLink.classList.remove('bump');
            void cartLink.offsetWidth;
            cartLink.classList.add('bump');
        }, 650);
    }

    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => flyToCart(btn));
    });
});
