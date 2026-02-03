const loginForm = document.querySelector('#loginForm');
const usernameInput = document.querySelector('#username');
const passwordInput = document.querySelector('#password');
const togglePassword = document.querySelector('#togglePassword');

// Apply saved theme from admin (dark / light)
try {
    const savedTheme = localStorage.getItem('kpi-theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
} catch (e) {
    // ignore
}

// Password Visibility Toggle
togglePassword?.addEventListener('click', function () {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    this.textContent = type === 'password' ? 'Show' : 'Hide';
});

// Login: role is detected server-side (database), so no role selection needed.
loginForm?.addEventListener('submit', function (e) {
    const username = usernameInput?.value?.trim() || '';
    const password = passwordInput?.value || '';

    // Basic client-side guard; server still validates everything.
    if (!username || !password) {
        e.preventDefault();
        alert('Please enter username and password.');
    }
});
