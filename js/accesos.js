/* ---------- Gestión de accesos ---------- */
async function pintarAccesos() {
  const bloq = $("acc-bloqueo"), panel = $("acc-panel");
  panel.hidden = true; bloq.hidden = false;
  if (!sesion) { bloq.innerHTML = "<p><b>Esta sección es solo para el administrador.</b></p><p>Ingresa con tu cuenta para continuar.</p>"; return; }
  if (!puedeGestionarAccesos()) { bloq.innerHTML = "<p><b>No tienes permiso para ver esta sección.</b></p><p>Solo el administrador puede administrar accesos.</p>"; return; }
  if (!usuarios.length) {
    try { usuarios = API_URL ? (await api("/usuarios")).map(normalizarUsuario) : DEMO.map(u => Object.assign({}, u)); }
    catch (e) { bloq.innerHTML = "<p>No se pudo cargar la lista de personal. Intenta de nuevo más tarde.</p>"; return; }
  }
  // La sesión puede cambiar mientras se carga el listado.
  if (!puedeGestionarAccesos()) return;
  bloq.hidden = true; panel.hidden = false; $("nota-demo").hidden = !!API_URL; filas();
}
function filas() {
  const q = $("busca").value.trim().toLowerCase(), f = $("filtro").value;
  const vis = usuarios.filter(u => (f === "todos" || (f === "activos") === u.activo) &&
    [u.nombre, u.username, u.correo, u.cargo].join(" ").toLowerCase().includes(q));
  $("k-tot").textContent = usuarios.length;
  $("k-act").textContent = usuarios.filter(u => u.activo).length;
  $("k-rev").textContent = usuarios.filter(u => !u.activo).length;
  $("filas").innerHTML = vis.length ? vis.map(u =>
    '<tr class="' + (u.activo ? "" : "off") + '"><td class="nombre"><b>' + esc(u.nombre) + '</b><small>' + esc([u.cargo, u.correo || u.username].filter(Boolean).join(' · ')) + '</small></td>' +
    '<td><span class="badge b-rol">' + esc(ROLES[u.rol] || u.rol) + '</span></td>' +
    '<td><span class="badge ' + (u.activo ? "b-act" : "b-rev") + '">' + (u.activo ? "Con acceso" : "Revocado") + '</span></td>' +
    '<td style="text-align:right">' + (u.rol === "administrador" ? "" :
      '<button type="button" class="btn ' + (u.activo ? "peligro" : "sec") + '" data-id="' + esc(u.id) + '">' + (u.activo ? "Revocar acceso" : "Restaurar acceso") + '</button>') + '</td></tr>'
  ).join("") : '<tr><td colspan="4" class="vacio">No hay personas que coincidan.</td></tr>';
}
["busca", "filtro"].forEach(id => $(id).addEventListener("input", filas));

let objetivo = null;
$("filas").addEventListener("click", e => {
  const b = e.target.closest("button[data-id]"); if (!b) return;
  objetivo = usuarios.find(u => String(u.id) === b.dataset.id); if (!objetivo) return;
  const revocar = objetivo.activo;
  $("r-titulo").textContent = revocar ? "Revocar acceso" : "Restaurar acceso";
  $("r-texto").textContent = revocar
    ? objetivo.nombre + " dejará de poder ingresar al portal y a la app. Puedes restaurar el acceso más adelante."
    : objetivo.nombre + " volverá a poder ingresar al portal y a la app.";
  $("r-motivo-w").hidden = !revocar || !!API_URL; // la API no guarda motivo
  $("r-ok").textContent = revocar ? "Revocar acceso" : "Restaurar acceso";
  $("r-ok").className = "btn " + (revocar ? "peligro" : ""); $("dlg-rev").showModal();
});
$("r-cancel").addEventListener("click", () => $("dlg-rev").close());
$("f-rev").addEventListener("submit", async e => {
  e.preventDefault();
  if (!puedeGestionarAccesos() || !objetivo) return;
  const u = objetivo, activo = !u.activo, motivo = activo || API_URL ? "" : $("r-motivo").value;
  try {
    if (API_URL) await api("/usuarios/" + encodeURIComponent(u.id), { method: "PATCH", body: JSON.stringify({ activo }) });
    u.activo = activo;
    const h = new Date().toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
    registro.unshift(h + " · " + sesion.nombre + (activo ? " restauró el acceso de " : " revocó el acceso de ") + u.nombre + (motivo ? " (" + motivo + ")" : ""));
    $("registro").innerHTML = registro.map(x => "<li>" + esc(x) + "</li>").join(""); filas(); $("dlg-rev").close();
  } catch (err) { $("r-texto").textContent = "No se pudo guardar el cambio. Intenta de nuevo."; }
});

