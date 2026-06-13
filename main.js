// Editorial Reader - Main JavaScript File
// Handles all interactive features across the application

// Global state management
const AppState = {
    currentDocument: null,
    highlights: [],
    selectedText: '',
    selectedVoice: 'sarah',
    readingMode: 'light',
    fontSize: 16,
    lineHeight: 1.6,
    audioQueue: [],
    currentAudio: null,
    isPlaying: false
};

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadUserPreferences();
});

// Main initialization function
function initializeApp() {
    // Initialize typewriter effect on homepage
    if (document.getElementById('typed-text')) {
        initializeTypewriter();
    }
    
    // Initialize text selection for highlighting
    if (document.getElementById('reading-text')) {
        initializeTextSelection();
    }
    
    // Initialize file upload functionality
    if (document.getElementById('upload-zone')) {
        initializeFileUpload();
    }
    
    // Initialize audio features
    if (document.getElementById('conversion-text')) {
        initializeAudioFeatures();
    }
    
    // Initialize animations
    initializeAnimations();
    
    // Initialize search functionality
    initializeSearch();
}

// Typewriter effect for hero text
function initializeTypewriter() {
    const typed = new Typed('#typed-text', {
        strings: [
            'Premium Reading',
            'Smart Highlighting',
            'Audio Conversion',
            'Your Digital Library'
        ],
        typeSpeed: 80,
        backSpeed: 60,
        backDelay: 2000,
        loop: true,
        showCursor: false
    });
}

// Text selection and highlighting functionality
function initializeTextSelection() {
    const readingText = document.getElementById('reading-text');
    if (!readingText) return;
    
    let selectionTimeout;
    
    readingText.addEventListener('mouseup', function(e) {
        clearTimeout(selectionTimeout);
        selectionTimeout = setTimeout(() => {
            handleTextSelection(e);
        }, 150);
    });
    
    readingText.addEventListener('touchend', function(e) {
        clearTimeout(selectionTimeout);
        selectionTimeout = setTimeout(() => {
            handleTextSelection(e);
        }, 150);
    });
}

function handleTextSelection(event) {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    
    if (selectedText.length > 0) {
        AppState.selectedText = selectedText;
        showFloatingToolbar(event);
    } else {
        hideFloatingToolbar();
    }
}

function showFloatingToolbar(event) {
    const toolbar = document.getElementById('floating-toolbar');
    if (!toolbar) return;
    
    const rect = event.target.getBoundingClientRect();
    const toolbarRect = toolbar.getBoundingClientRect();
    
    // Position toolbar above selected text
    const top = rect.top - toolbarRect.height - 10;
    const left = rect.left + (rect.width / 2) - (toolbarRect.width / 2);
    
    toolbar.style.top = Math.max(top, 80) + 'px';
    toolbar.style.left = Math.max(left, 20) + 'px';
    toolbar.classList.add('show');
}

function hideFloatingToolbar() {
    const toolbar = document.getElementById('floating-toolbar');
    if (toolbar) {
        toolbar.classList.remove('show');
    }
}

// Highlight functionality
function setHighlightColor(color) {
    AppState.highlightColor = color;
}

function highlightText(color) {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const span = document.createElement('span');
        span.className = `highlight-${color}`;
        span.setAttribute('data-highlight', color);
        span.setAttribute('data-timestamp', Date.now());
        
        try {
            range.surroundContents(span);
            
            // Add to highlights array
            AppState.highlights.push({
                text: selection.toString(),
                color: color,
                timestamp: Date.now(),
                element: span
            });
            
            // Update highlights list
            updateHighlightsList();
            
            // Clear selection and hide toolbar
            selection.removeAllRanges();
            hideFloatingToolbar();
            
            // Show success animation
            animateHighlight(span);
            
        } catch (e) {
            console.error('Highlight failed:', e);
        }
    }
}

function animateHighlight(element) {
    anime({
        targets: element,
        scale: [1, 1.05, 1],
        duration: 300,
        easing: 'easeInOutQuad'
    });
}

