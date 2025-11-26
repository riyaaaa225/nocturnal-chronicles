// DOM Elements
const writeForm = document.getElementById('writeForm');
const postTitle = document.getElementById('postTitle');
const tagsInput = document.getElementById('tags');
const coverImage = document.getElementById('coverImage');
const imagePreview = document.getElementById('imagePreview');
const saveDraftBtn = document.getElementById('saveDraft');

// Initialize TinyMCE Editor
tinymce.init({
    selector: '#editor',
    plugins: 'anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount',
    toolbar: 'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table | align lineheight | numlist bullist indent outdent | emoticons charmap | removeformat',
    skin: 'oxide-dark',
    content_css: 'dark',
    height: 500,
    images_upload_handler: function (blobInfo, success, failure) {
        // In a real application, you would upload the image to a server
        // For now, we'll convert it to a base64 string
        const reader = new FileReader();
        reader.onload = function() {
            success(reader.result);
        };
        reader.readAsDataURL(blobInfo.blob());
    }
});

// Handle image upload and preview
coverImage.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            imagePreview.innerHTML = `
                <img src="${e.target.result}" alt="Cover preview">
                <button type="button" class="remove-image">×</button>
            `;
        };
        reader.readAsDataURL(file);
    }
});

// Remove image preview
imagePreview.addEventListener('click', function(e) {
    if (e.target.classList.contains('remove-image')) {
        imagePreview.innerHTML = '';
        coverImage.value = '';
    }
});

// Save as draft
saveDraftBtn.addEventListener('click', function() {
    const draft = {
        title: postTitle.value,
        content: tinymce.get('editor').getContent(),
        tags: tagsInput.value.split(',').map(tag => tag.trim()).filter(tag => tag),
        coverImage: imagePreview.querySelector('img')?.src || null,
        date: new Date().toISOString(),
        status: 'draft'
    };
    
    const drafts = JSON.parse(localStorage.getItem('drafts')) || [];
    drafts.push(draft);
    localStorage.setItem('drafts', JSON.stringify(drafts));
    
    showNotification('Draft saved successfully');
});

// Handle form submission
writeForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const post = {
        id: Date.now().toString(),
        title: postTitle.value,
        content: tinymce.get('editor').getContent(),
        excerpt: tinymce.get('editor').getContent().replace(/<[^>]*>/g, '').substring(0, 200) + '...',
        tags: tagsInput.value.split(',').map(tag => tag.trim()).filter(tag => tag),
        coverImage: imagePreview.querySelector('img')?.src || null,
        author: 'Anonymous', // In a real app, this would be the logged-in user
        date: new Date().toISOString(),
        likes: 0,
        comments: []
    };
    
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)) || [];
    posts.push(post);
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    
    showNotification('Entry published successfully');
    setTimeout(() => {
        window.location.href = 'blog.html';
    }, 1500);
});

// Utility Functions
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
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

// Auto-save functionality
let autoSaveTimeout;
function setupAutoSave() {
    const formElements = [postTitle, tagsInput];
    formElements.forEach(element => {
        element.addEventListener('input', () => {
            clearTimeout(autoSaveTimeout);
            autoSaveTimeout = setTimeout(() => {
                const draft = {
                    title: postTitle.value,
                    content: tinymce.get('editor').getContent(),
                    tags: tagsInput.value.split(',').map(tag => tag.trim()).filter(tag => tag),
                    coverImage: imagePreview.querySelector('img')?.src || null,
                    date: new Date().toISOString(),
                    status: 'draft'
                };
                
                localStorage.setItem('autoSave', JSON.stringify(draft));
            }, 1000);
        });
    });
}

// Load auto-saved draft
function loadAutoSavedDraft() {
    const draft = JSON.parse(localStorage.getItem('autoSave'));
    if (draft) {
        postTitle.value = draft.title || '';
        tinymce.get('editor').setContent(draft.content || '');
        tagsInput.value = draft.tags ? draft.tags.join(', ') : '';
        if (draft.coverImage) {
            imagePreview.innerHTML = `
                <img src="${draft.coverImage}" alt="Cover preview">
                <button type="button" class="remove-image">×</button>
            `;
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupAutoSave();
    loadAutoSavedDraft();
}); 