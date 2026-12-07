# VigiaMerma — Instrucciones de desarrollo

## 1. Contexto del proyecto

VigiaMerma es un proyecto de título de Ingeniería en Informática de INACAP, orientado a fortalecer la gestión preventiva de merma en el departamento de perecibles de Tottus Los Carrera, Copiapó, Chile.

El proyecto integra una aplicación web, una aplicación móvil, un backend centralizado, una base de datos, procesamiento ETL, cálculo de riesgo mediante reglas de negocio y reportes de inteligencia de negocios.

El prototipo funcional descrito en estas instrucciones fue presentado al profesor guía y aprobado tanto por él como por los integrantes del equipo.

## 2. Repositorios

- Aplicación web: SebastianOjeda23/VigiaMerma.
- Aplicación móvil: Reeddox/VigiaMerma.
- Rama de trabajo autorizada: feature/modulo-web.
- Directorio local: C:\Proyectos\VigiaMerma\web.

La prioridad actual es desarrollar el módulo web.

## 3. Arquitectura tecnológica

- Frontend web: HTML, CSS y JavaScript nativo.
- Aplicación móvil: Flutter y Dart.
- Backend: Python y FastAPI.
- Base de datos: PostgreSQL mediante Supabase.
- Despliegue del backend: Render.
- Procesamiento ETL: Python y pandas.
- Cálculo de riesgo: SQL y Python mediante reglas de negocio.
- Inteligencia de negocios: Power BI.
- Modelamiento dimensional: metodología Kimball.
- Control de versiones: Git y GitHub.

No introducir frameworks, tecnologías o dependencias adicionales sin una justificación técnica y autorización previa.

## 4. Protección del desarrollo existente

La aplicación web original fue desarrollada por Sebastián, integrante del equipo.

Se deberá conservar:

- Identidad visual de Tottus.
- Logotipo, colores y tipografía.
- Diseño adaptable.
- Inicio y cierre de sesión.
- Página de inicio.
- Navegación existente.
- Reportes R1, R2, R3 y R4.
- Gestión de accesos.
- Funcionalidades y comentarios originales.

No reemplazar el proyecto por una aplicación nueva. Realizar modificaciones incrementales y reutilizar los componentes existentes siempre que sea posible.

## 5. Objetivo del nuevo módulo web

Incorporar un módulo denominado Gestión preventiva, que permita administrar trabajadores, asignar áreas, consultar productos en riesgo, gestionar alertas y realizar seguimiento de las acciones efectuadas.

El módulo deberá integrarse visual y funcionalmente con el portal existente.

## 6. Áreas de trabajo

El departamento de perecibles considera nueve áreas:

1. Lácteos.
2. Quesos.
3. Panadería.
4. Pastelería.
5. Platos preparados.
6. Carnes.
7. Pescados y mariscos.
8. Frutas y verduras.
9. Congelados.

Un trabajador puede pertenecer a una o varias áreas.

El trabajador omnicanal tiene asignadas las nueve áreas.

Las asignaciones podrán ser administradas por los roles de administrador y jefatura.

## 7. Roles y permisos

El portal web es exclusivo para administrador y jefatura. El perfil `operativo` utiliza la aplicación móvil de VigiaMerma. Los operarios se mantienen en el catálogo del portal para administrar sus accesos y asignarles áreas.

Validar el rol tanto al iniciar sesión como al recuperar una sesión web. Mostrar Gestión de accesos solo al administrador y conservar la comprobación de permisos ante rutas directas. Gestión preventiva está disponible para administrador y jefatura.

### Administrador

- Consultar reportes.
- Gestionar accesos.
- Revocar y restaurar accesos.
- Asignar áreas a trabajadores.
- Consultar productos en riesgo.
- Consultar el seguimiento global de alertas y acciones.

### Jefatura

- Consultar reportes.
- Asignar áreas a trabajadores.
- Consultar productos en riesgo.
- Enviar alertas manuales.
- Incorporar instrucciones y observaciones.
- Consultar el seguimiento de alertas y acciones realizadas.

### Operario (aplicación móvil)

- Recibir alertas correspondientes a sus áreas asignadas.
- Consultar los productos asociados a dichas alertas.
- Marcar alertas como revisadas.
- Registrar las acciones efectuadas.

La asignación de áreas no debe otorgar permisos para revocar o restaurar accesos.

Los permisos deberán validarse en el backend cuando se realice la integración real. Las restricciones visuales del frontend no constituyen una medida de seguridad suficiente.

## 8. Gestión de alertas

El sistema contempla alertas automáticas y manuales.

### Alertas automáticas

Se originan mediante el cálculo de riesgo de merma y se distribuyen según el área correspondiente al producto.

### Alertas manuales

La jefatura puede seleccionar un producto en riesgo y enviar una instrucción al personal del área correspondiente.

La alerta deberá contemplar, según la disponibilidad del modelo de datos:

