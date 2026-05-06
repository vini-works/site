export function renderProjects(data, container) {
    container.innerHTML = '';

    data.forEach((projectList) => {
        const wrapperElement = document.createElement('div');
        wrapperElement.classList.add('project__list');

        const projectDetails = document.createElement('div');
        projectDetails.classList.add('project__details');

        ['year', 'project', 'type', 'client'].forEach((element) => {
            const el = document.createElement('p');
            el.textContent = projectList[element];
            el.classList.add(`item__project__list__${element}`);
            projectDetails.appendChild(el);
        });

        wrapperElement.appendChild(projectDetails);

        const hasImages = projectList.images && projectList.images.length > 0;

        if (hasImages) {

            const renderInfo = (info, wrapper) => {
                if (!info) return;

                const infoContainer = document.createElement('div');
                infoContainer.classList.add('project__info');

                const grid = document.createElement('div');
                grid.classList.add('project__info__grid');

                // coluna 1 — título (toggle dos créditos)
                const title = document.createElement('p');
                title.classList.add('project__info__section__title', 'credits__toggle');
                title.textContent = '+ Project Information';
                grid.appendChild(title);

                // wrapper sanfona — envolve descrição + créditos
                const creditsWrapper = document.createElement('div');
                creditsWrapper.classList.add('credits__accordion');

                // coluna 2 — descrição
                const projectInfo = info['Project Information'];
                const descBlock = document.createElement('div');
                descBlock.classList.add('project__info__block');
                if (projectInfo) {
                    Object.values(projectInfo).forEach((value) => {
                        const p = document.createElement('p');
                        p.innerHTML = value.replace(/\n/g, '<br>');
                        descBlock.appendChild(p);
                    });
                }
                creditsWrapper.appendChild(descBlock);
                grid.appendChild(creditsWrapper);

                // coluna 4 — créditos
                const credits = info['credits'];
                const creditsBlock = document.createElement('div');
                creditsBlock.classList.add('project__info__credits');
                if (credits) {
                    Object.values(credits).forEach((value) => {
                        let nextIsTitle = true;
                        const parts = value.split('\n').map(line => {
                            const trimmed = line.trim();
                            if (!trimmed) {
                                nextIsTitle = true;
                                return ' ';
                            }
                            if (nextIsTitle) {
                                nextIsTitle = false;
                                return `<span class="credits__title">${trimmed}</span>`;
                            }
                            return trimmed;
                        });
                        const p = document.createElement('p');
                        p.innerHTML = parts.join('<br>');
                        creditsBlock.appendChild(p);
                    });
                }
                creditsWrapper.appendChild(creditsBlock);


                // toggle ao clicar em "Project Information"
                title.addEventListener('click', () => {
                    const isOpen = creditsWrapper.classList.contains('is__open');
                    if (isOpen) {
                        const currentHeight = creditsWrapper.getBoundingClientRect().height;
                        creditsWrapper.style.height = currentHeight + 'px';
                        creditsWrapper.offsetHeight;
                        creditsWrapper.style.height = '0';
                        creditsWrapper.addEventListener('transitionend', () => {
                            title.classList.remove('is__open');
                            creditsWrapper.classList.remove('is__open');
                        }, { once: true });
                    } else {
                        const targetHeight = creditsWrapper.scrollHeight;
                        requestAnimationFrame(() => {
                            creditsWrapper.style.height = targetHeight + 'px';
                        });
                        creditsWrapper.addEventListener('transitionend', () => {
                            creditsWrapper.style.height = 'auto';
                            creditsWrapper.classList.add('is__open');
                            title.classList.add('is__open');
                        }, { once: true });
                    }
                });

                infoContainer.appendChild(grid);
                wrapper.appendChild(infoContainer);
            };

            let thumbIndex = 0;

            const thumbnailWrapper = document.createElement('div');
            thumbnailWrapper.classList.add('project__thumbnail__wrapper');

            const thumbInner = document.createElement('div');
            thumbInner.classList.add('thumb__inner');
            thumbnailWrapper.appendChild(thumbInner);

            // counter (posição absoluta no wrapper, largura do documento)
            let counterEl = null;
            if (projectList.images.length > 1) {
                counterEl = document.createElement('div');
                counterEl.classList.add('thumb__counter');
                const prev = document.createElement('span');
                prev.classList.add('thumb__counter__prev');
                const next = document.createElement('span');
                next.classList.add('thumb__counter__next');
                next.textContent = projectList.images.length;
                counterEl.appendChild(prev);
                counterEl.appendChild(next);
                thumbnailWrapper.appendChild(counterEl);
            }

            const updateCounter = () => {
                const prev = thumbnailWrapper.querySelector('.thumb__counter__prev');
                if (prev) prev.textContent = thumbIndex + 1;
            };

            const renderThumb = () => {
                const existingEl = thumbInner.querySelector('.project__thumbnail');
                if (existingEl) existingEl.remove();
                const mediaUrl = projectList.images[thumbIndex];

                let el;
                if (mediaUrl.includes('vimeo.com')) {
                    el = document.createElement('img');
                    el.setAttribute('loading', 'lazy');
                    el.classList.add('project__thumbnail');
                    fetchVimeoThumbnail(mediaUrl).then(url => el.setAttribute('src', url));
                } else if (mediaUrl.includes('.mp4')) {
                    el = document.createElement('video');
                    el.src = mediaUrl;
                    el.preload = 'metadata';
                    el.muted = true;
                    el.autoplay = true;
                    el.loop = true;
                    el.playsInline = true;
                    el.setAttribute('playsinline', '');
                    el.setAttribute('muted', '');
                    el.setAttribute('autoplay', '');
                    el.classList.add('project__thumbnail');
                    el.load();
                } else {
                    el = document.createElement('img');
                    el.setAttribute('src', mediaUrl);
                    el.setAttribute('loading', 'lazy');
                    el.classList.add('project__thumbnail');
                }

                thumbInner.appendChild(el);
                updateCounter();
            };

            thumbnailWrapper.addEventListener('click', (e) => {
                const rect = thumbnailWrapper.getBoundingClientRect();
                const x = e.clientX - rect.left;

                if (x > thumbnailWrapper.offsetWidth / 2) {
                    thumbIndex = (thumbIndex + 1) % projectList.images.length;
                } else {
                    thumbIndex = (thumbIndex - 1 + projectList.images.length) % projectList.images.length;
                }

                renderThumb();
            });

            thumbnailWrapper.addEventListener('mousemove', (e) => {
                const rect = thumbnailWrapper.getBoundingClientRect();
                const x = e.clientX - rect.left;

                if (x > thumbnailWrapper.offsetWidth / 2) {
                    thumbnailWrapper.style.cursor = 'e-resize';
                } else {
                    thumbnailWrapper.style.cursor = 'w-resize';
                }
            });

            renderThumb();
            wrapperElement.appendChild(thumbnailWrapper);
            renderInfo(projectList.info, wrapperElement);
        } else {
            wrapperElement.classList.add('no__link');
            wrapperElement.style.pointerEvents = 'none';
        }

        container.appendChild(wrapperElement);
    });
}

async function fetchVimeoThumbnail(url) {
    const videoId = url.split('/').pop();
    const apiUrl = `https://vimeo.com/api/oembed.json?url=https://vimeo.com/${videoId}`;
    try {
        const response = await fetch(apiUrl);
        const data = await response.json();
        return data.thumbnail_url;
    } catch {
        return '';
    }
}