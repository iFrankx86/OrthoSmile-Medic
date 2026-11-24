# Arquitectura y Diseño de Base de Datos — OrthoSmile-Medic

## 1. Visión General y Motor Exclusivo

**OrthoSmile-Medic** persiste el 100% de su información clínica, financiera y de auditoría en **Google Cloud Firebase Firestore**, una base de datos NoSQL orientada a documentos, serverless, con replicación automática y sincronización en tiempo real vía gRPC/HTTPS (puerto 443).

- **Proyecto GCP:** `gen-lang-client-0465390353`
- **Firestore Database ID:** `ai-studio-orthosmilemedic-34e1a974-84f6-4217-b1de-0313a4cdeb84`
- **Inicialización SDK (`src/lib/firebase.ts`):** Instanciación explícita con `getFirestore(app, firebaseConfig.firestoreDatabaseId)` y chequeo de conectividad al arranque (`testFirestoreConnection()` mediante `getDocFromServer(doc(db, 'test', 'connection'))`).
- **Contrato Formal:** Definido en `firebase-blueprint.json` y sincronizado con las interfaces TypeScript en `src/types/models.ts`.
- **Seguridad Declarativa:** Reglas de acceso en `firestore.rules` combinadas con control de acceso basado en roles (RBAC: `ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA`, `CAJA`).

---

## 2. Catálogo de Colecciones Documentales (7 Colecciones Raíz)

### 2.1 `/users/{userId}` *(RF-01)*
Almacena cuentas operativas del personal de la clínica y su rol de autorización.
- **Clave de documento:** `userId` (`string`)
- **Campos principales:** `id`, `username`, `fullName`, `role` (`ADMINISTRADOR` | `ODONTOLOGO` | `RECEPCIONISTA` | `CAJA`), `email`, `password`, `active`, `createdAt`.

### 2.2 `/professionals/{professionalId}` *(RF-07)*
Directorio médico acreditado ante el Colegio Odontológico del Perú (COP).
- **Clave de documento:** `professionalId` (`String(Date.now())`)
- **Campos principales:** `id`, `userId` (referencia opcional a `users`), `firstName`, `lastName`, `licenseNumber` (ej. `COP-18452`), `specialty`, `phone`, `active`.

### 2.3 `/patients/{patientId}` *(RF-02, RF-04)*
Padrón maestro de pacientes que integra filiación administrativa y el **Odontograma Digital FDI embebido**.
- **Clave de documento:** `patientId` (`String(Date.now())`)
- **Campos administrativos:** `id`, `firstName`, `lastName`, `documentType` (`DNI` | `PASSPORT` | `OTHER`), `documentNumber` (validado con regex `/^\d{8}$/` para DNI peruano), `birthDate`, `email`, `phone`, `address`, `active`, `createdAt`, `updatedAt`.
- **Subestructuras embebidas (RF-04 - Odontograma FDI 32 piezas):**
  - `odontogram`: Mapa `Record<number, string>` con el estado diagnóstico por número FDI (`18..11`, `21..28`, `48..41`, `31..38`), ej. `SANO`, `CARIES`, `RESINA`, `CORONA`, `ENDODONCIA`, `AUSENTE`.
  - `odontogramDetails`: Mapa `Record<number, { condition, surfaces: string[], notes: string }>` para detallar caras dentales afectadas (Mesial, Distal, Oclusal, Vestibular, Lingual) y observaciones clínicas.

### 2.4 `/appointments/{appointmentId}` *(RF-03, RF-08)*
Agenda de turnos médicos por sillón dental, paciente y odontólogo tratante.
- **Clave de documento:** `appointmentId` (`String(Date.now())`)
- **Referencias lógicas:** `patientId`, `professionalId`
- **Campos de agenda:** `id`, `scheduledStart`, `scheduledEnd`, `status` (`PROGRAMADA` | `CONFIRMADA` | `CANCELADA` | `ATENDIDA` | `NO_ASISTIO`), `turnNumber`, `orderNumber`, `reason`, `notes`, `canceledAt`, `canceledReason`, `createdAt`, `updatedAt`.
- **Campos desnormalizados de pago (RF-06 / RF-08):** `isPaid` (boolean), `paidAmount` (number), `paymentId`, `paymentMethod`, `paymentReference`.

### 2.5 `/clinical_records/{recordId}` *(RF-05)*
Expediente clínico cronológico e inmutable generado tras la evaluación en sillón.
- **Clave de documento:** `recordId` (`String(Date.now())`)
- **Referencias lógicas:** `appointmentId`, `patientId`, `professionalId`
- **Campos clínicos:** `id`, `attentionDate`, `chiefComplaint`, `diagnosis`, `treatmentPlan`, `clinicalNotes`, `prescriptions`, `odontogramData`, `createdAt`, `updatedAt`.

