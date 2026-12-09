/* =========================================================
   PORTFOLIO INTERACTIONS
   Theme preference, accessible mobile navigation and reveals.
========================================================= */
(() => {
    const root = document.documentElement;
    const toggle = document.getElementById('toggle');
    const nav = document.getElementById('nav');
    const overlay = document.getElementById('overlay');
    const themeToggle = document.getElementById('themeToggle');
    const links = [...document.querySelectorAll('#nav a')];
    const mobileQuery = window.matchMedia('(max-width: 768px)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setTheme(theme, persist = false) {
        root.dataset.theme = theme;
        if (themeToggle) {
            const dark = theme === 'dark';
            themeToggle.innerHTML = dark
                ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
                : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
            themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
            themeToggle.setAttribute('title', dark ? 'Switch to light mode' : 'Switch to dark mode');
        }
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#080d18' : '#f4f7fb');
        if (persist) {
            try { localStorage.setItem('portfolio-theme', theme); } catch (_) { /* Storage may be disabled. */ }
        }
    }

    let initialTheme = 'dark';
    try {
        const saved = localStorage.getItem('portfolio-theme');
        initialTheme = saved || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    } catch (_) { /* Keep the polished dark default. */ }
    setTheme(initialTheme);

    themeToggle?.addEventListener('click', () => {
        setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
    });

    function openMenu() {
        nav?.classList.add('active');
        overlay?.classList.add('active');
        document.body.classList.add('menu-open');
        toggle?.setAttribute('aria-expanded', 'true');
        toggle?.setAttribute('aria-label', 'Close navigation');
        if (toggle) toggle.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
    }
    function closeMenu() {
        nav?.classList.remove('active');
        overlay?.classList.remove('active');
        document.body.classList.remove('menu-open');
        toggle?.setAttribute('aria-expanded', 'false');
        toggle?.setAttribute('aria-label', 'Open navigation');
        if (toggle) toggle.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    }
    toggle?.addEventListener('click', () => nav?.classList.contains('active') ? closeMenu() : openMenu());
    overlay?.addEventListener('click', closeMenu);
    links.forEach(link => link.addEventListener('click', () => {
        links.forEach(item => item.classList.remove('active'));
        link.classList.add('active');
        if (mobileQuery.matches) closeMenu();
    }));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
    mobileQuery.addEventListener('change', event => { if (!event.matches) closeMenu(); });

    // Update active navigation item while scrolling.
    const sections = document.querySelectorAll('main section[id]');
    if ('IntersectionObserver' in window) {
        const sectionObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const activeHref = `#${entry.target.id}`;
                links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === activeHref));
            });
        }, { rootMargin: '-35% 0px -55% 0px' });
        sections.forEach(section => sectionObserver.observe(section));
    }

    // Subtle entrance animations; content remains visible if motion is reduced.
    if (!reduceMotion && 'IntersectionObserver' in window) {
        const revealTargets = document.querySelectorAll(
            'main section > *, .skill-card, .project-card, .info-box, .contact-info, .contact-form'
        );
        revealTargets.forEach((element, index) => {
            element.classList.add('js-reveal');
            if (element.matches('.skill-card, .project-card')) element.dataset.delay = String(index % 4);
        });
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
        revealTargets.forEach(element => revealObserver.observe(element));
    }
})();