- Producto.
- Área.
- Lote.
- Nivel de riesgo.
- Instrucción.
- Observaciones.
- Fecha y hora.
- Responsable de emisión.
- Estado.

Si existe una alerta automática activa para el mismo producto y lote, cuando corresponda, la instrucción manual deberá incorporarse a la alerta existente para evitar duplicidades.

Un trabajador no debe recibir ni consultar alertas de áreas que no tenga asignadas.

## 9. Estados y acciones

Las alertas contemplarán los siguientes estados:

- Pendiente.
- Revisada.
- Atendida.

El registro de atención deberá permitir identificar:

- Trabajador responsable.
- Producto y alerta asociada.
- Fecha y hora.
- Acción realizada.
- Cantidad de unidades intervenidas, cuando corresponda.
- Observaciones.

Las acciones contempladas incluyen retiro, rebaja, reubicación y revisión sin intervención necesaria.

La jefatura podrá consultar estos registros desde el módulo de seguimiento.

## 10. Flujo funcional aprobado

1. La jefatura consulta los productos en riesgo.
2. Selecciona un producto, por ejemplo, pechuga de pollo.
3. Envía una instrucción de retiro.
4. La alerta queda asociada al área de Carnes.
5. Los trabajadores de Carnes pueden visualizarla.
6. Los trabajadores que pertenecen exclusivamente a otras áreas no pueden visualizarla.
7. Un trabajador autorizado marca la alerta como revisada.
8. Registra la acción efectuada y la cantidad intervenida.
9. La jefatura consulta el resultado desde la aplicación web.
10. El administrador o la jefatura pueden modificar las asignaciones de áreas.

Este flujo deberá conservarse durante la implementación.

## 11. Estado actual de la integración

La aplicación web funciona en modo demostración porque API_URL está vacía en config.js.

La disponibilidad del backend desplegado y la conexión real con PostgreSQL están pendientes de confirmación por parte del equipo.

Mientras se obtiene esa confirmación:

- Se permite utilizar datos simulados claramente identificados.
- Separar los datos simulados de la lógica de presentación.
- Preparar los módulos para una futura integración mediante API REST.
- No inventar endpoints como si ya existieran.
- No introducir credenciales, contraseñas o tokens en el código.
- No modificar config.js sin autorización.
- No presentar funcionalidades simuladas como implementaciones productivas.

## 12. Convenciones de programación

- Escribir comentarios claros y pertinentes en español.
- Documentar funciones, reglas de negocio y validaciones.
- Utilizar nombres descriptivos para variables y funciones.
- Mantener la coherencia con las convenciones del código existente.
- Evitar duplicación innecesaria de código.
- Separar responsabilidades.
- Mantener un diseño adaptable.
- Considerar accesibilidad y seguridad.
- Evitar insertar contenido no confiable directamente mediante innerHTML.

## 13. Control de versiones

- Trabajar exclusivamente en feature/modulo-web.
- Comprobar git status antes de modificar archivos.
- No modificar main.
- No cambiar de rama sin autorización.
- No eliminar archivos existentes sin autorización.
- No realizar commits, push, merge o rebase sin autorización.
- No instalar dependencias sin autorización.
- Informar los archivos modificados y justificar los cambios.

## 14. Plan de implementación

Fase 1: incorporación del módulo de gestión preventiva en la navegación.

Fase 2: gestión de trabajadores y asignación de áreas.

Fase 3: consulta y filtrado de productos en riesgo.

Fase 4: gestión de alertas manuales y automáticas.

Fase 5: seguimiento de alertas y trazabilidad de acciones.

Fase 6: integración con el backend y la base de datos.

Fase 7: integración con la aplicación móvil.

Fase 8: pruebas funcionales, seguridad y documentación de evidencias.

Cada fase deberá desarrollarse de manera incremental, preservando las funcionalidades existentes.

## 15. Validación y documentación

Al finalizar cada tarea:

- Informar qué se implementó.
- Identificar los archivos modificados.
- Explicar las decisiones técnicas.
- Ejecutar las pruebas disponibles.
- Indicar qué pruebas requieren validación manual.
- Informar errores, limitaciones y pendientes.
- Diferenciar resultados comprobados de resultados esperados.
- Esperar autorización antes de continuar con la siguiente fase.

Al finalizar cada fase de desarrollo:

- Actualizar `docs/registro-desarrollo.md` con las actividades, los archivos modificados, las funcionalidades, las verificaciones y los pendientes.
- Actualizar `docs/decisiones-tecnicas.md` con el contexto, la justificación, los beneficios y las limitaciones de las decisiones adoptadas.
- Registrar en `docs/pruebas/` las pruebas de la fase con identificadores, herramientas y versiones disponibles, procedimiento, resultado esperado, resultado obtenido y estado. Distinguir las pruebas automatizadas, las revisiones manuales informadas y las validaciones pendientes.
- Crear registros de pruebas cuando exista evidencia de la fase y conservar los resultados anteriores al documentar verificaciones adicionales.
