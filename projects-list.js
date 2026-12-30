async function renderProjects() {
    const status = document.querySelector('#project-status');

    try {
        const response = await fetch('/projects.yml');
        if (!response.ok) throw new Error('Project data request failed');

        const projects = window.jsyaml.load(await response.text(), {
            schema: window.jsyaml.JSON_SCHEMA
        });
        if (!Array.isArray(projects)) throw new Error('Expected a list of projects');

        const lists = {
            home: document.querySelector('[data-projects="home"]'),
            live: document.querySelector('[data-projects="live"]'),
            other: document.querySelector('[data-projects="other"]')
        };
        const cards = [];

        for (const project of projects) {
            if (typeof project?.title !== 'string' || !project.title.trim() ||
                typeof project.description !== 'string' || !project.description.trim()) {
                throw new Error('Every project needs a title and description');
            }

            const url = project.url ? new URL(project.url) : null;
            if (url && !['https:', 'http:'].includes(url.protocol)) {
                throw new Error('Project URLs must use HTTPS or HTTP');
            }

            const list = lists.home ? (project.home === true ? lists.home : null)
                : (url ? lists.live : lists.other);
            if (!list) continue;

            const card = document.createElement('article');
            card.className = 'project';
            const heading = document.createElement('h3');
            heading.textContent = project.title;
            const description = document.createElement('p');
            description.textContent = project.description;
            card.append(heading, description);

            if (url) {
                const link = document.createElement('a');
                link.className = 'text-link';
                link.href = url.href;
                link.textContent = 'Open ' + project.title + ' →';
                card.append(link);
            }
            cards.push({ list, card });
        }

        for (const { list, card } of cards) list.append(card);
        for (const list of Object.values(lists)) {
            if (list && !list.children.length) list.closest('section').hidden = list !== lists.home;
        }

        status.textContent = cards.length ? '' : 'No projects to show yet.';
        status.hidden = cards.length > 0;
    } catch {
        status.textContent = 'Projects could not be loaded.';
    }
}

renderProjects();