function updateHighlightsList() {
    const highlightsList = document.getElementById('highlights-list');
    if (!highlightsList) return;
    
    const recentHighlights = AppState.highlights.slice(-3).reverse();
    
    highlightsList.innerHTML = recentHighlights.map(highlight => `
        <div class="p-3 bg-${highlight.color}-50 rounded border-l-4 border-${highlight.color}-300">
            <p class="text-sm text-gray-700">"${highlight.text.substring(0, 50)}${highlight.text.length > 50 ? '...' : ''}"</p>
            <span class="text-xs text-gray-500">Just now</span>
        </div>
    `).join('');
}

// Reading settings
function adjustFontSize(size) {
    AppState.fontSize = parseInt(size);
    const readingText = document.getElementById('reading-text');
    if (readingText) {
        readingText.style.fontSize = size + 'px';
    }
    saveUserPreferences();
}

function adjustLineHeight(height) {
    AppState.lineHeight = parseFloat(height);
    const readingText = document.getElementById('reading-text');
    if (readingText) {
        readingText.style.lineHeight = height;
    }
    saveUserPreferences();
}

function changeReadingMode(mode) {
    AppState.readingMode = mode;
    const body = document.body;
    
    // Remove existing mode classes
    body.classList.remove('reading-mode-sepia', 'reading-mode-dark');
    
    // Add new mode class
    if (mode === 'sepia') {
        body.classList.add('reading-mode-sepia');
    } else if (mode === 'dark') {
        body.classList.add('reading-mode-dark');
    }
    
    saveUserPreferences();
}

