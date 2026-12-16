// Cierra la sesión web si no hay actividad durante un tiempo. Cambia TIEMPO_MS para ajustar el límite.
const Inactividad = (() => {
  const TIEMPO_MS = 2 * 60 * 1000; // 2 minutos (para 90 segundos: 90 * 1000)
  const eventos = ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "wheel"];
  let reloj = null, activo = false, enPausa = () => false, alExpirar = () => {};

  function reiniciar() {
    clearTimeout(reloj);
    reloj = setTimeout(vencer, TIEMPO_MS);
  }
  // No cerrar mientras haya algo en curso (importación o reporte visible): se vuelve a contar después.
  function vencer() {
    if (enPausa()) { reiniciar(); return; }
    detener();
    alExpirar();
  }
  function iniciar(pausa, expirar) {
    enPausa = pausa || enPausa; alExpirar = expirar || alExpirar;
    if (activo) { reiniciar(); return; }
    activo = true;
    eventos.forEach(e => window.addEventListener(e, reiniciar, { passive: true }));
    reiniciar();
  }
  function detener() {
    activo = false; clearTimeout(reloj);
    eventos.forEach(e => window.removeEventListener(e, reiniciar));
  }
  return { iniciar, detener };
})();
