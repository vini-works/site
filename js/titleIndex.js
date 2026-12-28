// Números dos títulos (home) e das seções do sumário (cases), na margem esquerda, fora da largura do site.
// Cada um acompanha o seu título e, quando ele sai da tela, para na borda: o atalho continua à mão.
// Quando o último chega ao alto da pilha, todos se soltam e sobem com a página.

function scrollToTitle(title, section, link) {
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const user = new AbortController();
    let tries = 3;

    function go() {
        // onde o título pararia pela âncora; se os números anteriores já ocupam essa altura, para ao lado do seu
        const style = getComputedStyle(link);
        const titleTop = title.getBoundingClientRect().top;
        const anchor = titleTop - section.getBoundingClientRect().top + parseFloat(getComputedStyle(section).scrollMarginTop);
        const slot = parseFloat(style.top) + parseFloat(style.paddingTop);

        const end = document.documentElement.scrollHeight - window.innerHeight;
        const top = Math.max(0, Math.min(end, window.scrollY + titleTop - Math.max(anchor, slot)));
        if (Math.abs(top - window.scrollY) < 2 || tries-- === 0) return user.abort();
        window.scrollTo({ top, behavior });
    }

    // imagens que carregam no caminho empurram o título: ao parar, confere e completa.
    // se a pessoa rolar ou clicar em outra coisa, vale o que ela fez
    window.addEventListener('scrollend', go, { signal: user.signal });
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(type =>
        window.addEventListener(type, () => user.abort(), { signal: user.signal, passive: true }));
    go();
}

export function initTitleIndex() {
    // nos cases, a mesma sequência do sumário (blocos com id) e, por último, o Index
    const titles = [...document.querySelectorAll('.case__section[id] .case__heading, .display__title')];

    const nav = document.createElement('nav');
    nav.className = 'title__index';
    nav.setAttribute('aria-label', 'Sections');
    nav.style.setProperty('--count', titles.length);

    const items = titles.map((title, i) => {
        const section = title.closest('section');

        // o espaço até o título é um elemento, e não margem: a margem impediria o número de subir
        const spacer = document.createElement('span');

        const link = document.createElement('a');
        link.href = `#${section.id}`;
        link.textContent = i + 1;
        link.setAttribute('aria-label', `${i + 1} ${section.querySelector('h2').textContent}`);
        link.style.setProperty('--position', i);

        link.addEventListener('click', e => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            // como num link comum: o endereço muda e o número passa a contar como visitado
            if (location.hash !== link.hash) history.pushState(null, '', link.hash);
            scrollToTitle(title, section, link);
        });

        nav.append(spacer, link);
        return { title, spacer, link };
    });

    document.querySelector('main').before(nav);

    function place() {
        const topOf = el => el.getBoundingClientRect().top;

        // a faixa dos números começa no primeiro título; nenhum sobe além dele
        const start = topOf(titles[0]);
        const navTop = `${start - topOf(document.body) - parseFloat(getComputedStyle(items[0].link).paddingTop)}px`;
        nav.style.top = navTop;
        // a seta da abertura dos cases fica presa até aqui
        document.body.style.setProperty('--index-top', navTop);

        let bottom = 0;
        items.forEach(({ title, spacer, link }) => {
            // o topo do número na altura do topo do título
            const top = topOf(title) - start;
            const { marginTop, marginBottom } = getComputedStyle(link);
            // pode ser negativo: as margens do número costumam ser maiores que a distância entre as seções
            spacer.style.marginBottom = `${top - bottom - parseFloat(marginTop)}px`;
            bottom = top + link.offsetHeight + parseFloat(marginBottom);
        });
    }

    // os títulos descem quando as imagens carregam ou um painel abre; o número muda de tamanho com a janela
    const observer = new ResizeObserver(place);
    observer.observe(document.body);
    items.forEach(({ link }) => observer.observe(link));
}
