// Script clássico, carregado no <head>: aplica o zoom salvo antes da primeira pintura.
// São cinco níveis, de -2 a 2; a escala vai para --zoom, usada no <body> e nos estilos.
(function() {
  const root = document.documentElement;
  const SITE_WIDTH = 1660; // igual a $site-width
  const MOBILE = 727; // no celular, o zoom é o do próprio aparelho
  const LIMIT = 2;

  const clamp = (value) => Math.max(-LIMIT, Math.min(LIMIT, Math.trunc(value) || 0));
  const read = () => { try { return clamp(localStorage.getItem("zoom")); } catch { return 0; } };
  const save = () => { try { localStorage.setItem("zoom", level); } catch {} };

  let level = read();

  // O último nível sempre preenche a janela, mesmo quando ela é bem maior que o site
  const getScale = () => {
    if (window.innerWidth <= MOBILE) return 1;
    if (level <= 0) return 1 + level * 0.1;
    const max = Math.max(1.25, window.innerWidth / SITE_WIDTH);
    return 1 + (max - 1) * level / LIMIT;
  };

  const apply = () => {
    const scale = getScale();
    root.style.setProperty("--zoom", scale);
    // sobra espaço para as bordas laterais, de 1px de cada lado
    root.toggleAttribute("data-framed", window.innerWidth / scale >= SITE_WIDTH + 2);
    root.dataset.zoom = level;
    const output = document.querySelector(".zoom__level");
    if (output) output.textContent = String(level).replace("-", "−");
    document.querySelector(".zoom__out")?.setAttribute("aria-disabled", level === -LIMIT);
    document.querySelector(".zoom__in")?.setAttribute("aria-disabled", level === LIMIT);
  };

  // Mantém no lugar o que está no meio da tela
  const applyInPlace = () => {
    const middle = window.innerHeight / 2;
    const anchor = document.elementFromPoint(window.innerWidth / 2, middle);
    if (!anchor || window.scrollY === 0) return apply();

    const before = anchor.getBoundingClientRect();
    const ratio = (middle - before.top) / before.height;
    apply();
    const after = anchor.getBoundingClientRect();
    window.scrollBy({ top: after.top + after.height * ratio - middle, behavior: "instant" });
  };

  const setLevel = (value) => {
    level = clamp(value);
    applyInPlace();
    save();
  };

  apply();
  document.addEventListener("DOMContentLoaded", apply);
  window.addEventListener("resize", apply);

  document.addEventListener("click", (e) => {
    const button = e.target.closest(".zoom__in, .zoom__out");
    if (!button) return;
    setLevel(level + (button.matches(".zoom__in") ? 1 : -1));
  });

  // Os atalhos do navegador (Cmd ou Ctrl com +, - e 0) usam a mesma ferramenta. Passado o último
  // nível, o atalho volta a ser do navegador, para quem precisa ampliar mais. O site não consegue
  // ler o zoom do navegador; por isso conta os passos dados nele e os desfaz antes de mudar o nível.
  const readSteps = () => { try { return Math.trunc(localStorage.getItem("zoom-browser")) || 0; } catch { return 0; } };
  const saveSteps = (steps) => { try { localStorage.setItem("zoom-browser", steps); } catch {} };
  const DIRECTIONS = { "+": 1, "=": 1, "-": -1, "_": -1 };

  window.addEventListener("keydown", (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey) return;

    // zera os dois: o nível aqui, e o navegador com o próprio atalho
    if (e.key === "0") {
      setLevel(0);
      saveSteps(0);
      return;
    }

    const direction = DIRECTIONS[e.key];
    if (!direction) return;

    const steps = readSteps();
    const isBrowserTurn = window.innerWidth <= MOBILE
      || steps * direction < 0
      || level === LIMIT * direction;
    if (isBrowserTurn) {
      saveSteps(steps + direction);
      return;
    }

    e.preventDefault();
    setLevel(level + direction);
  });

  // mantém outras abas do site no mesmo zoom
  window.addEventListener("storage", (e) => {
    if (e.key !== "zoom") return;
    level = clamp(e.newValue);
    apply();
  });
})();
