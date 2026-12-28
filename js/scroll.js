(function() {
  // O Safari já suaviza a rolagem com inércia própria; animar por cima dela engasga
  if (navigator.vendor.startsWith("Apple")) return;

  let current = 0;
  let target = 0;
  let ease = 0.08;
  let isScrolling = false;

  function update() {
    // algo rolou a página no meio da animação (âncora, teclado): a nova posição vale
    if (Math.abs(window.scrollY - current) > 2) {
      current = target = window.scrollY;
      isScrolling = false;
      return;
    }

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
    if (document.querySelector(".about.is__open")) return; // a gaveta rola sozinha
    if (e.ctrlKey) return; // zoom do navegador: pinça no trackpad ou Ctrl com a roda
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

  // acompanha âncoras, teclado e barra de rolagem, para a roda partir da posição real
  window.addEventListener("scroll", () => {
    if (!isScrolling) current = target = window.scrollY;
  });
})();