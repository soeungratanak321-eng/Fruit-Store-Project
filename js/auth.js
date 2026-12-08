// Login / Sign up (front-end demo).
// Accounts are kept in this browser's localStorage only. There is no server,
// so do not use real passwords. A real shop needs a backend that hashes passwords.
// Relies on icon() and showToast() from common.js (load common.js first).
//
// Contents (search for the ---------- banners):
//   Field helpers ... setFieldError(), setFieldOk()
//   Validators ...... checkFullName(), checkEmail(), checkNewPassword(), checkConfirm(), checkLoginPassword()
//   Password toggle . initPasswordToggles()
//   Buy gate ........ isLoggedIn(), redirectToLogin()  (used by app.js: only logged-in users can place an order)
//   Redirect ........ goAfterAuth()  (honours ?next=, only for pages in SAFE_NEXT_PAGES)
//                     initCheckoutRedirect() keeps ?next= on login / sign up pages
//   Pages ........... initSignup() (signup.html), initLogin() (login.html)
//   Navigation bar .. initNavAuth()  (all pages: "Hi, Name" + Log out)
//   Contact prefill . prefillCheckout() (contact.html)

// localStorage keys: all saved accounts, and the currently logged-in user
const USERS_KEY = 'fruitUsers';
const SESSION_KEY = 'fruitSession';
// Only these pages are allowed as a ?next= redirect target after login / sign up
const SAFE_NEXT_PAGES = ['index.html', 'shop.html', 'cart.html', 'contact.html'];

// Read JSON from localStorage; returns `fallback` if the key is missing or the data is corrupt
function readJSON(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

const getUsers = () => readJSON(USERS_KEY, []);
const getSession = () => readJSON(SESSION_KEY, null);

// ---------- Require an account to buy ----------
// True when someone is logged in (a session exists)
const isLoggedIn = () => getSession() !== null;

// Send a guest to the login page. After logging in (or signing up) they come back to `nextPage`.
// `nextPage` must be listed in SAFE_NEXT_PAGES.
function redirectToLogin(nextPage) {
    window.location.href = `login.html?next=${encodeURIComponent(nextPage)}`;
}

// ---------- Field helpers (work with the password toggle wrapper) ----------
function setFieldError(input, message) {
    const group = input.closest('.form-group');
    const errorEl = group.querySelector('.error-msg');
    input.classList.remove('input-error', 'input-success');
    void input.offsetWidth; // restart shake animation
    input.classList.add('input-error');
    errorEl.textContent = message;
    errorEl.classList.add('visible');
    return false;
}

function setFieldOk(input) {
    const group = input.closest('.form-group');
    const errorEl = group.querySelector('.error-msg');
    input.classList.remove('input-error');
    input.classList.add('input-success');
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
    return true;
}

// ---------- Validators ----------
function checkFullName(input) {
    const value = input.value.trim();
    // Letters (any language, including Khmer), spaces, apostrophes, hyphens
    if (value === '') return setFieldError(input, 'Full name is required.');
    if (!/^[\p{L}\p{M}\s'-]{3,50}$/u.test(value)) {
        return setFieldError(input, 'Use at least 3 letters. Numbers are not allowed.');
    }
    return setFieldOk(input);
}

function checkEmail(input) {
    const value = input.value.trim();
    if (value === '') return setFieldError(input, 'Email address is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return setFieldError(input, 'Enter a valid email, like name@gmail.com.');
    }
    return setFieldOk(input);
}

function checkNewPassword(input) {
    const value = input.value;
    if (value === '') return setFieldError(input, 'Password is required.');
    if (value.length < 8) return setFieldError(input, `Too short (${value.length}/8 characters minimum).`);
    if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
        return setFieldError(input, 'Include at least one letter and one number.');
    }
    return setFieldOk(input);
}

function checkConfirm(input, passwordInput) {
    if (input.value === '') return setFieldError(input, 'Re-enter your password.');
    if (input.value !== passwordInput.value) return setFieldError(input, 'Passwords do not match.');
    return setFieldOk(input);
}

function checkLoginPassword(input) {
    if (input.value === '') return setFieldError(input, 'Password is required.');
    return setFieldOk(input);
}

// ---------- Show / hide password ----------
function initPasswordToggles() {
    document.querySelectorAll('.toggle-pass').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';
            btn.innerHTML = show ? icon('eyeoff', 'grey') : icon('eye', 'grey');
            btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        });
    });
}

