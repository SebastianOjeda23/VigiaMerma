# Registro de desarrollo de VigiaMerma

## Secuencia de trabajo en `feature/modulo-web`

| Orden | Actividad y archivos | Funcionalidades, verificaciones y resultado |
|---|---|---|
| 1 | Diagnóstico inicial de solo lectura. Se revisaron `index.html`, `login.html`, `config.js`, `README.md` y el estado de Git. | Se identificó un portal estático con inicio de sesión, reportes de Power BI y gestión de accesos. `API_URL` estaba vacía y la disponibilidad del backend y de PostgreSQL quedó pendiente de confirmar. |
| 2 | Creación de `AGENTS.md`. | Se documentaron la arquitectura, el flujo aprobado, los roles, las fases y las restricciones de trabajo. Se verificó que Git mostrara únicamente el archivo nuevo. |
| 3 | Incorporación de Gestión preventiva en `index.html`. | Se agregó la portada y cuatro rutas provisionales para Trabajadores, Productos en riesgo, Gestión de alertas y Seguimiento. Se habilitó el acceso a administrador y jefatura y se redirigieron las rutas rechazadas a Inicio. Se ejecutaron los casos F1-01 a F1-06. El equipo informó que la revisión visual inicial confirmó la conservación de la estructura y la identidad visual. |
| 4 | Mejora visual de la fase 1 en `index.html`. | Se incorporaron SVG integrados, acciones con flecha, foco visible, adaptación de la barra, cuadrícula de una, dos o cuatro columnas y movimiento reducido. Se ejecutaron los casos MV-01 a MV-07. El equipo informó que comprobó la presentación de las tarjetas y los iconos y el acceso a las cuatro subsecciones como administrador. |
| 5 | Corrección del foco y cierre de la fase 1 en `index.html`. | Se atendió el borde amarillo y el solapamiento con la barra informados por el equipo. Se conservó el foco de los títulos y se ajustó el desplazamiento a la altura de la barra. Se repitieron las pruebas de navegador y se revisaron los comentarios nuevos, el diff completo y los archivos incluidos en cada commit. |
| 6 | Organización de la documentación técnica. | Se crearon este registro, el documento de decisiones y el registro de pruebas de la fase 1. Se añadió a `AGENTS.md` la actualización de estos documentos al cierre de cada fase. |

## Commits locales de cierre

| Identificador | Mensaje | Archivo |
|---|---|---|
| `bad1046c88c706d7d8e90e0d75214bfa65064b3e` | docs: incorporar instrucciones de desarrollo de VigiaMerma | `AGENTS.md` |
| `cffee18994c462acaf73d4bdc7d5621fb167c97b` | feat: incorporar navegación y diseño de gestión preventiva | `index.html` |

## Pendientes

- Comprobar manualmente la corrección del foco con teclado físico y lector de pantalla. La verificación automatizada de cierre se ejecutó en Edge headless.
- Revisar el comportamiento en dispositivos táctiles y otros navegadores. Validar en la página integrada la fuente Poppins y la carga de Power BI.
- Confirmar la disponibilidad del backend y su conexión con PostgreSQL. La autenticación real, los permisos del servidor y la persistencia quedan para la integración.
- Mantener las cuatro subsecciones como vistas provisionales hasta que se autoricen las fases correspondientes. La fase 2 requiere autorización.

Las evidencias están en el [registro de pruebas de la fase 1](pruebas/fase-01-navegacion.md). El contexto de implementación está en las [decisiones técnicas](decisiones-tecnicas.md).
