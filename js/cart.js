// ==============================================================
// js/cart.js  -  CART DATA, TOTALS AND CART/CHECKOUT RENDERING
// State ........ cart[], promoApplied (saved in localStorage: fruitCart, fruitPromo)
// Settings ..... DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, KHR_EXCHANGE_RATE
// Changing cart  addToCart(), updateQuantity(), removeItem(), clearCart(), saveAndRefresh()
// Math ......... calculateCartTotals()
// Display ...... updateCartBadge() (all pages), renderCart() (cart.html),
//                renderCheckoutSummary() (contact.html)
//
// Needs js/common.js loaded first. Buttons that call these are wired up in js/app.js.
// ==============================================================

// Global Cart & Promo state loaded from localStorage
let cart = JSON.parse(localStorage.getItem('fruitCart')) || [];
let promoApplied = localStorage.getItem('fruitPromo') === 'true';

// ---- Store settings: change delivery fee, free-delivery limit and USD -> Riel rate here ----
const DELIVERY_FEE = 1.50;
const FREE_DELIVERY_THRESHOLD = 15.00;
const KHR_EXCHANGE_RATE = 4100;

// Update the Cart Badge in Navigation Bar on all pages
// Reads the global `cart` array and writes the item count into every .cart-count-badge
function updateCartBadge() {
    const cartBadges = document.querySelectorAll('.cart-count-badge');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    cartBadges.forEach(badge => {
        badge.textContent = `(${totalItems})`;
        // Trigger DOM animation on badge update
        badge.classList.remove('badge-pulse');
        void badge.offsetWidth; // Reflow to restart CSS animation
        badge.classList.add('badge-pulse');
    });

    // Nav cart button: yellow while the cart has items (class "has-items"), normal green when empty.
    // The colors are in css/cart-highlight.css
    document.querySelectorAll('header .cart').forEach(cartButton => {
        cartButton.classList.toggle('has-items', totalItems > 0);
    });
}

// Add item to cart
function addToCart(name, price) {
    // Same fruit already in the cart? Increase its quantity. Otherwise add a new line.
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: parseFloat(price),
            quantity: 1
        });
    }

    saveAndRefresh();
    showToast(`${icon('check', 'white')} Added <strong>${name}</strong> to your cart!`);
}

// Change item quantity directly (+ / -)
function updateQuantity(index, change) {
    cart[index].quantity += change;

    // Quantity dropped to 0 or below: remove the item from the cart
    if (cart[index].quantity <= 0) {
        const removedName = cart[index].name;
        cart.splice(index, 1);
        showToast(`${icon('trash', 'white')} Removed <strong>${removedName}</strong> from cart.`);
    }

    saveAndRefresh();
}

// Remove an item completely
function removeItem(index) {
    const removedName = cart[index].name;
    cart.splice(index, 1);
    saveAndRefresh();
    showToast(`${icon('trash', 'white')} Removed <strong>${removedName}</strong> from cart.`);
}

// Clear all items from cart
function clearCart() {
    if (cart.length === 0) return;
    cart = [];
    promoApplied = false;
    localStorage.removeItem('fruitPromo');
    saveAndRefresh();
    showToast(`${icon('trash', 'white')} Your cart has been cleared.`);
}

// Calculate totals helper
function calculateCartTotals() {
    // Step 1: subtotal = sum of price x quantity
    // Step 2: promo FRESH10 gives 10% off the subtotal
    // Step 3: delivery is free for an empty cart or when subtotal reaches FREE_DELIVERY_THRESHOLD
    // Step 4: Riel total is rounded to the nearest 100 ៛
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = promoApplied ? subtotal * 0.10 : 0;
    const discountedSubtotal = subtotal - discount;
    const delivery = (subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD) ? 0 : DELIVERY_FEE;
    const totalUSD = subtotal === 0 ? 0 : discountedSubtotal + delivery;
    const totalKHR = Math.round((totalUSD * KHR_EXCHANGE_RATE) / 100) * 100;

    return { subtotal, discount, delivery, totalUSD, totalKHR };
}

// Save to browser storage & update UI elements
function saveAndRefresh() {
    localStorage.setItem('fruitCart', JSON.stringify(cart));
    updateCartBadge();
    renderCart();
    renderCheckoutSummary();
}

