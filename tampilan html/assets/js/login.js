// Mock user database
const users = {
    admin: {
        username: 'admin',
        password: 'admin123',
        role: 'admin',
        name: 'Admin User',
        email: 'admin@projectmanagement.com',
        avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=2563eb&color=fff'
    },
    developer: {
        username: 'developer',
        password: 'dev123',
        role: 'developer',
        name: 'Developer User',
        email: 'developer@projectmanagement.com',
        avatar: 'https://ui-avatars.com/api/?name=Developer+User&background=f5576c&color=fff'
    }
};

// Handle login form submission
document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const selectedRole = document.querySelector('input[name="role"]:checked').value;

    try {
        // Call backend API
        const response = await apiLogin(username, password, selectedRole);

        if (response.success) {
            // Save user data and token
            sessionStorage.setItem('currentUser', JSON.stringify(response.data.user));
            sessionStorage.setItem('authToken', response.data.token);

            // Show success message
            showSuccess('Login berhasil! Mengalihkan...');

            // Redirect to dashboard after short delay
            setTimeout(() => {
                if (response.data.user.role === 'admin') {
                    window.location.href = 'pages/admin/dashboard.html';
                } else {
                    window.location.href = 'pages/developer/dashboard.html';
                }
            }, 1000);
        } else {
            showError(response.message || 'Login gagal!');
        }
    } catch (error) {
        console.error('Login error:', error);
        showError(error.message || 'Terjadi kesalahan saat login. Pastikan server backend sudah berjalan.');
    }
});

// Show error message
function showError(message) {
    const form = document.getElementById('loginForm');

    // Remove existing error if any
    const existingError = form.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    // Create error element
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.cssText = `
        background: #fee2e2;
        color: #991b1b;
        padding: 0.75rem;
        border-radius: 0.5rem;
        margin-bottom: 1rem;
        font-size: 0.875rem;
        font-weight: 500;
        text-align: center;
        animation: shake 0.5s ease-in-out;
    `;
    errorDiv.textContent = message;

    // Add shake animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-10px); }
            75% { transform: translateX(10px); }
        }
    `;
    document.head.appendChild(style);

    form.insertBefore(errorDiv, form.firstChild);

    // Remove error after 3 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 3000);
}

// Show success message
function showSuccess(message) {
    const form = document.getElementById('loginForm');

    // Remove existing messages
    const existingMessage = form.querySelector('.success-message, .error-message');
    if (existingMessage) {
        existingMessage.remove();
    }

    // Create success element
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.style.cssText = `
        background: #d1fae5;
        color: #065f46;
        padding: 0.75rem;
        border-radius: 0.5rem;
        margin-bottom: 1rem;
        font-size: 0.875rem;
        font-weight: 500;
        text-align: center;
        animation: fadeIn 0.3s ease-in-out;
    `;
    successDiv.textContent = message;

    form.insertBefore(successDiv, form.firstChild);
}

// Add input focus effects
const inputs = document.querySelectorAll('input[type="text"], input[type="password"]');
inputs.forEach(input => {
    input.addEventListener('focus', function () {
        this.parentElement.style.transform = 'translateY(-2px)';
        this.parentElement.style.transition = 'transform 0.2s ease';
    });

    input.addEventListener('blur', function () {
        this.parentElement.style.transform = 'translateY(0)';
    });
});

// Check if already logged in
const currentUser = sessionStorage.getItem('currentUser');
if (currentUser) {
    const user = JSON.parse(currentUser);
    if (user.role === 'admin') {
        window.location.href = 'pages/admin/dashboard.html';
    } else {
        window.location.href = 'pages/developer/dashboard.html';
    }
}
