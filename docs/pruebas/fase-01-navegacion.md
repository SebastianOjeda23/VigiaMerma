# Registro de pruebas de la fase 1 · Navegación de Gestión preventiva

## Incorporación del módulo · Pruebas automatizadas

**Herramientas.** Motor JavaScript V8 con DOM simulado y Git con `git diff --check`. Las versiones exactas de V8 y Git no quedaron registradas en esta ejecución. Se ejecutó el script de `index.html` con controles, eventos y cambios de ruta simulados. Las sesiones se proporcionaron mediante una simulación de `sessionStorage`. El identificador del rol operario en el código es `operativo`.

| ID | Objetivo y procedimiento | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|
| F1-01 | Comprobar los permisos de administrador y jefatura. Iniciar una sesión simulada por rol y cargar directamente `#preventiva/trabajadores`. | Mostrar la opción Gestión preventiva y permitir el acceso a la sección. | La opción y la sección quedaron visibles para ambos roles. | Cumple |
| F1-02 | Comprobar el bloqueo del operario. Iniciar con una ruta directa y probar la portada y las cuatro rutas de las tarjetas. | Ocultar la opción y redirigir a `#inicio` al intentar entrar en cualquiera de esas rutas. | La opción se mantuvo oculta y las rutas probadas redirigieron a Inicio. | Cumple |
| F1-03 | Comprobar la entrada sin sesión. Cargar una ruta del módulo sin datos de usuario. | Redirigir a `login.html`. | Se comprobó la redirección a `login.html`. | Cumple |
| F1-04 | Validar las cuatro tarjetas. Ejecutar sus clics con administrador y jefatura y usar el botón de retorno desde cada destino. | Abrir la vista provisional con el título correspondiente y volver a la portada. | Las cuatro tarjetas abrieron su destino con el título esperado y el botón de retorno volvió a mostrar la portada. También se comprobó que el HTML contiene «Pendiente de implementación». | Cumple |
| F1-05 | Comprobar la navegación preexistente. Activar las rutas de Inicio, Reportes R1–R4 y Gestión de accesos. | Mostrar la vista correspondiente, seleccionar el título del reporte y mantener el panel de accesos reservado al administrador. | Inicio y las cuatro rutas mostraron las vistas y títulos esperados. El panel de accesos quedó visible solo para administrador. | Cumple |
| F1-06 | Revisar la sintaxis y el diff. Ejecutar el script extraído de `index.html` y correr `git diff --check`. | Interpretar y ejecutar el script en el entorno de prueba y obtener un diff sin errores de espacios. | La ejecución completó sus comprobaciones y `git diff --check` pasó. | Cumple |

El DOM simulado permitió comprobar eventos, rutas y condiciones de visibilidad. Las dimensiones, el foco visible y el comportamiento en navegador se evaluaron durante la mejora visual.

## Mejora visual · Pruebas automatizadas en navegador

**Herramientas.** Microsoft Edge **158.0.4370.61**, en modo headless, con una página de prueba que cargó copias temporales del portal dentro de marcos de ancho fijo. Se comprobaron el DOM renderizado, las dimensiones y los estilos calculados. También se usó Git para revisar el diff. El primer intento en el entorno aislado falló durante el inicio del proceso gráfico. Fuera de ese entorno se completaron las dos ejecuciones satisfactorias. La segunda incluyó el logotipo local y activó la preferencia de movimiento reducido.

### Dimensiones exactas evaluadas

Cada marco se configuró con 1.200 px de alto. Se verificó `innerWidth` en cada caso. La altura interior efectiva y la resolución física del dispositivo quedaron fuera de la medición.

| Marco configurado, ancho × alto | Rol | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|
| 320 × 1.200 px | Administrador | Una columna | Una columna | Cumple |
| 375 × 1.200 px | Operario | Módulo oculto y redirección al intentar una ruta directa | Módulo oculto y redirección a Inicio | Cumple |
| 540 × 1.200 px | Jefatura | Una columna | Una columna | Cumple |
| 541 × 1.200 px | Administrador | Dos columnas | Dos columnas | Cumple |
| 768 × 1.200 px | Jefatura | Dos columnas | Dos columnas | Cumple |
| 960 × 1.200 px | Administrador | Dos columnas | Dos columnas | Cumple |
| 961 × 1.200 px | Jefatura | Cuatro columnas | Cuatro columnas | Cumple |
| 1.101 × 1.200 px | Administrador | Cuatro columnas | Cuatro columnas | Cumple |
| 1.440 × 1.200 px | Jefatura | Cuatro columnas | Cuatro columnas | Cumple |

### Casos ejecutados

