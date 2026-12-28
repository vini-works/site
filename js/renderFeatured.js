import { createFigure } from './media.js';

export function renderFeatured(items, container) {
    items.forEach((item) => {
        const card = createFigure(item);
        card.classList.add('featured__item');
        if (item.wide) card.classList.add('featured__item--wide');

        // sem href o projeto ainda não tem case: a etiqueta aparece sem link
        const label = document.createElement(item.href ? 'a' : 'p');
        label.classList.add('featured__label');
        label.textContent = item.label;

        // a mídia fica sempre dentro de um bloco próprio, com ou sem link: é ele que define o espaço dela
        const frame = card.querySelector('.media__frame');
        const wrapper = document.createElement(item.href ? 'a' : 'div');
        frame.replaceWith(wrapper);
        wrapper.appendChild(frame);

        if (item.href) {
            label.href = item.href;
            wrapper.href = item.href;
            wrapper.tabIndex = -1;
            wrapper.setAttribute('aria-hidden', 'true');
        }

        card.appendChild(label);
        container.appendChild(card);
    });
}
