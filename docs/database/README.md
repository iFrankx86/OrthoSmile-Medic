# Base de Datos — OrthoSmile-Medic

## Documentación Oficial

- **Arquitectura, Estructura Real e Índices NoSQL:** [docs/database/database-design.md](database-design.md)
- **Diagrama ER / Documental Firestore (PlantUML 2.5):** [docs/database/er-diagram.puml](er-diagram.puml)
- **Diagrama UML de Índices y Estructura Real de Documentos (PlantUML 2.5):** [docs/database/firestore-indexes-and-documents.puml](firestore-indexes-and-documents.puml)
- **Gobernanza de Esquema y Reglas:** [docs/database/migrations.md](migrations.md)
- **Blueprint JSON Schema:** [firebase-blueprint.json](../../firebase-blueprint.json)
- **Reglas de Seguridad Firestore:** [firestore.rules](../../firestore.rules)

## Alcance

Modelo documental NoSQL 100% en **Google Cloud Firebase Firestore** para cubrir los 10 Requerimientos Funcionales (`RF-01` al `RF-10`) a través de **7 colecciones raíz**:

- `users` (Cuentas de acceso y roles RBAC)
- `professionals` (Cuerpo médico odontológico y matrícula COP)
- `patients` (Padrón maestro de pacientes + subdocumentos embebidos `odontogram` y `odontogramDetails`)
- `appointments` (Agenda clínica de citas + estado de pago desnormalizado)
- `clinical_records` (Historias clínicas, diagnósticos y planes terapéuticos)
- `payments` (Caja diaria en Soles PEN y comprobantes de pago)
- `audit_logs` (Bitácora inmutable de trazabilidad y seguridad médico-legal)

## Decisiones Arquitectónicas Clave

- **Motor Exclusivo:** Google Cloud Firebase Firestore (`ai-studio-orthosmilemedic-34e1a974-84f6-4217-b1de-0313a4cdeb84`) bajo el proyecto GCP `gen-lang-client-0465390353`. No se utilizan motores híbridos ni bases relacionales (sin MySQL, PostgreSQL ni Supabase).
- **Optimización para Lecturas (Read-Optimization):** Desnormalización controlada del odontograma FDI dentro de `patients` y del resumen de pago dentro de `appointments` para renderizar en una única consulta sin joins costosos.
- **Estrategia de Índices Firestore:** Índices automáticos en claves de búsqueda (`documentNumber`, `patientId`, `scheduledStart`), **9 índices compuestos** para filtros + ordenamiento y **exenciones de indexación** (`Field Overrides`) en los mapas FDI (`odontogram.*`, `odontogramDetails.*`) para evitar amplificación de escritura.
- **Sanitización y Cero Mocks:** Filtrado recursivo (`sanitizeForFirestore`) previo a cada escritura y retorno de arreglos vacíos reales (`[]`) ante colecciones vacías.
- **Resiliencia Híbrida Cliente-Nube:** Verificación activa en el arranque (`testFirestoreConnection`) y respaldo local en `localStorage` para el odontograma en sillón dental ante microcortes de conectividad.