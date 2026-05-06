export function initPageLoader(onComplete) {
    const lines = document.querySelectorAll('.empty__lines');

    lines.forEach((line, i) => {
        line.style.transitionDelay = `${i * 20}ms`;
    });

    document.body.classList.add('page-loaded');

    const totalDuration = lines.length * 20 + 600;

    setTimeout(() => {
        lines.forEach(line => line.style.transitionDelay = '');

        const containers = [
            document.querySelector('.bio__text'),
            document.querySelector('.hero'),
            document.querySelector('#project__container')
        ].filter(Boolean);

        containers.forEach(el => {
            el.classList.add('js-measuring');
            const naturalHeight = el.getBoundingClientRect().height;
            el.classList.remove('js-measuring');
            el.offsetHeight;
            el.style.transition = 'height 0.7s linear';
            requestAnimationFrame(() => {
                el.style.height = naturalHeight + 'px';
            });
        });

        setTimeout(() => {
            containers.forEach(el => {
                el.style.height = '';
                el.style.transition = '';
            });
            document.body.classList.add('content-loaded');
            if (onComplete) onComplete();
        }, 750);

    }, totalDuration);
}
