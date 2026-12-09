# Contrato de creación de usuarios

La web implementa la interfaz (Gestión de accesos → **Agregar persona**). El endpoint `POST /usuarios` ("Crear usuario") **existe en la API** (visto en `/docs`; cuerpo con `username`, `nombre`, `email`, `rol` y `clave`). Queda pendiente comprobar que exija el rol `administrador`.

## POST /usuarios
- **Autorización obligatoria en el servidor:** solo el rol `administrador`. Jefatura y operativo reciben **403**. Ocultar el botón en la web no es una medida de seguridad.
- Cuerpo JSON:
  ```json
  { "username": "ana.test", "nombre": "Ana Test", "email": "ana@dominio.cl", "rol": "operativo", "clave": "********" }
  ```
- Validaciones: `username` de 3 a 30 caracteres (`a-z`, `0-9`, `.`, `_`, `-`), único; `email` válido y único; `rol` en `administrador | jefatura | operativo`; `clave` de 8 a 72 caracteres.
- Guardar **solo el hash** de la clave (nunca en texto plano ni en registros).
- Respuesta **201** con el mismo formato de `GET /usuarios`: `{ usuario_id, username, nombre, email, rol, activo: true, areas: [] }`.
- Errores: **403** sin permiso, **409** usuario o correo repetido, **422** datos inválidos, **401** sesión inválida.
- Sugerido: registrar quién creó la cuenta y cuándo (auditoría).

## Verificación pendiente
- Con una cuenta de jefatura (Authorize en `/docs`), `POST /usuarios` debe responder **403**. Si crea el usuario, falta la comprobación de rol en el backend.
- Confirmar los códigos de error reales (409 duplicado, 422 inválido) y el formato de la respuesta, que la web normaliza como `GET /usuarios`.

## Pendiente de decidir con el equipo
- Si se exige cambiar la clave temporal en el primer ingreso (requiere una bandera en la tabla de usuarios y un cambio en `/auth/login`).
- Alternativa sin clave temporal: enviar un enlace de creación de clave usando el flujo de `recuperacion-contrasena-contrato.md`. Requiere el servicio de correo, aún sin autorizar.