// File upload functionality
function initializeFileUpload() {
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');
    
    if (!uploadZone || !fileInput) return;
    
    // Drag and drop events
    uploadZone.addEventListener('dragover', handleDragOver);
    uploadZone.addEventListener('dragleave', handleDragLeave);
    uploadZone.addEventListener('drop', handleDrop);
    uploadZone.addEventListener('click', () => fileInput.click());
    
    // File input change
    fileInput.addEventListener('change', handleFileSelect);
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

function processFiles(files) {
    const supportedTypes = ['application/pdf', 'application/msword', 'text/plain', 'application/epub+zip'];
    const validFiles = files.filter(file => supportedTypes.includes(file.type) || 
                                           file.name.endsWith('.pdf') || 
                                           file.name.endsWith('.doc') || 
                                           file.name.endsWith('.txt') || 
                                           file.name.endsWith('.epub'));
    
    if (validFiles.length === 0) {
        showNotification('Please upload supported file types (PDF, DOC, TXT, EPUB)', 'error');
        return;
    }
    
    // Show processing queue
    showProcessingQueue(validFiles);
    
    // Simulate file processing
    validFiles.forEach((file, index) => {
        setTimeout(() => {
            processFile(file, index);
        }, index * 1000);
    });
}

function showProcessingQueue(files) {
    const queueSection = document.getElementById('processing-queue');
    const filesList = document.getElementById('processing-files');
    
    if (!queueSection || !filesList) return;
    
    queueSection.classList.remove('hidden');
    
    filesList.innerHTML = files.map(file => `
        <div class="flex items-center space-x-3 p-3 bg-white rounded border">
            <div class="processing-spinner w-5 h-5 border-2 border-gray-300 border-t-black rounded-full"></div>
            <div class="flex-1">
                <p class="font-medium">${file.name}</p>
                <p class="text-sm text-gray-600">Processing...</p>
            </div>
            <div class="text-sm text-gray-500">${(file.size / 1024 / 1024).toFixed(1)} MB</div>
        </div>
    `).join('');
}

function processFile(file, index) {
    // Simulate processing time
    setTimeout(() => {
        const fileItem = document.querySelector(`#processing-files > div:nth-child(${index + 1})`);
        if (fileItem) {
            fileItem.innerHTML = `
                <div class="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                    </svg>
                </div>
                <div class="flex-1">
                    <p class="font-medium">${file.name}</p>
                    <p class="text-sm text-green-600">Processing complete</p>
                </div>
                <div class="text-sm text-gray-500">Ready to read</div>
            `;
        }
    }, 2000 + (index * 500));
}

// Audio functionality
function initializeAudioFeatures() {
    const textArea = document.getElementById('conversion-text');
    if (!textArea) return;
    
    // Update statistics on text input
    textArea.addEventListener('input', updateTextStatistics);
    
    // Initialize voice selection
    initializeVoiceSelection();
}

function updateTextStatistics() {
    const textArea = document.getElementById('conversion-text');
    const wordCountEl = document.getElementById('word-count');
    const charCountEl = document.getElementById('char-count');
    const estDurationEl = document.getElementById('est-duration');
    
    if (!textArea || !wordCountEl || !charCountEl || !estDurationEl) return;
    
    const text = textArea.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = text.length;
    const duration = Math.ceil(words / 150); // Average 150 words per minute
    
    wordCountEl.textContent = words.toLocaleString();
    charCountEl.textContent = chars.toLocaleString();
    estDurationEl.textContent = `${duration}:${(duration * 60 % 60).toString().padStart(2, '0')}`;
}

function initializeVoiceSelection() {
    const voiceCards = document.querySelectorAll('.voice-card');
    voiceCards.forEach(card => {
        card.addEventListener('click', function() {
            // Remove selected class from all cards
            voiceCards.forEach(c => c.classList.remove('selected'));
            // Add selected class to clicked card
            this.classList.add('selected');
        });
    });
}

function selectVoice(voiceId) {
    AppState.selectedVoice = voiceId;
    
    // Update UI to show selected voice
    const voiceCards = document.querySelectorAll('.voice-card');
    voiceCards.forEach(card => card.classList.remove('selected'));
    
    const selectedCard = document.querySelector(`[onclick="selectVoice('${voiceId}')"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }
}

function previewVoice(voiceId) {
    // Simulate voice preview
    showNotification(`Playing preview for ${voiceId} voice...`, 'info');
    
    // Animate waveform during preview
    const sampleWaveform = document.getElementById('sample-waveform');
    if (sampleWaveform) {
        sampleWaveform.classList.add('playing');
        setTimeout(() => {
            sampleWaveform.classList.remove('playing');
        }, 3000);
    }
}

function generateAudio() {
    const textArea = document.getElementById('conversion-text');
    const text = textArea ? textArea.value.trim() : '';
    
    if (!text) {
        showNotification('Please enter text to convert', 'error');
        return;
    }
    
    const speed = document.getElementById('speed-select')?.value || '1.0';
    const quality = document.getElementById('quality-select')?.value || 'high';
    
    // Add to processing queue
    addToProcessingQueue({
        text: text,
        voice: AppState.selectedVoice,
        speed: speed,
        quality: quality,
        id: Date.now()
    });
    
    showNotification('Audio conversion started. Check the processing queue for status.', 'success');
}

function addToProcessingQueue(item) {
    AppState.audioQueue.push(item);
    
    // Simulate processing
    setTimeout(() => {
        completeAudioConversion(item.id);
    }, 5000 + Math.random() * 5000);
}

function completeAudioConversion(itemId) {
    const queueItem = AppState.audioQueue.find(item => item.id === itemId);
    if (queueItem) {
        showNotification('Audio conversion completed!', 'success');
        
        // Add to completed queue UI
        updateCompletedQueue(queueItem);
    }
}

function updateCompletedQueue(item) {
    // Update UI to show completed conversion
    const completedQueue = document.getElementById('completed-queue');
    if (completedQueue) {
        // Add new completed item to the top
        const newItem = document.createElement('div');
        newItem.className = 'queue-item completed p-4 border rounded-lg';
        newItem.innerHTML = `
            <div class="flex items-center justify-between mb-3">
                <h4 class="font-medium">Converted Text</h4>
                <span class="text-sm text-green-600">✓ Complete</span>
            </div>
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                    <button onclick="playAudio('${item.id}')" class="text-blue-600 hover:text-blue-800">
                        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M8 5v10l8-5-8-5z"></path>
                        </svg>
                    </button>
                    <span class="text-sm text-gray-600">${item.voice} • ${item.speed}x</span>
                </div>
                <div class="flex items-center space-x-2">
                    <button onclick="downloadAudio('${item.id}')" class="text-gray-600 hover:text-gray-800">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                    </button>
                    <button onclick="addToPlaylist('${item.id}')" class="text-gray-600 hover:text-gray-800">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        completedQueue.insertBefore(newItem, completedQueue.firstChild);
    }
}

// Document library functionality
function filterByCategory(category) {
    const cards = document.querySelectorAll('.document-card');
    const filterChips = document.querySelectorAll('.filter-chip');
    
    // Update active filter chip
    filterChips.forEach(chip => chip.classList.remove('active'));
    event.target.classList.add('active');
    
    // Filter cards
    cards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
            anime({
                targets: card,
                opacity: [0, 1],
                translateY: [20, 0],
                duration: 300,
                easing: 'easeOutQuad'
            });
        } else {
            anime({
                targets: card,
                opacity: 0,
                translateY: -20,
                duration: 200,
                easing: 'easeInQuad',
                complete: () => {
                    card.style.display = 'none';
                }
            });
        }
    });
}