// Render cart contents and calculations on cart.html
function renderCart() {
    // Cart-page elements. They do not exist on other pages, so we exit early below.
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');

    if (!cartItemsContainer || !cartTotalElement) return;

    const subtotalEl = document.getElementById('cart-subtotal');
    const discountRowEl = document.getElementById('discount-row');
    const discountEl = document.getElementById('cart-discount');
    const deliveryEl = document.getElementById('cart-delivery');
    const totalKhrEl = document.getElementById('cart-total-khr');
    const deliveryStatusText = document.getElementById('delivery-status-text');
    const deliveryProgressFill = document.getElementById('delivery-progress-fill');

    cartItemsContainer.innerHTML = '';

    // All money numbers come from calculateCartTotals()
    const { subtotal, discount, delivery, totalUSD, totalKHR } = calculateCartTotals();

    // Update Free Delivery Progress Bar
    if (deliveryStatusText && deliveryProgressFill) {
        const progressPercent = Math.min((subtotal / FREE_DELIVERY_THRESHOLD) * 100, 100);
        deliveryProgressFill.style.width = `${progressPercent}%`;

        if (subtotal === 0) {
            deliveryStatusText.innerHTML = `Spend <strong>$${FREE_DELIVERY_THRESHOLD.toFixed(2)}</strong> to unlock <strong>FREE Delivery</strong>!`;
        } else if (subtotal < FREE_DELIVERY_THRESHOLD) {
            const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
            deliveryStatusText.innerHTML = `Add <strong>$${remaining.toFixed(2)}</strong> more for <strong>FREE Delivery</strong>!`;
        } else {
            deliveryStatusText.innerHTML = `${icon('check', 'green')} You unlocked <strong>FREE Delivery</strong>!`;
        }
    }

    // Empty cart: show a message with a link to the shop, and reset every total to zero
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart-state">
                <p>${icon('cart', 'grey')} Your shopping cart is empty.</p>
                <a href="shop.html" class="button button-outline" style="margin-top: 12px;">Browse Fresh Fruits</a>
            </div>
        `;
        if (subtotalEl) subtotalEl.textContent = '$0.00';
        if (discountRowEl) discountRowEl.classList.add('hidden');
        if (deliveryEl) deliveryEl.textContent = '$0.00';
        cartTotalElement.textContent = '$0.00';
        if (totalKhrEl) totalKhrEl.textContent = '0 ៛';
        return;
    }

    // One row per cart item, with - / + buttons (updateQuantity) and a remove button (removeItem)
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;

        const row = document.createElement('div');
        row.className = 'cart-item-row';
        row.innerHTML = `
            <div class="cart-item-info">
                <strong>${item.name}</strong>
                <span class="cart-item-unit">($${item.price.toFixed(2)} / unit)</span>
            </div>
            <div class="cart-item-controls">
                <button onclick="updateQuantity(${index}, -1)" class="cart-qty-btn" title="Decrease">-</button>
                <span class="cart-qty-number">${item.quantity}</span>
                <button onclick="updateQuantity(${index}, 1)" class="cart-qty-btn" title="Increase">+</button>
                <strong class="cart-item-price">$${itemTotal.toFixed(2)}</strong>
                <button onclick="removeItem(${index})" class="cart-remove-btn" title="Remove item" aria-label="Remove item">${icon('x', 'red')}</button>
            </div>
        `;
        cartItemsContainer.appendChild(row);
    });

    // Fill in the summary rows: subtotal, discount, delivery, total (USD) and total (KHR)
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;

    if (discountRowEl && discountEl) {
        if (promoApplied && discount > 0) {
            discountRowEl.classList.remove('hidden');
            discountEl.textContent = `-$${discount.toFixed(2)}`;
        } else {
            discountRowEl.classList.add('hidden');
        }
    }

    if (deliveryEl) {
        deliveryEl.innerHTML = delivery === 0 ? '<strong style="color: #2e7d32;">FREE</strong>' : `$${delivery.toFixed(2)}`;
    }

    cartTotalElement.textContent = `$${totalUSD.toFixed(2)}`;
    if (totalKhrEl) totalKhrEl.textContent = `${totalKHR.toLocaleString()} ៛`;
}

// Render Order Summary on contact.html
function renderCheckoutSummary() {
    const checkoutList = document.getElementById('checkout-items-list');
    if (!checkoutList) return;

    // Nothing in the cart: show a short note instead of a summary
    if (cart.length === 0) {
        checkoutList.innerHTML = `<p class="empty-checkout-note">No items in cart. You can send us a general inquiry or <a href="shop.html">add fruits from the Shop</a>.</p>`;
        return;
    }

    const { discount, delivery, totalUSD, totalKHR } = calculateCartTotals();

    // One line per item: "Apple × 2   $5.00"
    let itemsHtml = cart.map(item => `
        <div class="checkout-item-line">
            <span>${item.name} × ${item.quantity}</span>
            <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        </div>
    `).join('');

    // Promo discount line (only when FRESH10 is active)
    if (promoApplied && discount > 0) {
        itemsHtml += `
            <div class="checkout-item-line discount-text">
                <span>Promo (FRESH10)</span>
                <strong>-$${discount.toFixed(2)}</strong>
            </div>
        `;
    }

    // Delivery line and the final total line
    itemsHtml += `
        <div class="checkout-item-line">
            <span>${icon('truck', 'green')} Delivery</span>
            <strong>${delivery === 0 ? 'FREE' : '$' + delivery.toFixed(2)}</strong>
        </div>
        <div class="checkout-total-line">
            <span>Total Due:</span>
            <strong>$${totalUSD.toFixed(2)} (${totalKHR.toLocaleString()} ៛)</strong>
        </div>
    `;

    // Draw everything into #checkout-items-list
    checkoutList.innerHTML = itemsHtml;
}
