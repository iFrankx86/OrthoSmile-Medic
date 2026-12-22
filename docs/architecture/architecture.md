# Arquitectura del Sistema — OrthoSmile-Medic

## 1) Alcance Implementado (RF-01 al RF-10)

Plataforma integral clínica y administrativa para consultorios de odontología y ortodoncia:

- Autenticación y autorización basada en roles (`RF-01` — `ADMINISTRADOR`, `ODONTOLOGO`, `RECEPCIONISTA`, `CAJA`).
- Padrón de pacientes con validación de DNI peruano de 8 dígitos (`RF-02`).
- Agenda de citas, turnos clínicos y transición de estados (`RF-03`).
- Odontograma digital interactivo de 32 piezas permanentes bajo estándar FDI (`RF-04`).
- Registro cronológico de historias clínicas, diagnósticos y planes de tratamiento (`RF-05`).
- Caja diaria en Soles (`PEN`), cobros multicanal y boletas de venta (`RF-06`).
- Directorio de profesionales acreditados ante el COP (`RF-07`).
- Alertas clínicas proactivas de sala de espera y cobros pendientes (`RF-08`).
- Inspector en tiempo real de Firebase Firestore (`RF-09`).
- Visor y generador dinámico de Informes Técnicos Oficiales `.docx` (`RF-10`).

## 2) Patrones Arquitectónicos y Patrones de Diseño

Ver especificación completa en [docs/architecture/patterns.md](patterns.md).

- **Patrones Arquitectónicos:** Monolito Modular (*Feature-Driven*), Arquitectura por Capas (5 capas N-Tier), Cliente-Servidor Cloud + API Gateway REST (`/api/v1/*`), Event-Driven en cliente (`orthosmile:*`) y Persistencia Serverless NoSQL en Firebase Firestore.
- **Patrones de Diseño:** Repository (`src/services/api.ts`), Sanitizer (`sanitizeForFirestore`), Documento Embebido FDI + Desnormalización Controlada, Context Provider + Route Guard (RBAC), Observer, Estrategia de Resiliencia Multi-Capa, Document Builder (OpenXML `.docx`) y Modales Blindados con ergonomía táctil 44×44 px.

## 3) Arquitectura Lógica (Flujo por Capas)

```text
React 19 SPA / PWA Mobile-First (Capa 1: Presentación UI)
↓
AuthContext / NotificationContext / EventBus (Capa 2: Aplicación y Estado)
↓
Repositorio de Servicios src/services/api.ts (Capa 3: Dominio y Reglas)
↓
API Gateway RESTful Node.js + Express 5 :3000 /api/v1/* (Capa 4: Transporte)
↓
Google Cloud Firebase Firestore (NoSQL Documental) & Firebase Auth (Capa 5: Cloud)
```

## 4) Estructura Real del Código (`src/`)

```text
src/
├── app/                  # Proveedores globales y enrutamiento
├── components/           # Layout responsivo, MobileBottomNav (44px) y notificaciones
├── context/              # AuthContext (RBAC) y NotificationContext (alertas)
├── features/             # Módulos Feature-Driven (RF-01 al RF-10)
├── lib/                  # Inicialización oficial Firebase y testFirestoreConnection()
├── server/               # Express 5 API Gateway y generador OpenXML (.docx)
├── services/             # Patrón Repositorio centralizado (api.ts)
└── types/                # Contratos TypeScript (models.ts)
```

## 5) Diagramas UML Oficiales

- Despliegue: [docs/architecture/deployment-diagram.puml](deployment-diagram.puml)
- Capas: [docs/architecture/layered-architecture-diagram.puml](layered-architecture-diagram.puml)
- Componentes: [docs/architecture/component-diagram.puml](component-diagram.puml)
- Base de Datos NoSQL: [docs/database/er-diagram.puml](../database/er-diagram.puml)
