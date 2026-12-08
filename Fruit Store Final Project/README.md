# Fruit Store - project map

```
fruit-store/
  index.html  shop.html  cart.html  contact.html  login.html  signup.html
  css/        (your existing CSS - unchanged) + cart-highlight.css, shop-marquee.css, khqr.css (new)
  images/     (your existing images) + khqr.svg (placeholder: replace with your real KHQR)
  js/
    common.js            icon(), showToast()              - shared helpers
    cart.js              cart data, totals, cart/checkout display
    form-validation.js   contact form validators
    shop-filters.js      shop search / category filter / sort
    app.js               page startup: connects buttons and forms to the code above
    auth.js              login, sign up, nav "Hi, Name / Log out"
    home-animations.js   index.html only
    shop-animations.js   shop.html only
    shop-marquee.js      shop.html only: endless scrolling text and photos
    contact-scroll.js    contact.html only
```

## I want to change...
| What | Where |
|---|---|
| Delivery fee, free-delivery amount, Riel rate | top of `js/cart.js` |
| Promo code (FRESH10) | `js/app.js` (section 4) and `calculateCartTotals()` in `js/cart.js` |
| Cart page layout / rows | `renderCart()` in `js/cart.js` |
| Checkout order summary | `renderCheckoutSummary()` in `js/cart.js` |
| Contact form rules (name, phone, message) | `js/form-validation.js` |
| What happens when an order is placed | `js/app.js` (section 5) |
| Shop search / filter / sort | `js/shop-filters.js` |
| Add or edit a fruit | copy a card in `shop.html` (and `index.html` for the popular 4) |
| Nav cart button color when it has items | `css/cart-highlight.css` (class toggled in `updateCartBadge()`, `js/cart.js`) |
| Scrolling text / fruit photo strips (shop page) | text and images in `shop.html` (`header-marquee`, inside the page banner), look in `css/shop-marquee.css`, speed (`SPEED`) in `js/shop-marquee.js` |
| KHQR code (payment on the contact page) | image `images/khqr.svg`, look `css/khqr.css`, show/hide logic `updateKhqrBox()` in `js/app.js` |
| Login / sign up rules | `js/auth.js` |
| Who is allowed to buy (login required) | `isLoggedIn()` / `redirectToLogin()` in `js/auth.js`, used in `js/app.js` sections 5 and 6 |
| Toast pop-ups, icons | `js/common.js` |

## Script load order (same on every page)
common -> cart -> form-validation -> shop-filters -> app -> auth -> page-specific file.
Order matters because the files share functions and variables.
