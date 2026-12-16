/* ---------- Navegación ---------- */
// El enrutador ya desplaza cada vista al inicio. Evita que el historial restaure otra posición encima.
history.scrollRestoration = "manual";
const vistas = ["inicio", "reportes", "accesos", "preventiva", "importar"];
// Las rutas de las tarjetas definen las únicas subsecciones provisionales disponibles.
const vistasPreventivas = { trabajadores: "trabajadores", "productos-en-riesgo": "productos", alertas: "alertas", seguimiento: "seguimiento" };
const seccionesPreventivas = new Map(
  [...$("tarjetas-preventiva").querySelectorAll("[data-ir]")].map(tarjeta =>
    [tarjeta.dataset.ir.split("/")[1], tarjeta.querySelector("strong").textContent])
);

// La comprobación se aplica al menú y a la ruta, incluso si se escribe el hash directamente.
function puedeVerPreventiva() {
  return SesionWeb.permiteRol(sesion?.rol);
}

// Importar datos: jefatura y administrador. La API vuelve a comprobar el rol en cada ruta.
function puedeImportarDatos() {
  return SesionWeb.permiteRol(sesion?.rol);
}

function puedeGestionarAccesos() {
  return sesion?.rol === "administrador";
}

function ir(v, n) {
  if (v === "reportes") n = n || repActual + 1;
  location.hash = n ? v + "/" + n : v;
}
function ruta() {
  if (!sesion) return;
  const [v, n] = location.hash.slice(1).split("/");
  if (v === "preventiva" && !puedeVerPreventiva()) {
    // Reemplazar la ruta rechazada evita dejarla como paso en el historial.
    location.replace("#inicio");
    return;
  }
  if (v === "importar" && !puedeImportarDatos()) {
    location.replace("#inicio");
    return;
  }
  vista = vistas.includes(v) ? v : "inicio";
  if (vista !== "preventiva" || n !== "trabajadores") moduloTrabajadores.ocultar();
  if (vista !== "preventiva") moduloPreventiva.ocultar();
  if (vista !== "importar") moduloImportar.ocultar();
  if (vista === "reportes") repActual = Math.max(0, Math.min(REPORTES.length - 1, (parseInt(n, 10) || 1) - 1));
  vistas.forEach(x => $("v-" + x).hidden = x !== vista);
  document.querySelectorAll(".nav [data-vista]").forEach(b =>
    b.dataset.vista === vista ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (vista === "reportes") pintarReporte();
  if (vista === "accesos") pintarAccesos();
  if (vista === "preventiva") pintarPreventiva(n);
  if (vista === "importar") { moduloImportar.mostrar(); $("importar-titulo").focus({ preventScroll: true }); }
  menu(false); window.scrollTo(0, 0);
}
document.querySelectorAll("[data-vista]").forEach(b => { if (b.id !== "btn-menu") b.addEventListener("click", () => ir(b.dataset.vista)); });
document.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => { const [v, n] = b.dataset.ir.split("/"); ir(v, n); }));
window.addEventListener("hashchange", ruta);

// Renderizar y enfocar sin desplazar permite llevar al inicio la vista que ya está visible.
function pintarPreventiva(seccion) {
  const titulo = seccionesPreventivas.get(seccion);
  const destino = vistasPreventivas[seccion];
  $("preventiva-inicio").hidden = !!titulo;
  Object.entries(vistasPreventivas).forEach(([k, v]) => { $("v-" + v).hidden = k !== seccion; });
  if (seccion === "trabajadores") moduloTrabajadores.mostrar();
  else if (destino) moduloPreventiva.mostrar(destino);
  $(destino ? destino + "-titulo" : "preventiva-titulo").focus({ preventScroll: true });
}

// La barra puede ocupar varias filas. Su altura se actualiza al cambiar el ancho o la sesión.
const barra = document.querySelector(".barra");
function actualizarAltoBarra() {
  document.documentElement.style.setProperty("--alto-barra", barra.offsetHeight + "px");
}
new ResizeObserver(actualizarAltoBarra).observe(barra);

