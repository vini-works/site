import { initAbout } from './about.js';
import { renderCase } from './renderCase.js';
import { renderProjects } from './renderProjects.js';
import { initTitleIndex } from './titleIndex.js';

initAbout();

const container = document.getElementById('case__container');

const [caseData, projectsData] = await Promise.all([
    fetch(`/content/cases/${container.dataset.case}.json`).then(r => r.json()),
    fetch('/content/projectData.json').then(r => r.json())
]);

renderCase(caseData, container);
renderProjects(projectsData, document.getElementById('project__container'), {
    meta: 'type',
    current: caseData.project
});
initTitleIndex();

// as seções só existem depois do render, então a âncora da URL é resolvida aqui
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
