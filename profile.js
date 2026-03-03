// ================= AUTH CHECK =================
const loggedInUser = localStorage.getItem('loggedInUser');
if (!loggedInUser) {
    window.location.href = 'login.html';
}

let userData = {};

// ================= INIT =================
document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    loadMyArtworks();
    loadLikedArtworks();
    loadTrash();
    setupProfilePicture();
});

// ================= PROFILE SETUP =================
function setupProfilePicture() {
    const input = document.getElementById('profilePicInput');
    input.addEventListener('change', e => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = e => {
                userData.profilePicture = e.target.result;

                const users = JSON.parse(localStorage.getItem('users') || '{}');
                users[loggedInUser] = userData;
                localStorage.setItem('users', JSON.stringify(users));

                loadProfile();
            };
            reader.readAsDataURL(file);
        }
    });
}

function loadProfile() {
    const users = JSON.parse(localStorage.getItem('users') || '{}');

    userData = users[loggedInUser] || {
        bio: 'Art enthusiast and creator 🎨',
        avatar: loggedInUser.substring(0, 2).toUpperCase(),
        profilePicture: null,
        followers: [],
        following: []
    };

    // Ensure arrays exist
    if (!userData.followers) userData.followers = [];
    if (!userData.following) userData.following = [];

    users[loggedInUser] = userData;
    localStorage.setItem('users', JSON.stringify(users));

    document.getElementById('username').textContent = loggedInUser;
    document.getElementById('bio').textContent = userData.bio;

    const profilePic = document.getElementById('profilePic');
    const avatar = document.getElementById('avatar');

    if (userData.profilePicture) {
        profilePic.src = userData.profilePicture;
        profilePic.style.display = 'block';
        avatar.style.display = 'none';
    } else {
        avatar.textContent = userData.avatar;
        profilePic.style.display = 'none';
        avatar.style.display = 'flex';
    }

    updateStats();
}

// ================= STATS =================
function updateStats() {
    const artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const myArt = artworks.filter(a => a.artist === loggedInUser && !a.deleted);

    let totalLikes = 0;
    myArt.forEach(a => {
        totalLikes += (a.likedBy ? a.likedBy.length : 0);
    });

    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const currentUser = users[loggedInUser];

    document.getElementById('artCount').textContent = myArt.length;
    document.getElementById('totalLikes').textContent = totalLikes;
    document.getElementById('followers').textContent = currentUser.followers.length;

    const followingElement = document.getElementById('following');
    if (followingElement) {
        followingElement.textContent = currentUser.following.length;
    }
}

// ================= FOLLOW SYSTEM =================
function toggleFollow(targetUsername) {
    if (targetUsername === loggedInUser) return;

    const users = JSON.parse(localStorage.getItem('users') || '{}');
    const currentUser = users[loggedInUser];
    const targetUser = users[targetUsername];

    if (!currentUser.following) currentUser.following = [];
    if (!targetUser.followers) targetUser.followers = [];

    const isFollowing = currentUser.following.includes(targetUsername);

    if (isFollowing) {
        currentUser.following = currentUser.following.filter(u => u !== targetUsername);
        targetUser.followers = targetUser.followers.filter(u => u !== loggedInUser);
    } else {
        currentUser.following.push(targetUsername);
        targetUser.followers.push(loggedInUser);
    }

    localStorage.setItem('users', JSON.stringify(users));
    updateStats();
}

// ================= LIKE SYSTEM =================
function toggleLike(artId) {
    let artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const art = artworks.find(a => a.id === artId);

    if (!art.likedBy) art.likedBy = [];

    const alreadyLiked = art.likedBy.includes(loggedInUser);

    if (alreadyLiked) {
        art.likedBy = art.likedBy.filter(u => u !== loggedInUser);
    } else {
        art.likedBy.push(loggedInUser);
    }

    localStorage.setItem('artworks', JSON.stringify(artworks));

    loadMyArtworks();
    loadLikedArtworks();
    updateStats();
}

