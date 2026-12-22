# ADR-001: Monolito Modular por Capas con Persistencia NoSQL en Firebase Firestore

## Estado

Accepted & Implemented

## Contexto

OrthoSmile-Medic cubre el ciclo clínico completo (admisión, agenda, odontograma FDI, historias clínicas, cobros en caja, cuerpo médico, alertas, inspector de datos e informes técnicos) con foco Mobile-First para uso en sillón dental y recepción, requiriendo baja latencia, cero fricción operativa y despliegue económico en la nube.

## Decisión

Se adopta una arquitectura de **Monolito Modular por Capas (N-Tier)** organizada por dominio funcional (*Feature-Driven* en `src/features/*`) sobre **React 19 + TypeScript** y **Node.js + Express 4** en Google Cloud Run, con persistencia exclusiva en **Google Cloud Firebase Firestore** (`ai-studio-orthosmilemedic-34e1a974-84f6-4217-b1de-0313a4cdeb84`) y sesiones verificadas en servidor (`scrypt` + HMAC-SHA256).

## Patrones Aplicados

- **Arquitectónicos:** Monolito Modular *Feature-Driven*, Arquitectura en 5 Capas, API Gateway REST (`/api/v1/*`), Event-Driven en cliente (`orthosmile:*`) y Serverless NoSQL Persistence.
- **Diseño:** Repository (`src/services/api.ts`), Sanitizer (`sanitizeForFirestore`), Embedded & Denormalized NoSQL Document, Context Provider + Route Guard (RBAC), Observer, Multi-Tier Fallback Strategy y OpenXML Document Builder.

## Alternativas Consideradas

1. Microservicios distribuidos por módulo de negocio (descartado por latencia y complejidad operativa innecesaria).
2. Base de datos híbrida o SQL relacional (descartada en favor de persistencia 100% Firestore NoSQL en tiempo real).

## Consecuencias

- Despliegue unificado y evolución independiente de cada módulo clínico.
- Lecturas rápidas en una sola consulta mediante odontograma embebido en `patients` y cobros desnormalizados en `appointments`.
- Disciplina obligatoria de mantener el acceso a datos centralizado en `src/services/api.ts` y sanitizado con `sanitizeForFirestore`.