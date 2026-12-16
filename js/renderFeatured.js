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

        if (item.href) {
            label.href = item.href;

            const frame = card.querySelector('.media__frame');
            const link = document.createElement('a');
            link.href = item.href;
            link.tabIndex = -1;
            link.setAttribute('aria-hidden', 'true');
            frame.replaceWith(link);
            link.appendChild(frame);
        }

        card.appendChild(label);
        container.appendChild(card);
    });
}
