# Requisitos Funcionales — OrthoSmile-Medic

La numeración `RF-01` al `RF-10` está unificada con la matriz oficial de `README.md`, `TechnicalReportPage.tsx`, `generateDocxReport.ts` y los diagramas UML en `docs/architecture/`.

## RF-01 — Autenticación y Control de Acceso (RBAC)

- Inicio y cierre de sesión verificados en servidor (`/api/v1/auth/login`, `/api/v1/auth/logout`, `/api/v1/auth/me`).
- Contraseñas almacenadas con hash criptográfico `scrypt` + *salt* aleatorio por usuario y sesiones firmadas (HMAC-SHA256) en cookie `HttpOnly`.
- Alta inicial segura de administrador mediante pantalla de configuración única (`/api/v1/auth/setup`) o variable de entorno `ADMIN_INITIAL_PASSWORD`.
- Control de acceso por roles en frontend y API: `ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA`, `CAJA`.
- Gestión de usuarios y roles desde `/profesionales` (solo `ADMINISTRADOR`).
- Trazabilidad de accesos y acciones críticas en `audit_logs`.

## RF-02 — Padrón de Pacientes

- Crear, editar, listar, buscar y activar/desactivar pacientes (baja lógica).
- Validación de formato DNI peruano (8 dígitos) y verificación de unicidad por `(documentType, documentNumber)`.
- Consulta detallada con odontograma FDI embebido.

## RF-03 — Agenda de Citas

- Programación de citas asociando paciente y profesional.
- Validación de rango horario (`scheduledEnd > scheduledStart`) y prevención de solapamiento de turnos por profesional.
- Transición controlada de estados (`PROGRAMADA`, `CONFIRMADA`, `CANCELADA`, `ATENDIDA`, `NO_ASISTIO`).

## RF-04 — Odontograma Digital FDI

- Mapa dental interactivo de 32 piezas permanentes bajo estándar internacional FDI.
- Estados clínicos por pieza (`SANO`, `CARIES`, `CURADO`, `EXTRAIDO`, `CORONA`, `ENDODONCIA`, `IMPLANTE`, `ORTODONCIA`).
- Registro de caras dentales (`M`, `D`, `O`, `V`, `L`) y observaciones clínicas embebidas en `patients`.

## RF-05 — Historias Clínicas

- Registro de motivo de consulta, diagnóstico, plan de tratamiento y evolución clínica vinculada a cita y paciente.
- Actualización automática de la cita asociada al estado `ATENDIDA`.
- Consulta cronológica del historial por paciente.

## RF-06 — Caja y Pagos

- Registro de cobros en soles (`PEN`) con validación de monto positivo (`amount > 0`).
- Medios de pago soportados (`EFECTIVO`, `YAPE`, `PLIN`, `TARJETA`, `TRANSFERENCIA`, `OTRO`).
- Estados financieros (`PENDIENTE`, `PARCIAL`, `PAGADO`, `ANULADO`) y sincronización automática de `isPaid` en la cita.
- Filtros por paciente y estado de pago.

## RF-07 — Directorio Médico (COP)

- Registro, listado y activación/desactivación de odontólogos acreditados con número de colegiatura (`COP`) y especialidad.
- Gestión administrativa de cuentas de usuario y asignación de roles vinculadas al equipo clínico.

## RF-08 — Alertas Clínicas

- Notificaciones reactivas sobre citas atendidas pendientes de cobro y cambios operativos mediante bus de eventos `orthosmile:*`.

## RF-09 — Inspector Firestore y Auditoría

- Consulta en tiempo real de las colecciones documentales de Firestore y bitácora `audit_logs` con atribución del usuario real autenticado.
- Restringido exclusivamente al rol `ADMINISTRADOR`.

## RF-10 — Informe Técnico Dinámico (`.docx`)

- Visor interactivo con diagramas PlantUML y descarga protegida del informe técnico oficial en formato OpenXML (`.docx`) generado desde el servidor Express.
- Restringido exclusivamente al rol `ADMINISTRADOR`.