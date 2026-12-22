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
- **Campos principales:** `id`, `username`, `fullName`, `role` (`ADMINISTRADOR` | `ODONTOLOGO` | `RECEPCIONISTA` | `CAJA`), `email`, `passwordHash`, `passwordSalt`, `active`, `createdAt`, `updatedAt`.

### 2.2 `/professionals/{professionalId}` *(RF-07)*
Directorio médico acreditado ante el Colegio Odontológico del Perú (COP).
- **Clave de documento:** `professionalId` (`String(Date.now())`)
- **Campos principales:** `id`, `userId` (referencia opcional a `users`), `firstName`, `lastName`, `licenseNumber` (ej. `COP-18452`), `specialty`, `phone`, `active`.

### 2.3 `/patients/{patientId}` *(RF-02, RF-04)*
Padrón maestro de pacientes que integra filiación administrativa y el **Odontograma Digital FDI embebido**.
- **Clave de documento:** `patientId` (`String(Date.now())`)
- **Campos administrativos:** `id`, `firstName`, `lastName`, `documentType` (`DNI` | `PASSPORT` | `OTHER`), `documentNumber` (validado con regex `/^\d{8}$/` para DNI peruano), `birthDate`, `email`, `phone`, `address`, `active`, `createdAt`, `updatedAt`.
- **Subestructuras embebidas (RF-04 - Odontograma FDI 32 piezas):**
  - `odontogram`: Mapa `Record<number, ToothCondition>` por número FDI (`18..11`, `21..28`, `48..41`, `31..38`), con valores `SANO`, `CARIES`, `CURADO`, `EXTRAIDO`, `CORONA`, `ENDODONCIA`, `IMPLANTE`, `ORTODONCIA`.
  - `odontogramDetails`: Mapa `Record<number, { condition, surfaces?: string[], notes?: string }>` para detallar caras dentales afectadas y observaciones clínicas.

### 2.4 `/appointments/{appointmentId}` *(RF-03, RF-08)*
Agenda de turnos médicos por sillón dental, paciente y odontólogo tratante.
- **Clave de documento:** `appointmentId` (`String(Date.now())`)
- **Referencias lógicas:** `patientId`, `professionalId`
- **Campos de agenda:** `id`, `scheduledStart`, `scheduledEnd`, `status` (`PROGRAMADA` | `CONFIRMADA` | `CANCELADA` | `ATENDIDA` | `NO_ASISTIO`), `turnNumber`, `orderNumber`, `reason`, `notes`, `canceledAt`, `canceledReason`, `createdAt`, `updatedAt`.
- **Campos desnormalizados de pago (RF-06 / RF-08):** `isPaid` (`boolean`), `paidAmount` (`number`), `paymentId` (`number`), `paymentMethod` (`string`), `paymentReference` (`string`).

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

## 3. Estructura Real de los Documentos (JSON Canónico en Firestore)

A diferencia de una tabla SQL plana, así lucen los documentos reales persistidos por `src/services/api.ts` y `OdontogramPage.tsx` dentro de Firestore:

### `/patients/1730059200123`
```json
{
  "id": 1730059200123,
  "firstName": "Lucía",
  "lastName": "Mendoza Quispe",
  "documentType": "DNI",
  "documentNumber": "74589632",
  "birthDate": "1998-05-14",
  "phone": "+51 987 123 456",
  "email": "lucia.mendoza@correo.com",
  "address": "Av. Arequipa 1420, Lima",
  "active": true,
  "createdAt": "2026-10-27T14:20:00.123Z",
  "updatedAt": "2026-10-27T15:10:12.400Z",
  "odontogram": {
    "18": "CARIES",
    "16": "CURADO",
    "11": "ORTODONCIA",
    "36": "ENDODONCIA"
  },
  "odontogramDetails": {
    "18": {
      "condition": "CARIES",
      "surfaces": ["Oclusal", "Mesial"],
      "notes": "Caries dentinaria profunda; programar restauración"
    }
  }
}
```

### `/appointments/1730059310450`
```json
{
  "id": 1730059310450,
  "patientId": 1730059200123,
  "professionalId": 1,
  "scheduledStart": "2026-10-27T16:00:00.000Z",
  "scheduledEnd": "2026-10-27T16:45:00.000Z",
  "status": "ATENDIDA",
  "reason": "Control de Brackets + Evaluación Pieza 18",
  "notes": "Paciente puntual en sala",
  "isPaid": true,
  "paidAmount": 120,
  "paymentId": 1730061100999,
  "paymentMethod": "YAPE",
  "paymentReference": "B001-061100",
  "createdAt": "2026-10-27T14:21:50.450Z",
  "updatedAt": "2026-10-27T16:50:00.999Z"
}
```

### `/clinical_records/1730060900321` & `/payments/1730061100999`
```json
// clinical_records/1730060900321
{
  "id": 1730060900321,
  "appointmentId": 1730059310450,
  "patientId": 1730059200123,
  "professionalId": 1,
  "attentionDate": "2026-10-27T16:35:00.000Z",
  "chiefComplaint": "Control mensual de ortodoncia",
  "diagnosis": "Caries en pieza 18; evolución favorable de arco superior",
  "treatmentPlan": "Cambio de ligaduras y curación con resina compuesta",
  "clinicalNotes": "Se programa obturación para próxima sesión",
  "createdAt": "2026-10-27T16:35:00.321Z",
  "updatedAt": "2026-10-27T16:35:00.321Z"
}

// payments/1730061100999
{
  "id": 1730061100999,
  "clinicalRecordId": 1730060900321,
  "patientId": 1730059200123,
  "appointmentId": 1730059310450,
  "amount": 120,
  "currency": "PEN",
  "paymentMethod": "YAPE",
  "status": "PAGADO",
  "reference": "B001-061100",
  "notes": "Atención de cita #1730059310450",
  "paidAt": "2026-10-27T16:50:00.999Z",
  "createdAt": "2026-10-27T16:50:00.999Z",
  "updatedAt": "2026-10-27T16:50:00.999Z"
}
```