### 2.6 `/payments/{paymentId}` *(RF-06, RF-08)*
Registro de transacciones financieras y recaudación de caja diaria en Soles Peruanos (`PEN`).
- **Clave de documento:** `paymentId` (`String(Date.now())`)
- **Referencias lógicas:** `clinicalRecordId`, `patientId`, `appointmentId`
- **Campos financieros:** `id`, `amount`, `currency` (default `'PEN'`), `paymentMethod` (`EFECTIVO` | `YAPE` | `PLIN` | `YAPE_PLIN` | `TARJETA` | `TRANSFERENCIA` | `DEPOSITO_BBVA` | `CARTERA_DIGITAL` | `OTRO`), `status` (`PENDIENTE` | `PARCIAL` | `COMPLETADO` | `PAGADO` | `ANULADO`), `reference`, `notes`, `paidAt`, `createdAt`, `updatedAt`.

### 2.7 `/audit_logs/{logId}` *(RF-01 y Auditoría Transversal)*
Bitácora inmutable de seguridad, autenticación y operaciones críticas médico-legales.
- **Clave de documento:** `logId` (`String(Date.now())`)
- **Campos de trazabilidad:** `id`, `action` (`LOGIN`, `CREATE`, `DELETE`, `STATUS_CHANGE`), `entityName` (`USER`, `PATIENT`, `PROFESSIONAL`, `APPOINTMENT`, `CLINICAL_RECORD`, `PAYMENT`), `entityId`, `username`, `timestamp` (ISO-8601), `details`.

---

## 3. Patrones de Diseño NoSQL e Integridad

1. **Identificadores Cronológicos Determinísticos (`Date.now()`):**
   Todas las altas generan IDs numéricos basados en marca temporal (`String(Date.now())`), empleados tanto como ID del documento Firestore como atributo `id`, evitando secuencias bloqueantes en servidor.
2. **Desnormalización Estratégica para Lecturas en 1 Salto:**
   - El **odontograma FDI** vive embebido en `/patients/{patientId}` y se actualiza con `setDoc(..., { merge: true })` para recuperar ficha y estado dental en una sola lectura.
   - El **resumen de pago** se replica en `/appointments/{appointmentId}` (`updateDoc`) en cuanto `api.createPayment()` registra un cobro, permitiendo al tablero de citas y al motor de alertas (`NotificationContext`) detectar deudas sin cruzar colecciones enteras.
3. **Transiciones de Estado en Cascada:**
   Al registrar una historia clínica (`api.createClinicalRecord`) con `appointmentId`, la cita asociada se actualiza automáticamente a estado `ATENDIDA`.
4. **Sanitización Recursiva de Payloads (`sanitizeForFirestore`):**
   Firestore no admite valores `undefined`. `src/services/api.ts` ejecuta `sanitizeForFirestore(payload)` recursivamente antes de cada `setDoc` y `updateDoc` para depurar propiedades indefinidas manteniendo intactos arreglos y fechas.
5. **Cero Datos Simulados (Zero-Mock Policy):**
   Cuando `getDocs(collection(db, ...))` retorna vacío (`snap.empty`), el repositorio devuelve `[]` y el **Inspector Firestore Live (`RF-09`)** refleja el estado exacto de la nube en tiempo real.
6. **Resiliencia Offline para Sillón Dental:**
   El módulo `OdontogramPage` sincroniza copias locales en `localStorage` (`ortho_odontogram_${patientId}`) como respaldo inmediato ante interrupciones temporales de red, priorizando siempre la lectura remota de Firestore.
7. **Propagación Reactiva por Eventos (`orthosmile:*`):**
   Las mutaciones críticas (`createPayment`, `deletePatient`, `deleteAppointment`) emiten eventos personalizados (`CustomEvent`) para sincronizar alertas y listados sin recargar la aplicación.

---

## 4. Cardinalidades Lógicas entre Colecciones

- `users` `1 ── 0..1` `professionals` *(vínculo por `userId`)*
- `patients` `1 ── 1` `odontogram / odontogramDetails` *(embebido dentro del documento paciente)*
- `patients` `1 ── N` `appointments` *(referencia por `patientId`)*
- `professionals` `1 ── N` `appointments` *(referencia por `professionalId`)*
- `appointments` `1 ── 0..1` `clinical_records` *(referencia por `appointmentId`)*
- `patients` `1 ── N` `clinical_records` *(referencia por `patientId`)*
- `clinical_records / appointments` `1 ── N` `payments` *(referencia por `clinicalRecordId` y `appointmentId`)*
- `users` `1 ── N` `audit_logs` *(traza por `username` y `entityId`)*