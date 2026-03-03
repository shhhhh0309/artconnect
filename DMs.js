// Auth check
const loggedInUser = localStorage.getItem('loggedInUser');
if (!loggedInUser) {
    alert('You must be logged in to use direct messages!');
    window.location.href = 'login.html';
}

let conversations = {};
let currentRecipient = null;
let selectedImage = null;

document.addEventListener('DOMContentLoaded', () => {
    loadConversations();
    displayContacts();
});

function loadConversations() {
    const stored = localStorage.getItem('dmConversations');
    if (stored) {
        conversations = JSON.parse(stored);
    }
}

function saveConversations() {
    localStorage.setItem('dmConversations', JSON.stringify(conversations));
}

function displayContacts() {
    const contactsList = document.getElementById('contactsList');
    contactsList.innerHTML = '';
    
    const userConvos = Object.keys(conversations).filter(key => 
        key.includes(loggedInUser)
    );
    
    if (userConvos.length === 0) {
        contactsList.innerHTML = '<p style="color:#b19cd9;text-align:center;padding:2rem">No conversations yet</p>';
        return;
    }
    
    userConvos.forEach(key => {
        const otherUser = key.split('_').find(u => u !== loggedInUser);
        const messages = conversations[key];
        const lastMsg = messages[messages.length - 1];
        
        const contactDiv = document.createElement('article');
        contactDiv.className = 'contact-item';
        contactDiv.onclick = () => openConversation(otherUser);
        
        contactDiv.innerHTML = `
            <p class="contact-name">${otherUser}</p>
            <p class="contact-preview">${lastMsg.text || '🖼️ Image'}</p>
        `;
        
        contactsList.appendChild(contactDiv);
    });
}

function showNewDM() {
    document.getElementById('newDMModal').style.display = 'block';
}

function closeNewDM() {
    document.getElementById('newDMModal').style.display = 'none';
}

function startConversation() {
    const recipient = document.getElementById('recipientInput').value.trim();
    
    if (!recipient) {
        alert('Please enter a username');
        return;
    }
    
    if (recipient === loggedInUser) {
        alert('You cannot message yourself!');
        return;
    }
    
    // Check if user exists
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (!users[recipient]) {
        alert('User not found');
        return;
    }
    
    closeNewDM();
    openConversation(recipient);
    document.getElementById('recipientInput').value = '';
}

function openConversation(recipient) {
    currentRecipient = recipient;
    const chatArea = document.getElementById('selectedChat');
    
    const key = getConversationKey(loggedInUser, recipient);
    if (!conversations[key]) {
        conversations[key] = [];
        saveConversations();
    }
    
    chatArea.innerHTML = `
        <section class="chat-header">
            <h3>${recipient}</h3>
        </section>
        <section id="messagesArea" class="messages-area"></section>
        <section class="input-area-dm">
            <button onclick="showEmotes()" class="icon-btn">😊</button>
            <button onclick="document.getElementById('dmImageInput').click()" class="icon-btn">🖼️</button>
            <input type="file" id="dmImageInput" accept="image/*" style="display:none">
            <input type="text" id="dmInput" class="dm-input" placeholder="Type message...">
            <button onclick="sendDM()" class="btn-send">Send</button>
        </section>
    `;
    
    setupDMInput();
    displayMessages();
    displayContacts();
}

function setupDMInput() {
    document.getElementById('dmInput').addEventListener('keypress', e => {
        if (e.key === 'Enter') sendDM();
    });
    
    document.getElementById('dmImageInput').addEventListener('change', e => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = e => {
                selectedImage = e.target.result;
                document.getElementById('dmInput').placeholder = '🖼️ Image ready! Type message or send...';
            };
            reader.readAsDataURL(file);
        }
    });
}

function displayMessages() {
    const messagesArea = document.getElementById('messagesArea');
    if (!messagesArea) return;
    
    const key = getConversationKey(loggedInUser, currentRecipient);
    const messages = conversations[key] || [];
    
    messagesArea.innerHTML = '';
    
    messages.forEach(msg => {
        const msgDiv = document.createElement('article');
        msgDiv.className = msg.sender === loggedInUser ? 'dm-message own' : 'dm-message';
        
        msgDiv.innerHTML = `
            ${msg.text ? `<p class="dm-message-text">${escapeHtml(msg.text)}</p>` : ''}
            ${msg.image ? `<img src="${msg.image}" class="dm-message-image" onclick="viewImage('${msg.image}')">` : ''}
            <p class="dm-message-time">${formatTime(msg.timestamp)}</p>
        `;
        
        messagesArea.appendChild(msgDiv);
    });
    
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

function sendDM() {
    const input = document.getElementById('dmInput');
    if (!input) return;
    
    const text = input.value.trim();
    
    if (!text && !selectedImage) return;
    
    const key = getConversationKey(loggedInUser, currentRecipient);
    
    const newMsg = {
        sender: loggedInUser,
        text: text,
        image: selectedImage,
        timestamp: Date.now()
    };
    
    if (!conversations[key]) conversations[key] = [];
    conversations[key].push(newMsg);
    saveConversations();
    
    displayMessages();
    displayContacts();
    
    input.value = '';
    input.placeholder = 'Type message...';
    selectedImage = null;
    document.getElementById('dmImageInput').value = '';
}

function getConversationKey(user1, user2) {
    return [user1, user2].sort().join('_');
}

function showEmotes() {
    const modal = document.getElementById('emoteModal');
    modal.style.display = modal.style.display === 'block' ? 'none' : 'block';
}

function insertEmote(emote) {
    const input = document.getElementById('dmInput');
    if (input) {
        input.value += emote;
        input.focus();
    }
    document.getElementById('emoteModal').style.display = 'none';
}

function viewImage(src) {
    window.open(src, '_blank');
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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