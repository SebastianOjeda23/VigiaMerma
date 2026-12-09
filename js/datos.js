/* ===== CONFIGURACIÓN =====
   URL_REPORTE: enlace de Archivo > Insertar informe > Sitio web o portal.
   REPORTES.pagina: tramo ReportSection... de cada página del informe.
   API_URL: está en config.js (compartido con login.html). Si queda vacía,
   la gestión de accesos funciona en modo demostración con datos de ejemplo.
   La API debe ofrecer (ver notas del chat):
     POST  /auth/login               -> formulario username/password -> { access_token, usuario }
     GET   /usuarios                 -> [ { usuario_id, username, nombre, email, rol, activo, areas: [{codigo, nombre}] } ]
     PATCH /usuarios/{usuario_id}    -> body { activo }
     GET   /areas                    -> [ { codigo, nombre } ]
     PUT   /usuarios/{usuario_id}/areas -> body { areas: [codigo] } */
const URL_REPORTE = "https://app.powerbi.com/reportEmbed?reportId=f0cfb75c-9f48-4f1f-b60e-90999b015f6d&autoAuth=true&ctid=38a1e0a1-b6b1-42e9-b3a9-597626670b17";
/* OPCIONES_VISOR: parámetros opcionales del visor. La barra de páginas se oculta con CSS (ver .marco).
   Agregar &filterPaneEnabled=false para ocultar también el panel Filtros. */
const OPCIONES_VISOR = "";
const REPORTES = [
  { codigo: "R1", nombre: "Dashboard general",   desc: "Resumen de merma, stock y ventas",        pagina: "66dc1a909c0923548793" },
  { codigo: "R2", nombre: "Productos en riesgo", desc: "Productos con mayor riesgo de merma",     pagina: "ea2ba0d70b66ad1a4518" },
  { codigo: "R3", nombre: "Histórico de merma",  desc: "Evolución mensual y motivos de merma",    pagina: "1ec90eff7e0bfe0a4f10" },
  { codigo: "R4", nombre: "Rotación y stock",    desc: "Rotación y stock por categoría",          pagina: "137a714aa4ebb8c6807e" }
];
/* ========================== */

// Catálogo ficticio compartido. Los correos de demostración solo se muestran como texto.
const DEMO = [
  { id: 1, nombre: "Camila Rojas", correo: "demo.c.rojas@tottus.cl", cargo: "Gerente de tienda", rol: "administrador", activo: true, ultimo_acceso: "Hoy 08:12" },
  { id: 2, nombre: "Diego Fuentes", correo: "demo.d.fuentes@tottus.cl", cargo: "Jefe de frutas y verduras", rol: "jefatura", activo: true, ultimo_acceso: "Ayer 17:40" },
  { id: 3, nombre: "Marcela Pizarro", correo: "demo.m.pizarro@tottus.cl", cargo: "Jefa de lácteos", rol: "jefatura", activo: true, ultimo_acceso: "Hace 3 días" },
  { id: 4, nombre: "Tomás Araya", correo: "demo.t.araya@tottus.cl", cargo: "Encargado de bodega", rol: "operativo", activo: true, ultimo_acceso: "Hoy 07:55", areasIniciales: ["carnes"] },
  { id: 5, nombre: "Javiera Soto", correo: "demo.j.soto@tottus.cl", cargo: "Reponedora de perecibles", rol: "operativo", activo: false, ultimo_acceso: "Hace 2 semanas", areasIniciales: ["frutas-verduras"] },
  { id: 6, nombre: "Camila Muñoz", correo: "demo.c.munoz@tottus.cl", cargo: "Operaria de perecibles", rol: "operativo", activo: true, areasIniciales: ["lacteos"] },
  { id: 7, nombre: "Diego Morales", correo: "demo.d.morales@tottus.cl", cargo: "Operario de perecibles", rol: "operativo", activo: true, areasIniciales: ["quesos"] },
  { id: 8, nombre: "Valentina Pérez", correo: "demo.v.perez@tottus.cl", cargo: "Operaria de perecibles", rol: "operativo", activo: true, areasIniciales: ["panaderia"] },
  { id: 9, nombre: "Nicolás Silva", correo: "demo.n.silva@tottus.cl", cargo: "Operario de perecibles", rol: "operativo", activo: true, areasIniciales: ["pasteleria"] },
  { id: 10, nombre: "Fernanda Rojas", correo: "demo.f.rojas@tottus.cl", cargo: "Operaria de perecibles", rol: "operativo", activo: true, areasIniciales: ["platos-preparados"] },
  { id: 11, nombre: "Matías Contreras", correo: "demo.m.contreras@tottus.cl", cargo: "Operario de perecibles", rol: "operativo", activo: true, areasIniciales: ["pescados-mariscos"] },
  { id: 12, nombre: "Daniela Torres", correo: "demo.d.torres@tottus.cl", cargo: "Operaria de perecibles", rol: "operativo", activo: true, areasIniciales: ["congelados"] },
  { id: 13, nombre: "Felipe González", correo: "demo.f.gonzalez@tottus.cl", cargo: "Operario de perecibles", rol: "operativo", activo: true, areasIniciales: ["lacteos", "quesos"] },
  { id: 14, nombre: "Catalina Díaz", correo: "demo.c.diaz@tottus.cl", cargo: "Operaria de perecibles", rol: "operativo", activo: true, areasIniciales: "omnicanal" },
  { id: 15, nombre: "Sebastián Herrera", correo: "demo.s.herrera@tottus.cl", cargo: "Operario de perecibles", rol: "operativo", activo: true, areasIniciales: [] }
];
const ROLES = { administrador: "Administrador", jefatura: "Jefatura", operativo: "Operativo" };

// Convierte un usuario de la API al formato interno del portal (la demo ya usa este formato).
function normalizarUsuario(u) {
  if (u.usuario_id === undefined) return u;
  return { id: u.usuario_id, username: u.username, nombre: u.nombre, correo: u.email || "", cargo: "", rol: u.rol,
    activo: u.activo !== false, areasIniciales: (u.areas || []).map(a => a.codigo) };
}

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let sesion = null, token = "", usuarios = [], registro = [], repActual = 0, vista = "inicio";