function sortDocuments(sortBy) {
    const grid = document.getElementById('document-grid');
    const cards = Array.from(grid.children);
    
    cards.sort((a, b) => {
        switch (sortBy) {
            case 'title':
                return a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent);
            case 'author':
                return a.querySelector('.text-gray-500').textContent.localeCompare(b.querySelector('.text-gray-500').textContent);
            case 'read':
                const aProgress = parseInt(a.querySelector('.bg-black').style.width);
                const bProgress = parseInt(b.querySelector('.bg-black').style.width);
                return bProgress - aProgress;
            default:
                return 0; // recent - keep original order
        }
    });
    
    // Animate reordering
    anime({
        targets: cards,
        opacity: 0,
        duration: 200,
        complete: () => {
            cards.forEach(card => grid.appendChild(card));
            anime({
                targets: cards,
                opacity: 1,
                duration: 300
            });
        }
    });
}

// Search functionality
function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase();
        searchDocuments(query);
    });
}

function searchDocuments(query) {
    const cards = document.querySelectorAll('.document-card');
    
    cards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const description = card.querySelector('p').textContent.toLowerCase();
        const author = card.querySelector('.text-gray-500').textContent.toLowerCase();
        
        if (title.includes(query) || description.includes(query) || author.includes(query)) {
            card.style.display = 'block';
            // Highlight matching text
            highlightSearchTerm(card, query);
        } else {
            card.style.display = 'none';
        }
    });
}

function highlightSearchTerm(card, term) {
    if (!term) return;
    
    const titleEl = card.querySelector('h3');
    const descEl = card.querySelector('p');
    
    [titleEl, descEl].forEach(el => {
        if (el && el.textContent.toLowerCase().includes(term)) {
            const regex = new RegExp(`(${term})`, 'gi');
            el.innerHTML = el.textContent.replace(regex, '<span class="search-highlight">$1</span>');
        }
    });
}

// Animation functions
function initializeAnimations() {
    // Animate elements on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateElement(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.document-card, .voice-card, .queue-item').forEach(el => {
        observer.observe(el);
    });
}

function animateElement(element) {
    anime({
        targets: element,
        opacity: [0, 1],
        translateY: [30, 0],
        duration: 600,
        easing: 'easeOutQuad',
        delay: Math.random() * 200
    });
}

// Utility functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-24 right-6 z-50 p-4 rounded-lg shadow-lg max-w-sm ${
        type === 'success' ? 'bg-green-500 text-white' :
        type === 'error' ? 'bg-red-500 text-white' :
        'bg-blue-500 text-white'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    anime({
        targets: notification,
        translateX: [300, 0],
        opacity: [0, 1],
        duration: 300,
        easing: 'easeOutQuad'
    });
    
    // Remove after delay
    setTimeout(() => {
        anime({
            targets: notification,
            translateX: 300,
            opacity: 0,
            duration: 300,
            easing: 'easeInQuad',
            complete: () => {
                document.body.removeChild(notification);
            }
        });
    }, 3000);
}

// User preferences
function saveUserPreferences() {
    localStorage.setItem('editorialReaderPrefs', JSON.stringify({
        fontSize: AppState.fontSize,
        lineHeight: AppState.lineHeight,
        readingMode: AppState.readingMode,
        selectedVoice: AppState.selectedVoice,
        highlights: AppState.highlights
    }));
}