/* ---------- Menú desplegable ---------- */
const lista = $("lista"), btnMenu = $("btn-menu");
function menu(abrir) { lista.hidden = !abrir; btnMenu.setAttribute("aria-expanded", String(abrir)); }
REPORTES.forEach((r, i) => {
  const li = document.createElement("li"); li.setAttribute("role", "none");
  li.innerHTML = '<button type="button" role="menuitem"><span class="ins">' + r.codigo + '</span><span><span class="t">' + esc(r.nombre) + '</span><span class="d">' + esc(r.desc) + '</span></span></button>';
  li.firstChild.addEventListener("click", () => ir("reportes", i + 1));
  lista.appendChild(li);
});
btnMenu.addEventListener("click", () => { const a = lista.hidden; menu(a); if (a) lista.querySelector("button").focus(); });
document.addEventListener("click", e => { if (!e.target.closest(".menu")) menu(false); });
document.addEventListener("keydown", e => {
  if (lista.hidden) return;
  const it = [...lista.querySelectorAll("button")], k = it.indexOf(document.activeElement);
  if (e.key === "Escape") { menu(false); btnMenu.focus(); }
  if (e.key === "ArrowDown") { e.preventDefault(); it[(k + 1) % it.length].focus(); }
  if (e.key === "ArrowUp") { e.preventDefault(); it[(k - 1 + it.length) % it.length].focus(); }
});

/* ---------- Inicio y reportes ---------- */
REPORTES.forEach((r, i) => {
  const c = document.createElement("button"); c.type = "button"; c.className = "card link";
  c.innerHTML = '<div class="ins">' + r.codigo + '</div><h3>' + esc(r.nombre) + '</h3><p>' + esc(r.desc) + '</p>';
  c.addEventListener("click", () => ir("reportes", i + 1)); $("tarjetas").appendChild(c);
  const t = document.createElement("button"); t.type = "button"; t.role = "tab"; t.textContent = r.codigo + " · " + r.nombre;
  t.addEventListener("click", () => ir("reportes", i + 1)); $("tabs").appendChild(t);
});
function pintarReporte() {
  const ok = !!sesion;
  $("rep-bloqueo").hidden = ok; $("tabs").hidden = !ok; document.querySelector("#v-reportes .visor").hidden = !ok;
  if (!ok) { $("reporte").removeAttribute("src"); return; }
  const r = REPORTES[repActual];
  $("titulo").textContent = r.codigo + " · " + r.nombre; $("desc").textContent = r.desc;
  $("tabs").querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-selected", String(k === repActual)));
  const url = URL_REPORTE ? (r.pagina ? URL_REPORTE + "&pageName=" + encodeURIComponent(r.pagina) : URL_REPORTE) + OPCIONES_VISOR : "";
  $("aviso").hidden = !!url; $("reporte").hidden = !url;
  if (url && $("reporte").getAttribute("src") !== url) $("reporte").src = url;
}
$("pantalla").addEventListener("click", () => { const e = $("contenedor"); if (e.requestFullscreen) e.requestFullscreen(); });

/* ---------- Sesión (el inicio de sesión está en login.html) ---------- */
function salir() { SesionWeb.borrar(); location.replace("login.html"); }
async function api(ruta, op) {
  const r = await fetch(API_URL + ruta, Object.assign({}, op, { headers: Object.assign({}, op && op.body ? { "Content-Type": "application/json" } : {}, token ? { Authorization: "Bearer " + token } : {}) }));
  if (r.status === 401) salir();
  if (!r.ok) throw new Error(r.status); return r.json();
}
function pintarSesion() {
  $("chip").hidden = !sesion; $("btn-sesion").textContent = "Salir";
  // Mantener oculta la opción hasta conocer el rol de la sesión.
  $("btn-preventiva").hidden = !puedeVerPreventiva();
  $("btn-accesos").hidden = !puedeGestionarAccesos();
  $("btn-importar").hidden = !puedeImportarDatos();
  if (sesion) $("chip").textContent = sesion.nombre + " · " + (ROLES[sesion.rol] || sesion.rol);
}
$("btn-sesion").addEventListener("click", salir);