/* ---------- Alta de personas (solo administrador) ----------
   Contrato esperado: docs/crear-usuario-contrato.md. POST /usuarios aún no está confirmado en el backend.
   La restricción visual no es suficiente: la API debe rechazar con 403 a quien no sea administrador. */
const reglasAlta = { username: /^[a-z0-9._-]{3,30}$/, correo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ };

function errorAlta(texto) {
  const e = $("n-error"); e.textContent = texto; e.hidden = !texto;
}

// Devuelve el mensaje de error de la validación o una cadena vacía si los datos son correctos.
function validarAlta(d) {
  if (!d.nombre) return "Escribe el nombre completo.";
  if (!reglasAlta.username.test(d.username)) return "El usuario debe tener entre 3 y 30 caracteres: minúsculas, números, punto, guion o guion bajo.";
  if (!reglasAlta.correo.test(d.email)) return "Escribe un correo válido.";
  if (!ROLES[d.rol]) return "Selecciona un rol.";
  if (d.clave.length < 8) return "La contraseña temporal debe tener al menos 8 caracteres.";
  return "";
}

$("btn-nuevo-usuario").addEventListener("click", () => {
  if (!puedeGestionarAccesos()) return;
  $("f-nuevo").reset(); errorAlta("");
  $("dlg-nuevo").showModal(); $("n-nombre").focus();
});
$("n-cancel").addEventListener("click", () => $("dlg-nuevo").close());
// Al cerrar (botón, Escape o guardado) se borra la contraseña del formulario y se devuelve el foco.
$("dlg-nuevo").addEventListener("close", () => { $("f-nuevo").reset(); errorAlta(""); $("btn-nuevo-usuario").focus(); });

$("f-nuevo").addEventListener("submit", async e => {
  e.preventDefault();
  if (!puedeGestionarAccesos()) { $("dlg-nuevo").close(); return; }
  const datos = {
    nombre: $("n-nombre").value.trim(), username: $("n-username").value.trim().toLowerCase(),
    email: $("n-correo").value.trim(), rol: $("n-rol").value, clave: $("n-clave").value
  };
  const problema = validarAlta(datos);
  if (problema) { errorAlta(problema); return; }
  if (usuarios.some(u => (u.username || "").toLowerCase() === datos.username)) { errorAlta("Ese usuario ya existe."); return; }
  const boton = $("n-ok"); boton.disabled = true;
  try {
    let nuevo;
    if (API_URL) {
      nuevo = normalizarUsuario(await api("/usuarios", { method: "POST", body: JSON.stringify(datos) }));
    } else { // Modo demostración: se agrega solo a la lista en memoria; no se guarda ni se crea ninguna cuenta.
      nuevo = { id: Math.max(0, ...usuarios.map(u => Number(u.id) || 0)) + 1, username: datos.username, nombre: datos.nombre,
        correo: datos.email, cargo: "", rol: datos.rol, activo: true, areasIniciales: [] };
    }
    usuarios.push(nuevo);
    const h = new Date().toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" });
    registro.unshift(h + " · " + sesion.nombre + " creó el acceso de " + nuevo.nombre + " (" + (ROLES[nuevo.rol] || nuevo.rol) + ")");
    $("registro").innerHTML = registro.map(x => "<li>" + esc(x) + "</li>").join("");
    filas(); $("dlg-nuevo").close();
  } catch (err) {
    const codigo = String(err && err.message);
    errorAlta(codigo === "409" ? "Ese usuario o correo ya existe."
      : codigo === "403" ? "Tu cuenta no tiene permiso para crear usuarios."
      : codigo === "422" ? "La API rechazó los datos. Revisa el formato e intenta de nuevo."
      : "No se pudo crear la cuenta. Intenta de nuevo más tarde.");
  } finally { boton.disabled = false; }
});