| ID | Objetivo y procedimiento | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|
| MV-01 | Verificar el diseño adaptable. Comparar `innerWidth` con el ancho solicitado y contar las posiciones horizontales de las tarjetas. | Una columna hasta 540 px, dos de 541 a 960 px y cuatro desde 961 px. | Los nueve anchos coincidieron con los solicitados. Las ocho sesiones autorizadas mostraron el número esperado de columnas. | Cumple |
| MV-02 | Revisar la barra adaptable. Medir el ancho del menú y del documento, comprobar `white-space` en las opciones, abrir Reportes y medir el desplegable. | Menú y documento sin desbordamiento horizontal en las vistas probadas, etiquetas sin saltos de línea y desplegable dentro del ancho disponible. | Las comprobaciones pasaron en los nueve casos. | Cumple |
| MV-03 | Comprobar las tarjetas en navegador. Abrir Gestión preventiva desde la barra, enfocar cada tarjeta, activarla con un clic programático y usar el botón de retorno. | Cuatro tarjetas visibles, foco con contorno, título correcto en cada destino y retorno a la portada. | Las comprobaciones pasaron con administrador y jefatura en los ocho anchos autorizados. | Cumple |
| MV-04 | Verificar el bloqueo por rol. Cargar `#preventiva/trabajadores` con un operario a 375 px. | Ocultar la opción y el contenido del módulo, y redirigir a `#inicio`. | Edge mostró el estado esperado. | Cumple |
| MV-05 | Comprobar la navegación original tras ajustar la barra. Abrir Reportes, seleccionar R1 y entrar a Gestión de accesos. | Mostrar el título R1 y habilitar el panel de accesos solo para administrador. | Ambas comprobaciones pasaron en los nueve casos. Las rutas R2–R4 también se comprobaron en F1-05. | Cumple |
| MV-06 | Verificar el movimiento reducido. Configurar Edge para reportar `prefers-reduced-motion: reduce` y leer `transitionDuration` en cada tarjeta visible. | Preferencia activa y duración calculada de `0s`. | Las dos condiciones se cumplieron en todas las tarjetas de los ocho casos autorizados. | Cumple |
| MV-07 | Comprobar la ejecución del portal tras la mejora y revisar el diff con Git. | Completar las comprobaciones de navegación y obtener un resultado satisfactorio en `git diff --check`. | Edge terminó con código `0`, los nueve casos reportaron `OK` y `git diff --check` pasó. | Cumple |

## Cierre de la fase 1 · Verificaciones adicionales

Se reutilizaron Edge 158.0.4370.61 en modo headless, los mismos nueve anchos y el mismo rol por ancho. Esta vez los marcos se configuraron con **480 px de alto**. El portal incluyó el logotipo local. En las primeras ejecuciones, varios casos fallaron en la comprobación de la separación de la barra. Se añadió un cálculo inicial de su altura y la prueba final sincronizó la comprobación con `ResizeObserver`, con los marcos ubicados en el área visible. Los nueve casos de la ejecución final reportaron `OK`.

| Objetivo y procedimiento | Resultado esperado | Resultado final | Estado |
|---|---|---|---|
| Verificar el foco y el desplazamiento. Desplazar la página antes de navegar, entrar al módulo, abrir cada tarjeta y volver. Medir la posición del título frente al borde inferior de la barra, comprobar el foco activo y su contorno calculado. | Volver al inicio del desplazamiento, mantener el título enfocado y visible debajo de la barra, y retirar el contorno solo del título. | Pasó en los ocho casos autorizados al entrar, abrir cada subsección y regresar. También se verificó que las tarjetas mantuvieran el contorno al enfocarse. | Cumple |
| Comprobar la separación adaptable. Esperar el cálculo del diseño y comparar `scroll-padding-top` con la altura de la barra. | La separación calculada coincide con la altura de la barra. | Coincidió en los ocho casos con acceso al módulo. | Cumple |
| Repetir la navegación original y las restricciones por rol. Recorrer Inicio y Reportes R1–R4, abrir Gestión de accesos y probar la ruta directa de Trabajadores con operario. | Mostrar Inicio y los cuatro títulos, limitar el panel de accesos a administrador y redirigir al operario a Inicio. | Las comprobaciones pasaron en la matriz final. | Cumple |
| Verificar las acciones originales de Gestión de accesos con un administrador. Buscar a Diego, revocar y restaurar el acceso desde el diálogo y revisar el registro. | Mostrar una fila para la búsqueda, completar las dos acciones, cerrar los diálogos y registrar dos cambios. | Las comprobaciones pasaron en los cuatro casos con administrador, con datos simulados. | Cumple |
| Revisar el alcance y los comentarios. Inspeccionar el diff completo, ejecutar `git diff --check` y verificar el contenido de cada commit. | Comentarios nuevos en español, diff sin errores de espacios y un solo archivo autorizado por commit. | Se confirmó el alcance. `bad1046` contiene `AGENTS.md` y `cffee18` contiene `index.html`. | Cumple |

## Revisiones visuales informadas por el equipo

- **Incorporación inicial.** El equipo informó que el portal conservó la estructura y la identidad visual en el navegador.
- **Mejora visual.** El equipo informó que comprobó la presentación de las tarjetas, los iconos y la apertura de las cuatro subsecciones como administrador. También informó que observó un contorno amarillo en el título y contenido parcialmente cubierto por la barra. La corrección posterior se comprobó mediante las pruebas automatizadas de cierre.

## Limitaciones y pruebas manuales pendientes

- Las pruebas del navegador usaron sesiones y datos simulados. Se omitió la carga externa de Google Fonts y la URL del informe se sustituyó por `about:blank` en la copia de prueba. Queda pendiente revisar el portal integrado con Poppins y Power BI, incluido el contraste percibido y la barra con nombres largos.
- Las pruebas verificaron el foco programático y el contorno calculado. Queda pendiente recorrer la interfaz con `Tab` y `Shift+Tab`, activar controles con `Enter` y `Espacio`, y comprobar el anuncio de los títulos mediante lector de pantalla.
- Los anchos se probaron con marcos en Edge de escritorio. Queda pendiente la validación en dispositivos táctiles y otros navegadores.
- La autenticación real, la autorización del servidor, la carga de informes de Power BI y la persistencia de cambios quedan fuera de esta evidencia.
