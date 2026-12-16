const moduloPreventiva = iniciarGestionPreventiva(Boolean(API_URL), api, () => sesion?.rol, () => sesion?.nombre || "");
const moduloTrabajadores = iniciarTrabajadores(DEMO, puedeVerPreventiva, Boolean(API_URL), api, normalizarUsuario);
// Importar datos: solo llama a la API con el token de la sesión; salir() cierra la sesión si la API responde 401.
const moduloImportar = iniciarImportarDatos(Boolean(API_URL), () => token, puedeImportarDatos, salir);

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
    $("btn-importar").hidden = true;
    moduloImportar.ocultar();
    moduloTrabajadores.ocultar();
    moduloPreventiva.ocultar();
    Inactividad.detener();
    location.replace(motivo ? "login.html?motivo=" + motivo : "login.html");
    return;
  }
  // Sin actividad se cierra la sesión. Los reportes (iframe de Power BI) y una importación en curso no cuentan como inactividad.
  Inactividad.iniciar(
    () => vista === "reportes" || moduloImportar.enCurso(),
    () => { SesionWeb.borrar(); location.replace("login.html?motivo=inactividad"); }
  );
  pintarSesion();
  actualizarAltoBarra();
  ruta();
}
iniciarPortal();
window.addEventListener("pageshow", evento => { if (evento.persisted) iniciarPortal(); });
