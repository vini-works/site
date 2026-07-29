const INTERVAL = 5000;

function createElement(item) {
    const slide = document.createElement('div');
    slide.classList.add('hero__slide');

    let media;

    if (item.type === 'video') {
        media = document.createElement('video');
        media.src = item.src;
        media.muted = true;
        media.loop = true;
        media.playsInline = true;
        media.preload = 'auto';
    } else if (item.type === 'iframe') {
        media = document.createElement('iframe');
        media.src = item.src;
        media.frameBorder = '0';
        media.allowFullscreen = true;
    } else {
        media = document.createElement('img');
        media.src = item.src;
        media.alt = item.alt || '';
    }

    slide.appendChild(media);
    return slide;
}

export async function initHeroSlideshow() {
    const banner = document.querySelector('.hero__banner');
    const container = document.querySelector('.hero__slides');

    if (!banner || !container) return;

    const items = await fetch('./content/heroMedia.json').then(r => r.json());

    if (!items.length) return;

    // Render slides
    items.forEach((item, i) => {
        const slide = createElement(item);
        if (i === 0) slide.classList.add('is-active');
        container.appendChild(slide);
    });

    const slides = Array.from(container.querySelectorAll('.hero__slide'));

    if (slides.length <= 1) return;

    let current = 0;
    let timer;

    function show(index) {
        slides[current].classList.remove('is-active');
        current = (index + slides.length) % slides.length;
        slides[current].classList.add('is-active');

        const video = slides[current].querySelector('video');
        if (video) {
            video.currentTime = 0;
            if (video.readyState >= 3) {
                video.play().catch(() => {});
            } else {
                video.addEventListener('canplay', () => video.play().catch(() => {}), { once: true });
            }
        }

        resetTimer();
    }

    function resetTimer() {
        clearInterval(timer);
        timer = setInterval(() => show(current + 1), INTERVAL);
    }

    banner.addEventListener('click', (e) => {
        if (e.target.closest('.hero__banner__info')) return;
        show(e.clientX > window.innerWidth / 2 ? current + 1 : current - 1);
    });

    banner.addEventListener('mousemove', (e) => {
        if (e.target.closest('.hero__banner__info')) return;
        banner.style.cursor = e.clientX > window.innerWidth / 2 ? 'e-resize' : 'w-resize';
    });

    resetTimer();
}
