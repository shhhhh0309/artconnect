// Auth check
const loggedInUser = localStorage.getItem('loggedInUser');
if (!loggedInUser) {
    alert('You must be logged in to use community chat!');
    window.location.href = 'login.html';
}

let messages = [];
let selectedImage = null;

document.addEventListener('DOMContentLoaded', () => {
    loadMessages();
    setupChat();
    setupImageUpload();
});

function loadMessages() {
    const stored = localStorage.getItem('communityMessages');
    if (stored) {
        messages = JSON.parse(stored);
    }
    displayMessages();
}

function saveMessages() {
    localStorage.setItem('communityMessages', JSON.stringify(messages));
}

function displayMessages() {
    const container = document.getElementById('messages');
    container.innerHTML = '';
    
    if (messages.length === 0) {
        container.innerHTML = '<p class="empty-message">No messages yet. Start the conversation! 💬</p>';
        return;
    }
    
    messages.forEach(msg => {
        const msgDiv = document.createElement('article');
        msgDiv.className = msg.author === loggedInUser ? 'message own' : 'message';
        
        let messageContent = escapeHtml(msg.text);
        
        // Process @mentions
        messageContent = messageContent.replace(/@(\w+)/g, '<span class="mention">@$1</span>');
        
        msgDiv.innerHTML = `
            <section class="message-header">
                <span class="message-author">${msg.author}</span>
                <span class="message-time">${formatTime(msg.timestamp)}</span>
            </section>
            ${messageContent ? `<p class="message-text">${messageContent}</p>` : ''}
            ${msg.image ? `<img src="${msg.image}" class="message-image" onclick="viewImage('${msg.image}')">` : ''}
        `;
        
        container.appendChild(msgDiv);
    });
    
    container.scrollTop = container.scrollHeight;
}

function setupChat() {
    const input = document.getElementById('messageInput');
    const btn = document.getElementById('sendBtn');
    
    btn.addEventListener('click', sendMessage);
    
    input.addEventListener('keypress', e => {
        if (e.key === 'Enter') sendMessage();
    });
}

function setupImageUpload() {
    document.getElementById('imageInput').addEventListener('change', e => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = e => {
                selectedImage = e.target.result;
                document.getElementById('messageInput').placeholder = '🖼️ Image ready! Type message or send...';
            };
            reader.readAsDataURL(file);
        }
    });
}

function sendMessage() {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    
    if (!text && !selectedImage) return;
    
    const newMsg = {
        id: Date.now(),
        author: loggedInUser,
        text: text,
        image: selectedImage,
        timestamp: Date.now()
    };
    
    messages.push(newMsg);
    saveMessages();
    displayMessages();
    
    input.value = '';
    input.placeholder = 'Type message... (@username to mention)';
    selectedImage = null;
    document.getElementById('imageInput').value = '';
}

function showEmotes() {
    const modal = document.getElementById('emoteModal');
    modal.style.display = modal.style.display === 'block' ? 'none' : 'block';
}

function insertEmote(emote) {
    const input = document.getElementById('messageInput');
    input.value += emote;
    input.focus();
    document.getElementById('emoteModal').style.display = 'none';
}

function viewImage(src) {
    window.open(src, '_blank');
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Close emote panel when clicking outside
document.addEventListener('click', e => {
    const modal = document.getElementById('emoteModal');
    const target = e.target;
    if (modal.style.display === 'block' && !target.closest('.emote-panel') && !target.closest('.icon-btn')) {
        modal.style.display = 'none';
    }
});