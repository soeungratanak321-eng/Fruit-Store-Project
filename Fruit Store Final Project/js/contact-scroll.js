// js/contact-scroll.js  -  CONTACT PAGE: scroll the success message into view (load after app.js)
// The message itself is created by the form submit handler in app.js.

document.addEventListener('DOMContentLoaded', () => {
    const successBox = document.getElementById('form-success');
    if (!successBox) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // When the confirmation message appears, bring it into view
    // (it sits below the form, so on small screens it can be off-screen).
    new MutationObserver(() => {
        if (!successBox.classList.contains('hidden')) {
            successBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        }
    }).observe(successBox, { attributes: true, attributeFilter: ['class'] });
});
