# OrthoSmile-Medic

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Firebase Firestore](https://img.shields.io/badge/Firebase_Firestore-NoSQL-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/docs/firestore)

**OrthoSmile-Medic** es una plataforma web integral para la gestión clínica odontológica y de ortodoncia. Centraliza el padrón de pacientes, la agenda de turnos, el **odontograma digital interactivo FDI (32 piezas)**, las historias clínicas, el registro de cobros en soles (`PEN`), la auditoría de operaciones y la generación automática del informe técnico oficial en formato Word (`.docx`).

---

## Tabla de Contenidos

1. [Módulos y Requerimientos Funcionales](#módulos-y-requerimientos-funcionales)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Arquitectura y Patrones](#arquitectura-y-patrones)
4. [Arquitectura de Base de Datos (Firebase Firestore)](#arquitectura-de-base-de-datos-firebase-firestore)
5. [Rutas de la Aplicación](#rutas-de-la-aplicación)
6. [Endpoints del API REST](#endpoints-del-api-rest)
7. [Estructura del Proyecto](#estructura-del-proyecto)
8. [Instalación y Ejecución](#instalación-y-ejecución)
9. [Configuración Inicial y Gestión de Usuarios](#configuración-inicial-y-gestión-de-usuarios)
10. [Documentación Técnica y Diagramas UML](#documentación-técnica-y-diagramas-uml)
11. [Consideraciones de Seguridad para Producción](#consideraciones-de-seguridad-para-producción)

---

## Módulos y Requerimientos Funcionales

| Código | Módulo | Descripción Funcional | Colección Firestore |
| :--- | :--- | :--- | :--- |
| **RF-01** | Autenticación y RBAC | Inicio/cierre de sesión verificado en servidor (`scrypt` + HMAC-SHA256) y control de acceso por roles (`ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA`, `CAJA`). | `users`, `audit_logs` |
| **RF-02** | Padrón de Pacientes | Registro, edición, búsqueda en tiempo real, baja lógica y validación de documento (DNI de 8 dígitos). | `patients` |
| **RF-03** | Agenda de Citas | Programación de turnos, asociación paciente/profesional y transición de estados (`PROGRAMADA`, `CONFIRMADA`, `ATENDIDA`, `CANCELADA`, `NO_ASISTIO`). | `appointments` |
| **RF-04** | Odontograma Digital FDI | Mapa dental interactivo de 32 piezas permanentes con estados (`SANO`, `CARIES`, `CURADO`, `EXTRAIDO`, `CORONA`, `ENDODONCIA`, `IMPLANTE`, `ORTODONCIA`), caras y notas. | `patients` (embebido) |
| **RF-05** | Historias Clínicas | Registro de motivo de consulta, diagnóstico, plan de tratamiento y evolución clínica vinculada a la cita. | `clinical_records` |
| **RF-06** | Caja y Pagos | Registro de cobros multicanal (`EFECTIVO`, `YAPE`, `PLIN`, `TARJETA`, `TRANSFERENCIA`), moneda `PEN`, referencias y conciliación. | `payments` |
| **RF-07** | Directorio Médico | Gestión de profesionales odontólogos con especialidad y número de colegiatura (`COP`). | `professionals` |
| **RF-08** | Alertas Clínicas | Notificaciones reactivas sobre citas atendidas pendientes de pago y estados operativos en sala de espera. | `appointments`, `payments` |
| **RF-09** | Inspector Firestore | Visualización en tiempo real del estado de las colecciones documentales y auditoría del sistema. | Todas las colecciones |
| **RF-10** | Informe Técnico (`.docx`) | Visor interactivo con diagramas PlantUML y descarga del documento Word generado desde servidor con `docx`. | Sincronizado con arquitectura |

---

## Stack Tecnológico

| Capa | Tecnología | Versión en `package.json` | Rol en el Proyecto |
| :--- | :--- | :--- | :--- |
| **Frontend** | React | `^19.0.0` | Interfaz SPA reactiva basada en componentes funcionales y hooks. |
| **Lenguaje** | TypeScript | `^5.7.3` | Tipado estricto de modelos clínicos, servicios y servidor. |
| **Bundler** | Vite | `^6.1.0` | Compilación de producción y middleware de desarrollo integrado. |
| **Estilos** | Tailwind CSS (`@tailwindcss/vite`) | `^4.3.3` | Diseño responsivo táctil orientado a desktop, tablet y móvil. |
| **Enrutamiento** | React Router DOM | `^7.2.0` | Rutas protegidas por sesión y rol. |
| **Iconografía** | Lucide React | `^1.48.0` | Iconos de interfaz clínica. |
| **Formularios** | React Hook Form | `^7.54.2` | Manejo y validación de formularios. |
| **Backend / Runtime** | Node.js + `tsx` | Node `v22.x` / `tsx ^4.19.2` | Ejecución unificada del servidor TypeScript (`server.ts`). |
| **API HTTP** | Express + CORS | `express ^4.21.2` / `cors ^2.8.5` | Servidor REST (`/api/v1/*`), cabeceras de seguridad y servicio de SPA. |
| **Base de Datos** | Firebase Firestore | `firebase ^12.19.0` | Persistencia **100% NoSQL documental** en tiempo real. |
| **Reportes** | `docx` | `^9.8.1` | Compilación dinámica del informe oficial en formato OpenXML (`.docx`). |

> **Nota técnica:** El runtime real de Express instalado es **Express 4 (`^4.21.2`)**. En `devDependencies` figura `@types/express: ^5.0.0`. Las dependencias heredadas de prototipos SQL previos (`@supabase/supabase-js`, `pg`, `bootstrap`) fueron eliminadas; la persistencia opera exclusivamente sobre **Google Cloud Firebase Firestore**.

---

## Arquitectura y Patrones

OrthoSmile-Medic implementa una **Arquitectura por Capas (N-Tier de 5 niveles)** combinada con un **Monolito Modular** orientado a funcionalidades (`src/features/*`):

1. **Presentación (React 19):** Vistas responsivas de pacientes, agenda, odontograma FDI, historias, caja y reportes.
2. **Aplicación y Eventos (`AuthContext` / `NotificationContext`):** Sesión, control RBAC y comunicación desacoplada mediante eventos del navegador (`orthosmile:*`).
3. **Dominio y Repositorio (`src/services/api.ts`):** Centraliza reglas de negocio, validaciones, sanitización de payloads y acceso a datos.
4. **Transporte y API Gateway (Node.js + Express 4):** Sirve la aplicación compilada en producción, expone `/api/v1/*` y genera el archivo `.docx`.
5. **Persistencia Cloud (Firebase Firestore):** Almacenamiento documental en tiempo real vía gRPC/HTTPS (puerto `443`).

### Patrones Aplicados

| Tipo | Patrón | Aplicación Concreta |
| :--- | :--- | :--- |
| Arquitectónico | Monolito Modular (`Feature-Driven`) | Módulos autónomos bajo `src/features/*`. |
| Arquitectónico | Arquitectura por Capas (5 niveles) | Separación entre UI, estado/seguridad, servicios, Express y Firestore. |
| Arquitectónico | Pub-Sub / Event-Driven | Eventos reactivos `orthosmile:*` para sincronizar alertas, agenda y caja. |
| Diseño | Repository / Service Layer | `src/services/api.ts` abstrae las operaciones sobre Firestore. |
| Diseño | Facade / Sanitizer | `sanitizeForFirestore()` elimina claves `undefined` recursivamente antes de persistir. |
| Diseño | Proxy / Route Guard | `ProtectedRoute` en `src/App.tsx` restringe el acceso según sesión y rol. |
| Diseño | Embedded Document & Denormalization | Mapas FDI embebidos en `patients` y resumen de cobro replicado en `appointments`. |
| Diseño | Builder (OpenXML) | `src/server/generateDocxReport.ts` ensambla tablas, secciones y código UML en `.docx`. |

---

## Arquitectura de Base de Datos (Firebase Firestore)

- **Motor:** Google Cloud Firebase Firestore (NoSQL orientado a documentos).
- **Database ID configurado:** `ai-studio-orthosmilemedic-34e1a974-84f6-4217-b1de-0313a4cdeb84` (definido en `firebase-applet-config.json`).
- **Inicialización y verificación:** `src/lib/firebase.ts` ejecuta `testFirestoreConnection()` al arranque.
- **Claves primarias (`_docId`):** Identificadores cronológicos determinísticos basados en `String(Date.now())`.

### Colecciones Raíz (7)

1. `/users/{userId}` — Cuentas de usuario y rol asignado.
2. `/professionals/{id}` — Odontólogos acreditados (`licenseNumber` COP, especialidad).
3. `/patients/{id}` — Datos filiatorios + mapas embebidos `odontogram` y `odontogramDetails` (32 piezas FDI en una sola lectura).
4. `/appointments/{id}` — Turnos y campos desnormalizados de pago (`isPaid`, `paidAmount`, `paymentId`, `paymentMethod`, `paymentReference`).
5. `/clinical_records/{id}` — Evoluciones clínicas asociadas a cita, paciente y profesional.
6. `/payments/{id}` — Pagos registrados en moneda `PEN`, método, estado y referencia.
7. `/audit_logs/{id}` — Trazabilidad de acciones críticas (`LOGIN`, `CREATE`, `DELETE`, `STATUS_CHANGE`).

### Estrategia de Índices

- **Automáticos de campo único:** Campos escalares usados en filtros simples (`documentNumber`, `patientId`, `professionalId`, `scheduledStart`, `status`, `paidAt`, `entityName`, `timestamp`).
- **Índices compuestos (9):** Definidos en [`firestore.indexes.json`](firestore.indexes.json), documentados en [`docs/database/database-design.md`](docs/database/database-design.md) y modelados en UML en [`docs/database/firestore-indexes-and-documents.puml`](docs/database/firestore-indexes-and-documents.puml).
- **Exenciones (Field Overrides):** `patients.odontogram`, `patients.odontogramDetails`, `audit_logs.details`, `appointments.notes` y `clinical_records.clinicalNotes` quedan exentos para evitar sobrecosto de escritura y límites de indexación.

### Resiliencia e Integridad

- **Cascada automática:** Crear una historia clínica marca la cita como `ATENDIDA`; registrar un pago actualiza `isPaid: true` en la cita correspondiente.
- **Respaldo local en sillón dental:** El odontograma mantiene copia síncrona en `localStorage` para mitigar microcortes de red, priorizando siempre la lectura remota.
- **Sanitización:** Todos los objetos pasan por `sanitizeForFirestore()` antes de `setDoc` o `updateDoc`.

---

## Rutas de la Aplicación

Definidas en `src/App.tsx`:

| Ruta | Vista | Acceso |
| :--- | :--- | :--- |
| `/login` | Inicio de sesión y alta inicial de administrador | Público |
| `/pacientes` | Directorio de pacientes | `ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA` |
| `/pacientes/nuevo` | Registro de paciente | `ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA` |
| `/pacientes/:id/editar` | Edición de paciente | `ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA` |
| `/citas` | Agenda y gestión de citas | `ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA` |
| `/historias` | Historias clínicas y evolución | `ADMINISTRADOR`, `ODONTOLOGO` |
| `/odontograma` | Odontograma digital FDI (32 piezas) | `ADMINISTRADOR`, `ODONTOLOGO` |
| `/pagos` *(alias: `/payments`, `/caja`, `/cobros`, `/cobrar`)* | Caja, cobros y balance | `ADMINISTRADOR`, `RECEPCIONISTA`, `CAJA` |
| `/profesionales` | Directorio COP y gestión de usuarios/roles | `ADMINISTRADOR` |
| `/database` | Inspector de base de datos Firestore | `ADMINISTRADOR` |
| `/informe` | Informe técnico interactivo y descarga `.docx` | `ADMINISTRADOR` |

---

## Endpoints del API REST

El servidor Express (`src/server/coreApp.ts`) expone `apiRouter` bajo `/api/v1` (y alias `/api`). Todos los endpoints de negocio exigen sesión verificada y control de roles en servidor:

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Verificación de estado del servidor (público). |
| `GET` | `/api/v1/auth/status` | Consulta si existe administrador activo para el alta inicial. |
| `POST` | `/api/v1/auth/setup` | Alta única del primer administrador (se bloquea tras crearse). |
| `POST` | `/api/v1/auth/login` | Autenticación con `scrypt`, rate limiting y cookie `HttpOnly`. |
| `GET` | `/api/v1/auth/me` | Verifica y devuelve la sesión activa. |
| `POST` | `/api/v1/auth/logout` | Cierre de sesión y limpieza de cookie. |
| `GET` / `POST` | `/api/v1/users` | Listado y creación de usuarios y roles (`ADMINISTRADOR`). |
| `PATCH` | `/api/v1/users/:id/status` | Activar/desactivar cuentas de usuario (`ADMINISTRADOR`). |
| `GET` / `POST` | `/api/v1/professionals` | Listado y registro de profesionales COP. |
| `GET` / `POST` | `/api/v1/patients` | Listado/búsqueda y registro de pacientes. |
| `PUT` / `DELETE` | `/api/v1/patients/:id` | Actualización y eliminación de paciente por ID. |
| `GET` / `POST` | `/api/v1/appointments` | Listado y registro de citas. |
| `PATCH` | `/api/v1/appointments/:id/status` | Actualización de estado de cita. |
| `DELETE` | `/api/v1/appointments/:id` | Eliminación de cita por ID. |
| `GET` / `POST` | `/api/v1/clinical-records` | Listado y creación de historias clínicas. |
| `GET` / `POST` | `/api/v1/payments` | Listado y registro de pagos. |
| `GET` | `/api/v1/audit-logs` | Consulta de bitácora de auditoría (`ADMINISTRADOR`). |
| `GET` | `/api/v1/database/tables` | Inspección de colecciones registradas (`ADMINISTRADOR`). |
| `GET` | `/api/v1/download-technical-report` | Descarga protegida del informe técnico `.docx` (`ADMINISTRADOR`). |

---

## Estructura del Proyecto

```text
.
├── api/                          # Entry point serverless alternativo
├── docs/                         # Documentación técnica y diagramas PlantUML
│   ├── api/                      # Contrato REST y OpenAPI
│   ├── architecture/             # Arquitectura, patrones y diagramas UML (.puml)
│   ├── database/                 # Diseño Firestore, índices y diagramas UML (.puml)
│   ├── decisions/                # Registros de decisiones arquitectónicas (ADR)
│   ├── deployment/               # Guías de despliegue heredadas
│   ├── progress/                 # Seguimiento de fases
│   └── requirements/             # Requisitos funcionales y no funcionales
├── public/                       # Activos estáticos e informe DOCX compilado
├── src/
│   ├── components/               # Componentes reutilizables y layouts (Sidebar, Header, MobileBottomNav)
│   ├── context/                  # Contextos globales (AuthContext)
│   ├── features/                 # Módulos por dominio clínico
│   │   ├── appointments/         # Gestión de citas
│   │   ├── audit/                # Vistas de auditoría
│   │   ├── auth/                 # LoginPage
│   │   ├── clinical/             # Historias clínicas y Odontograma FDI
│   │   ├── dashboard/            # Panel principal
│   │   ├── database/             # Inspector Firestore en vivo
│   │   ├── patients/             # Padrón y formularios de pacientes
│   │   ├── payments/             # Caja y registro de pagos
│   │   ├── professionals/        # Directorio médico COP
│   │   └── report/               # Informe técnico interactivo
│   ├── lib/                      # Inicialización Firebase (firebase.ts)
│   ├── server/                   # App Express (coreApp.ts) y generador DOCX
│   ├── services/                 # Capa de servicios / repositorio (api.ts)
│   ├── types/                    # Modelos TypeScript
│   ├── utils/                    # Utilidades de seguridad y validación
│   ├── App.tsx                   # Enrutamiento principal montado por main.tsx
│   └── main.tsx                  # Punto de entrada React
├── firebase-applet-config.json   # Configuración del proyecto Firebase
├── firebase-blueprint.json       # Esquema documental de referencia
├── firestore.rules               # Reglas de seguridad Firestore
├── server.ts                     # Servidor Node.js + Express + Vite (puerto 3000)
├── vite.config.ts                # Configuración de Vite y Tailwind CSS v4
└── package.json                  # Dependencias y scripts
```

---

## Instalación y Ejecución

### Prerrequisitos

- **Node.js** `>= 20` (probado en `v22.23.5`).
- **npm** `>= 10`.
- Archivo `firebase-applet-config.json` configurado con el proyecto Firebase Firestore.

### Pasos

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar entorno de desarrollo (Node.js + Express + Vite middleware en puerto 3000)
npm run dev
```

El servidor estará disponible en `http://0.0.0.0:3000`.

### Otros Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo con `tsx server.ts`. |
| `npm run lint` | Ejecuta verificación de tipos TypeScript (`tsc --noEmit`). |
| `npm run build` | Compila el frontend de producción con `vite build` en `dist/`. |
| `npm start` | Levanta el servidor Express en modo producción (`NODE_ENV=production tsx server.ts`). |
| `npm run preview` | Previsualiza el build estático generado por Vite. |

### Variables de Entorno

| Variable | Uso | Valor por Defecto |
| :--- | :--- | :--- |
| `PORT` | Puerto HTTP del servidor Node.js / Express. | `3000` |
| `NODE_ENV` | Modo de ejecución (`development` / `production`). | `development` |
| `ADMIN_INITIAL_PASSWORD` | Opcional: contraseña inicial para aprovisionar el administrador en arranque si no existe ninguno activo. | *(vacío)* |

---

## Configuración Inicial y Gestión de Usuarios

Por seguridad, el repositorio **no incluye contraseñas fijas en el código fuente**:

1. **Primer arranque:** Si no existe una cuenta `ADMINISTRADOR` activa en Firestore, la pantalla `/login` muestra el formulario de **configuración inicial única** para crear el administrador (o puedes definir `ADMIN_INITIAL_PASSWORD` como variable de entorno en el servidor).
2. **Alta de personal:** Una vez dentro como `ADMINISTRADOR`, abre **`/profesionales`** para registrar profesionales COP y crear/activar cuentas de usuario con rol **`ADMINISTRADOR`**, **`ODONTOLOGO`**, **`RECEPCIONISTA`** o **`CAJA`**.
3. **Almacenamiento seguro:** Todas las contraseñas se cifran con `scrypt` y *salt* aleatorio por usuario (`passwordHash`, `passwordSalt`). La sesión vive en memoria y en cookie `HttpOnly; Secure; SameSite=None; Partitioned`.

---

## Documentación Técnica y Diagramas UML

Toda la documentación viva se mantiene en la carpeta [`docs/`](docs/README.md) y en el informe Word descargable [`Informe_Tecnico_OrthoSmile_Medic.docx`](Informe_Tecnico_OrthoSmile_Medic.docx):

- **Índice general:** [`docs/README.md`](docs/README.md)
- **Requisitos:** [`docs/requirements/functional-requirements.md`](docs/requirements/functional-requirements.md) · [`non-functional-requirements.md`](docs/requirements/non-functional-requirements.md)
- **Arquitectura y patrones:** [`docs/architecture/architecture.md`](docs/architecture/architecture.md) · [`patterns.md`](docs/architecture/patterns.md)
- **Base de datos e índices Firestore:** [`docs/database/database-design.md`](docs/database/database-design.md)
- **Contrato API / OpenAPI:** [`docs/api/README.md`](docs/api/README.md) · [`openapi.yaml`](docs/api/openapi.yaml)
- **Decisiones arquitectónicas:** [`docs/decisions/ADR-001-architecture.md`](docs/decisions/ADR-001-architecture.md)

### Diagramas UML (PlantUML 2.5)

- **Despliegue:** [`docs/architecture/deployment-diagram.puml`](docs/architecture/deployment-diagram.puml)
- **Arquitectura por capas:** [`docs/architecture/layered-architecture-diagram.puml`](docs/architecture/layered-architecture-diagram.puml)
- **Componentes:** [`docs/architecture/component-diagram.puml`](docs/architecture/component-diagram.puml)
- **Entidad-Relación NoSQL:** [`docs/database/er-diagram.puml`](docs/database/er-diagram.puml)
- **Índices de Firestore y Estructura Real de Documentos:** [`docs/database/firestore-indexes-and-documents.puml`](docs/database/firestore-indexes-and-documents.puml)

---

## Consideraciones de Seguridad para Producción

La autenticación, el cifrado de contraseñas (`scrypt`), las sesiones firmadas (`HttpOnly`), las guardas de rol en rutas/API, la protección CORS/CSRF y la limpieza de dependencias heredadas ya están aplicados. Antes de compartir el sistema ampliamente con datos clínicos reales:

1. **Migrar la autenticación a Firebase Authentication** (con Custom Claims por rol) para habilitar reglas estrictas `request.auth != null` en [`firestore.rules`](firestore.rules) sobre el acceso directo del navegador a Firestore.
2. **Desplegar `firestore.indexes.json`** en el proyecto Firebase para optimizar consultas compuestas y exenciones de indexación.
3. **Definir `SESSION_SECRET` persistente** en el entorno de producción para que las sesiones no se invaliden al reiniciar el servidor.
