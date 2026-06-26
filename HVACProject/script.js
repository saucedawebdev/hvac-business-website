(function () {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FORM_RECIPIENT = 'ramonsauceda931@yahoo.com';

    /* ── 1. Scroll reveal ── */
    function initScrollReveal() {
        if (prefersReducedMotion) return;

        document.documentElement.classList.add('js-ready');

        const revealSelectors = [
            '.featured-inner',
            'section .container > h2',
            'section .container > .section-subtitle',
            '.contact-layout',
            '.service-card',
            '.feature-card',
            '.process-card',
            '.service-areas-map',
            '.area-card',
        ];

        const elements = document.querySelectorAll(revealSelectors.join(', '));
        const staggerGroups = new Map();

        elements.forEach((el) => {
            el.classList.add('reveal');

            const parent = el.parentElement;
            if (
                el.matches('.service-card, .feature-card, .process-card, .area-card')
            ) {
                if (!staggerGroups.has(parent)) staggerGroups.set(parent, []);
                staggerGroups.get(parent).push(el);
            }
        });

        staggerGroups.forEach((group) => {
            group.forEach((el, index) => {
                el.style.setProperty('--reveal-delay', `${index * 100}ms`);
                el.classList.add('reveal-stagger');
            });
        });

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );

        elements.forEach((el) => observer.observe(el));
    }

    /* ── 2. Mobile navigation ── */
    function initMobileNav() {
        const toggle = document.querySelector('.nav-toggle');
        const menu = document.getElementById('nav-menu');
        if (!toggle || !menu) return;

        const backdrop = document.createElement('div');
        backdrop.className = 'nav-backdrop';
        backdrop.hidden = true;
        document.body.appendChild(backdrop);

        const closeMenu = () => {
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', 'Open menu');
            menu.classList.remove('is-open');
            backdrop.classList.remove('is-visible');
            backdrop.hidden = true;
            document.body.classList.remove('nav-open');
        };

        const openMenu = () => {
            toggle.setAttribute('aria-expanded', 'true');
            toggle.setAttribute('aria-label', 'Close menu');
            menu.classList.add('is-open');
            backdrop.hidden = false;
            requestAnimationFrame(() => backdrop.classList.add('is-visible'));
            document.body.classList.add('nav-open');
        };

        toggle.addEventListener('click', () => {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            if (isOpen) closeMenu();
            else openMenu();
        });

        backdrop.addEventListener('click', closeMenu);

        menu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                closeMenu();
                toggle.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) closeMenu();
        });
    }

    /* ── 3. Anchor scroll with offset ── */
    function getScrollOffset() {
        const header = document.querySelector('.site-header');
        return (header ? header.offsetHeight : 0) + 16;
    }

    function scrollToTarget(target) {
        const top = target.getBoundingClientRect().top + window.scrollY - getScrollOffset();
        window.scrollTo({
            top,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
        });
    }

    function initAnchorScroll() {
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (!link) return;

            const id = link.getAttribute('href');
            if (!id || id === '#') return;

            const target = document.querySelector(id);
            if (!target) return;

            e.preventDefault();
            scrollToTarget(target);
            history.pushState(null, '', id);
        });
    }

    /* ── 4. Contact form ── */
    function initContactForm() {
        const form = document.getElementById('contact-form');
        const status = document.getElementById('form-status');
        if (!form || !status) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const formData = new FormData(form);
            if (formData.get('_honey')) return;

            const submitBtn = form.querySelector('[type="submit"]');
            const defaultBtnText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
            status.hidden = true;

            try {
                const response = await fetch(`https://formsubmit.co/ajax/${FORM_RECIPIENT}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify({
                        name: formData.get('name'),
                        email: formData.get('email'),
                        phone: formData.get('phone'),
                        message: formData.get('message'),
                        _subject: 'New quote request — CoolAir Heating & Cooling',
                        _template: 'table',
                        _captcha: 'false',
                    }),
                });

                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || 'Unable to send your request.');
                }

                status.hidden = false;
                status.className = 'form-status is-success';
                status.textContent =
                    "Thanks! Your request has been received. We'll contact you within 24 hours.";
                form.reset();
            } catch {
                status.hidden = false;
                status.className = 'form-status is-error';
                status.textContent =
                    'Something went wrong. Please try again or call us at (956) 555-0123.';
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = defaultBtnText;
            }
        });
    }

    initScrollReveal();
    initMobileNav();
    initAnchorScroll();
    initContactForm();
})();
