document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const logoutButton = document.getElementById('logout-button');
    const usernameDisplay = document.getElementById('username-display');
    const errorMessageDiv = document.getElementById('error-message');
    
    // If on a protected page, check for token
    if (window.location.pathname.includes('dashboard.html') || window.location.pathname.includes('product.html')) {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'index.html'; // Redirect to login if no token
        } else {
            const user = JSON.parse(localStorage.getItem('user'));
            if (usernameDisplay && user) {
                usernameDisplay.textContent = `Welcome, ${user.username}`;
            }
        }
    }

    // If on the login page, check if already logged in
    if (window.location.pathname.includes('index.html')) {
        if (localStorage.getItem('token')) {
            window.location.href = 'dashboard.html';
        }
    }

    // Handle Login
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            try {
                const data = await api.login(username, password);
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.location.href = 'dashboard.html';
            } catch (error) {
                 if (errorMessageDiv) errorMessageDiv.textContent = error.message;
            }
        });
    }

    // Handle Logout
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    }
});

function checkAuth() {
    if (!localStorage.getItem('token')) {
        window.location.href = 'index.html';
    }
}
