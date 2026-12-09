# Contrato de recuperación de contraseña (para el backend)

Compartido por la web y la app móvil. La web ya implementa la interfaz (`login.html` y `restablecer.html`).

## POST /auth/recuperar
- Cuerpo JSON: `{ "correo": "usuario@dominio.cl" }`
- Respuesta: **202** siempre, exista o no el correo (no revelar qué cuentas existen). **429** si se supera el límite.
- Si el correo pertenece a un usuario activo: generar un token aleatorio (`secrets.token_urlsafe(32)`), guardar **solo su hash**, con usuario, vencimiento (15–30 min) y bandera de uso; enviar un correo con el enlace `https://<sitio-web>/restablecer.html#token=<token>`.
- Usuarios revocados (`activo = false`): no enviar correo (misma respuesta 202).
- Límite de intentos por correo e IP.

## POST /auth/restablecer
- Cuerpo JSON: `{ "token": "...", "clave_nueva": "..." }`
- **200** si el token es válido, no venció ni se usó: actualizar la clave (hash), marcar el token como usado e invalidar los demás tokens del usuario.
- **400/410** token inválido, vencido o ya usado. **422** clave que no cumple la política (mínimo 8 caracteres).

## Tabla sugerida `recuperacion_clave`
`id`, `usuario_id`, `token_hash`, `expira_en`, `usado_en`, `creado_en`.

## Pendiente de decidir con el equipo
Servicio de correo (Resend, Brevo, SendGrid o SMTP), URL pública de la web para armar el enlace, y si la app móvil abre el mismo enlace o tiene pantalla propia. Un servicio de correo es una tecnología nueva y requiere autorización previa (AGENTS.md).
