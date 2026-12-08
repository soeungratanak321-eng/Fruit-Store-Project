// ==============================================================
// js/shop-marquee.js  -  ENDLESS SCROLLING STRIPS (shop.html only; load after app.js)
// Works with css/shop-marquee.css and the <div class="header-marquee"> inside the page banner in shop.html.
//
// How the loop works:
//   1. Repeat the items until one "set" is wider than the screen (so there is never an empty gap).
//   2. Copy that whole set once more. The CSS slides the track left by exactly 50%
//      (= one set), and the second set is in the same place the first one started,
//      so the jump back to the start is invisible.
//   3. Set the speed: wider track = longer duration, so every strip moves at the same speed.
// ==============================================================

document.addEventListener('DOMContentLoaded', () => {
    // Reduced motion: leave the strips still (the CSS lets people scroll them by hand)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const SPEED = 50;   // pixels per second. Higher = faster

    // Copy of an item for the loop. Screen readers skip the copies.
    function cloneItem(item) {
        const copy = item.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        if (copy.tagName === 'IMG') copy.alt = '';
        return copy;
    }

    document.querySelectorAll('.marquee-track').forEach(track => {
        const originals = Array.from(track.children);
        if (originals.length === 0) return;

        // Wide enough for any window size, even if it is resized later
        const target = Math.max(window.innerWidth, window.screen.width);

        // 1. Repeat the items until one set is wider than the screen
        let guard = 0;
        while (track.getBoundingClientRect().width < target && guard++ < 10) {
            originals.forEach(item => track.appendChild(cloneItem(item)));
        }

        // 2. Copy the whole set once more, for the seamless loop
        const oneSetWidth = track.getBoundingClientRect().width;
        Array.from(track.children).forEach(item => track.appendChild(cloneItem(item)));

        // 3. Speed: time to travel one set at SPEED px per second
        track.style.setProperty('--marquee-duration', `${Math.max(oneSetWidth / SPEED, 10)}s`);
    });
});
