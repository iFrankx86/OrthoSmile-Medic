# Patrones Arquitectónicos y Patrones de Diseño — OrthoSmile-Medic

Este documento especifica la taxonomía oficial de **Patrones Arquitectónicos** (estructura macro del sistema) y **Patrones de Diseño de Software** (soluciones tácticas en código, datos e interfaz) implementados en **OrthoSmile-Medic**.

---

## 1. Patrones Arquitectónicos (Nivel Macro / Sistema)

| Patrón Arquitectónico | Alcance en el Sistema | Ubicación / Evidencia Real | Beneficio Principal |
| :--- | :--- | :--- | :--- |
| **Monolito Modular (Feature-Driven)** | Organización vertical por dominios clínicos autónomos | `src/features/{auth,patients,appointments,clinical,payments,professionals,database,report}` | Cero latencia de red entre módulos, bajo costo operativo y fronteras limpias |
| **Arquitectura por Capas (N-Tier)** | Separación estricta en 5 niveles unidireccionales | UI (`features/`) → Estado (`context/`) → Servicios (`services/api.ts`) → Gateway (`server/`) → Cloud (`Firestore`) | Desacoplamiento entre interfaz clínica, reglas de negocio y motor NoSQL |
| **Cliente-Servidor Cloud + API Gateway REST** | Despacho SPA y servicios backend/documentos | `server.ts`, `src/server/coreApp.ts`, endpoints `/api/v1/*` en puerto `3000` | Centralización de descargas OpenXML (`.docx`), cabeceras de seguridad y rutas REST |
| **Arquitectura Orientada a Eventos (Event-Driven / Pub-Sub)** | Comunicación reactiva desacoplada entre vistas | `window.dispatchEvent(new CustomEvent('orthosmile:*'))` | Actualiza caja, agenda y alertas clínicas sin recargas ni acoplamiento circular |
| **Persistencia Serverless NoSQL en Tiempo Real** | Almacenamiento documental único en la nube | Google Cloud Firebase Firestore (`src/lib/firebase.ts`) | Alta disponibilidad, escalado automático a cero y sincronización en vivo |

### Detalle de los Patrones Arquitectónicos

1. **Monolito Modular & Feature-Driven Architecture:** Cada subsistema clínico (pacientes, citas, odontograma FDI, historias clínicas, caja, profesionales, inspector de BD, informe técnico) vive encapsulado en su propio paquete bajo `src/features/*`. Evita la fragmentación prematura en microservicios manteniendo cohesión por dominio.
2. **Arquitectura por Capas (5 Capas Ortogonales):**
   - *Capa 1 (Presentación):* React 19 + Tailwind CSS v4 (Mobile-First, controles táctiles ≥ 44×44 px).
   - *Capa 2 (Aplicación y Estado):* `AuthContext`, `NotificationContext` y hooks personalizados.
   - *Capa 3 (Dominio y Servicios):* `src/services/api.ts` y contratos `src/types/models.ts` (validación DNI 8 dígitos, cálculos FDI, cobros PEN).
   - *Capa 4 (Transporte y API Gateway):* Servidor Node.js + Express 4 (`/api/v1/*`, generador OpenXML).
   - *Capa 5 (Persistencia Única Cloud):* Google Cloud Firebase Firestore y Firebase Authentication.
3. **Event-Driven en el Cliente (Pub-Sub):** Eventos nominales (`orthosmile:payment-registered`, `orthosmile:patient-deleted`, `orthosmile:appointment-deleted`) notifican cambios entre módulos hermanos sin generar dependencias circulares.

---

## 2. Patrones de Diseño de Software (Nivel Componentes, Datos e Interfaz)

### 2.1 Patrones de Acceso a Datos y Persistencia (Firestore NoSQL)

- **Patrón Repositorio (`Repository Pattern`):** Centralizado en `src/services/api.ts`. Abstrae las operaciones CRUD de Firestore (`getDocs`, `getDoc`, `setDoc`, `updateDoc`, `deleteDoc`) detrás de métodos tipados (`getPatients`, `createAppointment`, `createPayment`, etc.). Incluye **Política Cero Mocks**: cuando una colección está vacía (`snap.empty`), devuelve `[]`.
- **Patrón Fachada & Sanitización Defensiva (`Facade + Sanitizer`):** `sanitizeForFirestore<T>()` depura recursivamente atributos `undefined` antes de persistir, ya que Firestore rechaza valores indefinidos en documentos.
- **Patrón Documento Embebido (`Embedded Document Pattern`):** El odontograma FDI de 32 piezas (`odontogram` y `odontogramDetails`) se embebe directamente dentro del documento `/patients/{id}` mediante `setDoc(..., { merge: true })`, recuperando el perfil clínico bucal en **1 sola lectura**.
- **Patrón Desnormalización Controlada (`Read-Optimized Denormalization`):** Al registrar un pago (`api.createPayment`), se replica de inmediato el estado financiero en `/appointments/{id}` (`isPaid`, `paidAmount`, `paymentId`, `paymentMethod`) para renderizar la agenda y disparar alertas sin cruzar toda la colección `payments`.

### 2.2 Patrones Estructurales, de Comportamiento y Seguridad en React

- **Patrón Context Provider & Inyección de Dependencias (`Provider Pattern`):** `AuthProvider` y `NotificationProvider` (`src/context/`) inyectan estado global de sesión, permisos y alertas clínicas en todo el árbol React sin *prop drilling*.
- **Patrón Proxy / Guarda de Rutas (`Route Guard` para RBAC):** Las rutas protegidas validan el rol activo (`ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA`, `CAJA`) antes de montar vistas sensibles como el Inspector de Firestore (`RF-09`) o el Informe Técnico (`RF-10`).
- **Patrón Observador (`Observer Pattern`):** Suscripciones activas mediante `onAuthStateChanged` de Firebase Auth y `window.addEventListener('orthosmile:*')` para reaccionar automáticamente a cambios de sesión y transacciones.
- **Patrón Estrategia de Resiliencia Multi-Capa (`Multi-Tier Fallback Strategy`):** En `AuthContext.tsx` y `OdontogramPage.tsx`, la aplicación combina caché en memoria viva → `localStorage` → `sessionStorage` → Firestore, garantizando continuidad operativa en sandboxes/iframes con bloqueo de cookies y ante microcortes de red en sillón dental.
- **Patrón Constructor de Documentos (`Builder Pattern`):** `src/server/generateDocxReport.ts` ensambla programáticamente secciones, tablas estilizadas, bloques UML y metadatos OpenXML para compilar el archivo Word oficial `Informe_Tecnico_OrthoSmile_Medic.docx` (`RF-10`).

### 2.3 Patrones de Interfaz Clínica y Ergonomía (HCI / UI)

- **Patrón Mobile-First & Thumb-Zone Ergonomics:** Controles primarios anclados en el 40% inferior (`MobileBottomNav`) con hitboxes mínimos de **44×44 px** aptos para uso con guantes médicos y contraste **WCAG AA** (> 4.5:1).
- **Patrón Modal Blindado (`URL-Decoupled Safe Modal`):** Desvinculación síncrona de parámetros `URLSearchParams` al abrir ventanas modales y soporte universal para cierre con tecla `Escape`, evitando bucles de reapertura o congelamientos al cerrar.
