// Script clássico, carregado no <head>: aplica o tema salvo antes da primeira pintura.
// O escuro é o padrão e não precisa de atributo.
(function() {
  const root = document.documentElement;

  // o armazenamento pode estar bloqueado (navegação privada); a troca segue funcionando
  const read = () => { try { return localStorage.getItem("theme"); } catch { return null; } };
  const save = (theme) => { try { localStorage.setItem("theme", theme); } catch {} };

  const apply = (theme) => {
    if (theme === "light") root.dataset.theme = "light";
    else delete root.dataset.theme;
  };

  apply(read());

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".theme__toggle")) return;
    const theme = root.dataset.theme === "light" ? "dark" : "light";
    apply(theme);
    save(theme);
  });

  // mantém outras abas do site no mesmo tema
  window.addEventListener("storage", (e) => {
    if (e.key === "theme") apply(e.newValue);
  });
})();
