import { createMedia, createFigure } from './media.js';
import { createCredit } from './renderProjects.js';

function createElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.classList.add(className);
    if (text !== undefined) el.textContent = text;
    return el;
}

function createSection({ id, mark, label }) {
    const section = createElement('section', 'case__section');
    if (id) section.id = id;

    if (label) {
        const heading = createElement('div', 'case__heading');
        const ornament = createElement('p', 'case__mark', mark);
        ornament.setAttribute('aria-hidden', 'true');
        heading.appendChild(ornament);
        heading.appendChild(createElement('h2', 'label', label));
        section.appendChild(heading);
    }
    return section;
}

const blocks = {
    text(block) {
        const section = createSection(block);
        const text = createElement('div', 'case__text');
        block.paragraphs.forEach((paragraph) => {
            const p = createElement('p');
            p.innerHTML = paragraph; // aceita <em> e <a>
            text.appendChild(p);
        });
        section.appendChild(text);
        return section;
    },

    // sumário gerado a partir dos blocos que têm id
    contents(block, all) {
        const section = createSection(block);
        const list = createElement('ol', 'case__contents');
        all.filter(({ id }) => id).forEach(({ id, label }, i) => {
            const item = createElement('li');
            const link = createElement('a', null, `${String(i + 1).padStart(2, '0')}. ${label}`);
            link.href = `#${id}`;
            item.appendChild(link);
            list.appendChild(item);
        });
        section.appendChild(list);
        return section;
    },

    figure(block) {
        const figure = createFigure(block);
        figure.classList.add('case__figure');
        return figure;
    },

    gallery(block) {
        const gallery = createElement('div', 'case__gallery');
        block.rows.forEach((items) => {
            const row = createElement('div', 'case__gallery__row');
            items.forEach(item => row.appendChild(createFigure(item)));
            gallery.appendChild(row);
        });
        return gallery;
    },

    colophon(block) {
        const section = createSection(block);
        section.classList.add('case__section--colophon');
        const grid = createElement('div', 'colophon');
        block.groups.forEach(({ title, credits }) => {
            const group = createElement('div', 'colophon__group');
            group.appendChild(createElement('h3', 'label', title));
            credits.forEach(({ role, names }) => group.appendChild(createCredit(role, names)));
            grid.appendChild(group);
        });
        section.appendChild(grid);
        return section;
    }
};

export function renderCase(data, container) {
    const hero = createElement('div', 'case__hero');
    const media = createMedia(data.hero.src, data.hero.alt);
    media.loading = 'eager';
    // parte da imagem que fica visível quando ela é cortada (object-position)
    if (data.hero.position) media.style.objectPosition = data.hero.position;
    hero.appendChild(media);
    hero.appendChild(createElement('h1', 'case__title', data.title));
    container.appendChild(hero);

    const body = createElement('article', 'case__body');
    data.blocks.forEach(block => body.appendChild(blocks[block.type](block, data.blocks)));
    container.appendChild(body);
}
