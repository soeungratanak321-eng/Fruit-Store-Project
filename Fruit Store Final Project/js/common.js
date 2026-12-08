// ==============================================================
// js/common.js  -  SMALL SHARED HELPERS
// icon(name, color)  - returns an <img> tag for images/icons/<name>-<color>.svg
// showToast(message) - pop-up notification at the bottom of the screen
//
// Load order: this file must be loaded FIRST (auth.js, cart.js and app.js use it).
// ==============================================================

// Icons live in images/icons/ as name-color.svg (colors: green, white, orange, grey, red)
function icon(name, color = 'green') {
    return `<img class="icon" src="images/icons/${name}-${color}.svg" alt="">`;
}

// Create & Show Toast Notification
// Usage: showToast(`${icon('check', 'white')} Message <strong>here</strong>`)
// Message is inserted as HTML. Style: .toast-notification in css/common.css
function showToast(message) {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('toast-fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 2400);
}
