import { renderProjects } from './renderProjects.js';
import { initPageLoader } from './pageLoader.js';
import { initHeroLockScreen } from './heroLockScreen.js';
import { initHeroSlideshow } from './heroSlideshow.js';

function initHeroAbout(personalData) {
    const cta = document.querySelector('.hero__cta');
    const panel = document.querySelector('.hero__about__panel');
    if (!cta || !panel) return;

    Object.keys(personalData).forEach(sectionKey => {
        const section = document.createElement('div');
        section.classList.add('hero__about__section');

        const title = document.createElement('p');
        title.classList.add('hero__about__section__title');
        title.textContent = sectionKey.replace('├── ', '');
        section.appendChild(title);

        personalData[sectionKey].forEach(item => {
            const row = document.createElement('div');
            row.classList.add('hero__about__row');
            Object.entries(item).forEach(([, value]) => {
                const p = document.createElement('p');
                p.textContent = value;
                row.appendChild(p);
            });
            section.appendChild(row);
        });

        panel.appendChild(section);
    });

    cta.addEventListener('click', () => {
        panel.style.maxHeight = panel.scrollHeight + 'px';
        panel.classList.add('is__open');
    });
}

function initPhotoCta(personalData) {
    const wrapper = document.querySelector('.hero__photo__wrapper');
    const panel = document.querySelector('.hero__bio__panel');
    if (!wrapper || !panel) return;

    // popular o panel com experience + education
    Object.keys(personalData).forEach(sectionKey => {
        const section = document.createElement('div');
        section.classList.add('hero__bio__section');

        const title = document.createElement('p');
        title.classList.add('hero__about__section__title');
        title.textContent = sectionKey.replace('├── ', '');
        section.appendChild(title);

        personalData[sectionKey].forEach(item => {
            const entries = Object.entries(item).reverse();
            const entry = document.createElement('div');
            entry.classList.add('hero__about__entry');
            // col 3: empresa/escola + cargo/curso
            const row = document.createElement('div');
            row.classList.add('hero__about__row');
            entries.slice(0, 2).forEach(([, value]) => {
                const p = document.createElement('p');
                p.textContent = value;
                row.appendChild(p);
            });
            entry.appendChild(row);
            // col 4: data
            const date = document.createElement('p');
            date.classList.add('hero__about__date');
            date.textContent = entries[2]?.[1] ?? '';
            entry.appendChild(date);
            section.appendChild(entry);
        });

        panel.appendChild(section);
    });

    let isOpen = false;

    wrapper.addEventListener('click', () => {
        if (isOpen) {
            const currentHeight = panel.getBoundingClientRect().height;
            panel.style.height = currentHeight + 'px';
            panel.offsetHeight;
            panel.style.height = '0';
            panel.addEventListener('transitionend', () => {
                panel.style.height = '';
            }, { once: true });
        } else {
            const targetHeight = panel.scrollHeight;
            panel.style.height = targetHeight + 'px';
            panel.addEventListener('transitionend', () => {
                panel.style.height = 'auto';
            }, { once: true });
        }
        isOpen = !isOpen;
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    const projectContainer = document.getElementById('project__container');

    const [projectsData, personalData] = await Promise.all([
        fetch('./content/projectData.json').then(r => r.json()),
        fetch('./content/personalData.json').then(r => r.json())
    ]);

    renderProjects(projectsData, projectContainer);
    initHeroAbout(personalData);
    initPhotoCta(personalData);
    initHeroLockScreen();
    await initHeroSlideshow();
    // initPageLoader(); // temporariamente desabilitado
    document.body.classList.add('page-loaded', 'content-loaded');
});