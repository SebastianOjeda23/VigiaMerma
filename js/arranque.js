const moduloPreventiva = iniciarGestionPreventiva(Boolean(API_URL), api, () => sesion?.rol, () => sesion?.nombre || "");
const moduloTrabajadores = iniciarTrabajadores(DEMO, puedeVerPreventiva, Boolean(API_URL), api, normalizarUsuario);

// Revisar antes de mostrar cualquier vista, incluso al volver desde la caché de navegación.
function iniciarPortal() {
  const { sesion: recuperada, motivo } = SesionWeb.recuperar(Boolean(API_URL));
  sesion = recuperada?.usuario || null;
  token = recuperada?.token || "";
  if (!puedeGestionarAccesos() && $("dlg-rev").open) $("dlg-rev").close();
  if (!sesion) {
    vistas.forEach(v => { $("v-" + v).hidden = true; });
    $("btn-preventiva").hidden = true;
    $("btn-accesos").hidden = true;
    moduloTrabajadores.ocultar();
    moduloPreventiva.ocultar();
    location.replace(motivo ? "login.html?motivo=" + motivo : "login.html");
    return;
  }
  pintarSesion();
  actualizarAltoBarra();
  ruta();
}
iniciarPortal();
window.addEventListener("pageshow", evento => { if (evento.persisted) iniciarPortal(); });
