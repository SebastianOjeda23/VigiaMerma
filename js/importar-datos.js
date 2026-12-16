/* Importar datos: página que solo llama a la API y muestra lo que responde.
   El portal no procesa el Excel ni toca la base: sube el archivo, consulta el avance y presenta el resultado.
   Contrato de la API: docs/contrato-importaciones-api.md. Disponible para jefatura y administrador;
   la API valida el rol en cada ruta, por lo que esta comprobación del portal es solo de interfaz. */

const ETAPAS_IMPORTACION = [
  ["recibido", "Archivo recibido"],
  ["preparando", "Leyendo las hojas del archivo"],
  ["revisando_archivo", "Revisando columnas y fechas"],
  ["procesando", "Cargando los datos y recalculando el índice"],
  ["terminado", "Listo"]
];
// [texto para la persona, clase de la etiqueta, ¿es un estado final?]
const ESTADOS_IMPORTACION = {
  en_cola: ["En cola: empezará en unos segundos", "b-rol", false],
  procesando: ["Procesando", "b-rol", false],
  terminado: ["Importación terminada", "b-act", true],
  terminado_con_rechazos: ["Terminada con filas rechazadas", "b-rol", true],
  rechazado: ["Archivo rechazado: no se cargó nada", "b-rev", true],
  ya_procesado: ["Este archivo ya se había importado: no había nada nuevo", "b-act", true],
  fallido: ["La importación falló", "b-rev", true]
};
const NOMBRES_HOJA = { productos: "Productos", stock: "Stock", ventas: "Ventas" };
const MAX_BYTES_IMPORTACION = 5 * 1024 * 1024;
const INTERVALO_CONSULTA = 3000;      // El contrato pide consultar cada 3 segundos.
const MAX_FALLOS_SEGUIDOS = 20;       // Unos 60 segundos sin respuesta útil: se deja de insistir.
const MAX_ESPERA_IMPORTACION = 20 * 60 * 1000; // La API da por fallida una importación sin avance tras 15 minutos.

class ErrorApiImportacion extends Error {
  constructor(estado, mensaje) { super(mensaje); this.estado = estado; }
}

/* `apiConfigurada`: hay API_URL. `obtenerToken()`: token de la sesión. `puedeImportar()`: rol permitido.
   `alExpirar()`: cierra la sesión cuando la API responde 401. */
