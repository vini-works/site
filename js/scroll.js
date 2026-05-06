(function() {
  let current = 0;
  let target = 0;
  let ease = 0.08;
  let isScrolling = false;

  function update() {
    current += (target - current) * ease;
    if (Math.abs(target - current) < 0.5) current = target;
    window.scrollTo(0, current);

    if (Math.round(current) !== Math.round(target)) {
      requestAnimationFrame(update);
    } else {
      isScrolling = false;
    }
  }

  window.addEventListener("wheel", (e) => {
    if (/Mobi|Android/i.test(navigator.userAgent)) return;
    e.preventDefault();

    const delta = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY * 0.6;
    target += delta;

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    target = Math.max(0, Math.min(target, maxScroll));

    if (!isScrolling) {
      isScrolling = true;
      requestAnimationFrame(update);
    }
  }, { passive: false });
})();