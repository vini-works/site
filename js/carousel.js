let currentIndex = 0;
let selectedProjectMedia = [];

export function openCarousel(projectMediaElements, index) {
    currentIndex = index;
    selectedProjectMedia = projectMediaElements;

    const modal = document.getElementById('carouselModal');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    renderCarousel();
    document.addEventListener('keydown', handleKeyNav);
}

function renderCarousel() {
    const carouselMedia = document.getElementById('carouselMedia');
    carouselMedia.innerHTML = '';

    const media = selectedProjectMedia[currentIndex].cloneNode(true);

    if (media.tagName === 'IFRAME') {
        media.style.width = '100%';
        media.style.height = '100%';
    }

    if (media.tagName === 'VIDEO') {
        media.controls = false;
        media.autoplay = true;
        media.loop = true;
        media.muted = true;
        media.style.width = '100%';
        media.style.height = '100%';
        media.style.objectFit = 'contain';
    }

    if (media.tagName === 'IMG') {
        media.style.width = '100%';
        media.style.height = '100%';
        media.style.objectFit = 'contain';
    }

    carouselMedia.appendChild(media);

    const counter = document.getElementById('carouselCounter');
    if (counter) {
        counter.textContent = `${currentIndex + 1} / ${selectedProjectMedia.length}`;
    }
}

export function closeCarousel() {
    const modal = document.getElementById('carouselModal');
    modal.style.display = 'none';
    document.body.style.overflow = '';
    document.removeEventListener('keydown', handleKeyNav);
}

export function setupCarouselModal() {
    let carouselModal = document.getElementById('carouselModal');

    if (!carouselModal) {
        carouselModal = document.createElement('div');
        carouselModal.id = 'carouselModal';
        carouselModal.innerHTML = `
            <div id="carouselMedia" class="carousel-media"></div>
            <div class="carousel-ui">
                <span id="carouselCounter" class="carousel-counter"></span>
                <span id="closeModal" class="close-modal">Close [ESC]</span>
            </div>
        `;
        document.body.appendChild(carouselModal);
    }

    carouselModal.addEventListener('click', (e) => {
        const closeBtn = document.getElementById('closeModal');
        if (closeBtn.contains(e.target)) return;

        const half = window.innerWidth / 2;
        if (e.clientX > half) {
            navigate(1);
        } else {
            navigate(-1);
        }
    });

    document.getElementById('closeModal').addEventListener('click', closeCarousel);
    carouselModal.style.display = 'none';
}

function navigate(direction) {
    const total = selectedProjectMedia.length;
    currentIndex = (currentIndex + direction + total) % total;
    renderCarousel();
}

function handleKeyNav(e) {
    if (e.key === 'Escape') closeCarousel();
    if (e.key === 'ArrowRight') navigate(1);
    if (e.key === 'ArrowLeft') navigate(-1);
}