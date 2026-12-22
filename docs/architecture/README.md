# Arquitectura Oficial — OrthoSmile-Medic

## Documentos de Arquitectura Oficial

- **Patrones Arquitectónicos y de Diseño:** [docs/architecture/patterns.md](patterns.md)
- **Visión Arquitectónica y Alcance:** [docs/architecture/architecture.md](architecture.md)
- **Registro de Decisión Arquitectónica (ADR-001):** [docs/decisions/ADR-001-architecture.md](../decisions/ADR-001-architecture.md)
- **Informe Técnico Oficial (Word .docx):** `Informe_Tecnico_OrthoSmile_Medic.docx` y `public/Informe_Tecnico_OrthoSmile_Medic.docx`
- **Visor Interactivo en Aplicación:** Ruta `/report` en la UI web (`src/features/report/TechnicalReportPage.tsx`)
- **Diagrama de Despliegue UML (PlantUML 2.5):** [docs/architecture/deployment-diagram.puml](deployment-diagram.puml)
- **Diagrama de Arquitectura por Capas UML (PlantUML 2.5):** [docs/architecture/layered-architecture-diagram.puml](layered-architecture-diagram.puml)
- **Diagrama de Componentes UML (PlantUML 2.5):** [docs/architecture/component-diagram.puml](component-diagram.puml)

## Resumen Arquitectónico

- **Patrón Macro:** Monolito Modular por Capas (5 niveles N-Tier) con organización *Feature-Driven* (`src/features/*`) y Event-Driven en cliente (`orthosmile:*`).
- **Patrones de Diseño Clave:** Repository (`src/services/api.ts`), Sanitizer (`sanitizeForFirestore`), Embedded & Denormalized NoSQL Document, Context Provider + Route Guard (RBAC), Observer, Multi-Tier Fallback Strategy y Document Builder (`.docx`).
- **Frontend:** React 19 + TypeScript 5.7+ con Tailwind CSS v4 en Progressive Web App (PWA) con diseño Mobile-First y botones táctiles de 44×44 px.
- **Backend / API Gateway:** Node.js v22 + Express 4 en Google Cloud Run (Puerto 3000), despacho de assets y generador dinámico de informes OpenXML (.docx).
- **Persistencia Exclusiva:** Google Cloud Firebase Firestore (Base de datos NoSQL documental en tiempo real) y Firebase Authentication para control de acceso RBAC.
- **Trazabilidad de Requerimientos Funcionales:** Los 10 RFs (RF-01 al RF-10) están plenamente mapeados y modelados en todos los diagramas UML.