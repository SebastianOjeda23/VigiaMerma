/* Vistas de Gestión preventiva: productos en riesgo, alertas y seguimiento.
   Con API_URL usa /riesgo y /alertas. Sin API_URL trabaja con datos ficticios en memoria. */
function iniciarGestionPreventiva(apiConfigurada, api, rolActual, nombreActual) {
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const AREAS = {
    lacteos: "Lácteos", quesos: "Quesos", panaderia: "Panadería", pasteleria: "Pastelería",
    "platos-preparados": "Platos preparados", carnes: "Carnes", "pescados-mariscos": "Pescados y mariscos",
    "frutas-verduras": "Frutas y verduras", congelados: "Congelados"
  };
  const INSTR = { retirar: "Retirar", rebajar: "Rebajar precio", reubicar: "Reubicar", revisar: "Revisar" };
  const ACCION = { retiro: "Retiro", rebaja: "Rebaja", reubicacion: "Reubicación", sin_accion: "Sin acción" };
  const NIVEL = { alto: "Alto", medio: "Medio", bajo: "Bajo" };
  const ESTADO = { pendiente: "Pendiente", revisada: "Revisada", atendida: "Atendida" };
  const claseNivel = { alto: "b-rev", medio: "b-rol", bajo: "b-act" };
  const claseEstado = { pendiente: "b-rev", revisada: "b-rol", atendida: "b-act" };
  const etiqueta = (mapa, k) => mapa[k] || k || "—";
  const area = c => AREAS[c] || c || "—";
  const num = (n, d = 0) => n == null ? "—" : Number(n).toLocaleString("es-CL", { maximumFractionDigits: d });
  const fecha = f => { if (!f) return "—"; const d = new Date(f.length === 10 ? f + "T00:00:00" : f); return isNaN(d) ? esc(f) : d.toLocaleString("es-CL", { dateStyle: "short", timeStyle: f.length > 10 ? "short" : undefined }); };
  const puedeEnviar = () => rolActual() === "jefatura";

  // ---- Datos de demostración (ficticios) ----
  const hoy = Date.now(), dia = 864e5;
  const iso = n => new Date(hoy + n * dia).toISOString().slice(0, 10);
  const P = (sku, descripcion, categoria, unidad_medida, stock, lotes, v, dhr, ur, ir, nivel) =>
    ({ sku, descripcion, categoria, unidad_medida, stock, lotes, fecha_vencimiento: iso(v), dhr, ur, ir, nivel });
  let productos = [], alertas = [], historial = [], cargado = false, filtrosListos = false;
  const demoProductos = () => [
    P("100234", "Yogurt batido frutilla 1 kg", "lacteos", "un", 84, 2, 3, 1, 52, 0.82, "alto"),
    P("100871", "Salmón filete fresco", "pescados-mariscos", "kg", 36, 1, 2, 0, 28, 0.78, "alto"),
    P("101552", "Pechuga de pollo bandeja", "carnes", "kg", 60, 2, 4, 2, 31, 0.64, "alto"),
    P("102310", "Queso gauda laminado 250 g", "quesos", "un", 120, 3, 9, 6, 45, 0.47, "medio"),
    P("103008", "Pan de molde blanco", "panaderia", "un", 95, 2, 5, 3, 40, 0.44, "medio"),
    P("104420", "Palta Hass malla", "frutas-verduras", "kg", 70, 2, 6, 4, 22, 0.39, "medio"),
    P("105115", "Ensalada lista mix verde", "platos-preparados", "un", 48, 1, 4, 2, 18, 0.35, "medio"),
    P("106340", "Torta de mil hojas 1 kg", "pasteleria", "un", 14, 1, 7, 5, 3, 0.18, "bajo"),
    P("107002", "Helado vainilla 1 L", "congelados", "un", 200, 4, 60, 50, 6, 0.06, "bajo")
  ];
  const demoAlertas = () => [
    { alerta_id: 1, fecha: iso(-1), sku: "100234", descripcion: "Yogurt batido frutilla 1 kg", categoria: "lacteos", area: "lacteos", unidad_medida: "un", indice_riesgo: 0.82, unidades_riesgo: 52, estado: "pendiente", origen: "automatica", instruccion: null, comentario: null, lote: null, enviada_por: null, enviada_en: null, atendida_por: null, accion: null, unidades_accion: null, comentario_atencion: null, actualizada_en: iso(-1) },
    { alerta_id: 2, fecha: iso(-1), sku: "100871", descripcion: "Salmón filete fresco", categoria: "pescados-mariscos", area: "pescados-mariscos", unidad_medida: "kg", indice_riesgo: 0.78, unidades_riesgo: 28, estado: "revisada", origen: "jefatura", instruccion: "rebajar", comentario: "Rebajar 30% hoy antes de las 18:00", lote: null, enviada_por: "Marcela Pizarro", enviada_en: iso(-1), atendida_por: "Matías Contreras", accion: null, unidades_accion: null, comentario_atencion: null, actualizada_en: iso(0) },
    { alerta_id: 3, fecha: iso(-2), sku: "101552", descripcion: "Pechuga de pollo bandeja", categoria: "carnes", area: "carnes", unidad_medida: "kg", indice_riesgo: 0.64, unidades_riesgo: 31, estado: "atendida", origen: "automatica", instruccion: null, comentario: null, lote: null, enviada_por: null, enviada_en: null, atendida_por: "Tomás Araya", accion: "retiro", unidades_accion: 12, comentario_atencion: "Se retiraron 12 bandejas con fecha cercana", actualizada_en: iso(-1) }
  ];

  // ---- Carga ----
  async function cargar(forzar) {
    if (cargado && !forzar) return;
    if (apiConfigurada) {
      const [r, a] = await Promise.all([api("/riesgo"), api("/alertas")]);
      productos = r.productos || [];
      alertas = a || [];
    } else if (!cargado) { productos = demoProductos(); alertas = demoAlertas(); }
    cargado = true;
  }
  // Seguimiento necesita el historial completo: sin este parámetro la API solo entrega las alertas
  // del último cálculo (y las instrucciones sin atender), y las revisadas/atendidas antiguas desaparecen.
  async function cargarHistorial() {
    if (apiConfigurada) historial = (await api("/alertas?solo_ultimo_calculo=false")) || [];
  }
  function estadoVista(vista, msg, error) {
    const n = $(vista + "-aviso"); n.textContent = msg || ""; n.hidden = !msg; n.className = "nota";
    $(vista + "-contenido").hidden = !!error;
  }
  async function mostrar(vista) {
    $("productos-demo").hidden = $("alertas-demo").hidden = $("seguimiento-demo").hidden = apiConfigurada;
    try { estadoVista(vista, "", false); await cargar(vista === "alertas"); if (vista === "seguimiento" || vista === "alertas") await cargarHistorial(); }
    catch { estadoVista(vista, "No se pudo cargar la información. Intenta de nuevo más tarde.", true); return; }
    if (vista === "productos") pintarProductos();
    if (vista === "alertas") pintarAlertas();
    if (vista === "seguimiento") pintarSeguimiento();
  }
  // Las áreas del filtro salen de los datos recibidos, así coinciden con lo que entrega la API.
  function llenarAreas(sel, valores) {
    const previo = sel.value, claves = [...new Set(valores.filter(Boolean))].sort((a, b) => area(a).localeCompare(area(b), "es"));
    sel.replaceChildren(new Option("Todas las áreas", ""), ...claves.map(c => new Option(area(c), c)));
    sel.value = claves.includes(previo) ? previo : "";
  }
  const kpi = (id, n) => { $(id).textContent = n; };

  // ---- Productos en riesgo ----
  function pintarProductos() {
    llenarAreas($("productos-area"), productos.map(p => p.categoria));
    const q = $("productos-busca").value.trim().toLowerCase(), nv = $("productos-nivel").value, ar = $("productos-area").value;
    const vis = productos.filter(p => (!nv || p.nivel === nv) && (!ar || p.categoria === ar) &&
      (p.sku + " " + p.descripcion).toLowerCase().includes(q));
    const orden = $("productos-orden").value; // "" = mayor riesgo primero (orden de la API)
    if (orden) {
      const t = f => f ? new Date(f).getTime() : NaN, sentido = orden === "vence-lejos" ? -1 : 1;
      vis.sort((a, b) => { const x = t(a.fecha_vencimiento), y = t(b.fecha_vencimiento);
        if (isNaN(x) || isNaN(y)) return isNaN(x) - isNaN(y); // sin fecha al final
        return (x - y) * sentido; });
    }
    ["alto", "medio", "bajo"].forEach(n => kpi("productos-" + n, productos.filter(p => p.nivel === n).length));
    $("productos-vacio").hidden = vis.length > 0;
    $("productos-filas").innerHTML = vis.map(p => '<tr><td class="nombre"><b>' + esc(p.descripcion) + '</b><small>SKU ' + esc(p.sku) + ' · ' + esc(area(p.categoria)) + '</small></td>' +
      '<td><span class="badge ' + (claseNivel[p.nivel] || "b-rol") + '">' + esc(etiqueta(NIVEL, p.nivel)) + '</span></td>' +
      '<td>' + num(p.ir, 2) + '</td><td>' + num(p.ur) + ' ' + esc(p.unidad_medida) + '</td><td>' + num(p.stock) + '</td>' +
      '<td>' + (p.dhr == null ? "—" : p.dhr + " d") + '</td><td>' + fecha(p.fecha_vencimiento) + '</td>' +
      '<td style="text-align:right">' + (puedeEnviar() ? '<button type="button" class="btn sec" data-sku="' + esc(p.sku) + '">Enviar alerta</button>' : "") + '</td></tr>').join("");
  }

  // ---- Diálogo de alerta (solo jefatura) ----
  const dlg = $("dlg-alerta");
  function abrirAlerta(sku) {
    if (!puedeEnviar()) return;
    const sel = $("alerta-producto");
    sel.replaceChildren(...productos.map(p => new Option(p.descripcion + " (" + p.sku + ")", p.sku)));
    if (sku) sel.value = sku;
    $("alerta-instruccion").value = "revisar"; $("alerta-lote").value = ""; $("alerta-comentario").value = "";
    const e = $("alerta-error"); e.hidden = true;
    dlg.showModal();
  }
  async function enviarAlerta(ev) {
    ev.preventDefault();
    if (!puedeEnviar()) return;
    const cuerpo = { sku: $("alerta-producto").value, instruccion: $("alerta-instruccion").value,
      comentario: $("alerta-comentario").value.trim() || null, lote: $("alerta-lote").value.trim() || null };
    const err = $("alerta-error");
    if (!cuerpo.sku || !INSTR[cuerpo.instruccion]) { err.textContent = "Selecciona un producto y una instrucción."; err.hidden = false; return; }
    try {
      if (apiConfigurada) {
        await api("/alertas", { method: "POST", body: JSON.stringify(cuerpo) });
        await cargar(true);
      } else {
        const p = productos.find(x => x.sku === cuerpo.sku), ahora = new Date().toISOString();
        const abierta = alertas.find(a => a.sku === cuerpo.sku && a.estado !== "atendida");
        const datos = { instruccion: cuerpo.instruccion, comentario: cuerpo.comentario, lote: cuerpo.lote, origen: "jefatura", enviada_por: nombreActual(), enviada_en: ahora, estado: "pendiente", actualizada_en: ahora };
        if (abierta) Object.assign(abierta, datos); // evita duplicar la alerta del mismo producto
        else alertas.unshift(Object.assign({ alerta_id: Date.now(), fecha: ahora, sku: p.sku, descripcion: p.descripcion, categoria: p.categoria, area: p.categoria, unidad_medida: p.unidad_medida, indice_riesgo: p.ir, unidades_riesgo: p.ur, atendida_por: null, accion: null, unidades_accion: null, comentario_atencion: null }, datos));
      }
      dlg.close();
      const msg = $("alertas-confirmacion"); msg.textContent = "Alerta enviada al personal del área.";
      if (!$("v-productos").hidden) pintarProductos();
      if (!$("v-alertas").hidden) pintarAlertas();
    } catch (e) { err.textContent = "No se pudo enviar la alerta. Revisa los datos e intenta de nuevo."; err.hidden = false; }
  }
  $("f-alerta").addEventListener("submit", enviarAlerta);
  $("alerta-cancelar").addEventListener("click", () => dlg.close());
  $("productos-filas").addEventListener("click", e => { const b = e.target.closest("button[data-sku]"); if (b) abrirAlerta(b.dataset.sku); });
  $("alertas-nueva").addEventListener("click", () => abrirAlerta());

  // ---- Gestión de alertas ----
  // Alertas muestra lo vigente (último cálculo) y, además, las revisadas y atendidas de cálculos anteriores,
  // que la API no entrega por defecto. Las pendientes antiguas no se mezclan para no llenar la lista de ruido.
  function listaAlertas() {
    if (!apiConfigurada) return alertas;
    const ids = new Set(alertas.map(a => a.alerta_id));
    return alertas.concat(historial.filter(a => a.estado !== "pendiente" && !ids.has(a.alerta_id)));
  }
  function pintarAlertas() {
    const lista = listaAlertas();
    llenarAreas($("alertas-area"), lista.map(a => a.area || a.categoria));
    $("alertas-nueva").hidden = !puedeEnviar();
    const es = $("alertas-estado").value, ar = $("alertas-area").value, og = $("alertas-origen").value;
    const vis = lista.filter(a => (!es || a.estado === es) && (!ar || (a.area || a.categoria) === ar) && (!og || a.origen === og));
    $("alertas-vacio").hidden = vis.length > 0;
    $("alertas-lista").innerHTML = vis.map(a => '<li class="card item-alerta"><div class="cab"><div><b>' + esc(a.descripcion) + '</b>' +
      '<small>SKU ' + esc(a.sku) + ' · ' + esc(area(a.area)) + (a.lote ? ' · Lote ' + esc(a.lote) : '') + '</small></div>' +
      '<span class="badge ' + claseEstado[a.estado] + '">' + esc(etiqueta(ESTADO, a.estado)) + '</span></div>' +
      '<p><span class="badge b-rol">' + (a.origen === "jefatura" ? "Manual" : "Automática") + '</span> Riesgo ' + num(a.indice_riesgo, 2) + ' · ' + num(a.unidades_riesgo) + ' ' + esc(a.unidad_medida) + ' en riesgo</p>' +
      (a.instruccion ? '<p><b>Instrucción:</b> ' + esc(etiqueta(INSTR, a.instruccion)) + (a.comentario ? ' — ' + esc(a.comentario) : '') + '</p>' : '<p>Sin instrucción de la jefatura.</p>') +
      '<small>' + (a.enviada_por ? 'Enviada por ' + esc(a.enviada_por) + ' · ' + fecha(a.enviada_en) : 'Generada ' + fecha(a.fecha)) + '</small></li>').join("");
  }

  // ---- Seguimiento ----
  function pintarSeguimiento() {
    const lista = apiConfigurada ? historial : alertas; // en demostración las alertas ya incluyen todo
    llenarAreas($("seguimiento-area"), lista.map(a => a.area || a.categoria));
    const es = $("seguimiento-estado").value, ar = $("seguimiento-area").value;
    ["pendiente", "revisada", "atendida"].forEach(n => kpi("seguimiento-" + n, lista.filter(a => a.estado === n).length));
    const vis = lista.filter(a => (!es || a.estado === es) && (!ar || (a.area || a.categoria) === ar));
    $("seguimiento-vacio").hidden = vis.length > 0;
    $("seguimiento-filas").innerHTML = vis.map(a => '<tr><td class="nombre"><b>' + esc(a.descripcion) + '</b><small>SKU ' + esc(a.sku) + ' · ' + esc(area(a.area)) + '</small></td>' +
      '<td><span class="badge ' + claseEstado[a.estado] + '">' + esc(etiqueta(ESTADO, a.estado)) + '</span></td>' +
      '<td>' + esc(a.instruccion ? etiqueta(INSTR, a.instruccion) : "—") + '</td>' +
      '<td>' + esc(a.atendida_por || "—") + '</td>' +
      '<td>' + (a.accion ? esc(etiqueta(ACCION, a.accion)) + (a.unidades_accion != null ? ' (' + num(a.unidades_accion) + ' ' + esc(a.unidad_medida) + ')' : '') : "—") +
      (a.comentario_atencion ? '<small>' + esc(a.comentario_atencion) + '</small>' : '') + '</td>' +
      '<td>' + fecha(a.actualizada_en) + '</td></tr>').join("");
  }

  const repintar = { productos: pintarProductos, alertas: pintarAlertas, seguimiento: pintarSeguimiento };
  Object.entries(repintar).forEach(([v, f]) => document.querySelectorAll("#v-" + v + " [data-filtro]").forEach(el => el.addEventListener("input", () => cargado && f())));

  return { mostrar, ocultar() { if (dlg.open) dlg.close(); }, AREAS };
}
