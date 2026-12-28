import { createMedia } from './media.js';
import { setAccordion } from './accordion.js';

const slugify = (text) => text
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const OWN_NAME = 'Vinícius Queiróz';

// Meu nome é sempre um link de cor própria para a home, como na barra
export const linkOwnName = (html) =>
    html.replaceAll(OWN_NAME, `<a class="own__name" href="/">${OWN_NAME}</a>`);

// O mesmo, para texto sem HTML
const appendName = (el, text) => {
    text.split(OWN_NAME).forEach((part, i) => {
        if (i > 0) {
            const link = createText('a', 'own__name', OWN_NAME);
            link.href = '/';
            el.appendChild(link);
        }
        el.append(part);
    });
};

const createText = (tag, className, text) => {
    const el = document.createElement(tag);
    el.classList.add(className);
    el.textContent = text;
    return el;
};

// Uma etiqueta por tipo, separadas só pelo espaço do CSS; o espaço no texto é para leitores de tela
const createTags = (types) => {
    const el = createText('span', 'project__meta', '');
    types.split(', ').forEach((type) => el.append(createText('span', 'project__tag', type), ' '));
    return el;
};

// meta: campo exibido na última coluna ('client' ou 'type')
// current: projeto da página atual, exibido sem link
export function renderProjects(data, container, { meta = 'client', current = null } = {}) {
    container.innerHTML = '';
    container.classList.add(`project__table--${meta}`);

    // o primeiro item do JSON é o cabeçalho da tabela
    data.slice(1).forEach((project) => {
        const isCurrent = project.project === current;
        const hasPage = Boolean(project.href) && !isCurrent;
        const hasPanel = !project.href && project.images?.length > 0;

        const item = document.createElement('div');
        item.classList.add('project__item');
        item.id = slugify(project.project);

        const row = document.createElement(hasPage || hasPanel ? 'a' : 'div');
        row.classList.add('project__row');
        row.appendChild(createText('span', 'project__year', project.year));
        row.appendChild(createText('span', 'project__name', project.project));
        row.appendChild(meta === 'type'
            ? createTags(project.type)
            : createText('span', 'project__meta', project.client));
        item.appendChild(row);

        if (hasPage) row.href = project.href;
        if (isCurrent) row.setAttribute('aria-current', 'page');
        if (hasPanel) item.appendChild(createPanel(project, row, item.id));

        container.appendChild(item);
    });

    // links para #projeto (ex.: destaques) abrem a linha correspondente
    const openFromHash = (hash) => {
        const item = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
        if (!item || !container.contains(item)) return false;
        const row = item.querySelector('a[aria-expanded="false"]');
        if (row) row.click();
        item.scrollIntoView({ block: 'start' });
        return true;
    };

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link || container.contains(link)) return;
        if (openFromHash(link.hash)) e.preventDefault();
    });
    openFromHash(location.hash);
}

// caminhos a partir da raiz, para funcionar também nas páginas de case
const fromRoot = (src) => /^(https?:)?\//.test(src) ? src : `/${src}`;

function createPanel(project, row, id) {
    const panel = document.createElement('div');
    panel.classList.add('accordion', 'project__panel');
    panel.id = `${id}-panel`;

    const inner = document.createElement('div');
    inner.classList.add('accordion__inner');
    panel.appendChild(inner);

    row.href = `#${id}`;
    row.setAttribute('aria-controls', panel.id);
    setAccordion(row, panel, false);

    row.addEventListener('click', (e) => {
        e.preventDefault();
        // a mídia só é carregada na primeira abertura
        if (!inner.hasChildNodes()) {
            inner.appendChild(createSlideshow(project));
            if (project.info) inner.appendChild(createInfo(project.info));
        }
        setAccordion(row, panel, !panel.classList.contains('is__open'));
    });

    return panel;
}

function createSlideshow({ project, images }) {
    const sources = images.map(fromRoot);
    const total = sources.length;
    let index = 0;

    const wrapper = document.createElement('div');
    wrapper.classList.add('slideshow');
    const stage = document.createElement('div');
    stage.classList.add('slideshow__stage');
    wrapper.appendChild(stage);

    const counter = createText('p', 'slideshow__counter', '');

    const show = () => {
        stage.replaceChildren(createMedia(sources[index], project));
        counter.textContent = `${index + 1} / ${total}`;
    };
    show();

    if (total > 1) {
        wrapper.appendChild(counter);

        const isRightHalf = (e) => {
            const rect = stage.getBoundingClientRect();
            return e.clientX - rect.left > rect.width / 2;
        };
        stage.addEventListener('click', (e) => {
            index = (index + (isRightHalf(e) ? 1 : -1) + total) % total;
            show();
        });
        stage.addEventListener('mousemove', (e) => {
            stage.style.cursor = isRightHalf(e) ? 'e-resize' : 'w-resize';
        });
    }
    return wrapper;
}

function createInfo(info) {
    const wrapper = document.createElement('div');
    wrapper.classList.add('project__info');

    const description = document.createElement('div');
    description.classList.add('project__info__text');

    // aceita [{ topic, content }] e o formato antigo, objeto de textos
    const source = info['Project Information'] || [];
    const topics = Array.isArray(source)
        ? source
        : Object.values(source).map(content => ({ content }));

    topics.filter(({ content }) => content?.trim()).forEach(({ topic, content }) => {
        if (topic) description.appendChild(createText('p', 'label', topic));
        const p = document.createElement('p');
        p.innerHTML = linkOwnName(content.trim().replace(/\n/g, '<br>'));
        description.appendChild(p);
    });
    wrapper.appendChild(description);

    if (info.credits) {
        const credits = document.createElement('div');
        credits.classList.add('project__info__credits');

        // blocos separados por linha em branco; a primeira linha é o título
        Object.values(info.credits).join('\n\n').split(/\n\s*\n/).forEach((block) => {
            const [role, ...names] = block.split('\n').map(line => line.trim()).filter(Boolean);
            if (role) credits.appendChild(createCredit(role, names.map(name => ({ name }))));
        });
        wrapper.appendChild(credits);
    }
    return wrapper;
}

export function createCredit(role, names, separator = ', ') {
    const credit = document.createElement('div');
    credit.classList.add('credit');
    const title = createText('p', 'credit__role', '');
    appendName(title, role);
    credit.appendChild(title);

    const list = document.createElement('p');
    list.classList.add('credit__names');
    names.forEach(({ name, href }, i) => {
        if (i > 0) list.append(separator);
        if (!href) {
            appendName(list, name);
            return;
        }
        const link = document.createElement('a');
        link.href = href;
        link.textContent = name;
        if (name === OWN_NAME) link.classList.add('own__name');
        if (href.startsWith('http')) {
            link.target = '_blank';
            link.rel = 'noopener';
        }
        list.appendChild(link);
    });
    credit.appendChild(list);
    return credit;
}
