# Registro de pruebas · Página Importar datos

## Herramientas y entorno

Chromium 158 headless con Playwright (Python), zona horaria `America/Santiago`. El portal se sirvió con `python3 -m http.server` y las respuestas de la API (`https://vigiamerma-api.onrender.com`) se **simularon** con interceptación de red, siguiendo el contrato `docs/contrato-importaciones-api.md`. **No se probó contra la API real.**

## Resultados (I-01 a I-33, 34 comprobaciones, todas cumplen)

| ID | Qué se comprobó |
|---|---|
| I-01 / I-02 | Jefatura y administrador ven el botón y abren la vista; el operario es enviado al ingreso. |
| I-03 / I-04 | Muestra «16-12-2026» como último cierre y el índice del 17-12-2026; foco en el título y botón Importar desactivado sin archivo. |
| I-05 a I-07 | Plantilla: descarga con el nombre correcto, la solicitud lleva `Authorization: Bearer`, y un 403 muestra el `detail` de la API. |
| I-08 / I-09 | Un archivo que no es `.xlsx` o de más de 5 MB se rechaza en el portal sin enviar nada. |
| I-10 a I-12 | Con un `.xlsx` válido se activa Importar; el POST es multipart con el campo `archivo`, el token y sin `Content-Type` fijo; durante la importación se desactivan el botón y el selector. |
| I-13 / I-14 | La consulta se hace cada ~3 s (3,0 s medidos) y se detiene al llegar a un estado final. |
| I-15 a I-21 | Etapas, estado y mensaje; conteos por hoja (6/4/4/2, 30/28/28/2, 28/28/21/0); rechazos con fila y «—» si falta; alertas con índice en %; un motivo con HTML se muestra como texto sin ejecutarse. |
| I-22 | Al salir de la página se detiene la consulta. |
| I-23 | Con 409 se muestra el mensaje, se sigue la importación en curso y no se reenvía el archivo. |
| I-24 a I-26 | Historial con usuario, archivo, estado, filas y alertas; «Ver resultado» abre el detalle; al volver se retoma la importación en curso. |
| I-27 a I-29 | Una respuesta mínima (sin etapa, hojas ni alertas) no rompe la página; con fallos de red avisa y sigue consultando, y al recuperarse oculta el aviso. |
| I-30 | Una respuesta 401 cierra la sesión y envía al ingreso. |
| I-31 | A 375 px no hay desborde horizontal del documento. |
| I-32 | En modo demostración (sin `API_URL`) se avisa que se necesita la API, se ocultan los controles y no se hace ninguna llamada. |
| I-33 | Sin errores de JavaScript en consola. |

## Pendientes

- Probar contra la API real en Render, con la primera solicitud lenta y con Excel reales.
- Probar archivos grandes (cercanos a 5 MB) y las respuestas 413, 422 y 503 reales.
- Revisión visual del equipo, modo oscuro y accesibilidad con lector de pantalla.
- Firefox y Safari.