// ================= LOAD GALLERIES =================
function loadMyArtworks() {
    const artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const myArt = artworks.filter(a => a.artist === loggedInUser && !a.deleted);

    const gallery = document.getElementById('myGallery');
    const noArt = document.getElementById('noArt');

    if (myArt.length === 0) {
        gallery.style.display = 'none';
        noArt.style.display = 'block';
        return;
    }

    gallery.style.display = 'grid';
    noArt.style.display = 'none';
    gallery.innerHTML = '';

    myArt.forEach(art => {
        const card = createCard(art, 'active');
        gallery.appendChild(card);
    });
}

function loadLikedArtworks() {
    const artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const liked = artworks.filter(a => 
        !a.deleted && 
        a.likedBy && 
        a.likedBy.includes(loggedInUser)
    );

    const gallery = document.getElementById('likedGallery');
    const noLiked = document.getElementById('noLiked');

    if (liked.length === 0) {
        gallery.style.display = 'none';
        noLiked.style.display = 'block';
        return;
    }

    gallery.style.display = 'grid';
    noLiked.style.display = 'none';
    gallery.innerHTML = '';

    liked.forEach(art => {
        const card = createCard(art, 'liked');
        gallery.appendChild(card);
    });
}

function loadTrash() {
    const artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const trash = artworks.filter(a => a.artist === loggedInUser && a.deleted);

    const gallery = document.getElementById('trashGallery');
    const noTrash = document.getElementById('noTrash');

    if (trash.length === 0) {
        gallery.style.display = 'none';
        noTrash.style.display = 'block';
        return;
    }

    gallery.style.display = 'grid';
    noTrash.style.display = 'none';
    gallery.innerHTML = '';

    trash.forEach(art => {
        const card = createCard(art, 'trash');
        gallery.appendChild(card);
    });
}

// ================= CREATE CARD =================
function createCard(art, type) {
    const card = document.createElement('article');
    card.className = 'art-card';

    let actionButtons = '';

    if (type === 'active' || type === 'liked') {
        actionButtons = `
            <button onclick="toggleLike(${art.id})">
                ❤️ ${art.likedBy ? art.likedBy.length : 0}
            </button>
            <button>💬 ${art.comments ? art.comments.length : 0}</button>
        `;
    }

    if (type === 'active') {
        actionButtons += `
            <button class="delete-btn" onclick="moveToTrash(event, ${art.id})">
                🗑️ Delete
            </button>
        `;
    }

    if (type === 'trash') {
        actionButtons = `
            <button onclick="recoverArt(event, ${art.id})">♻️ Recover</button>
            <button onclick="permanentDelete(event, ${art.id})">🗑️ Delete Forever</button>
        `;
    }

    card.innerHTML = `
        <img src="${art.imageUrl}" alt="${art.title}">
        <section class="art-info">
            <h3>${art.title}</h3>
            <p>${art.description}</p>
            <section class="art-actions">
                ${actionButtons}
            </section>
        </section>
    `;

    return card;
}

// ================= TRASH SYSTEM =================
function moveToTrash(event, id) {
    event.stopPropagation();

    let artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const artwork = artworks.find(a => a.id === id);

    if (artwork) {
        artwork.deleted = true;
        localStorage.setItem('artworks', JSON.stringify(artworks));
    }

    loadMyArtworks();
    loadTrash();
    updateStats();
}

function recoverArt(event, id) {
    event.stopPropagation();

    let artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    const artwork = artworks.find(a => a.id === id);

    if (artwork) {
        delete artwork.deleted;
        localStorage.setItem('artworks', JSON.stringify(artworks));
    }

    loadMyArtworks();
    loadTrash();
    updateStats();
}

function permanentDelete(event, id) {
    event.stopPropagation();

    let artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    artworks = artworks.filter(a => a.id !== id);

    localStorage.setItem('artworks', JSON.stringify(artworks));
    loadTrash();
}

// ================= LOGOUT =================
function logout() {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
}