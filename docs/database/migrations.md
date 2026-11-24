# Estrategia de Evolución de Esquema y Gobernanza — Firebase Firestore

## 1. Principios de Modelado NoSQL (Schema-on-Read + Blueprint Contract)

Dado que **OrthoSmile-Medic** opera exclusivamente sobre **Google Cloud Firebase Firestore** (sin tablas SQL ni migraciones Flyway/DDL), la evolución de la base de datos sigue un modelo de contratos evolutivos compatibles hacia atrás:

1. **Contrato Canónico en `firebase-blueprint.json`:** Toda nueva colección o propiedad debe declararse primero en `firebase-blueprint.json` y tiparse en `src/types/models.ts`.
2. **Escrituras No Destructivas (`{ merge: true }`):** Las actualizaciones parciales de documentos (ej. edición de pacientes o guardado de odontograma FDI en `patients/{id}`) utilizan `setDoc(ref, sanitizeForFirestore(data), { merge: true })` o `updateDoc` para preservar campos existentes.
3. **Sanitización Obligatoria (`sanitizeForFirestore`):** Ningún campo con valor `undefined` se envía a Firestore; el serializador recursivo de `src/services/api.ts` depura las claves indefinidas antes de persistir.
4. **Lecturas Tolerantes a Esquemas Previos:** Los mapeadores en `src/services/api.ts` proveen valores por defecto seguros (`active !== false`, `currency || 'PEN'`, `odontogram || {}`) para mantener compatibilidad con documentos antiguos sin requerir bloqueos ni downtime.

## 2. Despliegue de Reglas de Seguridad (`firestore.rules`)

1. Toda modificación de permisos por colección se redacta en `firestore.rules`.
2. Las reglas se validan con `@firebase/eslint-plugin-security-rules` antes de su despliegue.
3. El despliegue oficial hacia la instancia `ai-studio-orthosmilemedic-34e1a974-84f6-4217-b1de-0313a4cdeb84` se realiza mediante la herramienta de despliegue Firebase (`DeployRules`).

## 3. Verificación y Auditoría en Vivo

- **Conectividad al Arranque:** `testFirestoreConnection()` en `src/lib/firebase.ts` verifica acceso real contra el servidor Firestore.
- **Inspección en Tiempo Real (RF-09):** `DatabaseViewerPage.tsx` permite a usuarios con rol `ADMINISTRADOR` auditar el conteo real de documentos por colección y exportar instantáneas en formato `.json` sin intermediarios.
- **Trazabilidad:** Toda operación de creación, cambio de estado o eliminación física (`deleteDoc`) queda registrada con marca temporal ISO-8601 en la colección `/audit_logs`.