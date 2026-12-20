// Termide Landing Page - Main JavaScript

document.addEventListener('DOMContentLoaded', () => {
    initColorScheme();
    initHeroPrompt();
    initHeroCarousel();
    initCopyButtons();
    initLightbox();
    initSmoothScroll();
    initScrollAnimations();
    initActiveSection();
    initInstallTabs();
    initThemeFilters();
});

// Light/dark switcher in the menubar. The choice lives in localStorage; the inline script in
// Base.astro's <head> applies it before the first paint.
function initColorScheme() {
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    const root = document.documentElement;
    button.setAttribute('aria-checked', String(root.dataset.theme === 'light'));
    button.addEventListener('click', () => {
        const light = root.dataset.theme !== 'light';
        if (light) root.dataset.theme = 'light';
        else delete root.dataset.theme;
        button.setAttribute('aria-checked', String(light));
        try { localStorage.setItem('color-scheme', light ? 'light' : 'dark'); } catch (e) {}
    });
}

// Hero prompt: `$` waits a beat, the name is typed like a command, then entered: the cursor goes.
// The page renders the word empty (see Landing.astro); with reduced motion it stays as rendered.
function initHeroPrompt() {
    const header = document.querySelector('.hero-header');
    const typed = header && header.querySelector('.hero-prompt-typed');
    if (!typed) return;
    const word = typed.dataset.word;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typed.textContent === word) {
        typed.textContent = word;
        header.classList.add('typed');
        return;
    }
    let i = 0;
    function step() {
        typed.textContent = word.slice(0, ++i);
        if (i < word.length) setTimeout(step, 80 + Math.random() * 110);
        else setTimeout(() => header.classList.add('typed'), 700);
    }
    setTimeout(step, 600);
}

// Hero Carousel with Typewriter Effect
function initHeroCarousel() {
    const typewriterEl = document.querySelector('.typewriter');
    const cursorEl = document.querySelector('.cursor');
    const screenshotsContainer = document.querySelector('.hero-screenshots');

    if (!typewriterEl || !screenshotsContainer) return;

    // Get slides data from HTML data attribute or use defaults
    const slidesData = window.heroSlides || [
        { text: "The terminal-native IDE for hackers", image: "termide.jpg" }
    ];

    const screenshots = screenshotsContainer.querySelectorAll('.screenshot, .screenshot-placeholder');

    let currentSlide = 0;
    let isTyping = false;

    const TYPING_SPEED = 50;      // ms per character
    const ERASING_SPEED = 30;     // ms per character
    const PAUSE_AFTER_TYPE = 5000; // 5 seconds pause
    const PAUSE_AFTER_ERASE = 500; // brief pause before next slide

    // Typewriter effect - type text
    function typeText(text, callback) {
        isTyping = true;
        let i = 0;
        typewriterEl.textContent = '';

        function type() {
            if (i < text.length) {
                typewriterEl.textContent += text.charAt(i);
                i++;
                setTimeout(type, TYPING_SPEED);
            } else {
                isTyping = false;
                if (callback) callback();
            }
        }
        type();
    }

    // Typewriter effect - erase text
    function eraseText(callback) {
        isTyping = true;
        let text = typewriterEl.textContent;

        function erase() {
            if (text.length > 0) {
                text = text.slice(0, -1);
                typewriterEl.textContent = text;
                setTimeout(erase, ERASING_SPEED);
            } else {
                isTyping = false;
                if (callback) callback();
            }
        }
        erase();
    }

    // Slides after the first come without a src (data-src): load one when it is about to show,
    // so the page loads the first slide alone and the rest one at a time.
    function loadSlide(index) {
        const el = screenshots[index];
        if (!el || !el.dataset.src) return;
        if (el.dataset.poster) el.poster = el.dataset.poster;
        el.src = el.dataset.src;
        delete el.dataset.src;
        if (el.tagName === 'VIDEO') el.preload = 'auto';
    }

    // Switch screenshot; a recording plays from the start while it shows
    function showScreenshot(index) {
        loadSlide(index);
        screenshots.forEach((s, i) => {
            s.classList.toggle('active', i === index);
            if (s.tagName !== 'VIDEO') return;
            if (i === index) {
                s.currentTime = 0;
                s.play().catch(() => {});
            } else {
                s.pause();
            }
        });
        // Fetch the next slide while this one shows (it stays up for several seconds)
        const preloadNext = () => loadSlide((index + 1) % screenshots.length);
        const current = screenshots[index];
        if (current.tagName === 'IMG' && !current.complete) current.addEventListener('load', preloadNext, { once: true });
        else preloadNext();
    }

    // Main carousel loop
    function nextSlide() {
        currentSlide = (currentSlide + 1) % slidesData.length;
        showScreenshot(currentSlide);

        setTimeout(() => {
            typeText(slidesData[currentSlide].text, () => {
                setTimeout(() => {
                    eraseText(() => {
                        setTimeout(nextSlide, PAUSE_AFTER_ERASE);
                    });
                }, PAUSE_AFTER_TYPE);
            });
        }, PAUSE_AFTER_ERASE);
    }

    // Initialize - show first slide
    showScreenshot(0);
    typeText(slidesData[0].text, () => {
        if (slidesData.length > 1) {
            setTimeout(() => {
                eraseText(() => {
                    setTimeout(nextSlide, PAUSE_AFTER_ERASE);
                });
            }, PAUSE_AFTER_TYPE);
        }
    });
}

