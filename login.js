

// Check if already logged in
if (localStorage.getItem('loggedInUser')) {
    window.location.href = 'homepage.html';
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('loginForm').addEventListener('submit', e => {
        e.preventDefault();
        handleLogin();
    });
    
    document.getElementById('signupForm').addEventListener('submit', e => {
        e.preventDefault();
        handleSignup();
    });
});

function handleLogin() {
    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value.trim();
    
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const userEmails = JSON.parse(localStorage.getItem('userEmails') || '{}');
    
    const username = userEmails[email];
    
    if (!username || !users[username] || users[username].password !== password) {
        alert('Invalid email or password');
        return;
    }
    
    localStorage.setItem('loggedInUser', username);
    window.location.href = 'homepage.html';
}

function handleSignup() {
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const username = document.getElementById('signupUsername').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }
    
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const userEmails = JSON.parse(localStorage.getItem('userEmails') || '{}');
    
    if (userEmails[email]) {
        alert('Email already registered');
        return;
    }
    
    if (users[username]) {
        alert('Username already taken');
        return;
    }
    
    users[username] = {
        email: email,
        password: password,
        bio: 'Artist at Art Connect 🎨',
        avatar: username.substring(0, 2).toUpperCase(),
        profilePicture: null,
        joinDate: Date.now()
    };
    
    userEmails[email] = username;
    
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('userEmails', JSON.stringify(userEmails));
    localStorage.setItem('loggedInUser', username);
    
    window.location.href = 'homepage.html';
}

function continueAsGuest() {
    window.location.href = 'homepage.html';
}

function showSignup() {
    document.getElementById('signupModal').style.display = 'block';
}

function closeSignup() {
    document.getElementById('signupModal').style.display = 'none';
}