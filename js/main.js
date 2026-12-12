(async () => {
    const root = document.documentElement;
    const activities = window.portfolioActivities;
    const themeKey = 'portfolio-theme';
    root.dataset.theme = readTheme();
    try {
        const [header, footer] = await Promise.all([
            activities.readFile('components/header.html'),
            activities.readFile('components/footer.html')
        ]);
        document.querySelector('#site-header').innerHTML = header;
        document.querySelector('#site-footer').innerHTML = footer;
        try {
            const catalog = await activities.loadCatalog();
            activities.renderMenu(catalog);
            activities.renderCards(catalog);
            await activities.renderDetail(catalog);
        } catch (error) {
            const message = document.createElement('p');
            message.className = 'load-error';
            message.textContent = 'No s’han pogut carregar les activitats. Revisa el catàleg JSON.';
            document.querySelector('#contingut').prepend(message);
            const content = document.querySelector('#activity-content');
            if (content) content.textContent = message.textContent;
        }
    } catch (error) {
        document.querySelector('#site-header').textContent =
            'No s’ha pogut carregar el menú. Obre el portfolio mitjançant un servidor HTTP.';
        return;
    }
    const themeButton = document.querySelector('#theme');
    const menuButton = document.querySelector('.menu');
    const nav = document.querySelector('#nav');
    const dropdown = nav.querySelector('details');
    const progress = document.querySelector('#progress');
    const page = document.body.dataset.page;
    const links = [...nav.querySelectorAll('a')];

    // Theme preferences
    function applyTheme(theme) {
        const isDark = theme === 'dark';
        root.dataset.theme = theme;
        themeButton.textContent = isDark ? '☀' : '☾';
        themeButton.setAttribute('aria-label', isDark ? 'Activa el mode clar' : 'Activa el mode fosc');
    }

    function readTheme() {
        try {
            return localStorage.getItem(themeKey) === 'light' ? 'light' : 'dark';
        } catch {
            return 'dark';
        }
    }

    function toggleTheme() {
        const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        try {
            localStorage.setItem(themeKey, nextTheme);
        } catch {
            // The theme still works when storage is unavailable.
        }
    }

    // Navigation
    function setMenuOpen(isOpen) {
        nav.classList.toggle('open', isOpen);
        menuButton.setAttribute('aria-expanded', String(isOpen));
        if (!isOpen) dropdown.open = false;
    }

    function closeMenu() {
        setMenuOpen(false);
    }

    function handleEscape(event) {
        if (event.key !== 'Escape') return;

        if (dropdown.open) {
            dropdown.open = false;
            dropdown.querySelector('summary').focus();
        } else if (nav.classList.contains('open')) {
            closeMenu();
            menuButton.focus();
        }
    }

    function getActiveLocation() {
        if (page === 'activitat.html') return page + location.search;
        if (page !== 'index.html') return page;

        return page + '#inici';
    }

    function updateNavigation() {
        const activeLocation = getActiveLocation();
        links.forEach((link) => {
            const isActive = link.getAttribute('href') === activeLocation;
            link.classList.toggle('active', isActive);
            if (isActive) {
                link.setAttribute('aria-current', page === 'index.html' ? 'location' : 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
        dropdown.classList.toggle('active', Boolean(dropdown.querySelector('a.active')));
    }

    function updateProgress() {
        const maxScroll = root.scrollHeight - window.innerHeight;
        const percent = maxScroll > 0 ? Math.min(100, Math.max(0, window.scrollY / maxScroll * 100)) : 0;
        progress.style.width = `${percent}%`;
    }

    function updatePage() {
        updateNavigation();
        updateProgress();
    }

    applyTheme(readTheme());
    themeButton.addEventListener('click', toggleTheme);
    menuButton.addEventListener('click', () => setMenuOpen(!nav.classList.contains('open')));
    links.forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('click', (event) => {
        if (!dropdown.contains(event.target)) dropdown.open = false;
    });
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('scroll', updatePage, { passive: true });
    window.addEventListener('resize', updatePage);
    updatePage();
})();