// Copy to Clipboard
function initCopyButtons() {
    const copyButtons = document.querySelectorAll('.copy-btn');

    copyButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const textToCopy = btn.dataset.copy;

            try {
                await navigator.clipboard.writeText(textToCopy);
                showCopyFeedback(btn);
            } catch (err) {
                // Fallback for older browsers
                fallbackCopy(textToCopy);
                showCopyFeedback(btn);
            }
        });
    });
}

function showCopyFeedback(btn) {
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="copy-icon" style="color: var(--primary);">[ok]</span>';
    btn.classList.add('copied');

    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.remove('copied');
    }, 1500);
}

function fallbackCopy(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
}

// Lightbox for Screenshots
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = lightbox.querySelector('.lightbox-image');
    const lightboxVideo = lightbox.querySelector('.lightbox-video');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const galleryItems = document.querySelectorAll('.gallery-frame:not(.placeholder .gallery-frame)');

    galleryItems.forEach(item => {
        const img = item.querySelector('img');
        if (img) {
            item.addEventListener('click', () => openLightbox(img));
        }
    });

    // The hero carousel and the agent recording open at full size too
    const heroFrame = document.querySelector('.hero-screenshots');
    if (heroFrame) {
        heroFrame.addEventListener('click', () => {
            const img = heroFrame.querySelector('.screenshot.active');
            if (img) openLightbox(img);
        });
    }
    // Screenshots in blog posts (`data-lightbox` on their frame)
    document.querySelectorAll('.agent-shot img, .agent-shot video, [data-lightbox] img').forEach(img => {
        img.addEventListener('click', () => openLightbox(img));
    });

    // The agent recording: fetched when it comes near the screen, played only while in view
    const agentVideo = document.querySelector('.agent-shot video[data-src]');
    if (agentVideo) {
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) { agentVideo.pause(); return; }
                if (agentVideo.dataset.src) {
                    agentVideo.src = agentVideo.dataset.src;
                    delete agentVideo.dataset.src;
                    if (still) agentVideo.controls = true;
                }
                if (!still) agentVideo.play().catch(() => {});
            });
        }, { rootMargin: '300px 0px' });
        io.observe(agentVideo);
    }

    function openLightbox(el) {
        const src = el.currentSrc || el.src || el.dataset.src;
        if (!src) return;
        const isVideo = el.tagName === 'VIDEO';
        lightboxImg.hidden = isVideo;
        lightboxVideo.hidden = !isVideo;
        if (isVideo) {
            lightboxVideo.src = src;
            lightboxVideo.setAttribute('aria-label', el.getAttribute('aria-label') || '');
            lightboxVideo.play().catch(() => {});
        } else {
            lightboxImg.src = src;
            lightboxImg.alt = el.alt;
        }
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    lightboxClose.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
        lightboxVideo.pause();
        setTimeout(() => {
            lightboxImg.src = '';
            lightboxVideo.removeAttribute('src');
            lightboxVideo.load();
        }, 300);
    }
}

