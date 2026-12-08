// ==============================================================
// js/app.js  -  PAGE STARTUP (runs once the page has loaded)
// Connects the buttons and forms in the HTML to the functions in the other files:
//   nav badge + cart/checkout rendering -> cart.js
//   shop search / filter / sort ........ -> shop-filters.js
//   contact form validation ............ -> form-validation.js
//   buy gate (login required) .......... -> isLoggedIn(), redirectToLogin() in auth.js
//   KHQR code on the contact page ...... -> updateKhqrBox() in section 5 below
//
// Must load AFTER common.js, cart.js, form-validation.js and shop-filters.js,
// and BEFORE auth.js and the page animation files.
// (isLoggedIn() / redirectToLogin() live in auth.js; they are only called after the page has loaded, so this order is fine.)
// ==============================================================

// Event Listeners on Page Load
document.addEventListener('DOMContentLoaded', () => {
    // 1. Page setup. Each function below quietly does nothing if its elements are not on this page.
    updateCartBadge();
    renderCart();
    renderCheckoutSummary();
    initShopFilters();

    // 2. "Add to Cart" buttons (index.html and shop.html). Reads data-name and data-price from the button.
    // Attach click events to "Add to Cart" buttons
    const addButtons = document.querySelectorAll('.add-to-cart-btn');
    addButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const name = e.currentTarget.getAttribute('data-name');
            const price = e.currentTarget.getAttribute('data-price');
            addToCart(name, price);
        });
    });

    // 3. Cart page: "Clear Cart" button
    // Clear Cart button event
    const clearCartBtn = document.getElementById('clear-cart-btn');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', clearCart);
    }

    // 4. Cart page: promo code. The only valid code is FRESH10 (10% off).
    // Promo Code button event
    const applyPromoBtn = document.getElementById('apply-promo-btn');
    const promoInput = document.getElementById('promo-input');
    const promoMsg = document.getElementById('promo-msg');

    if (applyPromoBtn && promoInput) {
        if (promoApplied) {
            promoInput.value = 'FRESH10';
            if (promoMsg) {
                promoMsg.textContent = 'Promo code FRESH10 (10% off) is active.';
                promoMsg.style.color = '#2e7d32';
            }
        }

        applyPromoBtn.addEventListener('click', () => {
            const code = promoInput.value.trim().toUpperCase();
            if (code === 'FRESH10') {
                promoApplied = true;
                localStorage.setItem('fruitPromo', 'true');
                if (promoMsg) {
                    promoMsg.textContent = 'Promo code FRESH10 applied. You saved 10%.';
                    promoMsg.style.color = '#2e7d32';
                }
                saveAndRefresh();
                showToast(`${icon('tag', 'white')} Promo code <strong>FRESH10</strong> applied!`);
            } else {
                promoApplied = false;
                localStorage.removeItem('fruitPromo');
                if (promoMsg) {
                    promoMsg.textContent = 'Invalid promo code. Try FRESH10.';
                    promoMsg.style.color = '#e74c3c';
                }
                saveAndRefresh();
            }
        });
    }

    // 6. Cart page: "Proceed to Checkout" needs an account.
    // Guests with items in the cart are sent to log in first (the cart is kept), then come back to checkout.
    const checkoutLink = document.querySelector('.cart-actions a.button');
    if (checkoutLink) {
        checkoutLink.addEventListener('click', (e) => {
            if (cart.length === 0 || isLoggedIn()) return;
            e.preventDefault();
            showToast('Please log in or sign up to check out.');
            setTimeout(() => redirectToLogin('contact.html'), 1200);
        });
    }

    // 5. Contact page: validate the form and place the order / send the message
    // Contact Form Validation & DOM Manipulation
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        const fullName = document.getElementById('fullName');
        const email = document.getElementById('email');
        const phone = document.getElementById('phone');
        const message = document.getElementById('message');
        const successBox = document.getElementById('form-success');

        // Guests can send a message, but only logged-in users can place an order
        if (cart.length > 0 && !isLoggedIn()) {
            showToast('Log in or sign up to place your order.');
        }

        // KHQR code: show the QR only while "KHQR" is the selected payment method
        const khqrBox = document.getElementById('khqr-box');
        const khqrAmount = document.getElementById('khqr-amount');
        const khqrAmountLine = document.getElementById('khqr-amount-line');

        function updateKhqrBox() {
            const selected = document.querySelector('input[name="paymentMethod"]:checked');
            const showQr = selected && selected.value === 'KHQR';
            khqrBox.classList.toggle('hidden', !showQr);

            // Show how much to pay (only when there is an order in the cart)
            const { totalUSD, totalKHR } = calculateCartTotals();
            khqrAmount.textContent = `$${totalUSD.toFixed(2)} (${totalKHR.toLocaleString()} ៛)`;
            khqrAmountLine.classList.toggle('hidden', cart.length === 0);
        }

        document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
            radio.addEventListener('change', updateKhqrBox);
        });
        // After the form is reset (order placed) the choice goes back to KHQR, so update again
        contactForm.addEventListener('reset', () => setTimeout(updateKhqrBox, 0));
        updateKhqrBox();

        // Real-time validation while typing
        fullName.addEventListener('input', () => validateName(fullName));
        email.addEventListener('input', () => validateEmail(email));
        phone.addEventListener('input', () => validatePhone(phone));
        message.addEventListener('input', () => validateMessage(message));

        // Form Submit Event
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Stop page from reloading

            // Buying needs an account. With items in the cart, send guests to log in first.
            // (A plain message with an empty cart is still open to everyone.)
            if (cart.length > 0 && !isLoggedIn()) {
                showToast('Please log in or sign up to place your order.');
                setTimeout(() => redirectToLogin('contact.html'), 1200);
                return;
            }

            // Run all validations
            const isNameValid = validateName(fullName);
            const isEmailValid = validateEmail(email);
            const isPhoneValid = validatePhone(phone);
            const isMessageValid = validateMessage(message);

            if (isNameValid && isEmailValid && isPhoneValid && isMessageValid) {
                const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked');
                const paymentMethod = selectedPayment ? selectedPayment.value : 'Cash on Delivery';
                const { totalUSD, totalKHR } = calculateCartTotals();

                // Cart has items: confirm the order and empty the cart. Cart empty: just confirm the message.
                if (cart.length > 0) {
                    successBox.innerHTML = `${icon('check', 'green')} Thank you, <strong>${fullName.value.trim()}</strong>! Your order of <strong>$${totalUSD.toFixed(2)} (${totalKHR.toLocaleString()} ៛)</strong> via <strong>${paymentMethod}</strong> has been placed. We will contact you at <strong>${phone.value.trim()}</strong> shortly!`;
                    cart = [];
                    promoApplied = false;
                    localStorage.removeItem('fruitPromo');
                    saveAndRefresh();
                } else {
                    successBox.innerHTML = `${icon('check', 'green')} Thank you, <strong>${fullName.value.trim()}</strong>! Your message has been sent. We will contact you at <strong>${phone.value.trim()}</strong> shortly.`;
                }

                successBox.classList.remove('hidden');

                // Reset form inputs and clear green borders
                contactForm.reset();
                [fullName, email, phone, message].forEach(input => {
                    input.classList.remove('input-success');
                });

                // Hide the success message automatically after 6 seconds
                setTimeout(() => {
                    successBox.classList.add('hidden');
                }, 6000);
            }
        });
    }
});
