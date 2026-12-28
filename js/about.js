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

// A foto do texto vira um botão: um clique amplia, outro desfaz.
// O texto em volta se rearranja sozinho enquanto a largura muda
function setPhotoOpen(button, isOpen) {
    button.classList.toggle('is__open', isOpen);
    button.setAttribute('aria-label', `${isOpen ? 'Reduce' : 'Enlarge'} photo: ${button.firstElementChild.alt}`);
}

function createPhotoButton(photo) {
    const button = document.createElement('button');
    button.type = 'button';
    button.classList.add('about__photo');
    photo.replaceWith(button);
    button.appendChild(photo);

    setPhotoOpen(button, false);
    button.addEventListener('click', () => setPhotoOpen(button, !button.classList.contains('is__open')));
}

function renderSections({ intro, ...personalData }, content) {
    // apresentação em texto corrido, antes das listas; aceita <a> e <img>
    if (intro) {
        const text = document.createElement('p');
        text.classList.add('about__intro');
        text.innerHTML = intro;
        text.querySelectorAll('img').forEach(createPhotoButton);
        content.appendChild(text);
    }

    Object.entries(personalData).forEach(([sectionKey, items]) => {
        const section = document.createElement('div');
        section.classList.add('about__section');

        const title = document.createElement('h2');
        title.classList.add('label', 'about__title');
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

            // ordem no JSON: período (opcional), cargo/curso, empresa/escola
            const details = Object.entries(item);
            const [, place] = details.pop();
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

            row.append(company, createCode(details.reverse(), isLastItem));
            section.appendChild(row);
        });

        content.appendChild(section);
    });
}

// A gaveta é igual em todas as páginas: criada aqui, logo antes do conteúdo
function createDrawer() {
    const drawer = document.createElement('aside');
    drawer.classList.add('about');
    drawer.id = 'about';
    drawer.inert = true;
    drawer.setAttribute('aria-label', 'About');
    drawer.innerHTML = `
        <div class="about__content"></div>`;

    // escurece a página atrás; clicar nele fecha a gaveta
    const backdrop = document.createElement('div');
    backdrop.classList.add('about__backdrop');

    document.querySelector('main').before(drawer, backdrop);
    return { drawer, backdrop };
}

export async function initAbout() {
    const toggle = document.querySelector('.about__toggle');
    const { drawer, backdrop } = createDrawer();

    // a posição da página não muda; aberta, a gaveta é a única parte dela que rola
    function setOpen(isOpen) {
        drawer.classList.toggle('is__open', isOpen);
        drawer.inert = !isOpen;
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.textContent = isOpen ? 'Close' : 'About';
        document.querySelectorAll('main, .title__index').forEach((page) => { page.inert = isOpen; });
        if (isOpen) drawer.scrollTop = 0;

        // a gaveta sempre abre com a foto pequena
        const photo = drawer.querySelector('.about__photo.is__open');
        if (photo) setPhotoOpen(photo, false);
    }

    toggle.addEventListener('click', (e) => {
        e.preventDefault();
        setOpen(!drawer.classList.contains('is__open'));
    });

    backdrop.addEventListener('click', () => setOpen(false));

    window.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !drawer.classList.contains('is__open')) return;

        // com a foto ampliada, o primeiro Esc só a reduz
        const photo = drawer.querySelector('.about__photo.is__open');
        if (photo) {
            setPhotoOpen(photo, false);
            return;
        }

        setOpen(false);
        toggle.focus();
    });

    if (location.hash === '#about') setOpen(true);

    const personalData = await fetch('/content/personalData.json').then(r => r.json());
    renderSections(personalData, drawer.querySelector('.about__content'));
}

// O e-mail é o único texto selecionável: arrastar sobre ele seleciona, sem abrir o app de e-mail ao soltar
let pressX = 0;
document.addEventListener('mousedown', (e) => { pressX = e.clientX; });
document.addEventListener('click', (e) => {
    // detail 0: acionado pelo teclado, sem posição do mouse
    const dragged = e.detail > 0 && Math.abs(e.clientX - pressX) > 4;
    if (dragged && e.target.closest('a[href^="mailto:"]')) e.preventDefault();
});
