// Select elements
const loginForm = document.querySelector('#loginForm');
const usernameInput = document.querySelector('#username');
const passwordInput = document.querySelector('#password');
const togglePassword = document.querySelector('#togglePassword');

// 1. Password Visibility Toggle Logic
togglePassword.addEventListener('click', function () {
    // Check current type and flip it
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    // Update the button text
    this.textContent = type === 'password' ? 'Show' : 'Hide';
});

// 2. Login and Redirection Logic
loginForm.addEventListener('submit', function (e) {
    // Stop the form from refreshing the page
    e.preventDefault(); 

    const userValue = usernameInput.value;
    const passValue = passwordInput.value;

    // Check credentials
    if (userValue === 'admin' && passValue === 'admin123') {
        // Success: Redirect to admin.html
        window.location.href = 'admin.html';
    } else {
        // Failure: Show error message
        alert('Invalid username or password! Please try again.');
    }
});