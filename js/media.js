// Cria <video> para .mp4 e <img> para o resto
export function createMedia(src, alt = '') {
    if (src.includes('.mp4')) {
        const video = document.createElement('video');
        video.muted = true;
        video.autoplay = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'metadata';
        if (alt) video.setAttribute('aria-label', alt);
        video.src = src;
        return video;
    }

    const img = document.createElement('img');
    img.loading = 'lazy';
    img.alt = alt;

    if (src.includes('vimeo.com')) {
        fetchVimeoThumbnail(src).then(url => { img.src = url; });
    } else {
        img.src = src;
    }
    return img;
}

// Mídia + legenda. Sem src, fica só o bloco cinza, que marca o lugar. mediaWidth deixa a mídia centralizada sobre o fundo cinza;
// cutout faz o mesmo com imagens sem fundo, na proporção que vale para todas; position escolhe o enquadramento quando ela é cortada
export function createFigure({ src, alt, ratio, mediaWidth, cutout, position, caption }) {
    const figure = document.createElement('figure');
    figure.classList.add('media');

    const frame = document.createElement('div');
    frame.classList.add('media__frame');
    if (ratio) frame.style.aspectRatio = ratio;
    if (cutout) frame.classList.add('media__cutout');

    if (src) {
        const media = createMedia(src, alt);
        if (position) media.style.objectPosition = position;
        if (mediaWidth) {
            frame.classList.add('media__frame--inset');
            media.style.width = mediaWidth;
        }
        frame.appendChild(media);
    }
    figure.appendChild(frame);

    if (caption) {
        const figcaption = document.createElement('figcaption');
        figcaption.classList.add('media__caption');
        // o <p> leva o fundo; o <span>, o texto por cima dele
        const line = document.createElement('p');
        const text = document.createElement('span');
        text.textContent = caption;
        line.appendChild(text);
        figcaption.appendChild(line);
        figure.appendChild(figcaption);
    }
    return figure;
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
