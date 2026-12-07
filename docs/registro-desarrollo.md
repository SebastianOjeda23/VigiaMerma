# Registro de desarrollo de VigiaMerma

## Secuencia de trabajo en `feature/modulo-web`

| Orden | Actividad y archivos | Funcionalidades, verificaciones y resultado |
|---|---|---|
| 1 | Diagnóstico inicial de solo lectura. Se revisaron `index.html`, `login.html`, `config.js`, `README.md` y el estado de Git. | Se identificó un portal estático con inicio de sesión, reportes de Power BI y gestión de accesos. `API_URL` estaba vacía y la disponibilidad del backend y de PostgreSQL quedó pendiente de confirmar. |
| 2 | Creación de `AGENTS.md`. | Se documentaron la arquitectura, el flujo aprobado, los roles, las fases y las restricciones de trabajo. Se verificó que Git mostrara únicamente el archivo nuevo. |
| 3 | Incorporación de Gestión preventiva en `index.html`. | Se agregó la portada y cuatro rutas provisionales para Trabajadores, Productos en riesgo, Gestión de alertas y Seguimiento. Se habilitó el acceso a administrador y jefatura y se redirigieron las rutas rechazadas a Inicio. Se ejecutaron los casos F1-01 a F1-06. El equipo informó que la revisión visual inicial confirmó la conservación de la estructura y la identidad visual. |
| 4 | Mejora visual de la fase 1 en `index.html`. | Se incorporaron SVG integrados, acciones con flecha, foco visible, adaptación de la barra, cuadrícula de una, dos o cuatro columnas y movimiento reducido. Se ejecutaron los casos MV-01 a MV-07. El equipo informó que comprobó la presentación de las tarjetas y los iconos y el acceso a las cuatro subsecciones como administrador. |
| 5 | Corrección del foco y cierre de la fase 1 en `index.html`. | Se atendió el borde amarillo y el solapamiento con la barra informados por el equipo. Se conservó el foco de los títulos y se ajustó el desplazamiento a la altura de la barra. Se repitieron las pruebas de navegador y se revisaron los comentarios nuevos, el diff completo y los archivos incluidos en cada commit. |
| 6 | Organización de la documentación técnica y publicación de la fase 1. | Se crearon los registros técnicos, se añadió a `AGENTS.md` la actualización de la documentación y se publicaron los tres commits en `feature/modulo-web`. |
| 7 | Implementación de Trabajadores en `index.html` y `js/trabajadores.js`. | Se incorporó el listado de operarios, indicadores, búsqueda, filtros, diálogo de edición y persistencia simulada. Se reutilizó el catálogo de Gestión de accesos y se mantuvieron los permisos de la fase 1. La implementación queda pendiente de revisión visual y autorización de cierre. |
| 8 | Mejora de Trabajadores tras la revisión visual inicial. | El catálogo compartido se amplió a 12 operarios. Todas las cuentas ficticias usan el formato de demostración acordado. Se añadieron áreas iniciales, avatares, iconos y estados visuales. Se preservan las asignaciones guardadas, incluidas las vacías. Se corrigió el desplazamiento al entrar o regresar a la vista y se amplió el registro de pruebas. La revisión visual de estas mejoras y la autorización de cierre siguen pendientes. |
| 9 | Separación de perfiles web y móvil en `login.html`, `index.html` y `js/sesion-web.js`. | El portal admite administrador y jefatura. La sesión de operario se rechaza y se muestra la indicación de usar la aplicación móvil. Gestión de accesos se oculta para jefatura y mantiene el bloqueo por ruta directa. El catálogo y las asignaciones de Trabajadores se conservan. Las nuevas verificaciones se anexan al registro de fase 2. |
| 10 | Cierre autorizado de la fase 2. | El equipo informó una revisión manual satisfactoria del selector web, Gestión de accesos, el catálogo, la selección múltiple, Omnicanal, el guardado desde jefatura y la persistencia local. También informó el restablecimiento de la asignación original de Tomás Araya (Carnes). Las comprobaciones se registraron por separado de F2-01 a F2-32. |

## Commits publicados de la fase 1

| Identificador | Mensaje | Archivo |
|---|---|---|
| `bad1046c88c706d7d8e90e0d75214bfa65064b3e` | docs: incorporar instrucciones de desarrollo de VigiaMerma | `AGENTS.md` |
| `cffee18994c462acaf73d4bdc7d5621fb167c97b` | feat: incorporar navegación y diseño de gestión preventiva | `index.html` |
| `29fa1ca3d1517606dc9302212cf0de542df27b12` | docs: documentar implementación y pruebas de la fase 1 | `AGENTS.md` y tres documentos técnicos |

## Pendientes

- Comprobar manualmente la corrección del foco con teclado físico y lector de pantalla. La verificación automatizada de cierre se ejecutó en Edge headless.
- Revisar el comportamiento en dispositivos táctiles y otros navegadores. Validar en la página integrada la fuente Poppins y la carga de Power BI.
- Integrar FastAPI en Render con PostgreSQL en Supabase y verificar autenticación real, autorización del backend por perfil y operación, y persistencia en servidor.
- Completar la verificación con teclado físico y lector de pantalla, incluidos los mensajes de ingreso, el diálogo de áreas y el retorno del foco. La revisión manual informada y las pruebas automatizadas de teclado se registraron por separado.
- Verificar manualmente el nuevo mensaje de ingreso cuando se rechaza un perfil de operario. La aplicación móvil queda fuera de esta intervención.
- Productos en riesgo, Gestión de alertas y Seguimiento permanecen como vistas provisionales hasta sus fases respectivas.

Las evidencias están en los registros de [fase 1](pruebas/fase-01-navegacion.md) y [fase 2](pruebas/fase-02-trabajadores.md). El contexto de implementación está en las [decisiones técnicas](decisiones-tecnicas.md).
