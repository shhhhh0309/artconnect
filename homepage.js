// Initialize
const loggedInUser = localStorage.getItem('loggedInUser');
const isGuest = !loggedInUser;
let artworks = [];
let currentArtId = null;

document.addEventListener('DOMContentLoaded', () => {
    updateBrowseText();
    loadArtworks();
    setupSearch();
    setupModal();
});

// Update browse text
function updateBrowseText() {
    const el = document.getElementById('browseText');
    if (isGuest) {
        el.innerHTML = 'Browsing as Guest - <a href="login.html">Login</a> to interact';
    } else {
        el.textContent = `Welcome, ${loggedInUser}`;
        el.style.color = '#da9eff';
    }
}

// Load artworks
function loadArtworks() {
    const stored = localStorage.getItem('artworks');
    if (stored) {
        artworks = JSON.parse(stored);
    }
    displayArtworks(artworks.filter(a => !a.deleted));
}

// Save artworks
function saveArtworks() {
    localStorage.setItem('artworks', JSON.stringify(artworks));
}

// Display artworks
function displayArtworks(list) {
    const gallery = document.getElementById('gallery');
    const noArtwork = document.getElementById('noArtwork');
    
    if (list.length === 0) {
        gallery.style.display = 'none';
        noArtwork.style.display = 'block';
        return;
    }
    
    gallery.style.display = 'grid';
    noArtwork.style.display = 'none';
    gallery.innerHTML = '';
    
    list.forEach(art => {
        const card = document.createElement('article');
        card.className = 'art-card';
        
        const isOwnArt = !isGuest && art.artist === loggedInUser;
        const isLiked = !isGuest && art.likedBy && art.likedBy.includes(loggedInUser);
        
        let likeButton = '';
        if (isGuest) {
            likeButton = `<button onclick="promptLogin()">🤍 ${art.likes || 0}</button>`;
        } else if (isOwnArt) {
            likeButton = `<button disabled>🤍 ${art.likes || 0}</button>`;
        } else {
            likeButton = `<button class="${isLiked ? 'liked' : ''}" onclick="toggleLike(event, ${art.id})">
                ${isLiked ? '❤️' : '🤍'} ${art.likes || 0}
            </button>`;
        }
        
        card.innerHTML = `
            <img src="${art.imageUrl}" alt="${art.title}" onclick="openModal(${art.id})">
            <section class="art-info">
                <h3 class="art-title">${art.title}</h3>
                <p class="art-artist">By ${art.artist}</p>
                <p class="art-description">${art.description}</p>
                <section class="art-actions">
                    ${likeButton}
                    <button onclick="openModal(${art.id})">💬 ${art.comments ? art.comments.length : 0}</button>
                </section>
            </section>
        `;
        
        gallery.appendChild(card);
    });
}

// Navigation functions
function navigateToProfile() {
    if (isGuest) {
        if (confirm('Login to view your profile?')) location.href = 'login.html';
    } else {
        location.href = 'profile.html';
    }
}

function navigateToChat() {
    if (isGuest) {
        if (confirm('Login to use chat?')) location.href = 'login.html';
    } else {
        location.href = 'community.html';
    }
}

function navigateToUpload() {
    if (isGuest) {
        if (confirm('Login to upload artworks?')) location.href = 'login.html';
    } else {
        location.href = 'upload.html';
    }
}

function promptLogin() {
    if (confirm('Login to like artworks?')) location.href = 'login.html';
}

// Toggle like
function toggleLike(e, id) {
    e.stopPropagation();
    if (isGuest) {
        promptLogin();
        return;
    }
    
    const art = artworks.find(a => a.id === id);
    if (!art || art.artist === loggedInUser) return;
    
    if (!art.likedBy) art.likedBy = [];
    
    const idx = art.likedBy.indexOf(loggedInUser);
    if (idx > -1) {
        art.likedBy.splice(idx, 1);
        art.likes = Math.max(0, (art.likes || 0) - 1);
    } else {
        art.likedBy.push(loggedInUser);
        art.likes = (art.likes || 0) + 1;
    }
    
    saveArtworks();
    displayArtworks(artworks.filter(a => !a.deleted));
    if (currentArtId === id) updateModalLikes(art);
}

