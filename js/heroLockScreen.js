function preventScroll(e) { e.preventDefault(); }

function lockScroll() {
    document.body.style.position = 'fixed';
    document.body.style.top = '0';
    document.body.style.left = '0';
    document.body.style.width = '100%';
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventKeyScroll, false);
}

function preventKeyScroll(e) {
    const keys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
    if (keys.includes(e.key)) e.preventDefault();
}

function unlockScroll() {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.width = '';
    window.removeEventListener('wheel', preventScroll);
    window.removeEventListener('touchmove', preventScroll);
    window.removeEventListener('keydown', preventKeyScroll);
}

// Lock immediately on module load — before DOMContentLoaded
lockScroll();

export function initHeroLockScreen() {
    const banner = document.querySelector('.hero__banner');
    const info = document.querySelector('.hero__banner__info');
    const cta = document.querySelector('.hero__banner__cta');

    if (!banner || !cta || !info) return;

    cta.addEventListener('click', () => {
        const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';

        info.style.paddingLeft = '0.6rem';
        info.style.paddingRight = '0.6rem';

        const rect = info.getBoundingClientRect();

        // Freeze info at current screen position — CSS rules still apply, no reparent yet
        Object.assign(info.style, {
            position: 'fixed',
            top: rect.top + 'px',
            left: rect.left + 'px',
            width: rect.width + 'px',
            height: rect.height + 'px',
            maxWidth: 'none',
            transform: 'none',
            margin: '0',
            zIndex: '1001',
        });

        // Phase 1: expand horizontally
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                info.style.transition = `left 0.5s ${ease}, width 0.5s ${ease}`;
                info.style.left = '0';
                info.style.width = '100vw';
            });
        });

        // Phase 2: expand vertically — top/bottom padding enters here
        setTimeout(() => {
            info.style.paddingTop = '0.3rem';
            info.style.paddingBottom = '0.3rem';
            info.style.transition = `top 0.5s ${ease}, height 0.5s ${ease}`;
            info.style.top = '0';
            info.style.height = '100vh';
        }, 520);

        setTimeout(() => {
            const bg = getComputedStyle(info).backgroundColor;
            const nameEl = info.querySelector('.hero__banner__name');
            const ctaEl = info.querySelector('.hero__banner__cta');

            if (ctaEl) ctaEl.style.display = 'none';

            const snapProps = ['fontFamily', 'fontSize', 'letterSpacing', 'textTransform', 'color', 'fontWeight', 'lineHeight', 'margin', 'padding'];
            const childSnapshots = Array.from(info.querySelectorAll('*')).map(el => ({
                el,
                styles: Object.fromEntries(snapProps.map(p => [p, getComputedStyle(el)[p]])),
            }));

            document.body.appendChild(info);
            info.style.backgroundColor = bg;
            info.style.display = 'flex';
            info.style.alignItems = 'flex-start';
            info.style.justifyContent = 'space-between';
            childSnapshots.forEach(({ el, styles }) => Object.assign(el.style, styles));

            banner.remove();

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    info.style.pointerEvents = 'none';
                    info.style.transition = 'opacity 0.5s ease';
                    info.style.opacity = '0';
                });
            });

            setTimeout(() => {
                info.remove();
                document.body.classList.remove('hero-locked');
                document.documentElement.classList.remove('hero-locked');
                unlockScroll();
            }, 500);
        }, 1100);
    });
}
