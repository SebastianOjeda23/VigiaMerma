// Ambos puntos de entrada del portal aplican la misma política al recuperar o guardar una sesión.
const SesionWeb = (() => {
  const clave = "tottus_sesion";
  const mensajeOperario = "El perfil de operario debe utilizar la aplicación móvil de VigiaMerma";

  function permiteRol(rol) {
    return rol === "administrador" || rol === "jefatura";
  }

  function motivoRechazo(sesion, apiConfigurada) {
    const usuario = sesion?.usuario;
    if (usuario?.rol === "operativo") return "operario";
    if (!permiteRol(usuario?.rol) || typeof usuario.nombre !== "string" || !usuario.nombre.trim()) return "invalida";
    const token = sesion.token;
    const tokenValido = apiConfigurada ? typeof token === "string" && !!token.trim() && token !== "demo" : token === "demo";
    return tokenValido ? "" : "invalida";
  }

  function borrar() {
    try { sessionStorage.removeItem(clave); } catch { /* La navegación debe continuar si el almacén está bloqueado. */ }
  }

  function recuperar(apiConfigurada) {
    try {
      const texto = sessionStorage.getItem(clave);
      if (texto === null) return { sesion: null, motivo: "" };
      const sesion = JSON.parse(texto);
      const motivo = motivoRechazo(sesion, apiConfigurada);
      if (!motivo) return { sesion, motivo: "" };
      borrar();
      return { sesion: null, motivo };
    } catch {
      borrar();
      return { sesion: null, motivo: "invalida" };
    }
  }

  function guardar(sesion) {
    sessionStorage.setItem(clave, JSON.stringify(sesion));
  }

  return { permiteRol, motivoRechazo, recuperar, guardar, borrar, mensajeOperario };
})();
