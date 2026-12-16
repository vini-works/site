import { setAccordion } from './accordion.js';

// Cargo e período escritos como um objeto JSON, com as chaves em linhas próprias.
// Como itens de um array, os objetos são separados por vírgula; o último fica sem.
// A sintaxe é decorativa: leitores de tela ouvem só os valores.
function createCode(entries, isLastItem) {
    const code = document.createElement('div');
    code.classList.add('about__code');

    const syntax = (text, tag = 'span') => {
        const element = document.createElement(tag);
        element.setAttribute('aria-hidden', 'true');
        element.textContent = text;
        return element;
    };

    const lines = entries.map(([key, value], i) => {
        const line = document.createElement('p');
        line.classList.add('about__entry');

        const content = document.createElement('span');
        content.classList.add('about__value');
        content.textContent = value;

        const isLast = i === entries.length - 1;
        line.append(syntax(`"${key}": "`), content, syntax(isLast ? '"' : '",'));
        return line;
    });

    code.append(syntax('{', 'p'), ...lines, syntax(isLastItem ? '}' : '},', 'p'));
    return code;
}

function renderSections(personalData, content) {
    Object.entries(personalData).forEach(([sectionKey, items]) => {
        const section = document.createElement('div');
        section.classList.add('about__section');

        const title = document.createElement('h2');
        title.classList.add('label');
        title.textContent = sectionKey.replace('├── ', '');
        section.appendChild(title);

        items.forEach(({ url, flag, ...item }, i) => {
            const isLastItem = i === items.length - 1;

            // com a bandeira no lugar da empresa, todas as chaves do item vão para o código
            if (flag) {
                const row = document.createElement('div');
                row.classList.add('about__row');

                const pride = document.createElement('div');
                pride.classList.add('about__flag');
                pride.setAttribute('role', 'img');
                pride.setAttribute('aria-label', 'Pride flag');

                row.append(pride, createCode(Object.entries(item), isLastItem));
                section.appendChild(row);
                return;
            }

            // ordem no JSON: período, cargo/curso, empresa/escola
            const [period, role, [, place]] = Object.entries(item);
            const row = document.createElement('div');
            row.classList.add('about__row');

            const company = document.createElement('p');
            if (url) {
                const link = document.createElement('a');
                link.href = url;
                link.textContent = place;
                company.appendChild(link);
            } else {
                company.textContent = place;
            }

            row.append(company, createCode([role, period], isLastItem));
            section.appendChild(row);
        });

        content.appendChild(section);
    });
}

// O painel é igual em todas as páginas: criado aqui, logo antes do conteúdo
function createPanel() {
    const panel = document.createElement('section');
    panel.classList.add('accordion', 'about');
    panel.id = 'about';
    panel.inert = true;
    panel.innerHTML = `
        <div class="accordion__inner">
            <div class="about__content">
                <img class="about__photo" src="/images/me.jpg" alt="Vinícius Queiróz" />
            </div>
        </div>`;
    document.querySelector('main').before(panel);
    return panel;
}

export async function initAbout() {
    const toggle = document.querySelector('.about__toggle');
    const panel = createPanel();

    toggle.addEventListener('click', (e) => {
        e.preventDefault();
        // aberto e à vista, fecha; fechado ou fora da tela, abre. Nos dois casos, no topo da página
        const navBottom = document.querySelector('.site__nav').getBoundingClientRect().bottom;
        const isInView = panel.classList.contains('is__open') && panel.getBoundingClientRect().bottom > navBottom;
        setAccordion(toggle, panel, !isInView);
        if (window.scrollY > 0) window.scrollTo(0, 0);
    });

    if (location.hash === '#about') setAccordion(toggle, panel, true);

    const personalData = await fetch('/content/personalData.json').then(r => r.json());
    renderSections(personalData, panel.querySelector('.about__content'));
}
