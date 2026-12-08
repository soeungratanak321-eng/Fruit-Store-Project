// js/home-animations.js  -  HOME PAGE ANIMATIONS (loaded on index.html only)
//   1. Scroll reveal for .fruit-card and .feature
//   2. "Add to Cart" button pulse (the cart itself is handled in cart.js / app.js)
// Load after app.js.

document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- Scroll reveal: cards and feature boxes fade up, staggered per row ----
    const targets = document.querySelectorAll('.fruit-card, .feature');

    if (!reduceMotion && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        // Stagger by position within the group (resets for each grid)
        document.querySelectorAll('.fruit-grid, .features').forEach(group => {
            group.querySelectorAll('.fruit-card, .feature').forEach((el, i) => {
                el.style.setProperty('--reveal-delay', `${(i % 4) * 0.09}s`);
            });
        });

        targets.forEach(el => {
            el.classList.add('reveal');
            observer.observe(el);
        });
    }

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
});
