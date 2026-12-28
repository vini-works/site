import { createMedia, createFigure } from './media.js';
import { createCredit, linkOwnName } from './renderProjects.js';

function createElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.classList.add(className);
    if (text !== undefined) el.textContent = text;
    return el;
}

// o número de cada seção com id, o mesmo no sumário e na abertura dela
function sectionNumber(id, all) {
    return String(all.filter(block => block.id).findIndex(block => block.id === id) + 1).padStart(2, '0');
}

function createSection({ id, label }, all) {
    const section = createElement('section', 'case__section');
    if (id) section.id = id;

    if (label) {
        const heading = createElement('div', 'case__heading');
        if (id) {
            const number = createElement('span', 'label', sectionNumber(id, all));
            number.setAttribute('aria-hidden', 'true');
            heading.appendChild(number);
        }
        heading.appendChild(createElement('h2', 'label', label));
        section.appendChild(heading);
    }
    return section;
}

const blocks = {
    text(block, all) {
        const section = createSection(block, all);
        const text = createElement('div', 'case__text');
        block.paragraphs.forEach((paragraph) => {
            const p = createElement('p');
            p.innerHTML = linkOwnName(paragraph); // aceita <em> e <a>
            text.appendChild(p);
        });
        section.appendChild(text);
        return section;
    },

    // números do projeto: valor, unidade (opcional) e o que ele mede
    stats(block, all) {
        const section = createSection(block, all);
        const list = createElement('ul', 'case__stats');
        block.items.forEach(({ value, unit, text }) => {
            const item = createElement('li');
            const number = createElement('p', 'case__stats__value', value);
            if (unit) number.appendChild(createElement('sup', null, unit));
            item.append(number, createElement('p', null, text));
            list.appendChild(item);
        });
        section.appendChild(list);
        return section;
    },

    // sumário gerado a partir dos blocos que têm id
    contents(block, all) {
        const section = createSection(block, all);
        section.classList.add('case__section--contents');
        const list = createElement('ol', 'case__contents');
        all.filter(({ id }) => id).forEach(({ id, label }) => {
            const item = createElement('li');
            const number = createElement('span', 'label', sectionNumber(id, all));
            number.setAttribute('aria-hidden', 'true');
            const link = createElement('a', null, label);
            link.href = `#${id}`;
            item.append(number, link);
            // o espaço deixa a linha quebrar entre um item e outro
            list.append(item, ' ');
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
            items.forEach(item => {
                const figure = createFigure(item);
                // quantas colunas o item ocupa; sem columns, uma
                if (item.columns) {
                    figure.classList.add('media--columns');
                    figure.style.setProperty('--columns', item.columns);
                }
                // a base da mídia encosta na base da mais alta da linha; sem align, alinha pelo topo
                if (item.align === 'bottom') figure.classList.add('media--bottom');
                row.appendChild(figure);
            });
            gallery.appendChild(row);
        });
        return gallery;
    },

    colophon(block, all) {
        const section = createSection(block, all);
        section.classList.add('case__section--colophon');
        const grid = createElement('div', 'colophon');
        block.groups.forEach(({ credits }) => {
            const group = createElement('div', 'colophon__group');
            // um nome por função, como nas fontes: não há lista a alinhar, e tudo fica no centro
            if (credits.every(({ names }) => names.length === 1)) group.classList.add('colophon__group--single');
            credits.forEach(({ role, names }) => group.appendChild(createCredit(role, names, '\n')));
            grid.appendChild(group);
        });
        section.appendChild(grid);
        return section;
    }
};

export function renderCase(data, container) {
    const hero = createElement('div', 'case__hero');
    // imagem sem fundo: aparece inteira e com respiro, sobre a cor do tema
    if (data.hero.cutout) hero.classList.add('media__cutout');
    const media = createMedia(data.hero.src, data.hero.alt);
    media.loading = 'eager';
    // parte da imagem que fica visível quando ela é cortada (object-position)
    if (data.hero.position) media.style.objectPosition = data.hero.position;
    hero.appendChild(media);
    // título e seta: lado a lado no pé da imagem, ou a seta na margem quando ela existe
    const foot = createElement('div', 'case__foot');
    foot.appendChild(createElement('h1', 'case__title', data.title));
    hero.appendChild(foot);

    const body = createElement('article', 'case__body');
    body.id = 'content';

    // seta que desce até o texto
    const rail = createElement('div', 'case__scroll');
    const scroll = document.createElement('a');
    scroll.textContent = '↓';
    scroll.href = '#content';
    scroll.setAttribute('aria-label', 'Scroll to content');
    scroll.addEventListener('click', e => {
        e.preventDefault();
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        body.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
    rail.appendChild(scroll);
    foot.appendChild(rail);
    container.appendChild(hero);
    trackCoverEdge(hero);

    data.blocks.forEach(block => body.appendChild(blocks[block.type](block, data.blocks)));
    container.appendChild(body);
}

// Onde está a borda de baixo da capa na janela: é nela que a barra troca de cor (_header.sass)
function trackCoverEdge(hero) {
    const update = () => {
        const edge = Math.max(0, hero.getBoundingClientRect().bottom);
        document.body.style.setProperty('--cover-edge', `${edge}px`);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
}