// Smooth Scroll for Anchor Links
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe feature cards
    document.querySelectorAll('.feature-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `opacity 0.5s ease ${(index % 6) * 0.08}s, transform 0.5s ease ${(index % 6) * 0.08}s`;
        observer.observe(card);
    });

    // Observe gallery items
    document.querySelectorAll('.gallery-item').forEach((item, index) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        item.style.transition = `opacity 0.5s ease ${(index % 6) * 0.08}s, transform 0.5s ease ${(index % 6) * 0.08}s`;
        observer.observe(item);
    });

    // Observe the two-homes and agent items
    document.querySelectorAll('.home-item, .agent-item').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `opacity 0.5s ease ${(index % 6) * 0.08}s, transform 0.5s ease ${(index % 6) * 0.08}s`;
        observer.observe(card);
    });

    // Observe install cards
    document.querySelectorAll('.install-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;
        observer.observe(card);
    });
}

// Add animate-in styles
document.head.insertAdjacentHTML('beforeend', `
    <style>
        .animate-in {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    </style>
`);

// Glitch effect on scroll for section titles
const glitchTitles = document.querySelectorAll('.section-title');
let glitchTimeout;

window.addEventListener('scroll', () => {
    clearTimeout(glitchTimeout);
    glitchTimeout = setTimeout(() => {
        glitchTitles.forEach(title => {
            const rect = title.getBoundingClientRect();
            const isVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;

            if (isVisible) {
                title.classList.add('glitch-active');
                setTimeout(() => {
                    title.classList.remove('glitch-active');
                }, 200);
            }
        });
    }, 100);
});

// Random glitch effect style
document.head.insertAdjacentHTML('beforeend', `
    <style>
        .glitch-active {
            animation: glitch 0.2s infinite;
            text-shadow: -2px 0 var(--secondary), 2px 0 var(--tertiary);
        }
    </style>
`);

// Active Section Highlighting
function initActiveSection() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.menubar-nav a');

    if (!sections.length || !navLinks.length) return;

    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
}

// Install tabs
function initInstallTabs() {
    const tabs = document.querySelectorAll('.install-tab');
    const panels = document.querySelectorAll('.install-panel');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => {
                t.classList.toggle('active', t === tab);
                t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
            });
            panels.forEach(p => p.classList.toggle('active', p.dataset.panel === tab.dataset.tab));
        });
    });
}

// Theme gallery: a few themes first, the rest on request or through a filter
function initThemeFilters() {
    const gallery = document.querySelector('.gallery');
    const showAll = document.querySelector('[data-show-all]');
    const buttons = document.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll('.gallery-item[data-group]');
    if (!gallery) return;

    if (showAll) {
        gallery.classList.add('collapsed');
        showAll.addEventListener('click', () => {
            gallery.classList.remove('collapsed');
            showAll.parentElement.remove();
        });
    }

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.toggle('active', b === btn));
            const group = btn.dataset.filter;
            if (group !== 'all') {
                gallery.classList.remove('collapsed');
                if (showAll && showAll.isConnected) showAll.parentElement.remove();
            }
            items.forEach(item => {
                item.hidden = group !== 'all' && item.dataset.group !== group;
            });
        });
    });
}

// Console Easter Egg
console.log('%c Termide ', 'background: #40ff40; color: #0a0a0f; font-size: 24px; font-weight: bold; font-family: monospace;');
console.log('%c All-in-one terminal workspace for desktops and servers ', 'color: #40ff40; font-size: 14px; font-family: monospace;');
console.log('%c https://github.com/termide/termide ', 'color: #888; font-size: 12px; font-family: monospace;');
