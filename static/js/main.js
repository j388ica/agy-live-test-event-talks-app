// --- Global State ---
let releases = [];
let activeFilter = 'all';
let searchQuery = '';
let activeTweetItem = null;

// --- Constant Dimensions & Formulas ---
const TWITTER_CHAR_LIMIT = 280;
const PROGRESS_RING_RADIUS = 10;
const PROGRESS_RING_CIRCUMFERENCE = 2 * Math.PI * PROGRESS_RING_RADIUS;

// --- DOM Elements ---
const releasesContainer = document.getElementById('releases-container');
const emptyState = document.getElementById('empty-state');
const resultsCount = document.getElementById('results-count');
const apiStatusDot = document.querySelector('#api-status .status-dot');
const apiStatusText = document.querySelector('#api-status .status-text');
const btnRefresh = document.getElementById('btn-refresh');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const typeFiltersContainer = document.getElementById('type-filters');
const btnResetFilters = document.getElementById('btn-reset-filters');

// Modal Elements
const tweetModal = document.getElementById('tweet-modal');
const tweetTextarea = document.getElementById('tweet-textarea');
const charCounter = document.getElementById('char-counter');
const charProgress = document.getElementById('char-progress');
const tweetPreviewText = document.getElementById('tweet-preview-text');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelTweet = document.getElementById('btn-cancel-tweet');
const btnSubmitTweet = document.getElementById('btn-submit-tweet');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initProgressRing();
    fetchReleases();
    setupEventListeners();
});

// --- Initialize Progress Ring ---
function initProgressRing() {
    if (charProgress) {
        charProgress.style.strokeDasharray = `${PROGRESS_RING_CIRCUMFERENCE} ${PROGRESS_RING_CIRCUMFERENCE}`;
        charProgress.style.strokeDashoffset = PROGRESS_RING_CIRCUMFERENCE;
    }
}