// ---------- Redirect helper ----------
function goAfterAuth() {
    const next = new URLSearchParams(location.search).get('next');
    const target = SAFE_NEXT_PAGES.includes(next) ? next : 'index.html';
    setTimeout(() => { window.location.href = target; }, 1000);
}

// ---------- Keep ?next= while on the login / sign up pages ----------
// Guests sent here from checkout see a short notice, and the "Create an account" /
// "Log in" switch links keep ?next= so they still return to checkout afterwards.
function initCheckoutRedirect() {
    const next = new URLSearchParams(location.search).get('next');
    if (!next) return;

    document.querySelectorAll('.auth-switch a').forEach(a => { a.href += location.search; });

    const sub = document.querySelector('.auth-sub');
    if (sub && next === 'contact.html') {
        sub.textContent = 'Log in or create an account to place your order. Your cart is saved.';
    }
}

// ---------- Sign up ----------
function initSignup() {
    const form = document.getElementById('signupForm');
    if (!form) return;

    const name = document.getElementById('signupName');
    const email = document.getElementById('signupEmail');
    const password = document.getElementById('signupPassword');
    const confirm = document.getElementById('signupConfirm');

    name.addEventListener('input', () => checkFullName(name));
    email.addEventListener('input', () => checkEmail(email));
    password.addEventListener('input', () => {
        checkNewPassword(password);
        if (confirm.value) checkConfirm(confirm, password);
    });
    confirm.addEventListener('input', () => checkConfirm(confirm, password));

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const ok = [
            checkFullName(name),
            checkEmail(email),
            checkNewPassword(password),
            checkConfirm(confirm, password)
        ].every(Boolean);
        if (!ok) return;

        const users = getUsers();
        const emailValue = email.value.trim().toLowerCase();

        if (users.some(u => u.email === emailValue)) {
            setFieldError(email, 'An account with this email already exists. Log in instead.');
            return;
        }

        const user = { name: name.value.trim(), email: emailValue, password: password.value };
        users.push(user);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));

        showToast(`${icon('check', 'white')} Account created. Welcome, <strong>${escapeHTML(user.name.split(' ')[0])}</strong>!`);
        goAfterAuth();
    });
}

// ---------- Log in ----------
function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    const email = document.getElementById('loginEmail');
    const password = document.getElementById('loginPassword');

    email.addEventListener('input', () => checkEmail(email));
    password.addEventListener('input', () => checkLoginPassword(password));

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const ok = [checkEmail(email), checkLoginPassword(password)].every(Boolean);
        if (!ok) return;

        const emailValue = email.value.trim().toLowerCase();
        const user = getUsers().find(u => u.email === emailValue && u.password === password.value);

        if (!user) {
            // Same message for wrong email and wrong password
            setFieldError(password, 'Email or password is incorrect.');
            return;
        }

        localStorage.setItem(SESSION_KEY, JSON.stringify({ name: user.name, email: user.email }));
        showToast(`${icon('check', 'white')} Welcome back, <strong>${escapeHTML(user.name.split(' ')[0])}</strong>!`);
        goAfterAuth();
    });
}

// Make user-typed text safe to put inside innerHTML (used for names in toast messages)
function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ---------- Nav: show name + Log out when signed in ----------
function initNavAuth() {
    const link = document.getElementById('nav-auth-link');
    if (!link) return;

    const session = getSession();
    if (!session) return;

    const greeting = document.createElement('span');
    greeting.className = 'nav-greeting';
    greeting.textContent = `Hi, ${session.name.split(' ')[0]}`;
    link.parentElement.insertBefore(greeting, link);

    link.href = '#';
    link.textContent = 'Log out';
    link.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem(SESSION_KEY);
        window.location.reload();
    });
}

// ---------- Contact page: prefill name and email ----------
function prefillCheckout() {
    const session = getSession();
    const name = document.getElementById('fullName');
    const email = document.getElementById('email');
    if (!session || !name || !email) return;

    if (!name.value) name.value = session.name;
    if (!email.value) email.value = session.email;
}

// ---------- Page startup ----------
document.addEventListener('DOMContentLoaded', () => {
    // Already signed in? No need to see the login or sign up page.
    if ((document.getElementById('loginForm') || document.getElementById('signupForm')) && getSession()) {
        window.location.replace('index.html');
        return;
    }

    initNavAuth();
    initCheckoutRedirect();
    initPasswordToggles();
    initSignup();
    initLogin();
    prefillCheckout();
});
