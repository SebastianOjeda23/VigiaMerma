/* Modo claro/oscuro compartido por el portal, el inicio de sesión y el restablecimiento de clave.
   La preferencia se guarda en este navegador (localStorage). Si no hay una elegida, se usa la del sistema.
   Se carga en <head> para aplicar el tema antes de pintar y evitar un destello claro. */
const Tema = (() => {
  const clave = "vigiamerma.tema";

  function leer() {
    try { const t = localStorage.getItem(clave); return t === "claro" || t === "oscuro" ? t : null; }
    catch { return null; } // El almacén puede estar bloqueado: se usa el tema del sistema.
  }

  function delSistema() {
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "oscuro" : "claro";
  }

  function aplicar(tema) {
    document.documentElement.dataset.tema = tema;
    const boton = document.getElementById("btn-tema");
    if (boton) boton.setAttribute("aria-pressed", String(tema === "oscuro"));
  }

  function alternar() {
    const nuevo = document.documentElement.dataset.tema === "oscuro" ? "claro" : "oscuro";
    aplicar(nuevo);
    try { localStorage.setItem(clave, nuevo); } catch { /* La elección vale para esta visita aunque no se pueda guardar. */ }
  }

  aplicar(leer() || delSistema());
  document.addEventListener("DOMContentLoaded", () => {
    const boton = document.getElementById("btn-tema");
    if (!boton) return;
    boton.setAttribute("aria-pressed", String(document.documentElement.dataset.tema === "oscuro"));
    boton.addEventListener("click", alternar);
  });
  return { alternar };
})();