function loadUserPreferences() {
    const saved = localStorage.getItem('editorialReaderPrefs');
    if (saved) {
        const prefs = JSON.parse(saved);
        
        // Apply saved preferences
        if (prefs.fontSize) adjustFontSize(prefs.fontSize);
        if (prefs.lineHeight) adjustLineHeight(prefs.lineHeight);
        if (prefs.readingMode) changeReadingMode(prefs.readingMode);
        if (prefs.selectedVoice) selectVoice(prefs.selectedVoice);
        if (prefs.highlights) AppState.highlights = prefs.highlights;
    }
}

// Event listeners setup
function setupEventListeners() {
    // Close floating toolbar when clicking elsewhere
    document.addEventListener('click', function(e) {
        const toolbar = document.getElementById('floating-toolbar');
        const readingText = document.getElementById('reading-text');
        
        if (toolbar && !toolbar.contains(e.target) && !readingText?.contains(e.target)) {
            hideFloatingToolbar();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + K for search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.focus();
        }
        
        // Escape to close toolbar
        if (e.key === 'Escape') {
            hideFloatingToolbar();
        }
    });
    
    // Handle window resize
    window.addEventListener('resize', function() {
        hideFloatingToolbar();
    });
}

// Document actions
function openDocument() {
    showNotification('Opening document in reader...', 'info');
    // In a real app, this would navigate to the reading interface
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

function readDocument(id) {
    showNotification('Opening document...', 'info');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

function showDocumentOptions(id) {
    showNotification('Document options coming soon!', 'info');
}

function showReadingStats() {
    showNotification('Reading statistics updated!', 'success');
}

function toggleBookmarks() {
    showNotification('Bookmarks feature coming soon!', 'info');
}

function exportHighlights() {
    showNotification('Highlights exported to clipboard!', 'success');
}

function addToAudioQueue() {
    showNotification('Added to audio conversion queue!', 'success');
}

function loadMoreDocuments() {
    showNotification('Loading more documents...', 'info');
}

function startNewConversion() {
    const textArea = document.getElementById('conversion-text');
    if (textArea) {
        textArea.focus();
        showNotification('Ready to convert new text!', 'info');
    }
}

function showVoiceSettings() {
    showNotification('Voice settings panel opened!', 'info');
}

function playAudio(id) {
    showNotification('Playing audio...', 'info');
    
    // Simulate audio playback with waveform animation
    const waveforms = document.querySelectorAll('.waveform');
    waveforms.forEach(waveform => {
        waveform.classList.add('playing');
        setTimeout(() => {
            waveform.classList.remove('playing');
        }, 3000);
    });
}

function downloadAudio(id) {
    showNotification('Download started!', 'success');
}

function addToPlaylist(id) {
    showNotification('Added to playlist!', 'success');
}

function createPlaylist() {
    showNotification('Playlist creation coming soon!', 'info');
}

function sortAudio(sortBy) {
    showNotification(`Sorted by ${sortBy}`, 'info');
}

function loadDocumentText(documentId) {
    const textArea = document.getElementById('conversion-text');
    if (!textArea) return;
    
    const sampleTexts = {
        'future-of-reading': `In an era where digital consumption has become the norm, the art of reading has undergone a profound transformation. The traditional boundaries between print and digital media have blurred, creating new opportunities for immersive reading experiences that combine the tactile pleasure of books with the convenience of technology.`,
        'typography-guide': `Modern reading applications have rediscovered the importance of exceptional typography. The careful selection of typefaces, the precise adjustment of line heights, and the generous use of whitespace create an environment that feels more like reading a beautifully designed book than staring at a screen.`,
        'design-principles': `Minimalist design is not about removing elements arbitrarily, but about finding the perfect balance between functionality and aesthetics. Every element should serve a purpose, every space should enhance readability, and every decision should contribute to a more intuitive user experience.`,
        'reading-analytics': `Our analysis of reading patterns reveals that users spend an average of 47 minutes per session, with peak engagement occurring during morning hours. The data suggests that personalized typography settings can increase reading speed by up to 25% while maintaining comprehension levels.`
    };
    
    textArea.value = sampleTexts[documentId] || '';
    updateTextStatistics();
}

// Initialize everything when the script loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}