---

## 4. Arquitectura de Índices de Firestore (`firestore.indexes.json`)

El diagrama UML formal se encuentra en [docs/database/firestore-indexes-and-documents.puml](firestore-indexes-and-documents.puml).

### 4.1 Índices Automáticos de Campo Único (Single-Field Automatic)
Firestore mantiene índices ascendentes/descendentes automáticos sobre los atributos escalares principales:
- `patients`: `documentNumber`, `createdAt`, `active`
- `appointments`: `patientId`, `professionalId`, `scheduledStart`, `status`, `isPaid`
- `clinical_records`: `patientId`, `appointmentId`, `attentionDate`
- `payments`: `patientId`, `status`, `paidAt`
- `professionals`: `licenseNumber`, `active`
- `audit_logs`: `entityName`, `username`, `timestamp`

### 4.2 Índices Compuestos (Consultas con Filtro + Ordenamiento)

| ID / Nombre Lógico | Colección | Campos Indexados y Dirección | Uso Clínico / Consulta |
| :--- | :--- | :--- | :--- |
| `idx_patients_active` | `patients` | `active ASC, createdAt DESC` | Listado activo ordenado del más reciente al más antiguo (`RF-02`) |
| `idx_patients_dni` | `patients` | `documentType ASC, documentNumber ASC` | Búsqueda exacta y validación de duplicidad de DNI (`RF-02`) |
| `idx_appt_prof_date` | `appointments` | `professionalId ASC, scheduledStart ASC` | Agenda cronológica filtrada por odontólogo tratante (`RF-03`) |
| `idx_appt_pat_date` | `appointments` | `patientId ASC, scheduledStart DESC` | Historial de citas de un paciente específico (`RF-03`) |
| `idx_appt_alert_debt` | `appointments` | `status ASC, isPaid ASC, scheduledStart ASC` | Detección de citas atendidas pendientes de cobro (`RF-08`) |
| `idx_clin_pat_hist` | `clinical_records` | `patientId ASC, attentionDate DESC` | Expediente cronológico del paciente (`RF-05`) |
| `idx_pay_pat_date` | `payments` | `patientId ASC, paidAt DESC` | Estado de cuenta y boletas emitidas por paciente (`RF-06`) |
| `idx_pay_status_date` | `payments` | `status ASC, paidAt DESC` | Cierre de caja diaria y conciliación PEN (`RF-06`) |
| `idx_audit_entity` | `audit_logs` | `entityName ASC, timestamp DESC` | Auditoría filtrada por entidad y fecha (`RF-01`, `RF-09`) |

### 4.3 Exenciones de Indexación (Field Overrides — Optimización de Costos y Escritura)
- **`patients.odontogram.*` (Exento):** Evita crear hasta 32 entradas de índice dinámicas por cada paciente al guardar cambios de piezas dentales.
- **`patients.odontogramDetails.*` (Exento):** Evita indexación innecesaria sobre sub-objetos anidados y arreglos de caras dentales (`surfaces[]`).
- **`audit_logs.details` y `appointments.notes` / `clinicalNotes` (Exentos):** Cadenas descriptivas largas no usadas en cláusulas `where()`.

---

## 5. Patrones de Diseño NoSQL e Integridad

1. **Identificadores Cronológicos Determinísticos (`Date.now()`):** Claves numéricas convertidas a `string` (`String(Date.now())`) usadas como `_docId` y atributo `id`.
2. **Desnormalización Estratégica para Lecturas en 1 Salto:** Odontograma FDI embebido en `patients` y resumen de cobro replicado en `appointments`.
3. **Transiciones de Estado en Cascada:** `api.createClinicalRecord` actualiza la cita asociada a `ATENDIDA`; `api.createPayment` marca `isPaid: true` en la cita.
4. **Sanitización Recursiva (`sanitizeForFirestore`):** Depuración automática de claves `undefined` antes de cada `setDoc` o `updateDoc`.
5. **Cero Datos Simulados:** Retorno real de `[]` si `snap.empty` es verdadero.
6. **Resiliencia Offline para Sillón Dental:** Respaldo síncrono en `localStorage` (`ortho_odontogram_${patientId}`) sincronizado con Firestore.
7. **Propagación Reactiva (`orthosmile:*`):** Eventos personalizados tras mutaciones críticas para actualizar UI y notificaciones sin recargas.

---

## 6. Cardinalidades Lógicas entre Colecciones

- `users` `1 ── 0..1` `professionals` *(vínculo por `userId`)*
- `patients` `1 ── 1` `odontogram / odontogramDetails` *(embebido dentro del documento paciente)*
- `patients` `1 ── N` `appointments` *(referencia por `patientId`)*
- `professionals` `1 ── N` `appointments` *(referencia por `professionalId`)*
- `appointments` `1 ── 0..1` `clinical_records` *(referencia por `appointmentId`)*
- `patients` `1 ── N` `clinical_records` *(referencia por `patientId`)*
- `clinical_records / appointments` `1 ── N` `payments` *(referencia por `clinicalRecordId` y `appointmentId`)*
- `users` `1 ── N` `audit_logs` *(traza por `username` y `entityId`)*