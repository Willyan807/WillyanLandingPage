/* ═══════════════════════════════════════════════════════════
   V2 — GSAP + Lenis + Custom Cursor + 3D Tilt + Magnetic
   ═══════════════════════════════════════════════════════════ */

(function () {

    /* ── PRELOADER ────────────────────────────────────────── */
    const preloader = document.getElementById('preloader');
    const preloaderFill = preloader.querySelector('.preloader__fill');
    let progress = 0;
    const preloaderInterval = setInterval(() => {
        progress += Math.random() * 18 + 5;
        if (progress >= 100) {
            progress = 100;
            preloaderFill.style.width = '100%';
            clearInterval(preloaderInterval);
            setTimeout(() => {
                preloader.style.opacity = '0';
                preloader.style.pointerEvents = 'none';
                setTimeout(() => {
                    preloader.style.display = 'none';
                    initAnimations();
                }, 500);
            }, 300);
        } else {
            preloaderFill.style.width = progress + '%';
        }
    }, 120);

    /* ── LENIS SMOOTH SCROLL ─────────────────────────────── */
    let lenis;

    function initLenis() {
        if (typeof Lenis === 'undefined') return;
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            smoothWheel: true,
        });
        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        // Connect Lenis with GSAP ScrollTrigger
        if (typeof gsap !== 'undefined' && gsap.ticker) {
            lenis.on('scroll', () => {
                if (typeof ScrollTrigger !== 'undefined') {
                    ScrollTrigger.update();
                }
            });
            gsap.ticker.add((time) => { lenis.raf(time * 1000); });
            gsap.ticker.lagSmoothing(0);
        }
    }

    /* ── CUSTOM CURSOR ───────────────────────────────────── */
    const cursor = document.getElementById('cursor');
    if (cursor && window.matchMedia('(hover: hover)').matches) {
        const dot = cursor.querySelector('.cursor__dot');
        const ring = cursor.querySelector('.cursor__ring');
        let mx = 0, my = 0, cx = 0, cy = 0;

        document.addEventListener('mousemove', (e) => {
            mx = e.clientX; my = e.clientY;
            dot.style.left = mx + 'px';
            dot.style.top = my + 'px';
        });

        function animateCursor() {
            cx += (mx - cx) * 0.12;
            cy += (my - cy) * 0.12;
            ring.style.left = cx + 'px';
            ring.style.top = cy + 'px';
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Cursor states
        document.querySelectorAll('[data-cursor]').forEach(el => {
            const type = el.getAttribute('data-cursor');
            el.addEventListener('mouseenter', () => cursor.classList.add('cursor--' + type));
            el.addEventListener('mouseleave', () => cursor.classList.remove('cursor--' + type));
        });

        // Hide cursor on leave
        document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
        document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });
    }

    /* ── MAGNETIC BUTTONS ────────────────────────────────── */
    document.querySelectorAll('[data-magnetic]').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });

    /* ── 3D TILT CARDS ───────────────────────────────────── */
    document.querySelectorAll('[data-tilt]').forEach(card => {
        const isMockup = !!card.closest('.hero__mockup');
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            const strength = isMockup ? 12 : 8;
            card.style.transform = `perspective(800px) rotateX(${-y * strength}deg) rotateY(${x * strength}deg) scale3d(1.02,1.02,1.02)`;
            if (isMockup) card.style.animationPlayState = 'paused';
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            if (isMockup) card.style.animationPlayState = '';
        });
    });

    /* ── HEADER SCROLL ───────────────────────────────────── */
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('header--solid', window.scrollY > 60);
    }, { passive: true });

    /* ── MOBILE MENU ─────────────────────────────────────── */
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    let menuOpen = false;

    function toggleMenu() {
        menuOpen = !menuOpen;
        menuToggle.classList.toggle('header__hamburger--open', menuOpen);
        mobileMenu.classList.toggle('mobile-menu--open', menuOpen);
        mobileMenu.setAttribute('aria-hidden', !menuOpen);
        menuToggle.setAttribute('aria-expanded', menuOpen);
        document.body.style.overflow = menuOpen ? 'hidden' : '';
    }
    menuToggle.addEventListener('click', toggleMenu);

    mobileMenu.querySelectorAll('.mobile-menu__link, .btn').forEach(link => {
        link.addEventListener('click', () => { if (menuOpen) toggleMenu(); });
    });

    /* ── SMOOTH SCROLL ANCHORS ───────────────────────────── */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const yOffset = -80;
            const y = target.getBoundingClientRect().top + window.scrollY + yOffset;
            if (lenis) {
                lenis.scrollTo(y, { duration: 1.2 });
            } else {
                window.scrollTo({ top: y, behavior: 'smooth' });
            }
        });
    });

    /* ── GSAP ANIMATIONS ─────────────────────────────────── */
    function initAnimations() {
        if (typeof gsap === 'undefined') {
            // Fallback: simple reveal without GSAP
            fallbackReveal();
            return;
        }

        gsap.registerPlugin(ScrollTrigger);
        initLenis();

        // Hero entrance sequence
        const heroTl = gsap.timeline({ delay: 0.2 });
        heroTl
            .to('.hero__tag', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
            .to('.hero__line', {
                opacity: 1, y: 0, duration: 0.8, ease: 'power4.out', stagger: 0.12
            }, '-=0.3')
            .to('.hero__sub', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.4')
            .to('.hero__ctas', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
            .to('.hero__scroll', { opacity: 1, duration: 0.5 }, '-=0.2');

        // Mockup entrance
        const mockup = document.querySelector('.hero__mockup');
        if (mockup && getComputedStyle(mockup).display !== 'none') {
            gsap.from('.mockup__browser', {
                opacity: 0,
                x: 80,
                rotateY: -20,
                duration: 1.2,
                ease: 'power3.out',
                delay: 0.8
            });
            gsap.from('.mockup__phone', {
                opacity: 0,
                y: 50,
                x: -30,
                duration: 0.9,
                ease: 'power3.out',
                delay: 1.3
            });
        }

        // Scroll-triggered reveals
        document.querySelectorAll('[data-reveal]').forEach(el => {
            gsap.from(el, {
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%',
                    once: true
                },
                opacity: 0,
                y: 40,
                duration: 0.7,
                ease: 'power3.out'
            });
        });

        // Parallax orbs
        gsap.to('.hero__orb--1', {
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
            y: -120, ease: 'none'
        });
        gsap.to('.hero__orb--2', {
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
            y: -80, ease: 'none'
        });

        // Marquee speed on scroll
        document.querySelectorAll('.marquee__track').forEach(track => {
            gsap.to(track, {
                scrollTrigger: { trigger: track, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
                x: -100, ease: 'none'
            });
        });

        // Active nav link tracking
        document.querySelectorAll('section[id]').forEach(section => {
            ScrollTrigger.create({
                trigger: section,
                start: 'top 50%',
                end: 'bottom 50%',
                onToggle: ({ isActive }) => {
                    if (isActive) {
                        const id = section.getAttribute('id');
                        document.querySelectorAll('.nav__link').forEach(link => {
                            link.classList.toggle('nav__link--active', link.getAttribute('href') === '#' + id);
                        });
                    }
                }
            });
        });
    }

    /* ── COUNTER ANIMATION ───────────────────────────────── */
    function animateCounter(el) {
        const target = parseInt(el.getAttribute('data-count'), 10);
        const duration = 2200;
        const start = performance.now();

        function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            el.textContent = Math.round(easeOutExpo(progress) * target);
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    // Counter observers
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

    /* ── FALLBACK REVEAL (no GSAP) ───────────────────────── */
    function fallbackReveal() {
        // Show hero immediately
        document.querySelectorAll('.hero__tag,.hero__line,.hero__sub,.hero__ctas,.hero__scroll').forEach(el => {
            el.style.opacity = '1';
            el.style.transform = 'none';
        });

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    entry.target.style.transition = 'opacity 0.6s cubic-bezier(.16,1,.3,1), transform 0.6s cubic-bezier(.16,1,.3,1)';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('[data-reveal]').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            observer.observe(el);
        });
    }

})();
