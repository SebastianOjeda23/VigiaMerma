Portal web · Gestión preventiva de merma en perecibles

Portal web del proyecto de título Solución de inteligencia de negocios para la gestión preventiva de merma en productos perecibles: caso Tottus Los Carrera (Copiapó, Chile).

Permite que la jefatura de departamento y la gerencia de tienda consulten los reportes de Power BI desde el navegador, y que el administrador (gerente de tienda) gestione quién tiene acceso al portal.

Contenido del repositorio
Archivo	Para qué sirve
login.html	Página de inicio de sesión, separada del portal.
index.html	Portal: inicio, reportes R1 a R4 (Power BI incrustado) y gestión de accesos.
config.js	Configuración compartida: dirección de la API (API_URL).
logo.png	Logo que se muestra en la barra superior y en el login.

Es un sitio estático: HTML, CSS y JavaScript, sin instalación ni proceso de compilación.

Cómo funciona
La persona ingresa en login.html con su correo y contraseña.
La API valida las credenciales y entrega un token. El portal lo guarda en sessionStorage y abre index.html.
Sin sesión, index.html redirige de vuelta al login.
En Reportes, el informe de Power BI se muestra dentro de la página mediante Insertar informe → Sitio web o portal. Cada persona debe además iniciar sesión con su cuenta Microsoft y tener acceso al informe.
En Gestión de accesos, visible solo para el rol administrador, se lista al personal y se puede revocar o restaurar su acceso, indicando el motivo.

Roles: operativo, jefatura y administrador.

Configuración

config.js

js
const API_URL = "https://tu-api.onrender.com"; // sin "/" al final

Si API_URL queda vacía, el portal funciona en modo demostración: acepta cualquier correo y contraseña y usa datos de ejemplo. No es seguro para uso real.

index.html, sección CONFIGURACIÓN

URL_REPORTE: enlace de Power BI en Archivo → Insertar informe → Sitio web o portal.
REPORTES: una entrada por reporte (R1 a R4). El campo pagina es el tramo ReportSection... de la página del informe; si está vacío se muestra la primera página.

Logo: reemplaza logo.png por otro archivo con el mismo nombre. Si falta, se muestra el texto "Tottus".

Probar en local
Abre la carpeta del proyecto en Visual Studio Code.
Instala la extensión Live Server.
Clic derecho sobre login.html → Open with Live Server.
Publicación en Render
En Render: New → Static Site y selecciona este repositorio.
Build Command: vacío.
Publish Directory: . (o la carpeta que contenga los archivos).
Cada git push o subida de archivos a main publica la nueva versión automáticamente.
API esperada

El portal usa estos endpoints de la API (FastAPI):

Método y ruta	Descripción
POST /auth/login	Recibe { correo, clave } y responde { access_token, usuario: { nombre, rol } }. Debe responder 401 si los datos son incorrectos y 403 si el acceso fue revocado.
GET /usuarios	Lista { id, nombre, correo, cargo, rol, activo, ultimo_acceso }. Solo rol administrador.
PATCH /usuarios/{id}/acceso	Recibe { activo, motivo }. Solo rol administrador.
Seguridad
La redirección al login del portal es una comodidad, no una barrera: la API debe validar el token y el rol en cada petición.
Revocar un acceso en el portal no quita el acceso al reporte en Power BI. Hay que retirar también a la persona del área de trabajo o del uso compartido del informe.
Mantén el repositorio privado y no subas contraseñas, claves ni cadenas de conexión de Supabase.
No uses Publicar en la web de Power BI: haría públicos los datos de la tienda.
Tecnologías del proyecto

PostgreSQL en Supabase (modelo dimensional), ETL en Python y pandas, API en FastAPI (Render), aplicación móvil en Flutter y reportes en Power BI.

Limitaciones actuales
La actualización de datos del informe se hace desde Power BI Desktop y volviendo a publicar, porque la actualización programada en el servicio requiere resolver la conexión con Supabase.
La incrustación privada de Power BI requiere licencia Pro o prueba activa.
Contexto académico

Proyecto de título presentado al Instituto Tecnológico de Chile INACAP para optar al título de Ingeniero en Informática.

Autores: Oscar Elías Acevedo Sánchez y Sebastián Alexander Ojeda Chereau
Profesor guía: Víctor Alfonso Valenzuela Ruz
Sede: Copiapó, Chile · Diciembre de 2026
