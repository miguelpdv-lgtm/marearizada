// Antes del primer pintado, solo en la portada y una vez por pestaña.
export const prepararIntro = `(() => {
  try {
    if (location.pathname !== "/" || location.hash ||
        matchMedia("(prefers-reduced-motion: reduce)").matches ||
        sessionStorage.getItem("mr-intro-seen")) return;
    document.documentElement.classList.add("mr-intro-pending");
  } catch {}
})();`;
