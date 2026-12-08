// ==============================================================
// js/form-validation.js  -  CONTACT / CHECKOUT FORM VALIDATION
// Helpers ... showError(), showSuccess()   (red shake / green border + message under the field)
// Validators  validateName(), validateEmail(), validatePhone(), validateMessage()
//             each returns true (valid) or false (invalid)
//
// Used by the contact form in js/app.js.
// (The login / sign up forms have their own validators in js/auth.js.)
// ==============================================================

// DOM Helper: Show Error State & Trigger Shake Animation
function showError(inputElement, message) {
    const formGroup = inputElement.parentElement;
    const errorDisplay = formGroup.querySelector('.error-msg');

    // Restart shake animation using DOM reflow
    inputElement.classList.remove('input-error', 'input-success');
    void inputElement.offsetWidth;
    inputElement.classList.add('input-error');

    errorDisplay.textContent = message;
    errorDisplay.classList.add('visible');
}

// DOM Helper: Show Valid State
function showSuccess(inputElement) {
    const formGroup = inputElement.parentElement;
    const errorDisplay = formGroup.querySelector('.error-msg');

    inputElement.classList.remove('input-error');
    inputElement.classList.add('input-success');

    errorDisplay.textContent = '';
    errorDisplay.classList.remove('visible');
}

// Data Validation Functions
function validateName(nameInput) {
    const value = nameInput.value.trim();
    // Letters and spaces only, 3 to 50 characters
    const nameRegex = /^[a-zA-Z\s]{3,50}$/;

    if (value === '') {
        showError(nameInput, 'Full Name is required.');
        return false;
    } else if (!nameRegex.test(value)) {
        showError(nameInput, 'Name must be at least 3 letters and contain no numbers.');
        return false;
    }
    showSuccess(nameInput);
    return true;
}

function validateEmail(emailInput) {
    const value = emailInput.value.trim();
    // Standard email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (value === '') {
        showError(emailInput, 'Email Address is required.');
        return false;
    } else if (!emailRegex.test(value)) {
        showError(emailInput, 'Please enter a valid email (e.g., example@gmail.com).');
        return false;
    }
    showSuccess(emailInput);
    return true;
}

function validatePhone(phoneInput) {
    const value = phoneInput.value.trim();
    // Supports Cambodian phone numbers (+855 or 0 followed by 8-9 digits)
    const phoneRegex = /^(\+855|0)?[1-9]\d{7,8}$/;
    const cleanPhone = value.replace(/[\s\-]/g, '');

    if (cleanPhone === '') {
        showError(phoneInput, 'Phone Number is required.');
        return false;
    } else if (!phoneRegex.test(cleanPhone)) {
        showError(phoneInput, 'Enter a valid phone number (e.g., 011 805 723 or +855 11 805 723).');
        return false;
    }
    showSuccess(phoneInput);
    return true;
}

function validateMessage(messageInput) {
    const value = messageInput.value.trim();

    if (value === '') {
        showError(messageInput, 'Please enter your message or delivery address.');
        return false;
    } else if (value.length < 10) {
        showError(messageInput, `Message is too short (${value.length}/10 minimum characters).`);
        return false;
    }
    showSuccess(messageInput);
    return true;
}
