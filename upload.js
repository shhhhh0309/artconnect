// ================= AUTH CHECK =================
const loggedInUser = localStorage.getItem('loggedInUser');
if (!loggedInUser) {
    alert('You must be logged in to upload!');
    window.location.href = 'login.html';
}

let selectedFile = null;
let selectedFileType = null;

document.addEventListener('DOMContentLoaded', () => {
    setupFileUpload();
    setupForm();
});

// ================= FILE UPLOAD =================
function setupFileUpload() {
    const area = document.getElementById('previewArea');
    const input = document.getElementById('fileInput');
    const placeholder = document.getElementById('placeholder');
    const previewContainer = document.getElementById('previewContainer');
    const changeBtn = document.getElementById('changeBtn');

    // Allow all file types
    input.removeAttribute('accept');

    area.addEventListener('click', e => {
        if (e.target !== changeBtn) input.click();
    });

    changeBtn.addEventListener('click', e => {
        e.stopPropagation();
        input.click();
    });

    input.addEventListener('change', e => {
        const file = e.target.files[0];
        if (file) handleFile(file);
    });

    area.addEventListener('dragover', e => {
        e.preventDefault();
        area.style.borderColor = '#da9eff';
    });

    area.addEventListener('dragleave', e => {
        e.preventDefault();
        area.style.borderColor = '#444';
    });

    area.addEventListener('drop', e => {
        e.preventDefault();
        area.style.borderColor = '#444';
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    });
}

// ================= HANDLE FILE =================
function handleFile(file) {
    const reader = new FileReader();

    reader.onload = e => {
        selectedFile = e.target.result;
        selectedFileType = file.type;

        const previewContainer = document.getElementById('previewContainer');
        const placeholder = document.getElementById('placeholder');
        const changeBtn = document.getElementById('changeBtn');

        previewContainer.innerHTML = '';
        placeholder.style.display = 'none';
        changeBtn.style.display = 'block';

        if (file.type.startsWith('image/')) {
            const img = document.createElement('img');
            img.src = selectedFile;
            previewContainer.appendChild(img);

        } else if (file.type.startsWith('video/')) {
            const video = document.createElement('video');
            video.src = selectedFile;
            video.controls = true;
            previewContainer.appendChild(video);

        } else if (file.type.startsWith('audio/')) {
            const audio = document.createElement('audio');
            audio.src = selectedFile;
            audio.controls = true;
            previewContainer.appendChild(audio);

        } else if (file.type === 'application/pdf') {
            const iframe = document.createElement('iframe');
            iframe.src = selectedFile;
            iframe.style.height = '300px';
            iframe.style.width = '100%';
            previewContainer.appendChild(iframe);

        } else {
            const info = document.createElement('p');
            info.textContent = "File selected: " + file.name;
            previewContainer.appendChild(info);
        }

        validateForm();
    };

    reader.readAsDataURL(file);
}

// ================= FORM =================
function setupForm() {
    const form = document.getElementById('uploadForm');
    const title = document.getElementById('titleInput');
    const desc = document.getElementById('descInput');

    form.addEventListener('submit', e => {
        e.preventDefault();
        handleSubmit();
    });

    [title, desc].forEach(el => {
        el.addEventListener('input', validateForm);
    });
}

function validateForm() {
    const title = document.getElementById('titleInput').value.trim();
    const desc = document.getElementById('descInput').value.trim();
    const btn = document.getElementById('submitBtn');

    btn.disabled = !(selectedFile && title && desc);
}

// ================= SUBMIT =================
function handleSubmit() {
    const title = document.getElementById('titleInput').value.trim();
    const desc = document.getElementById('descInput').value.trim();
    const category = document.getElementById('categoryInput').value;

    if (!selectedFile || !title || !desc) {
        alert('Please fill all fields!');
        return;
    }

    const newArt = {
        id: Date.now(),
        title: title,
        description: desc,
        artist: loggedInUser,
        category: category,
        fileUrl: selectedFile,
        fileType: selectedFileType,
        likedBy: [],
        comments: [],
        timestamp: Date.now()
    };

    let artworks = JSON.parse(localStorage.getItem('artworks') || '[]');
    artworks.unshift(newArt);
    localStorage.setItem('artworks', JSON.stringify(artworks));

    document.getElementById('successModal').style.display = 'flex';

    setTimeout(() => {
        window.location.href = 'homepage.html';
    }, 2000);
}