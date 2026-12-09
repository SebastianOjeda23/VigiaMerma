/* La asignación simulada reutiliza el catálogo del portal y guarda solo relaciones entre identificadores. */
function iniciarTrabajadores(usuariosDemo, tienePermiso, apiConfigurada, api, normalizar) {
  const clave = "vigiamerma.asignaciones-areas.v1";
  const areas = new Map([
    ["lacteos", "Lácteos"], ["quesos", "Quesos"], ["panaderia", "Panadería"],
    ["pasteleria", "Pastelería"], ["platos-preparados", "Platos preparados"],
    ["carnes", "Carnes"], ["pescados-mariscos", "Pescados y mariscos"],
    ["frutas-verduras", "Frutas y verduras"], ["congelados", "Congelados"]
  ]);
  // Un acceso revocado no inicia sesión en la app ni debe recibir alertas: no se lista (al restaurarlo vuelve con sus áreas).
  const esTrabajadorActivo = usuario => usuario.rol === "operativo" && usuario.activo !== false;
  const trabajadores = new Map(usuariosDemo.filter(esTrabajadorActivo)
    .map(usuario => [String(usuario.id), usuario]));
  const elemento = id => document.getElementById(id);
  const lista = elemento("trabajadores-lista");
  const buscar = elemento("trabajadores-busca");
  const filtroArea = elemento("trabajadores-area");
  const filtroAsignacion = elemento("trabajadores-asignacion");
  const dialogo = elemento("dlg-areas");
  const opciones = elemento("areas-opciones");
  const omnicanal = elemento("areas-omnicanal");
  const puedeEditar = () => tienePermiso(); // el backend valida el permiso real
  let asignaciones = new Map();
  let trabajadorEditado = null;

  let casillas = [];
  // Se vuelve a llamar cuando la API entrega el catálogo real de áreas.
  function montarAreas() {
    filtroArea.replaceChildren(new Option("Todas las áreas", ""));
    opciones.replaceChildren();
    for (const [id, etiqueta] of areas) {
      filtroArea.add(new Option(etiqueta, id));
      const label = document.createElement("label");
      const casilla = document.createElement("input");
      casilla.type = "checkbox";
      casilla.value = id;
      label.append(casilla, document.createTextNode(etiqueta));
      opciones.append(label);
    }
    casillas = [...opciones.querySelectorAll("input")];
  }
  montarAreas();

  function avisar(id, mensaje) {
    const aviso = elemento(id);
    aviso.textContent = mensaje;
    aviso.hidden = !mensaje;
  }

  // Se distingue un almacén inaccesible de un documento que se puede recuperar parcialmente.
  function leerAsignaciones() {
    const datos = new Map();
    let texto;
    try {
      texto = localStorage.getItem(clave);
    } catch {
      return { datos, inaccesible: true };
    }
    if (texto === null) return { datos };

    let objeto;
    try { objeto = JSON.parse(texto); } catch { return { datos, invalido: true }; }
    if (!objeto || typeof objeto !== "object" || Array.isArray(objeto)) return { datos, invalido: true };

    let invalido = false;
    for (const [id, valores] of Object.entries(objeto)) {
      if (!trabajadores.has(id) || !Array.isArray(valores)) {
        invalido = true;
        continue;
      }
      const validas = [...new Set(valores.filter(area => areas.has(area)))];
      if (validas.length !== valores.length) invalido = true;
      // Un arreglo vacío guardado tiene prioridad sobre las áreas iniciales.
      if (validas.length || !valores.length) datos.set(id, validas);
    }
    return { datos, invalido };
  }

  function textoFila(etiqueta, texto, clase) {
    const nodo = document.createElement(etiqueta);
    nodo.textContent = texto;
    if (clase) nodo.className = clase;
    return nodo;
  }

  function areasDe(id, trabajador) {
    if (asignaciones.has(id)) return asignaciones.get(id);
    // Omnicanal se deriva del catálogo vigente de áreas.
    return trabajador.areasIniciales === "omnicanal" ? [...areas.keys()] : (trabajador.areasIniciales || []).filter(area => areas.has(area));
  }

  function crearFila(id, trabajador, asignadas) {
    const fila = document.createElement("li");
    fila.className = "card";
    const perfil = document.createElement("div");
    perfil.className = "perfil-trabajador";
    const iniciales = trabajador.nombre.trim().split(/\s+/).slice(0, 2).map(palabra => palabra[0]).join("").toUpperCase();
    const avatar = textoFila("span", iniciales, "avatar-trabajador");
    avatar.setAttribute("aria-hidden", "true");
    const nombre = document.createElement("div");
    nombre.className = "nombre";
    nombre.append(textoFila("b", trabajador.nombre));
    if (trabajador.correo) nombre.append(textoFila("small", trabajador.correo));
    const etiquetas = document.createElement("div");
    etiquetas.className = "areas-trabajador";
    if (!asignadas.length) etiquetas.append(textoFila("span", "Sin áreas asignadas", "badge b-rol"));
    if (asignadas.length === areas.size) etiquetas.append(textoFila("span", "Omnicanal", "badge omnicanal"));
    for (const area of asignadas) etiquetas.append(textoFila("span", areas.get(area), "badge b-act"));
    nombre.append(etiquetas);
    perfil.append(avatar, nombre);
    const editar = textoFila("button", "Editar áreas", "btn sec editar-areas");
    editar.prepend(elemento("icono-editar-areas").content.cloneNode(true));
    editar.type = "button";
    editar.dataset.trabajador = id;
    editar.setAttribute("aria-label", "Editar áreas de " + trabajador.nombre);
    fila.append(perfil, editar);
    return fila;
  }

  // Los indicadores describen el catálogo completo y los filtros solo afectan al listado.
  function pintarListado() {
    const consulta = buscar.value.trim().toLowerCase();
    const estado = filtroAsignacion.value;
    const filas = [];
    let sinAreas = 0;
    for (const [id, trabajador] of trabajadores) {
      const asignadas = areasDe(id, trabajador);
      if (!asignadas.length) sinAreas++;
      const coincide = [trabajador.nombre, trabajador.correo || ""].some(valor => valor.toLowerCase().includes(consulta));
      if (!coincide || (filtroArea.value && !asignadas.includes(filtroArea.value))) continue;
      if (estado === "sin-areas" && asignadas.length) continue;
      if (estado === "omnicanal" && asignadas.length !== areas.size) continue;
      filas.push(crearFila(id, trabajador, asignadas));
    }
    elemento("trabajadores-total").textContent = trabajadores.size;
    elemento("trabajadores-total-areas").textContent = areas.size;
    elemento("trabajadores-sin-areas").textContent = sinAreas;
    elemento("trabajadores-vacio").hidden = filas.length > 0;
    lista.replaceChildren(...filas);
  }

  function seleccionadas() {
    return casillas.filter(casilla => casilla.checked).map(casilla => casilla.value);
  }

  function actualizarSeleccion() {
    const cantidad = seleccionadas().length;
    omnicanal.checked = cantidad === areas.size;
    omnicanal.indeterminate = cantidad > 0 && cantidad < areas.size;
    elemento("areas-cantidad").textContent = cantidad + " de " + areas.size + " áreas seleccionadas.";
    elemento("areas-advertencia").hidden = cantidad > 0;
  }

  function abrirEditor(id) {
    if (!puedeEditar() || !trabajadores.has(id)) return;
    trabajadorEditado = id;
    const trabajador = trabajadores.get(id);
    const asignadas = areasDe(id, trabajador);
    elemento("areas-trabajador").textContent = trabajador.nombre;
    elemento("areas-actuales").textContent = asignadas.length
      ? "Áreas actuales: " + asignadas.map(area => areas.get(area)).join(", ")
      : "Actualmente sin áreas asignadas.";
    casillas.forEach(casilla => { casilla.checked = asignadas.includes(casilla.value); });
    avisar("areas-error", "");
    actualizarSeleccion();
    dialogo.showModal();
  }

  function cerrarEditor(restaurarFoco) {
    if (!dialogo.open) return;
    const id = trabajadorEditado;
    trabajadorEditado = null;
    dialogo.close();
    if (!restaurarFoco) return;
    const editar = [...lista.querySelectorAll("button")].find(boton => boton.dataset.trabajador === id);
    const destino = editar || buscar;
    destino.focus({ preventScroll: true });
    destino.scrollIntoView({ block: "nearest" });
  }

  // Solo se cambia la vista después de guardar correctamente. Cancelar descarta las casillas editadas.
  async function guardarAsignacion(evento) {
    evento.preventDefault();
    if (!puedeEditar() || !dialogo.open || !trabajadores.has(trabajadorEditado)) return;
    const nuevasAreas = seleccionadas();
    if (nuevasAreas.some(area => !areas.has(area)) || new Set(nuevasAreas).size !== nuevasAreas.length) {
      avisar("areas-error", "La selección contiene áreas inválidas o repetidas. Cancela y vuelve a abrir la edición.");
      return;
    }

    if (apiConfigurada) {
      const id = trabajadorEditado;
      try {
        const u = normalizar(await api("/usuarios/" + encodeURIComponent(id) + "/areas", { method: "PUT", body: JSON.stringify({ areas: nuevasAreas }) }));
        trabajadores.get(id).areasIniciales = u.areasIniciales;
      } catch (err) {
        avisar("areas-error", err.message === "403" ? "No tienes permiso para asignar áreas."
          : "No se pudieron guardar las áreas en el servidor. Puedes reintentar o cancelar.");
        return;
      }
      if (trabajadorEditado !== id) return; // el diálogo se cerró mientras se guardaba
      avisar("trabajadores-aviso", "");
      const nombre = trabajadores.get(id).nombre;
      elemento("trabajadores-confirmacion").textContent = nuevasAreas.length
        ? "Áreas guardadas para " + nombre + "." : nombre + " quedó sin áreas asignadas.";
      pintarListado();
      cerrarEditor(true);
      return;
    }
    // Leer otra vez conserva las asignaciones de otros operarios guardadas desde otra pestaña.
    const { datos, inaccesible } = leerAsignaciones();
    if (inaccesible) {
      avisar("areas-error", "No se pudieron leer las asignaciones locales. Los cambios siguen sin guardarse.");
      return;
    }
    datos.set(trabajadorEditado, nuevasAreas);
    try {
      localStorage.setItem(clave, JSON.stringify(Object.fromEntries(datos)));
    } catch {
      avisar("areas-error", "Este navegador no pudo guardar los cambios. Puedes reintentar o cancelar.");
      return;
    }

    asignaciones = datos;
    avisar("trabajadores-aviso", "");
    const nombre = trabajadores.get(trabajadorEditado).nombre;
    elemento("trabajadores-confirmacion").textContent = nuevasAreas.length
      ? "Áreas guardadas en este navegador para " + nombre + "."
      : nombre + " quedó sin áreas asignadas. El cambio se guardó en este navegador.";
    pintarListado();
    cerrarEditor(true);
  }

  async function mostrar() {
    if (!tienePermiso()) return;
    elemento("trabajadores-demo").hidden = false;
    elemento("trabajadores-confirmacion").textContent = "";
    if (apiConfigurada) {
      avisar("trabajadores-aviso", "");
      try {
        const [listaAreas, usuarios] = await Promise.all([api("/areas"), api("/usuarios")]);
        areas.clear();
        listaAreas.forEach(area => areas.set(area.codigo, area.nombre));
        montarAreas();
        trabajadores.clear();
        usuarios.map(normalizar).filter(esTrabajadorActivo).forEach(u => trabajadores.set(String(u.id), u));
      } catch {
        trabajadores.clear();
        avisar("trabajadores-aviso", "No se pudo cargar la lista de trabajadores desde el servidor.");
      }
      pintarListado();
      return;
    }

    const { datos, inaccesible, invalido } = leerAsignaciones();
    asignaciones = datos;
    const mensaje = inaccesible ? "No se pudieron leer las asignaciones de este navegador."
      : invalido ? "Se ignoraron asignaciones locales dañadas o inválidas." : "";
    avisar("trabajadores-aviso", mensaje);
    elemento("trabajadores-confirmacion").textContent = "";
    pintarListado();
  }

  buscar.addEventListener("input", pintarListado);
  filtroArea.addEventListener("change", pintarListado);
  filtroAsignacion.addEventListener("change", pintarListado);
  lista.addEventListener("click", evento => {
    const editar = evento.target.closest("button[data-trabajador]");
    if (editar) abrirEditor(editar.dataset.trabajador);
  });
  omnicanal.addEventListener("change", () => {
    casillas.forEach(casilla => { casilla.checked = omnicanal.checked; });
    actualizarSeleccion();
  });
  opciones.addEventListener("change", actualizarSeleccion);
  elemento("areas-cancelar").addEventListener("click", () => cerrarEditor(true));
  dialogo.addEventListener("cancel", evento => {
    evento.preventDefault();
    cerrarEditor(true);
  });
  elemento("form-areas").addEventListener("submit", guardarAsignacion);

  return { mostrar, ocultar: () => cerrarEditor(false) };
}