// --- Fetch Release Notes ---
async function fetchReleases(forceRefresh = false) {
    showLoading();
    setApiStatus('loading', 'Fetching updates...');
    
    try {
        const url = `/api/releases${forceRefresh ? '?refresh=true' : ''}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            releases = result.data;
            setApiStatus('active', forceRefresh ? 'Refreshed' : 'Connected');
            
            // Populate category filter numbers
            updateFilterBadges();
            
            // Render to DOM
            renderReleases();
            
            if (forceRefresh) {
                showToast('Release notes successfully refreshed!', 'success');
            }
        } else {
            throw new Error(result.error || 'Unknown error occurred');
        }
    } catch (error) {
        console.error('Error fetching release notes:', error);
        setApiStatus('error', 'Fetch Failed');
        showToast(`Failed to load release notes: ${error.message}`, 'error');
        showEmptyStateDueToError();
    } finally {
        hideLoading();
    }
}

// --- Event Listeners Setup ---
function setupEventListeners() {
    // Refresh Button Click
    btnRefresh.addEventListener('click', () => {
        fetchReleases(true);
    });

    // Filter Pill Click
    typeFiltersContainer.addEventListener('click', (e) => {
        const pill = e.target.closest('.filter-pill');
        if (!pill) return;

        // Toggle Active
        document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        activeFilter = pill.dataset.type;
        renderReleases();
    });

    // Search Input
    searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        
        // Show/Hide Clear button
        if (searchQuery.length > 0) {
            clearSearchBtn.style.display = 'flex';
        } else {
            clearSearchBtn.style.display = 'none';
        }
        
        renderReleases();
    });

    // Clear Search Click
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        searchInput.focus();
        renderReleases();
    });

    // Reset Filters from empty state
    btnResetFilters.addEventListener('click', () => {
        resetAllFilters();
    });

    // Tweet Modal Textarea Input
    tweetTextarea.addEventListener('input', () => {
        updateTweetComposerState();
    });

    // Modal Closing Events
    btnCloseModal.addEventListener('click', closeComposerModal);
    btnCancelTweet.addEventListener('click', closeComposerModal);
    
    // Close modal on click outside modal card
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) {
            closeComposerModal();
        }
    });

    // Escape Key Close Modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && tweetModal.classList.contains('active')) {
            closeComposerModal();
        }
    });

    // Submit Tweet Action
    btnSubmitTweet.addEventListener('click', submitTweetToX);
}

// --- Render Release Notes ---
function renderReleases() {
    // Clear previous output
    releasesContainer.innerHTML = '';
    
    // Apply filters
    const filtered = releases.filter(item => {
        // Filter by Type
        if (activeFilter !== 'all' && item.type.toLowerCase() !== activeFilter.toLowerCase()) {
            return false;
        }
        
        // Filter by Search Query
        if (searchQuery) {
            const matchesType = item.type.toLowerCase().includes(searchQuery);
            const matchesDate = item.date.toLowerCase().includes(searchQuery);
            const matchesContent = item.text.toLowerCase().includes(searchQuery);
            return matchesType || matchesDate || matchesContent;
        }
        
        return true;
    });

    // Update count indicator
    if (releases.length === 0) {
        resultsCount.textContent = 'No records available';
    } else {
        resultsCount.textContent = `Showing ${filtered.length} of ${releases.length} updates`;
    }

    if (filtered.length === 0) {
        releasesContainer.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    releasesContainer.style.display = 'grid';
    emptyState.style.display = 'none';

    // Generate Cards
    filtered.forEach(item => {
        const card = document.createElement('article');
        card.className = 'release-card';
        card.setAttribute('data-id', item.id);

        const typeLower = item.type.toLowerCase();
        let badgeClass = 'update';
        if (['feature', 'change', 'announcement', 'issue', 'breaking'].includes(typeLower)) {
            badgeClass = typeLower;
        }

        // Parse date for visual accessibility if needed
        card.innerHTML = `
            <div>
                <div class="card-header">
                    <span class="type-badge ${badgeClass}">${item.type}</span>
                    <span class="card-date">${item.date}</span>
                </div>
                <div class="card-content">
                    ${item.content}
                </div>
            </div>
            <div class="card-footer">
                <a href="${item.link}" target="_blank" rel="noopener" class="card-link" title="Open official GCP release notes">
                    <span>Docs Link</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                        <polyline points="15 3 21 3 21 9"></polyline>
                        <line x1="10" y1="14" x2="21" y2="3"></line>
                    </svg>
                </a>
                <button class="btn-card-tweet" title="Share this update on X / Twitter">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                    <span>Tweet</span>
                </button>
            </div>
        `;

        // Add Tweet Listener
        card.querySelector('.btn-card-tweet').addEventListener('click', () => {
            openComposerModal(item);
        });

        releasesContainer.appendChild(card);
    });
}

// --- Filter Counts Badge Update ---
function updateFilterBadges() {
    const counts = {
        all: releases.length,
        Feature: 0,
        Change: 0,
        Announcement: 0,
        Issue: 0,
        Breaking: 0
    };

    releases.forEach(item => {
        if (counts[item.type] !== undefined) {
            counts[item.type]++;
        }
    });

    document.getElementById('count-all').textContent = counts.all;
    document.getElementById('count-feature').textContent = counts.Feature;
    document.getElementById('count-change').textContent = counts.Change;
    document.getElementById('count-announcement').textContent = counts.Announcement;
    document.getElementById('count-issue').textContent = counts.Issue;
    document.getElementById('count-breaking').textContent = counts.Breaking;
}

// --- Reset Filters helper ---
function resetAllFilters() {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.style.display = 'none';
    
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    document.querySelector('.filter-pill[data-type="all"]').classList.add('active');
    
    activeFilter = 'all';
    renderReleases();
}

// --- Loading indicator animations ---
function showLoading() {
    btnRefresh.disabled = true;
    btnRefresh.querySelector('svg').classList.add('icon-spin');
    
    // If it's the initial load, show skeleton cards
    if (releases.length === 0) {
        releasesContainer.style.display = 'grid';
        emptyState.style.display = 'none';
        // HTML is already populated with skeleton cards initially
    }
}

function hideLoading() {
    btnRefresh.disabled = false;
    btnRefresh.querySelector('svg').classList.remove('icon-spin');
}

// --- Set API Connection Status Badge ---
function setApiStatus(status, text) {
    apiStatusDot.className = 'status-dot';
    apiStatusDot.classList.add(status);
    apiStatusText.textContent = text;
}

// --- Show Empty State in case of Error ---
function showEmptyStateDueToError() {
    releasesContainer.innerHTML = '';
    releasesContainer.style.display = 'none';
    emptyState.style.display = 'block';
}

// --- Toast System ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Choose appropriate SVG Icon
    let iconSvg = '';
    if (type === 'success') {
        iconSvg = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    } else if (type === 'error') {
        iconSvg = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
    } else {
        iconSvg = `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    }

    toast.innerHTML = `
        ${iconSvg}
        <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    // Fade out and remove after 4 seconds
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 4000);
}

// --- Tweet Modal Logic ---
function openComposerModal(item) {
    activeTweetItem = item;
    
    // Formulate a beautiful tweet draft
    const tag = item.type.toUpperCase();
    const date = item.date;
    
    // Crop body text so it roughly fits in the tweet, but allow them to tweak
    let summaryText = item.text;
    if (summaryText.length > 150) {
        summaryText = summaryText.substring(0, 147) + '...';
    }
    
    const draftText = `BigQuery Update: [${tag}] (${date}) 🚀\n\n"${summaryText}"\n\nRead more details:\n🔗 ${item.link}\n\n#BigQuery #GoogleCloud #DataEngineering`;
    
    tweetTextarea.value = draftText;
    tweetModal.classList.add('active');
    tweetTextarea.focus();
    
    // Position cursor at start of textarea
    tweetTextarea.setSelectionRange(0, 0);
    
    updateTweetComposerState();
}