// Search
function setupSearch() {
    document.getElementById('searchInput').addEventListener('input', e => {
        const term = e.target.value.toLowerCase();
        const filtered = artworks.filter(a => 
            !a.deleted &&
            (a.title.toLowerCase().includes(term) ||
            a.description.toLowerCase().includes(term) ||
            a.artist.toLowerCase().includes(term))
        );
        displayArtworks(filtered);
    });
}

// Filter category
function filterCategory(cat) {
    const btns = document.querySelectorAll('.category-nav button');
    btns.forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
    
    if (cat === 'all') {
        displayArtworks(artworks.filter(a => !a.deleted));
    } else {
        const filtered = artworks.filter(a => 
            !a.deleted && a.category && a.category.toLowerCase() === cat
        );
        displayArtworks(filtered);
    }
}

// Setup modal
function setupModal() {
    const modal = document.getElementById('artModal');
    
    document.querySelector('.close').onclick = () => {
        modal.style.display = 'none';
        currentArtId = null;
    };
    
    window.onclick = e => {
        if (e.target === modal) {
            modal.style.display = 'none';
            currentArtId = null;
        }
    };
    
    document.getElementById('commentBtn').onclick = addComment;
    document.getElementById('modalLikeBtn').onclick = () => {
        if (isGuest) {
            promptLogin();
        } else if (currentArtId) {
            toggleLike(new Event('click'), currentArtId);
        }
    };
    
    document.getElementById('commentInput').addEventListener('keypress', e => {
        if (e.key === 'Enter') addComment();
    });
}

// Open modal
function openModal(id) {
    const art = artworks.find(a => a.id === id);
    if (!art) return;
    
    currentArtId = id;
    
    document.getElementById('modalImage').src = art.imageUrl;
    document.getElementById('modalTitle').textContent = art.title;
    document.getElementById('modalDescription').textContent = art.description;
    document.getElementById('modalArtist').textContent = art.artist;
    
    updateModalLikes(art);
    displayComments(art.comments || []);
    
    const likeBtn = document.getElementById('modalLikeBtn');
    const commentInput = document.getElementById('commentInput');
    const commentBtn = document.getElementById('commentBtn');
    
    if (isGuest || (!isGuest && art.artist === loggedInUser)) {
        likeBtn.disabled = true;
        likeBtn.style.opacity = '0.5';
    } else {
        likeBtn.disabled = false;
        likeBtn.style.opacity = '1';
    }
    
    if (isGuest) {
        commentInput.disabled = true;
        commentInput.placeholder = 'Login to comment...';
        commentBtn.disabled = true;
    } else {
        commentInput.disabled = false;
        commentInput.placeholder = 'Add a comment...';
        commentBtn.disabled = false;
    }
    
    document.getElementById('artModal').style.display = 'block';
}

// Update modal likes
function updateModalLikes(art) {
    const isLiked = !isGuest && art.likedBy && art.likedBy.includes(loggedInUser);
    document.getElementById('modalLikeIcon').textContent = isLiked ? '❤️' : '🤍';
    document.getElementById('modalLikeCount').textContent = art.likes || 0;
    
    const btn = document.getElementById('modalLikeBtn');
    btn.className = isLiked ? 'like-btn liked' : 'like-btn';
}

// Display comments
function displayComments(comments) {
    const list = document.getElementById('commentsList');
    list.innerHTML = '';
    
    if (comments.length === 0) {
        list.innerHTML = '<p style="color:#666;text-align:center;padding:2rem">No comments yet</p>';
        return;
    }
    
    comments.forEach(c => {
        const comment = document.createElement('article');
        comment.className = 'comment';
        comment.innerHTML = `<strong>${c.author}</strong><p>${escapeHtml(c.text)}</p>`;
        list.appendChild(comment);
    });
}

// Add comment
function addComment() {
    if (isGuest) {
        promptLogin();
        return;
    }
    
    const input = document.getElementById('commentInput');
    const text = input.value.trim();
    
    if (!text || !currentArtId) return;
    
    const art = artworks.find(a => a.id === currentArtId);
    if (!art) return;
    
    if (!art.comments) art.comments = [];
    art.comments.push({ author: loggedInUser, text: text });
    
    saveArtworks();
    displayComments(art.comments);
    displayArtworks(artworks.filter(a => !a.deleted));
    
    input.value = '';
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}