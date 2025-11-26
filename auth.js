// DOM Elements
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const rememberCheckbox = document.getElementById('remember');

// Authentication functionality
function handleLogin(e) {
    e.preventDefault();
    
    const email = emailInput.value;
    const password = passwordInput.value;
    const remember = rememberCheckbox.checked;
    
    // In a real application, you would validate against a server
    // For now, we'll use localStorage for demonstration
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Store user session
        const session = {
            user: {
                id: user.id,
                email: user.email,
                name: user.name
            },
            expires: remember ? Date.now() + (30 * 24 * 60 * 60 * 1000) : Date.now() + (24 * 60 * 60 * 1000)
        };
        
        localStorage.setItem('session', JSON.stringify(session));
        showNotification('Welcome back, ' + user.name);
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    } else {
        showNotification('Invalid email or password', 'error');
    }
}

function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms = document.getElementById('terms').checked;
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (!terms) {
        showNotification('Please agree to the Terms and Conditions', 'error');
        return;
    }
    
    // In a real application, you would send this to a server
    // For now, we'll use localStorage for demonstration
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.some(u => u.email === email)) {
        showNotification('Email already registered', 'error');
        return;
    }
    
    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
        dateJoined: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification('Account created successfully');
    
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
}

// Check if user is logged in
function checkAuth() {
    const session = JSON.parse(localStorage.getItem('session'));
    if (session && session.expires > Date.now()) {
        // User is logged in
        return true;
    } else {
        // Session expired or not found
        localStorage.removeItem('session');
        return false;
    }
}

// Logout functionality
function logout() {
    localStorage.removeItem('session');
    showNotification('Logged out successfully');
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 1500);
}

// Utility Functions
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Event Listeners
if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
}

if (signupForm) {
    signupForm.addEventListener('submit', handleSignup);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // If user is already logged in, redirect to home
    if (checkAuth() && (window.location.pathname.includes('login.html') || window.location.pathname.includes('signup.html'))) {
        window.location.href = 'index.html';
    }
});