function closeComposerModal() {
    tweetModal.classList.remove('active');
    activeTweetItem = null;
}

function updateTweetComposerState() {
    const text = tweetTextarea.value;
    const len = text.length;
    const remaining = TWITTER_CHAR_LIMIT - len;
    
    // Update text counters
    charCounter.textContent = remaining;
    tweetPreviewText.textContent = text ? text : 'Start typing to see live preview...';
    
    // Set colors & status depending on length
    if (remaining < 0) {
        charCounter.className = 'char-counter danger';
        btnSubmitTweet.disabled = true;
        btnSubmitTweet.style.opacity = 0.5;
        btnSubmitTweet.style.cursor = 'not-allowed';
    } else if (remaining <= 40) {
        charCounter.className = 'char-counter warning';
        btnSubmitTweet.disabled = false;
        btnSubmitTweet.style.opacity = 1;
        btnSubmitTweet.style.cursor = 'pointer';
    } else {
        charCounter.className = 'char-counter';
        btnSubmitTweet.disabled = false;
        btnSubmitTweet.style.opacity = 1;
        btnSubmitTweet.style.cursor = 'pointer';
    }
    
    // Progress Ring Calculations
    const percent = Math.min(100, Math.max(0, (len / TWITTER_CHAR_LIMIT) * 100));
    const offset = PROGRESS_RING_CIRCUMFERENCE - (percent / 100) * PROGRESS_RING_CIRCUMFERENCE;
    charProgress.style.strokeDashoffset = offset;
    
    // Progress Ring Color Adjustment
    if (remaining < 0) {
        charProgress.style.stroke = 'var(--color-breaking)';
    } else if (remaining <= 40) {
        charProgress.style.stroke = 'var(--color-announcement)';
    } else {
        charProgress.style.stroke = 'var(--twitter-blue)';
    }
}

function submitTweetToX() {
    const text = tweetTextarea.value.trim();
    if (!text) {
        showToast('Cannot post an empty tweet!', 'error');
        return;
    }
    
    if (text.length > TWITTER_CHAR_LIMIT) {
        showToast('Tweet exceeds character limit of 280!', 'error');
        return;
    }
    
    // Construct intent URL
    const intentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    
    // Open in new tab
    window.open(intentUrl, '_blank', 'noopener,noreferrer');
    
    showToast('Redirecting to X / Twitter composer...', 'success');
    closeComposerModal();
}
