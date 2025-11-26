// DOM Elements
const blogList = document.querySelector('.blog-list');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const tagCloud = document.querySelector('.tag-cloud');
const commentsList = document.querySelector('.comments-list');

// Blog functionality
function loadBlogPosts() {
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)) || [];
    const sortedPosts = sortPosts(posts, sortSelect.value);
    displayPosts(sortedPosts);
    updateTagCloud(posts);
    loadRecentComments();
}

function sortPosts(posts, sortBy) {
    switch (sortBy) {
        case 'newest':
            return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
        case 'oldest':
            return posts.sort((a, b) => new Date(a.date) - new Date(b.date));
        case 'popular':
            return posts.sort((a, b) => (b.likes || 0) - (a.likes || 0));
        default:
            return posts;
    }
}

function displayPosts(posts) {
    blogList.innerHTML = posts.map(post => `
        <article class="blog-entry">
            <h2>${post.title}</h2>
            <div class="entry-meta">
                <span class="author">By ${post.author}</span>
                <span class="date">${formatDate(post.date)}</span>
                <span class="likes">❤️ ${post.likes || 0}</span>
            </div>
            <p class="entry-excerpt">${post.excerpt}</p>
            <div class="entry-tags">
                ${post.tags ? post.tags.map(tag => `<span class="tag">${tag}</span>`).join('') : ''}
            </div>
            <a href="blog.html?id=${post.id}" class="read-more">Read More</a>
        </article>
    `).join('');
}

function updateTagCloud(posts) {
    const tags = new Map();
    posts.forEach(post => {
        if (post.tags) {
            post.tags.forEach(tag => {
                tags.set(tag, (tags.get(tag) || 0) + 1);
            });
        }
    });

    const sortedTags = Array.from(tags.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    tagCloud.innerHTML = sortedTags.map(([tag, count]) => `
        <span class="tag" data-tag="${tag}">
            ${tag} (${count})
        </span>
    `).join('');
}

function loadRecentComments() {
    const comments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS)) || [];
    const recentComments = comments
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    commentsList.innerHTML = recentComments.map(comment => `
        <div class="comment">
            <p class="comment-text">${comment.text}</p>
            <div class="comment-meta">
                <span class="comment-author">${comment.author}</span>
                <span class="comment-date">${formatDate(comment.date)}</span>
            </div>
        </div>
    `).join('');
}

// Search functionality
function searchPosts(query) {
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)) || [];
    const filteredPosts = posts.filter(post => 
        post.title.toLowerCase().includes(query.toLowerCase()) ||
        post.content.toLowerCase().includes(query.toLowerCase()) ||
        (post.tags && post.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase())))
    );
    displayPosts(filteredPosts);
}

// Event Listeners
searchInput.addEventListener('input', (e) => {
    searchPosts(e.target.value);
});

sortSelect.addEventListener('change', (e) => {
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)) || [];
    const sortedPosts = sortPosts(posts, e.target.value);
    displayPosts(sortedPosts);
});

tagCloud.addEventListener('click', (e) => {
    if (e.target.classList.contains('tag')) {
        const tag = e.target.dataset.tag;
        const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)) || [];
        const filteredPosts = posts.filter(post => 
            post.tags && post.tags.includes(tag)
        );
        displayPosts(filteredPosts);
    }
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadBlogPosts();
});