function iniciarImportarDatos(apiConfigurada, obtenerToken, puedeImportar, alExpirar) {
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = n => n == null || n === "" || Number.isNaN(Number(n)) ? "—" : Number(n).toLocaleString("es-CL", { maximumFractionDigits: 2 });
  const porcentaje = n => n == null || Number.isNaN(Number(n)) ? "—" : Math.round(Number(n) * 100) + " %";
  // Las fechas sin hora se reordenan como texto: pasarlas por Date las desplazaría un día en Chile.
  const fechaCorta = f => /^\d{4}-\d{2}-\d{2}$/.test(String(f ?? "")) ? f.split("-").reverse().join("-") : (f ? esc(f) : "—");
  const fechaHora = f => {
    const d = new Date(f);
    return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
  };
  const esFinal = estado => ESTADOS_IMPORTACION[estado]?.[2] === true;

  let generacion = 0, temporizador = null, enCurso = false, descargando = false, historialCargado = [];

  /* ---------- Comunicación con la API ---------- */
  async function detalleDeError(r) {
    try {
      const d = (await r.json()).detail;
      if (typeof d === "string" && d) return d;
      if (Array.isArray(d)) return "Los datos enviados no son válidos.";
    } catch { /* La respuesta no era JSON. */ }
    return "La API respondió con un error (" + r.status + ").";
  }
  async function pedir(ruta, opciones = {}) {
    const t = obtenerToken();
    if (!t) { alExpirar(); throw new ErrorApiImportacion(401, "Tu sesión expiró."); }
    let r;
    try {
      // No se fija Content-Type: con FormData el navegador agrega el límite (boundary) del multipart.
      r = await fetch(API_URL + ruta, { ...opciones, headers: { Authorization: "Bearer " + t } });
    } catch {
      throw new ErrorApiImportacion(0, "No se pudo conectar con el servidor. Si estaba inactivo puede tardar cerca de un minuto en responder; intenta de nuevo.");
    }
    if (r.status === 401) { alExpirar(); throw new ErrorApiImportacion(401, "Tu sesión expiró."); }
    if (!r.ok) throw new ErrorApiImportacion(r.status, await detalleDeError(r));
    return r;
  }

  /* ---------- Mensajes y controles ---------- */
  function mensaje(texto, tipo) {
    const m = $("imp-mensaje");
    m.textContent = texto || ""; m.hidden = !texto;
    m.className = "nota" + (tipo === "info" ? " demo" : "");
  }
  function validarArchivo() {
    const f = $("imp-archivo").files[0];
    if (!f) return "";
    if (!/\.xlsx$/i.test(f.name)) return "Solo se aceptan archivos Excel con extensión .xlsx.";
    if (f.size > MAX_BYTES_IMPORTACION) return "El archivo supera el máximo de 5 MB.";
    if (f.size === 0) return "El archivo está vacío.";
    return "";
  }
  function actualizarControles() {
    const puede = apiConfigurada && puedeImportar();
    $("imp-importar").disabled = !puede || enCurso || !$("imp-archivo").files.length || Boolean(validarArchivo());
    $("imp-archivo").disabled = !puede || enCurso;
    $("imp-plantilla").disabled = !puede || descargando;
    $("imp-historial-filas").querySelectorAll("button[data-id]").forEach(b => { b.disabled = enCurso; });
  }

  /* ---------- Último cierre ---------- */
  async function cargarCierre() {
    const g = generacion;
    $("imp-cierre").textContent = "Consultando…";
    try {
      const d = await (await pedir("/importaciones/cierre")).json();
      if (g !== generacion) return;
      $("imp-cierre").innerHTML = "<b>" + fechaCorta(d.ultimo_cierre) + "</b>" +
        (d.fecha_calculo ? " · Índice calculado para el " + fechaCorta(d.fecha_calculo) : "");
    } catch (e) {
      if (g !== generacion || e.estado === 401) return;
      $("imp-cierre").textContent = "No se pudo consultar el último cierre. " + e.message;
    }
  }

  /* ---------- Plantilla ---------- */
  async function descargarPlantilla() {
    if (!puedeImportar() || descargando) return;
    mensaje(""); descargando = true; actualizarControles();
    try {
      // Un enlace simple no envía el token y la API respondería 401: se descarga con fetch.
      const blob = await (await pedir("/importaciones/plantilla")).blob();
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href: url, download: "plantilla_importacion_vigiamerma.xlsx" });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      if (e.estado !== 401) mensaje(e.message);
    } finally {
      descargando = false; actualizarControles();
    }
  }

  /* ---------- Avance y resultado ---------- */
  function pintarAvance(d) {
    const indice = ETAPAS_IMPORTACION.findIndex(([clave]) => clave === d.etapa);
    const exito = ["terminado", "terminado_con_rechazos", "ya_procesado"].includes(d.estado);
    const fallo = ["rechazado", "fallido"].includes(d.estado);
    $("imp-etapas").innerHTML = ETAPAS_IMPORTACION.map(([, texto], i) => {
      let clase = "", marca = "", actual = "";
      if (exito || i < indice) { clase = "hecha"; marca = "✓ "; }
      else if (i === indice) { clase = fallo ? "error" : "actual"; marca = fallo ? "✕ " : ""; actual = fallo ? "" : ' aria-current="step"'; }
      return '<li class="' + clase + '"' + actual + ">" + marca + esc(texto) + "</li>";
    }).join("");
    const [texto, clase] = ESTADOS_IMPORTACION[d.estado] || [d.estado || "Estado desconocido", "b-rol"];
    $("imp-estado").innerHTML = '<span class="badge ' + clase + '">' + esc(texto) + "</span> " + esc(d.mensaje || "");
  }

  const tabla = (columnas, filas, vacio) => filas.length
    ? '<div class="tabla-scroll"><table><thead><tr>' + columnas.map(c => "<th>" + esc(c) + "</th>").join("") + "</tr></thead><tbody>" + filas.join("") + "</tbody></table></div>"
    : '<p class="vacio">' + esc(vacio) + "</p>";

  function pintarResultado(d) {
    const avisos = Array.isArray(d.avisos) ? d.avisos : [];
    let html = avisos.length ? '<div class="card"><h2 class="seccion">Avisos</h2><ul class="registro">' + avisos.map(a => "<li>" + esc(a) + "</li>").join("") + "</ul></div>" : "";

    const hojas = Object.entries(d.hojas || {});
    if (hojas.length) {
      html += '<div class="card"><h2 class="seccion">Filas por hoja</h2>' + tabla(["Hoja", "Recibidas", "Cargadas", "Nuevas", "Rechazadas"],
        hojas.map(([k, h]) => "<tr><td>" + esc(NOMBRES_HOJA[k] || k) + "</td><td>" + num(h?.recibidas) + "</td><td>" + num(h?.cargadas) +
          "</td><td>" + num(h?.nuevas) + "</td><td>" + num(h?.rechazadas) + "</td></tr>"), "") + "</div>";
    }
    const rechazos = Array.isArray(d.rechazos) ? d.rechazos : [];
    if (rechazos.length) {
      const total = d.rechazos_total ?? rechazos.length;
      html += '<div class="card"><h2 class="seccion">Filas rechazadas</h2><p>Corrígelas en el Excel y vuelve a subir solo esas filas. El número de fila es el de Excel, con el encabezado como fila 1.' +
        (total > rechazos.length ? " Se muestran las primeras " + num(rechazos.length) + " de " + num(total) + "." : "") + "</p>" +
        tabla(["Hoja", "Fila", "Motivo"], rechazos.map(r => "<tr><td>" + esc(r.hoja || "—") + "</td><td>" + (r.fila == null ? "—" : esc(r.fila)) + "</td><td>" + esc(r.motivo || "—") + "</td></tr>"), "") + "</div>";
    }
    const alertas = Array.isArray(d.alertas) ? d.alertas : [];
    if (alertas.length) {
      html += '<div class="card"><h2 class="seccion">Alertas generadas</h2><p>Alertas de riesgo alto creadas por esta importación.</p>' +
        tabla(["Producto", "Área", "Índice de riesgo", "Unid. en riesgo"], alertas.map(a => '<tr><td class="nombre"><b>' + esc(a.descripcion || a.sku) + "</b><small>SKU " + esc(a.sku) +
          "</small></td><td>" + esc(a.area || "—") + "</td><td>" + porcentaje(a.indice_riesgo) + "</td><td>" + num(a.unidades_riesgo) + "</td></tr>"), "") + "</div>";
    }
    $("imp-resultado").innerHTML = html; $("imp-resultado").hidden = !html;
  }

  /* ---------- Historial ---------- */
  function pintarHistorial(lista) {
    $("imp-historial-filas").innerHTML = lista.map(h => {
      const t = h.totales;
      const [texto, clase] = ESTADOS_IMPORTACION[h.estado] || [h.estado || "—", "b-rol"];
      return "<tr><td>" + fechaHora(h.creado_en) + "</td><td>" + esc(h.usuario || "—") + "</td><td>" + esc(h.archivo || "—") +
        '</td><td><span class="badge ' + clase + '">' + esc(texto) + "</span></td><td>" +
        (t ? num(t.cargadas) + " de " + num(t.recibidas) + (t.rechazadas ? " · " + num(t.rechazadas) + " rechazadas" : "") : "—") +
        "</td><td>" + (h.alertas == null ? "—" : num(h.alertas)) + '</td><td><button type="button" class="btn sec" data-id="' + esc(h.id) + '">Ver resultado</button></td></tr>';
    }).join("");
    $("imp-historial-vacio").hidden = lista.length > 0;
    $("imp-historial-tabla").hidden = lista.length === 0;
    actualizarControles();
  }
  async function cargarHistorial(reanudar) {
    const g = generacion;
    try {
      const lista = await (await pedir("/importaciones?limite=20")).json();
      if (g !== generacion) return;
      historialCargado = Array.isArray(lista) ? lista : [];
      pintarHistorial(historialCargado);
      // Si el usuario salió de la página con una importación en curso, al volver se retoma desde el historial.
      const enProceso = historialCargado.find(h => h.id && !esFinal(h.estado));
      if (reanudar && enProceso && !enCurso) seguir(enProceso.id);
    } catch (e) {
      if (g !== generacion || e.estado === 401) return;
      $("imp-historial-vacio").hidden = false; $("imp-historial-tabla").hidden = true;
      $("imp-historial-vacio").textContent = "No se pudo cargar el historial. " + e.message;
    }
  }
  async function verResultado(id) {
    if (enCurso || !puedeImportar()) return;
    mensaje("");
    try {
      const d = await (await pedir("/importaciones/" + encodeURIComponent(id))).json();
      if (!esFinal(d.estado)) { seguir(id); return; }
      $("imp-avance").hidden = false; pintarAvance(d); pintarResultado(d);
      $("imp-avance").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      if (e.estado !== 401) mensaje(e.message);
    }
  }

  /* ---------- Seguimiento ---------- */
  function terminarSeguimiento(texto) {
    enCurso = false;
    if (texto) mensaje(texto);
    actualizarControles();
  }
  function seguir(id) {
    const g = ++generacion;
    clearTimeout(temporizador);
    enCurso = true;
    let fallos = 0;
    const inicio = Date.now();
    $("imp-resultado").hidden = true; $("imp-resultado").innerHTML = "";
    $("imp-avance").hidden = false; $("imp-red").hidden = true;
    pintarAvance({ estado: "en_cola", etapa: "recibido" });
    actualizarControles();
    const ciclo = async () => {
      try {
        const d = await (await pedir("/importaciones/" + encodeURIComponent(id))).json();
        if (g !== generacion) return;
        fallos = 0; $("imp-red").hidden = true;
        pintarAvance(d);
        if (esFinal(d.estado)) {
          enCurso = false; pintarResultado(d); actualizarControles();
          cargarCierre(); cargarHistorial(false);
          return;
        }
      } catch (e) {
        if (g !== generacion || e.estado === 401) return;
        // Un error 4xx no se arregla reintentando; los errores de red y los 5xx se siguen consultando.
        if (e.estado >= 400 && e.estado < 500) { terminarSeguimiento(e.message); return; }
        fallos++;
        $("imp-red").hidden = false;
        if (fallos >= MAX_FALLOS_SEGUIDOS) { terminarSeguimiento("Se perdió la conexión con el servidor. Revisa el historial en unos minutos para ver cómo terminó la importación."); return; }
      }
      if (Date.now() - inicio > MAX_ESPERA_IMPORTACION) { terminarSeguimiento("La importación tarda más de lo normal. Revisa el historial más tarde."); return; }
      temporizador = setTimeout(ciclo, INTERVALO_CONSULTA);
    };
    ciclo();
  }

  /* ---------- Envío del archivo ---------- */
  async function subir() {
    if (!puedeImportar() || enCurso) return;
    mensaje("");
    const f = $("imp-archivo").files[0];
    if (!f) { mensaje("Selecciona un archivo Excel (.xlsx)."); return; }
    const problema = validarArchivo();
    if (problema) { mensaje(problema); return; }
    enCurso = true; actualizarControles();
    try {
      const datos = new FormData();
      datos.append("archivo", f, f.name);
      const respuesta = await (await pedir("/importaciones", { method: "POST", body: datos })).json();
      if (!respuesta.id) throw new ErrorApiImportacion(0, "La API no devolvió el identificador de la importación.");
      $("imp-archivo").value = "";
      seguir(respuesta.id);
    } catch (e) {
      enCurso = false;
      if (e.estado === 401) return;
      mensaje(e.message, e.estado === 409 ? "info" : undefined);
      // El 409 es normal: se muestra el mensaje y se sigue la importación en curso, sin reintentar el envío.
      if (e.estado === 409) cargarHistorial(true);
      actualizarControles();
    }
  }

  /* ---------- Eventos ---------- */
  $("imp-plantilla").addEventListener("click", descargarPlantilla);
  $("imp-importar").addEventListener("click", subir);
  $("imp-archivo").addEventListener("change", () => { mensaje(validarArchivo()); actualizarControles(); });
  $("imp-historial-filas").addEventListener("click", e => {
    const b = e.target.closest("button[data-id]");
    if (b) verResultado(b.dataset.id);
  });

  /* ---------- Entrada y salida de la vista ---------- */
  function detener() {
    generacion++; clearTimeout(temporizador); temporizador = null; enCurso = false;
  }
  function mostrar() {
    detener();
    $("imp-archivo").value = ""; mensaje("");
    $("imp-avance").hidden = true; $("imp-resultado").hidden = true; $("imp-resultado").innerHTML = "";
    $("imp-demo").hidden = apiConfigurada;
    $("imp-contenido").hidden = !apiConfigurada;
    actualizarControles();
    // En modo demostración no hay API: no se envía nada ni se simula una importación.
    if (!apiConfigurada || !puedeImportar()) return;
    cargarCierre(); cargarHistorial(true);
  }
  return { mostrar, ocultar: detener, enCurso: () => enCurso };
}
