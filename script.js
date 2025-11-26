// DOM Elements
const nav = document.querySelector('.main-nav');
const blogGrid = document.querySelector('.blog-grid');
const calendarContainer = document.querySelector('.calendar-container');

// Local Storage Keys
const STORAGE_KEYS = {
    USER: 'vampire_diary_user',
    POSTS: 'vampire_diary_posts',
    COMMENTS: 'vampire_diary_comments'
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    loadFeaturedBlogs();
    initializeCalendar();
    setupEventListeners();
});

// Navigation functionality
function initializeNavigation() {
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll <= 0) {
            nav.classList.remove('scroll-up');
            return;
        }
        
        if (currentScroll > lastScroll && !nav.classList.contains('scroll-down')) {
            nav.classList.remove('scroll-up');
            nav.classList.add('scroll-down');
        } else if (currentScroll < lastScroll && nav.classList.contains('scroll-down')) {
            nav.classList.remove('scroll-down');
            nav.classList.add('scroll-up');
        }
        
        lastScroll = currentScroll;
    });
}

// Blog functionality
function loadFeaturedBlogs() {
    const posts = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)) || [];
    const featuredPosts = posts.slice(0, 3); // Get first 3 posts
    
    blogGrid.innerHTML = featuredPosts.map(post => createBlogCard(post)).join('');
}

function createBlogCard(post) {
    return `
        <article class="blog-card">
            <h3>${post.title}</h3>
            <p class="post-meta">By ${post.author} • ${formatDate(post.date)}</p>
            <p>${post.excerpt}</p>
            <a href="blog.html?id=${post.id}" class="read-more">Read More</a>
        </article>
    `;
}

// Calendar functionality
function initializeCalendar() {
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
    
    let calendarHTML = '';
    
    // Add day headers
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(day => {
        calendarHTML += `<div class="calendar-header">${day}</div>`;
    });
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
        calendarHTML += '<div class="calendar-day empty"></div>';
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = day === today.getDate();
        calendarHTML += `
            <div class="calendar-day ${isToday ? 'today' : ''}">
                ${day}
            </div>
        `;
    }
    
    calendarContainer.innerHTML = calendarHTML;
}

// Event Listeners
function setupEventListeners() {
    // Smooth scroll for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
    
    // Blog card hover effects
    document.querySelectorAll('.blog-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });
}

// Utility Functions
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Animation Effects
function addFogEffect() {
    const fog = document.createElement('div');
    fog.className = 'fog-overlay';
    document.querySelector('.hero').appendChild(fog);
}

// Initialize fog effect
addFogEffect(); 