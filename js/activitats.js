(() => {
    'use strict';

    const number = (index) => String(index + 1).padStart(2, '0');
    const url = (activity) => `activitat.html?id=${encodeURIComponent(activity.id)}`;

    async function readFile(path) {
        const response = await fetch(path, { cache: 'no-cache' });
        if (!response.ok) throw new Error(`No s'ha pogut carregar ${path}`);
        return response.text();
    }

    async function loadCatalog() {
        const activities = JSON.parse(await readFile('data/activitats.json'));
        if (!Array.isArray(activities)) throw new Error('Catàleg no vàlid');
        const ids = new Set();
        for (const activity of activities) {
            if (!/^[a-z0-9-]+$/.test(activity.id) || ids.has(activity.id) ||
                !activity.title || !activity.content) {
                throw new Error('Activitat no vàlida o duplicada');
            }
            ids.add(activity.id);
        }
        return activities;
    }

    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (text) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    function link(text, href, className) {
        const node = element('a', text, className);
        node.href = href;
        return node;
    }

    // Reusable, local line icons for activity categories.
    function activityIcon(name) {
        const paths = {
            team: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
            hardware: 'M3 4h18v13H3z M8 21h8 M12 17v4 M7 10h3l2-3 2 6 2-3h1',
            school: 'M3 21h18 M4 21V10l8-6 8 6v11 M9 21v-6h6v6 M8 11h.01 M16 11h.01 M12 4V1l5 2-5 2'
        };
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.7');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        svg.classList.add('activity-icon');
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', paths[name] || paths.team);
        svg.append(path);
        return svg;
    }

    function renderMenu(activities) {
        const menu = document.querySelector('.dropdown-links');
        activities.forEach((activity, index) => {
            const item = link(`${number(index)} · ${activity.title}`, url(activity));
            item.prepend(activityIcon(activity.icon));
            menu.append(item);
        });
    }

    function createCard(activity, index, useCardImage) {
        const card = link('', url(activity), 'feature activity-card');
        const cardImage = useCardImage && activity.cardImage;
        const source = cardImage || activity.image;
        if (source) {
            const image = element('img');
            image.src = source;
            image.alt = (cardImage ? activity.cardImageAlt : activity.imageAlt) || '';
            if (cardImage) image.classList.add('card-illustration');
            image.loading = 'lazy';
            card.append(image);
        }
        const content = element('div');
        const label = element('small', `Activitat ${number(index)}`, 'activity-label');
        label.prepend(activityIcon(activity.icon));
        content.append(
            label,
            element('h3', activity.title),
            element('p', activity.description),
            element('span', 'Llegir més →', 'arrow')
        );
        card.append(content);
        return card;
    }

    function renderCards(activities) {
        document.querySelectorAll('[data-activity-list]').forEach((list) => {
            const useCardImage = list.dataset.activityList === 'home';
            const cards = activities.map((activity, index) =>
                createCard(activity, index, useCardImage)
            );
            list.prepend(...cards);
        });
    }

    // Markdown from the repository is rendered without executable HTML.
    function renderMarkdown(markdown, target) {
        const renderer = new marked.Renderer();
        renderer.html = (html) => html.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const template = document.createElement('template');
        template.innerHTML = marked.parse(markdown, { renderer, gfm: true, headerIds: false, mangle: false });
        for (const node of template.content.querySelectorAll('*')) {
            for (const attribute of [...node.attributes]) {
                if (!['href', 'src', 'alt', 'title', 'class', 'start', 'align'].includes(attribute.name)) {
                    node.removeAttribute(attribute.name);
                }
            }
            for (const attribute of ['href', 'src']) {
                if (!node.hasAttribute(attribute)) continue;
                try {
                    const address = new URL(node.getAttribute(attribute), document.baseURI);
                    if (!['http:', 'https:'].includes(address.protocol)) node.removeAttribute(attribute);
                } catch {
                    node.removeAttribute(attribute);
                }
            }
        }
        // Match the existing article typography while keeping proper heading hierarchy.
        target.replaceChildren(template.content);
    }

    async function renderDetail(activities, id = new URLSearchParams(location.search).get('id')) {
        const article = document.querySelector('#activity-detail');
        if (!article) return;
        const content = document.querySelector('#activity-content');
        const index = activities.findIndex((activity) => activity.id === id);
        try {
            if (index < 0) throw new Error('No s’ha trobat aquesta activitat.');
            const activity = activities[index];
            const title = activity.heading || activity.title;
            const markdown = await readFile(activity.content);
            document.title = `${activity.title} · Jhoe Gabriel`;
            document.querySelector('#activity-title').textContent = title;
            const badge = document.querySelector('#activity-number');
            badge.textContent = `ACTIVITAT ${number(index)}`;
            badge.prepend(activityIcon(activity.icon));
            const image = document.querySelector('#activity-image');
            if (activity.image) {
                image.src = activity.image;
                image.alt = activity.imageAlt || '';
                document.querySelector('#activity-image-link').href = activity.image;
                document.querySelector('#activity-figure').hidden = false;
            }
            document.querySelector('#activity-caption').textContent = activity.imageCaption || '';
            renderMarkdown(markdown, content);
            article.querySelector('.article-banner').hidden = false;
            const navigation = document.querySelector('#activity-links');
            if (index > 0) navigation.prepend(link(`← ${activities[index - 1].title}`, url(activities[index - 1])));
            if (index + 1 < activities.length) {
                navigation.append(link(`${activities[index + 1].title} →`, url(activities[index + 1])));
            }
        } catch (error) {
            content.replaceChildren(element('h2', 'Activitat no disponible'), element('p', error.message));
        } finally {
            article.setAttribute('aria-busy', 'false');
        }
    }

    window.portfolioActivities = { readFile, loadCatalog, renderMenu, renderCards, renderDetail };
})();
