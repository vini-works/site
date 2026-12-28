import { initAbout } from './about.js';
import { renderFeatured } from './renderFeatured.js';
import { renderProjects } from './renderProjects.js';
import { initTitleIndex } from './titleIndex.js';

initAbout();
initTitleIndex();

const [featuredData, projectsData] = await Promise.all([
    fetch('/content/featured.json').then(r => r.json()),
    fetch('/content/projectData.json').then(r => r.json())
]);

renderFeatured(featuredData, document.getElementById('featured__container'));
renderProjects(projectsData, document.getElementById('project__container'), { meta: 'type' });
