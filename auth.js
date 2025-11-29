// Authentication Handler

// Check if user is already logged in
function checkAuth() {
    const currentUser = sessionStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        redirectToDashboard(user.role);
    }
}

// Handle login form submission
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLogin();
        });
    }

    // Check if already logged in
    checkAuth();
});

// Handle login
function handleLogin() {
    const role = document.getElementById('userRole').value;
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMsg');

    // Clear previous error
    errorMsg.textContent = '';

    // Validation
    if (!role) {
        errorMsg.textContent = 'Please select a role';
        return;
    }

    if (!username || !password) {
        errorMsg.textContent = 'Please enter username and password';
        return;
    }

    // Get user from storage
    const user = StorageManager.getUserById(username);

    // Validate credentials
    if (!user) {
        errorMsg.textContent = 'Invalid username';
        return;
    }

    if (user.password !== password) {
        errorMsg.textContent = 'Invalid password';
        return;
    }

    if (user.role !== role) {
        errorMsg.textContent = `This user is not a ${role}`;
        return;
    }

    // Store current user in session
    sessionStorage.setItem('currentUser', JSON.stringify(user));

    // Show success message
    errorMsg.style.color = 'var(--success-color)';
    errorMsg.textContent = 'Login successful! Redirecting...';

    // Redirect to appropriate dashboard
    setTimeout(() => {
        redirectToDashboard(role);
    }, 1000);
}

// Redirect to appropriate dashboard
function redirectToDashboard(role) {
    switch(role) {
        case 'admin':
            window.location.href = 'admin-dashboard.html';
            break;
        case 'teacher':
            window.location.href = 'teacher-dashboard.html';
            break;
        case 'student':
            window.location.href = 'student-dashboard.html';
            break;
        default:
            console.error('Invalid role');
    }
}

// Get current logged in user
function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

// Check if user is authorized for this page
function requireAuth(requiredRole) {
    const user = getCurrentUser();
    
    if (!user) {
        window.location.href = 'index.html';
        return null;
    }

    if (requiredRole && user.role !== requiredRole) {
        alert('Unauthorized access');
        window.location.href = 'index.html';
        return null;
    }

    return user;
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}