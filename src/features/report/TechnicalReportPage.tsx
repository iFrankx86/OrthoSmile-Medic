import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAuthHeaders } from '../../services/api'
import { useToast } from '../../context/ToastContext'
import {
  FileDown,
  Copy,
  Printer,
  Check,
  Shield,
  Server,
  Layers,
  Smartphone,
  Cpu,
  Database,
  Code2,
  Activity,
  Award,
  ArrowLeft,
  Network,
  Box,
  GitFork,
  Workflow,
  Monitor,
  Cloud,
  Lock,
  RefreshCw,
  FileText,
  Calendar,
  DollarSign,
  UserCheck,
  HardDrive,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Tablet,
  Radio,
} from 'lucide-react'

export const TechnicalReportPage: React.FC = () => {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [downloading, setDownloading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState(false)
  const [activeUmlTab, setActiveUmlTab] = useState<'deployment' | 'layers' | 'components'>('deployment')
  const [copiedUmlKey, setCopiedUmlKey] = useState<string | null>(null)

  // ESC key listener to exit report view safely
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleGoBack()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/pacientes')
    }
  }

  // Direct client-side blob download (100% reliable inside iframes and sandboxes)
  const handleDownloadDocx = async () => {
    try {
      setDownloading(true)
      const res = await fetch('/api/v1/download-technical-report', {
        headers: getAuthHeaders(),
        credentials: 'include',
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.message || 'Error al obtener el archivo desde el servidor')
      }
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = 'Informe_Tecnico_OrthoSmile_Medic.docx'
      document.body.appendChild(a)
      a.click()
      setTimeout(() => {
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
      }, 300)

      setDownloadSuccess(true)
      setTimeout(() => setDownloadSuccess(false), 4000)
    } catch (e: any) {
      console.error('Error en descarga:', e)
      showToast(e?.message || 'No se pudo descargar el informe técnico.', 'error')
    } finally {
      setDownloading(false)
    }
  }

  const handleCopyText = () => {
    const reportText = document.getElementById('report-content')?.innerText || ''
    navigator.clipboard.writeText(reportText).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  const handleCopyUml = (code: string, key: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedUmlKey(key)
      setTimeout(() => setCopiedUmlKey(null), 2500)
    })
  }

  const handlePrint = () => {
    window.print()
  }

  // =========================================================================
  // CÓDIGO UML COMPACTO PARA DIAPOSITIVAS PPT (TOP TO BOTTOM DIRECTION)
  // =========================================================================
  const pumlDeployment = `@startuml Diagrama_Despliegue_OrthoSmile_Medic
top to bottom direction
skinparam componentStyle uml2
skinparam roundcorner 6
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 10
skinparam nodesep 12
skinparam ranksep 18

package "Lado Cliente (Frontend - React 19 / PWA Mobile-First)" as ClientTier {
  node "Terminal PC / Laptop\\n[Recepción & Admin]\\n(RF-01, 02, 03, 06, 08, 09, 10)" as AdminPC
  node "Tablet Sillón Dental\\n[Odontólogo - Touch 44px]\\n(RF-04, RF-05, RF-07)" as DoctorTab
  node "Smartphone Triaje\\n[Asistente PWA]\\n(RF-02, RF-03)" as AssistPhone
}

node "Servidor Cloud - Google Cloud Run (Contenedor Docker)" as CloudRunServer {
  node "Servidor Backend [Node.js v22 + Express 4]" as BackendApp {
    [API REST Gateway (/api/v1/*)\\n& Despacho SPA Vite 6] as RestGateway
    [RF-10: Generador OpenXML\\n(Informe DOCX)] as DocxEngine
    
    package "Lógica de Negocio (Servicios Clínicos)" as BusinessLogic {
      [RF-01 & RF-08: Seguridad RBAC & Alertas] as SvcAuthAlert
      [RF-02 & RF-07: Pacientes DNI & Médicos COP] as SvcPatProf
      [RF-03: Gestión de Agenda & Turnos Citas] as SvcAppt
      [RF-04 & RF-05: Odontograma FDI & Historias] as SvcOdontoHist
      [RF-06: Caja Diaria & Boletas PEN S/] as SvcBilling
      [RF-09: Inspector Firestore Tiempo Real] as SvcInspector
    }

    [Capa de Persistencia (Gestor de Datos - api.ts)] as PersistenceLayer
  }
}

database "Google Cloud Firebase (ÚNICA PLATAFORMA DE DATOS)" as FirestoreDB {
  folder "Colecciones Firestore (NoSQL Tiempo Real)" as Collections {
    [patients (RF-02, 04) · appointments (RF-03) · clinical_records (RF-05)] as Cols1
    [payments (RF-06) · professionals (RF-07) · audit_logs (RF-01)] as Cols2
  }
}

' Flujo Vertical Compacto (Formato Diapositiva PPT)
AdminPC -down-> RestGateway : <<protocol>> HTTPS (TLS 1.3 / 443)\\n[Gestión y Caja]
DoctorTab -down-> RestGateway : <<protocol>> HTTPS (TLS 1.3 / 443)\\n[Odontograma FDI]
AssistPhone -down-> RestGateway : <<protocol>> HTTPS (TLS 1.3 / 443)\\n[Triaje y Citas]

RestGateway -down-> BusinessLogic : Despacho REST
DocxEngine -[hidden]left-> RestGateway

BusinessLogic -down-> PersistenceLayer : Invocación de Servicios

PersistenceLayer -down-> FirestoreDB : <<protocol>> gRPC / HTTPS (Port 443)\\n[Consultas NoSQL Atómicas en Tiempo Real]

@enduml`

  const pumlLayers = `@startuml Diagrama_Capas_OrthoSmile_Medic
top to bottom direction
skinparam packageStyle rectangle
skinparam roundcorner 6
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 10
skinparam nodesep 10
skinparam ranksep 16

package "Capa 1: Presentación (UI / View Layer - React 19)" as Layer1 #E0F2FE {
  [Vistas Táctiles 44px (MobileBottomNav) & Desktop Grids] as UIComp1
  [Odontograma 2D FDI (RF-04) & Modales Blindados] as UIComp2
  [Formularios Clínicos: Pacientes (RF-02), Citas (RF-03), Caja (RF-06)] as UIComp3
}

package "Capa 2: Aplicación y Eventos (Application Layer)" as Layer2 #EEF2FF {
  [AuthContext (RBAC: RF-01) & NotificationContext (Alertas: RF-08)] as AppCtx
  [Client EventBus Desacoplado (orthosmile:*)] as AppBus
}

package "Capa 3: Dominio y Repositorio (Domain & Service Layer)" as Layer3 #F5F3FF {
  [Validador DNI (RF-02) · Motor FDI (RF-04) · Motor Boletas (RF-06)] as DomainRules
  [Capa de Repositorio Centralizada (src/services/api.ts)] as DomainRepo
}

package "Capa 4: API Gateway y Transporte (Transport Layer)" as Layer4 #ECFDF5 {
  [Express 4 Server (:3000) · Router REST /api/v1/* · Generador DOCX (RF-10)] as TransportSvc
}

package "Capa 5: Persistencia Única (Google Cloud Firebase)" as Layer5 #FEF3C7 {
  database "Google Cloud Firebase Firestore (NoSQL Tiempo Real)" as FirestoreDB {
    [Colecciones: patients, appointments, clinical_records, payments, professionals, audit_logs] as Colls
  }
}

Layer1 -down-> Layer2 : Acciones de Usuario / Custom Hooks
Layer2 -down-> Layer3 : Métodos de Repositorio Tipados
Layer3 -down-> Layer4 : DTOs vía HTTP / API Gateway
Layer3 -down-> Layer5 : Persistencia Directa NoSQL (Firebase SDK)

@enduml`

  const pumlComponents = `@startuml Diagrama_Componentes_OrthoSmile_Medic
top to bottom direction
skinparam componentStyle uml2
skinparam roundcorner 6
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 10
skinparam nodesep 10
skinparam ranksep 16

package "Frontend Modules (React 19 SPA / PWA)" as FrontendTier {
  [AppRouter & MainLayout] as Router
  
  package "Módulos Clínicos (RF-01 al RF-10)" as Modules {
    [Auth (RF-01) · Pacientes (RF-02) · Citas (RF-03)] as ModGroup1
    [Odontograma (RF-04) · Historias (RF-05) · Caja (RF-06)] as ModGroup2
    [Médicos (RF-07) · Alertas (RF-08) · Inspector (RF-09) · Informe (RF-10)] as ModGroup3
  }

  interface "IServices (Auth, Patients, Appointments, Billing, etc.)" as IServices
}

package "Event System & Service Layer" as MidTier {
  [Client EventBus (orthosmile:*)] as EventBus
  [ApiService Router (src/services/api.ts)] as ApiService
}

package "Backend Runtime (Node.js + Express 4)" as BackendTier {
  [API REST Gateway (/api/v1/*) · Generador DOCX] as CoreApp
}

cloud "Google Cloud Firebase (ÚNICA PLATAFORMA)" as CloudTier {
  database "Firebase Firestore (NoSQL Tiempo Real)" as Firestore {
    [patients · appointments · clinical_records · payments · professionals · audit_logs] as Collections
  }
}

Router -down-> Modules
Modules .down.> IServices : consume
IServices -- ApiService

Modules -down-> EventBus : emite / escucha eventos
EventBus -down-> Modules : sincronización reactiva

ApiService -down-> Firestore : <<protocol>> gRPC / HTTPS (NoSQL)
ApiService -down-> CoreApp : <<protocol>> HTTP Fetch

@enduml`

  const pumlDatabase = `@startuml Diagrama_Base_Datos_OrthoSmile_Medic
top to bottom direction
skinparam roundcorner 6
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 10
skinparam nodesep 12
skinparam ranksep 16

package "Google Cloud Firebase Firestore (NoSQL Documental Exclusivo)" as FirestoreDB #FEF3C7 {
  entity "users (RF-01)" as users {
    * _docId : string <<PK>>
    --
    id : number
    username : string <<AutoIndex>>
    fullName : string
    role : ADMINISTRADOR | ODONTOLOGO | RECEPCIONISTA | CAJA <<AutoIndex>>
    email : string
    active : boolean
    createdAt : ISO8601
  }

  entity "professionals (RF-07)" as professionals {
    * _docId : string (timestamp) <<PK>>
    --
    id : number
    userId : number <<REF users>>
    firstName : string
    lastName : string
    licenseNumber : string (COP) <<AutoIndex>>
    specialty : string
    phone : string?
    active : boolean <<AutoIndex>>
  }

  entity "patients (RF-02, RF-04)" as patients {
    * _docId : string (Date.now()) <<PK>>
    --
    id : number
    firstName : string
    lastName : string
    documentType : DNI | PASSPORT | OTHER
    documentNumber : string (8 digitos) <<CompositeIdx>>
    birthDate : YYYY-MM-DD
    email / phone / address : string?
    active : boolean <<CompositeIdx>>
    createdAt : ISO8601 <<CompositeIdx>>
    updatedAt : ISO8601
    --
    + odontogram : Map<FDI, ToothCondition> <<Embedded / IndexExempt>>
    + odontogramDetails : Map<FDI, ToothDetail> <<Embedded / IndexExempt>>
  }

  entity "appointments (RF-03, RF-08)" as appointments {
    * _docId : string (Date.now()) <<PK>>
    --
    id : number
    patientId : number <<REF / CompositeIdx>>
    professionalId : number <<REF / CompositeIdx>>
    scheduledStart : ISO8601 <<CompositeIdx>>
    scheduledEnd : ISO8601
    status : PROGRAMADA | CONFIRMADA | ATENDIDA | CANCELADA | NO_ASISTIO <<CompositeIdx>>
    reason / notes : string
    isPaid : boolean <<Denormalized / CompositeIdx>>
    paidAmount : number <<Denormalized>>
    paymentId : number <<REF payments>>
    paymentMethod / paymentReference : string?
    createdAt / updatedAt : ISO8601
  }

  entity "clinical_records (RF-05)" as clinical_records {
    * _docId : string (Date.now()) <<PK>>
    --
    id : number
    appointmentId : number <<REF / AutoIndex>>
    patientId : number <<REF / CompositeIdx>>
    professionalId : number <<REF>>
    attentionDate : ISO8601 <<CompositeIdx>>
    chiefComplaint : string
    diagnosis / treatmentPlan / clinicalNotes : string
    createdAt / updatedAt : ISO8601
  }

  entity "payments (RF-06, RF-08)" as payments {
    * _docId : string (Date.now()) <<PK>>
    --
    id : number
    clinicalRecordId : number <<REF>>
    patientId : number <<REF / CompositeIdx>>
    appointmentId : number <<REF>>
    amount : number
    currency : 'PEN'
    paymentMethod : EFECTIVO | YAPE | PLIN | TARJETA | TRANSFERENCIA
    status : PENDIENTE | PARCIAL | PAGADO | COMPLETADO | ANULADO <<CompositeIdx>>
    reference / notes : string?
    paidAt : ISO8601 <<CompositeIdx>>
    createdAt / updatedAt : ISO8601
  }

  entity "audit_logs (RF-01 & Auditoria)" as audit_logs {
    * _docId : string (Date.now()) <<PK>>
    --
    id : number
    action : LOGIN | CREATE | DELETE | STATUS_CHANGE
    entityName : string <<CompositeIdx>>
    entityId : string | number
    username : string <<CompositeIdx>>
    timestamp : ISO8601 <<CompositeIdx>>
    details : string <<IndexExempt>>
  }
}

users ||-down-o| professionals : vincula perfil (userId)
patients ||-down-o{ appointments : agenda (patientId)
professionals ||-down-o{ appointments : atiende (professionalId)
appointments ||-down-o| clinical_records : genera evolucion
clinical_records ||-down-o{ payments : liquida cobro
appointments ||-right-o{ payments : sincroniza isPaid
users ||-down-o{ audit_logs : registra trazabilidad

@enduml`

  const pumlDatabaseIndexes = `@startuml Firestore_Indices_y_Estructura_Real_OrthoSmile
top to bottom direction
skinparam classAttributeIconSize 0
skinparam roundcorner 6
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 10
skinparam nodesep 12
skinparam ranksep 16

package "1. Estructura Real de Documentos en Firestore (JSON Document Tree)" as RealDocs #E0F2FE {
  class "patients/{timestampId}" as DocPatient <<Root Collection>> {
    +_docId : string = "1730059200123"
    +id : number
    +firstName : string
    +lastName : string
    +documentType : "DNI" | "PASSPORT" | "OTHER"
    +documentNumber : string (8 digits)
    +birthDate : string ("YYYY-MM-DD")
    +email / phone / address : string?
    +active : boolean
    +createdAt / updatedAt : ISO8601
    +odontogram : Map<FDI_Key, ToothCondition>
    +odontogramDetails : Map<FDI_Key, ToothDetail>
  }

  class "odontogram (Embedded Map)" as SubOdontogram <<Nested Object>> {
    +"18" : "CARIES"
    +"16" : "CURADO"
    +"11" : "ORTODONCIA"
    +"36" : "ENDODONCIA"
    .. 32 FDI keys (18..11, 21..28, 48..41, 31..38) ..
  }

  class "ToothDetail (odontogramDetails[tooth])" as SubToothDetail <<Nested Object>> {
    +condition : ToothCondition
    +surfaces : string[] ("M","D","O","V","L")
    +notes : string
  }

  class "appointments/{timestampId}" as DocAppt <<Root Collection>> {
    +_docId : string = "1730059310450"
    +id / patientId / professionalId : number
    +scheduledStart / scheduledEnd : ISO8601
    +status : PROGRAMADA|CONFIRMADA|ATENDIDA|CANCELADA
    +reason / notes : string
    -- Campos Desnormalizados de Caja --
    +isPaid : boolean
    +paidAmount : number
    +paymentId : number
    +paymentMethod / paymentReference : string
  }

  class "clinical_records/{timestampId}" as DocClinical <<Root Collection>> {
    +_docId : string
    +id / appointmentId / patientId / professionalId : number
    +attentionDate : ISO8601
    +chiefComplaint / diagnosis / treatmentPlan : string
    +clinicalNotes : string
  }

  class "payments/{timestampId}" as DocPayment <<Root Collection>> {
    +_docId : string
    +id / clinicalRecordId / patientId / appointmentId : number
    +amount : number
    +currency : "PEN"
    +paymentMethod : EFECTIVO|YAPE|PLIN|TARJETA|TRANSFERENCIA
    +status : PENDIENTE|PARCIAL|PAGADO|COMPLETADO|ANULADO
    +reference / notes : string
    +paidAt / createdAt / updatedAt : ISO8601
  }

  class "professionals | users | audit_logs" as DocSupport <<Support Collections>> {
    +professionals : {id, userId, licenseNumber COP, specialty, active}
    +users : {id, username, fullName, role, email, active}
    +audit_logs : {id, action, entityName, entityId, username, timestamp, details}
  }

  DocPatient *-- "1" SubOdontogram : embebe estado FDI
  DocPatient *-- "0..32" SubToothDetail : detalla caras y notas
  DocPatient "1" o-- "0..*" DocAppt : patientId
  DocAppt "1" o-- "0..1" DocClinical : appointmentId
  DocAppt "1" o-- "0..1" DocPayment : sincroniza isPaid
}

package "2. Arquitectura de Indices Firestore (firestore.indexes.json)" as Indexes #FEF3C7 {
  class "Indices Automaticos de Campo Unico" as AutoIndexes <<Single-Field Auto>> {
    +patients : documentNumber, createdAt, active
    +appointments : patientId, professionalId, scheduledStart, status
    +clinical_records : patientId, appointmentId, attentionDate
    +payments : patientId, status, paidAt
    +professionals : licenseNumber, active
    +audit_logs : entityName, username, timestamp
  }

  class "Indices Compuestos (Consultas Multi-Campo)" as CompIndexes <<Composite Index>> {
    +idx_patients_active : patients (active ASC, createdAt DESC)
    +idx_patients_dni : patients (documentType ASC, documentNumber ASC)
    +idx_appt_prof_date : appointments (professionalId ASC, scheduledStart ASC)
    +idx_appt_pat_date : appointments (patientId ASC, scheduledStart DESC)
    +idx_appt_alert_debt : appointments (status ASC, isPaid ASC, scheduledStart ASC)
    +idx_clin_pat_hist : clinical_records (patientId ASC, attentionDate DESC)
    +idx_pay_pat_date : payments (patientId ASC, paidAt DESC)
    +idx_pay_status_date : payments (status ASC, paidAt DESC)
    +idx_audit_entity : audit_logs (entityName ASC, timestamp DESC)
  }

  class "Exenciones de Indexacion (Field Overrides)" as ExemptIndexes <<Index Exempt>> {
    -patients.odontogram.* : NO INDEXADO (evita 32 entradas por diente)
    -patients.odontogramDetails.* : NO INDEXADO (mapas + array surfaces)
    -audit_logs.details : NO INDEXADO (texto libre auditoria)
    -appointments.notes / clinicalNotes : NO INDEXADO (texto largo)
  }
}

RealDocs -down-> Indexes : Optimizado mediante reglas de indexacion

@enduml`

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
      {/* Top Navigation & Exit Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleGoBack}
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200/90 text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs sm:text-sm font-semibold shadow-2xs transition-all min-h-[44px] cursor-pointer"
          aria-label="Cerrar ventana y volver"
          title="Cerrar ventana (ESC)"
        >
          <ArrowLeft size={16} />
          <span>Volver / Cerrar ventana</span>
        </button>

        <span className="text-xs text-slate-400 font-medium hidden sm:inline">
          Presione <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[10px]">ESC</kbd> o el botón para retornar
        </span>
      </div>

      {/* Top Action Bar (Mobile Sticky-friendly) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-sky-600 font-bold text-xs uppercase tracking-wider">
              <Activity size={16} />
              <span>Documento Técnico Oficial</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Exclusivo Rol Admin
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1 m-0">
            Informe Técnico de Arquitectura y Sistema
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 m-0">
            OrthoSmile-Medic · Descripción del Sistema, Patrones de Arquitectura y Diagramas UML
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadDocx}
            disabled={downloading}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-98 text-white text-xs sm:text-sm font-semibold shadow-xs transition-all min-h-[44px] cursor-pointer"
            title="Descargar archivo Word .docx directo a tu computadora"
          >
            {downloading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generando...</span>
              </>
            ) : downloadSuccess ? (
              <>
                <Check size={16} className="text-emerald-300" />
                <span>¡Descargado!</span>
              </>
            ) : (
              <>
                <FileDown size={16} />
                <span>Descargar Word (.docx)</span>
              </>
            )}
          </button>

          <button
            onClick={handleCopyText}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
            title="Copiar todo el texto del informe al portapapeles"
          >
            {copied ? (
              <>
                <Check size={16} className="text-emerald-600" />
                <span className="text-emerald-700">Copiado</span>
              </>
            ) : (
              <>
                <Copy size={16} />
                <span className="hidden sm:inline">Copiar</span>
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors min-h-[44px] cursor-pointer"
            title="Imprimir o guardar como PDF"
          >
            <Printer size={16} />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Check size={16} className="text-emerald-600" />
            <span>
              <strong>¡Archivo descargado con éxito!</strong> Busca <code>Informe_Tecnico_OrthoSmile_Medic.docx</code> en tu carpeta de Descargas.
            </span>
          </div>
        </div>
      )}

      {/* Main Report Document Sheet (Printable & Scannable) */}
      <article
        id="report-content"
        className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-xs space-y-10 text-slate-800 leading-relaxed font-sans"
      >
        {/* Document Header & Title */}
        <header className="border-b border-slate-200 pb-6 text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
            Documento de Especificación Técnica Oficial
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight pt-2">
            ORTHOSMILE-MEDIC
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Sistema Integral de Gestión Clínica Odontológica, Ortodoncia y Facturación
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
            <span>Fecha de Emisión: 27 de Octubre de 2026</span>
            <span>·</span>
            <span className="text-emerald-600 font-medium">Auditoría de Arquitectura QA/QX Aprobada</span>
          </div>
        </header>

        {/* Executive Metadata Matrix */}
        <section className="bg-slate-50 rounded-2xl border border-slate-200/80 p-4 sm:p-5 text-xs sm:text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <span className="text-slate-400 text-xs font-semibold uppercase block">Tipo de Aplicación</span>
              <strong className="text-slate-800 font-semibold">Full-Stack PWA / SPA con Arquitectura Mobile-First</strong>
            </div>
            <div>
              <span className="text-slate-400 text-xs font-semibold uppercase block">Base de Datos Principal</span>
              <strong className="text-slate-800 font-semibold">Google Cloud Firebase Firestore (NoSQL Tiempo Real)</strong>
            </div>
            <div>
              <span className="text-slate-400 text-xs font-semibold uppercase block">Patrón Arquitectónico Central</span>
              <strong className="text-slate-800 font-semibold">Monolito Modular por Capas (N-Tier) + Service Repository</strong>
            </div>
            <div>
              <span className="text-slate-400 text-xs font-semibold uppercase block">Modelado UML</span>
              <strong className="text-slate-800 font-semibold">UML 2.5 (PlantUML @startuml ... @enduml)</strong>
            </div>
            <div>
              <span className="text-slate-400 text-xs font-semibold uppercase block">Control de Acceso</span>
              <strong className="text-slate-800 font-semibold">RBAC (Administrador, Odontólogo, Recepcionista)</strong>
            </div>
            <div>
              <span className="text-slate-400 text-xs font-semibold uppercase block">Cumplimiento de Accesibilidad</span>
              <strong className="text-slate-800 font-semibold">WCAG AA (Contraste 4.5:1 y Hitbox ergonómico &ge; 44px)</strong>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 01: DESCRIPCIÓN INTEGRAL DEL SISTEMA */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <span className="text-sky-600 font-mono">01.</span>
            <span>¿En Qué Consiste el Sistema? Descripción Integral</span>
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>OrthoSmile-Medic</strong> es una plataforma de software médica integral diseñada para automatizar, ordenar y optimizar las operaciones clínicas, asistenciales y administrativas de consultorios y centros odontológicos especializados en ortodoncia, odontopediatría y rehabilitación oral.
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            El sistema cubre de extremo a extremo el <strong>ciclo de vida del paciente en la clínica</strong>, articulando de manera armónica las fases de triaje, admisión, agendamiento de citas médicas, evaluación diagnóstica en sillón con levantamiento de odontograma digital interactivo, registro de evoluciones en historia clínica, emisión de comprobantes de pago (Boleta Electrónica en Soles - PEN) y trazabilidad inmutable mediante auditoría de eventos.
          </p>

          <div className="bg-sky-50/70 border border-sky-100 rounded-2xl p-4 sm:p-5 space-y-2">
            <h4 className="font-bold text-sky-900 text-sm flex items-center gap-2">
              <CheckCircle2 size={16} className="text-sky-600" />
              <span>Flujo Operativo Clínico Unificado (Ciclo del Paciente):</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 text-xs text-slate-700">
              <div className="bg-white p-3 rounded-xl border border-sky-100 shadow-2xs">
                <span className="font-bold text-sky-700 block mb-1">1. Admisión / Padrón</span>
                Registro con DNI peruano (8 dígitos), filiación y antecedentes.
              </div>
              <div className="bg-white p-3 rounded-xl border border-sky-100 shadow-2xs">
                <span className="font-bold text-sky-700 block mb-1">2. Agendamiento</span>
                Asignación de turno con odontólogo especialista y motivo de cita.
              </div>
              <div className="bg-white p-3 rounded-xl border border-sky-100 shadow-2xs">
                <span className="font-bold text-sky-700 block mb-1">3. Atención en Sillón</span>
                Odontograma FDI de dos dígitos interactivo por cuadrantes y caras.
              </div>
              <div className="bg-white p-3 rounded-xl border border-sky-100 shadow-2xs">
                <span className="font-bold text-sky-700 block mb-1">4. Historia Clínica</span>
                Evolución, diagnóstico presuntivo/definitivo y plan terapéutico.
              </div>
              <div className="bg-white p-3 rounded-xl border border-sky-100 shadow-2xs">
                <span className="font-bold text-sky-700 block mb-1">5. Caja y Boleta</span>
                Cobro multicanal (Efectivo/Yape/Tarjeta) y emisión de boleta oficial.
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 02: MÓDULOS Y SUBSISTEMAS FUNCIONALES */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <span className="text-sky-600 font-mono">02.</span>
            <span>Módulos y Subsistemas del Negocio Clínico</span>
          </h3>
          <p className="text-sm text-slate-600">
            La solución está conformada por 9 módulos altamente cohesivos e independientes:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <UserCheck size={16} className="text-sky-600" />
                <span>1. Módulo de Pacientes (Padrón Maestro)</span>
              </div>
              <p className="text-slate-600 m-0">
                Directorio con búsqueda instantánea por DNI, nombres o teléfono. Validación estricta de documentos, edición rápida de datos de contacto y accesos directos de un toque hacia citar, cobrar, ver historia u odontograma.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Calendar size={16} className="text-indigo-600" />
                <span>2. Módulo de Citas y Turnos Odontológicos</span>
              </div>
              <p className="text-slate-600 m-0">
                Agenda clínica inteligente con filtros por fecha, odontólogo y estado de turno (PROGRAMADA, CONFIRMADA, ATENDIDA, CANCELADA). Permite agendar directamente desde el padrón de pacientes y eliminar citas de forma atómica.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Layers size={16} className="text-emerald-600" />
                <span>3. Módulo de Odontograma Digital FDI</span>
              </div>
              <p className="text-slate-600 m-0">
                Lienzo interactivo de las 32 piezas dentales permanentes bajo el estándar internacional de dos dígitos de la FDI (18-11, 21-28, 48-41, 31-38). Admite segmentación por arcos (Superior/Inferior) y diagnóstico de Caries, Resina, Corona, Endodoncia o Ausente.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <FileText size={16} className="text-amber-600" />
                <span>4. Módulo de Historias Clínicas (Expediente)</span>
              </div>
              <p className="text-slate-600 m-0">
                Seguimiento cronológico inmutable de atenciones odontológicas. Registra el motivo de consulta, diagnóstico presuntivo y definitivo, plan de tratamiento estomatológico y notas clínicas de evolución vinculadas al odontólogo tratante.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <DollarSign size={16} className="text-teal-600" />
                <span>5. Módulo de Caja, Cobros y Boletas</span>
              </div>
              <p className="text-slate-600 m-0">
                Gestión de recaudación diaria en Soles (PEN). Registro de abonos con 4 medios de pago (Efectivo, Yape/Plin, Tarjeta, Transferencia), cálculo de métricas financieras e impresión de Boleta Electrónica oficial con datos fiscales.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Shield size={16} className="text-purple-600" />
                <span>6. Módulo de Profesionales Médicos</span>
              </div>
              <p className="text-slate-600 m-0">
                Registro del staff médico odontológico con validación de especialidad (Ortodoncia, Endodoncia, Cirugía Bucal) y número de matrícula ante el Colegio Odontológico del Perú (COP).
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Activity size={16} className="text-rose-600" />
                <span>7. Módulo de Alertas Clínicas Proactivas</span>
              </div>
              <p className="text-slate-600 m-0">
                Panel reactivo en tiempo real que alerta sobre citas del día por iniciar, pacientes en espera en recepción y atenciones médicas concluidas que aún carecen de pago registrado en caja.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Database size={16} className="text-sky-700" />
                <span>8. Inspector en Tiempo Real de Firestore</span>
              </div>
              <p className="text-slate-600 m-0">
                Consola diagnóstica para administradores que permite consultar, verificar conteos reales y exportar colecciones en JSON de Firebase Firestore en vivo sin intermediarios ni emuladores.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <FileText size={16} className="text-emerald-700" />
                <span>9. Generador de Informes Técnicos Oficiales</span>
              </div>
              <p className="text-slate-600 m-0">
                Módulo de especificación y compilación dinámica OpenXML (.docx) de informes de arquitectura, calidad y dictamen técnico oficial para auditorías y dirección médica.
              </p>
            </div>
          </div>

          {/* TABLA DE TRAZABILIDAD: RFs EN LOS DIAGRAMAS UML */}
          <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-sky-50/60 border border-sky-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sky-950 text-sm flex items-center gap-2">
                <Workflow size={16} className="text-sky-600" />
                <span>Matriz de Trazabilidad: Requerimientos Funcionales (RF) en los Diagramas UML</span>
              </h4>
              <span className="text-[10px] font-mono font-bold bg-sky-200/80 text-sky-900 px-2.5 py-0.5 rounded-full">
                100% Firebase Firestore
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Todos los requerimientos funcionales del sistema participan activamente en los diagramas de Despliegue, Capas y Componentes, interactuando de forma exclusiva con Firebase:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden bg-white">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Código RF</th>
                    <th className="p-2.5">Descripción Funcional</th>
                    <th className="p-2.5">Diagrama de Despliegue</th>
                    <th className="p-2.5">Diagrama de Capas</th>
                    <th className="p-2.5">Colección Firebase</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-01</td>
                    <td className="p-2.5">Autenticación & RBAC (Admin, Odontólogo, Recepcionista)</td>
                    <td className="p-2.5">AdminClient, ModAuth, FirebaseAuth</td>
                    <td className="p-2.5">Capa 1 (LoginPage), Capa 2 (AuthContext)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">audit_logs / Firebase Auth</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-02</td>
                    <td className="p-2.5">Padrón de Pacientes & Validación DNI 8 dígitos</td>
                    <td className="p-2.5">AdminClient, AssistantPhone, ModPatients</td>
                    <td className="p-2.5">Capa 1 (PatientList), Capa 3 (Validador DNI)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">patients</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-03</td>
                    <td className="p-2.5">Agenda, Turnos Clínicos & Transición de Estados</td>
                    <td className="p-2.5">AdminClient, AssistantPhone, ModAppts</td>
                    <td className="p-2.5">Capa 1 (AppointmentList), Capa 2 (EventBus)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">appointments</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-04</td>
                    <td className="p-2.5">Odontograma Digital Interactivo FDI 32 Piezas</td>
                    <td className="p-2.5">DoctorTablet (Touch 44px), ModOdonto</td>
                    <td className="p-2.5">Capa 1 (OdontogramPage), Capa 3 (Motor FDI)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">patients (campo odontogram)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-05</td>
                    <td className="p-2.5">Historias Clínicas & Diagnósticos CIE-10/Odonto</td>
                    <td className="p-2.5">DoctorTablet, ModHistory</td>
                    <td className="p-2.5">Capa 1 (ClinicalHistory), Capa 3 (Models)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">clinical_records</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-06</td>
                    <td className="p-2.5">Caja Diaria, Cobros Multicanal & Boletas (PEN S/)</td>
                    <td className="p-2.5">AdminClient, ModPayments</td>
                    <td className="p-2.5">Capa 1 (PaymentList), Capa 3 (Motor Caja)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">payments</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-07</td>
                    <td className="p-2.5">Directorio Médico Acreditado ante el COP</td>
                    <td className="p-2.5">AdminClient, DoctorTablet, ModProfs</td>
                    <td className="p-2.5">Capa 1 (ProfessionalList), Capa 3 (api.ts)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">professionals</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-08</td>
                    <td className="p-2.5">Alertas Clínicas Proactivas (Sala Espera y Cobros)</td>
                    <td className="p-2.5">AdminClient, ModAlerts, EventBus</td>
                    <td className="p-2.5">Capa 1 (NotificationPanel), Capa 2 (NotifContext)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">appointments / payments</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-09</td>
                    <td className="p-2.5">Inspector Firestore en Tiempo Real & Export JSON</td>
                    <td className="p-2.5">AdminClient, ModDbInspector, FirestoreDB</td>
                    <td className="p-2.5">Capa 1 (DatabaseViewerPage), Capa 5 (Firestore)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">Todas las colecciones</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold font-mono text-sky-700">RF-10</td>
                    <td className="p-2.5">Generación & Descarga de Informe Oficial (.docx)</td>
                    <td className="p-2.5">AdminClient, DocxEngine (/api/v1/download-...)</td>
                    <td className="p-2.5">Capa 1 (TechnicalReport), Capa 4 (Express 4)</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">Sincronizado con Firestore</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 03: PATRONES ARQUITECTÓNICOS Y DE DISEÑO DE SOFTWARE */}
        {/* ========================================================================= */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 m-0">
              <span className="text-sky-600 font-mono">03.</span>
              <span>Patrones Arquitectónicos y Patrones de Diseño de Software</span>
            </h3>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 font-semibold border border-indigo-200 shrink-0">
              Macro-Arquitectura + Diseño Táctico
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            La ingeniería de <strong>OrthoSmile-Medic</strong> diferencia rigurosamente entre <strong>Patrones Arquitectónicos</strong> (estructura macro del sistema y despliegue) y <strong>Patrones de Diseño de Software</strong> (soluciones tácticas en código, acceso a datos NoSQL, seguridad e interfaz clínica):
          </p>

          {/* 3.1 Patrones Arquitectónicos */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 m-0">
              <Box size={16} className="text-sky-600" />
              <span>3.1 Patrones Arquitectónicos (Nivel Macro / Sistema)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-2xl border border-sky-200/80 bg-sky-50/40 space-y-1.5">
                <div className="font-bold text-sky-900">1. Monolito Modular &amp; Feature-Driven</div>
                <p className="text-slate-600 leading-relaxed m-0">
                  Cada dominio clínico (<code>patients</code>, <code>appointments</code>, <code>clinical</code>, <code>payments</code>, <code>database</code>, <code>report</code>) reside autónomo bajo <code>src/features/*</code>. Elimina la latencia y costo operativo de microservicios manteniendo fronteras limpias.
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/40 space-y-1.5">
                <div className="font-bold text-indigo-900">2. Arquitectura por Capas (N-Tier 5 Niveles)</div>
                <p className="text-slate-600 leading-relaxed m-0">
                  Separación estricta: <strong>Presentación (React 19)</strong> &rarr; <strong>Aplicación (Contexts)</strong> &rarr; <strong>Dominio (api.ts)</strong> &rarr; <strong>API Gateway (Express 4 :3000)</strong> &rarr; <strong>Persistencia Cloud (Firestore)</strong>.
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-amber-200/80 bg-amber-50/40 space-y-1.5">
                <div className="font-bold text-amber-900">3. Cliente-Servidor Cloud + Event-Driven Pub-Sub</div>
                <p className="text-slate-600 leading-relaxed m-0">
                  Backend Express 4 despacha la PWA y endpoints REST (<code>/api/v1/*</code>), mientras un bus de eventos nativo (<code>window.dispatchEvent: orthosmile:*</code>) sincroniza caja, agenda y alertas sin dependencias circulares.
                </p>
              </div>
              <div className="p-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/40 space-y-1.5">
                <div className="font-bold text-emerald-900">4. Serverless Cloud Persistence (100% NoSQL)</div>
                <p className="text-slate-600 leading-relaxed m-0">
                  Toda la persistencia recae de forma exclusiva sobre <strong>Google Cloud Firebase Firestore</strong> y <strong>Firebase Auth</strong> vía gRPC/HTTPS (puerto 443), con escalado automático y disponibilidad continua.
                </p>
              </div>
            </div>
          </div>

          {/* 3.2 Patrones de Diseño de Software */}
          <div className="space-y-3 pt-1">
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 m-0">
              <GitFork size={16} className="text-indigo-600" />
              <span>3.2 Patrones de Diseño de Software (Componentes, Datos e Interfaz)</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden bg-white">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Patrón de Diseño</th>
                    <th className="p-2.5">Categoría</th>
                    <th className="p-2.5">Implementación Concreta en OrthoSmile-Medic</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-800">Repository &amp; Service Layer</td>
                    <td className="p-2.5 font-mono text-[11px] text-emerald-700">Acceso a Datos</td>
                    <td className="p-2.5"><code>src/services/api.ts</code> encapsula CRUD Firestore, validaciones DNI/FDI y garantiza política Cero Mocks (<code>snap.empty</code> &rarr; <code>[]</code>).</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-800">Facade &amp; Sanitizer Defensivo</td>
                    <td className="p-2.5 font-mono text-[11px] text-emerald-700">Estructural / Datos</td>
                    <td className="p-2.5"><code>sanitizeForFirestore()</code> depura recursivamente claves <code>undefined</code> antes de cada <code>setDoc</code> / <code>updateDoc</code>.</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-800">Embedded Document &amp; Denormalization</td>
                    <td className="p-2.5 font-mono text-[11px] text-amber-700">Modelado NoSQL</td>
                    <td className="p-2.5">Odontograma FDI embebido en <code>/patients/{'{id}'}</code> (1 lectura) y resumen de pago replicado en <code>/appointments/{'{id}'}</code>.</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-800">Context Provider &amp; Route Guard (Proxy)</td>
                    <td className="p-2.5 font-mono text-[11px] text-purple-700">Seguridad / RBAC</td>
                    <td className="p-2.5"><code>AuthContext</code> y <code>NotificationContext</code> inyectan sesión y validan roles (<code>ProtectedRoute</code> / <code>RoleGuard</code>).</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-800">Observer Pattern (Reactivo)</td>
                    <td className="p-2.5 font-mono text-[11px] text-sky-700">Comportamiento</td>
                    <td className="p-2.5">Listeners <code>onAuthStateChanged</code> y eventos <code>orthosmile:payment-registered</code> / <code>patient-deleted</code> en tiempo real.</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-800">Multi-Tier Fallback Strategy</td>
                    <td className="p-2.5 font-mono text-[11px] text-indigo-700">Resiliencia</td>
                    <td className="p-2.5">Cascada Memoria &rarr; <code>localStorage</code> &rarr; <code>sessionStorage</code> &rarr; Firestore para operar en iframes y ante microcortes en sillón dental.</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-800">Builder Pattern (OpenXML)</td>
                    <td className="p-2.5 font-mono text-[11px] text-sky-700">Creacional</td>
                    <td className="p-2.5"><code>src/server/generateDocxReport.ts</code> construye secciones, tablas y bloques UML para compilar el informe oficial <code>.docx</code> (RF-10).</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-800">Thumb-Zone 44px &amp; Safe Modal</td>
                    <td className="p-2.5 font-mono text-[11px] text-teal-700">HCI / Interfaz</td>
                    <td className="p-2.5"><code>MobileBottomNav</code> ergonómico (≥44×44px para guantes) y desvinculación síncrona de <code>URLSearchParams</code> + tecla <code>Escape</code>.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 04: DIAGRAMA DE DESPLIEGUE CON CÓDIGO UML */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 m-0">
              <span className="text-sky-600 font-mono">04.</span>
              <span>Diagrama de Despliegue (Deployment Diagram - Código UML)</span>
            </h3>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200 shrink-0">
              UML 2.5 Deployment Spec
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Representación de la infraestructura física y lógica en la nube para <strong>OrthoSmile-Medic</strong>, modelando los nodos de cliente (tablets médicas y terminales desktop), la red perimetral CDN, el contenedor Cloud Run y la base de datos Google Cloud Firebase Firestore:
          </p>

          {/* Diapositiva de Presentación PPT (16:9) - Reproducción Fiel de Diapositiva Ejecutiva */}
          <div className="p-4 sm:p-7 rounded-2xl bg-white border-2 border-slate-300 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider flex items-center gap-2">
                <Monitor size={15} className="text-sky-600" />
                <span>Formato Diapositiva PPT (16:9) · Vista de Presentación Ejecutiva</span>
              </span>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                100% Ajustado a Diapositiva
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Columna Izquierda: Título y Bullets de la Diapositiva */}
              <div className="lg:col-span-5 space-y-4 pt-1">
                <div>
                  <h4 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight m-0">
                    4. Arquitectura: <br className="hidden sm:inline" />Despliegue
                  </h4>
                  <p className="text-base sm:text-lg font-semibold text-slate-700 mt-2">
                    Infraestructura Cloud
                  </p>
                </div>

                <ul className="space-y-3.5 text-xs sm:text-sm text-slate-700 list-none p-0 m-0">
                  <li className="flex items-start gap-2.5">
                    <span className="text-slate-900 text-base font-bold leading-none select-none">&#9658;</span>
                    <span><strong>Arquitectura robusta cliente-servidor</strong> basada íntegramente en la nube sobre Google Cloud Platform.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-slate-900 text-base font-bold leading-none select-none">&#9658;</span>
                    <span><strong>Conexiones seguras</strong> mediante protocolos HTTPS / TLS 1.3 para blindar las transacciones clínicas y recaudación de caja.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-slate-900 text-base font-bold leading-none select-none">&#9658;</span>
                    <span><strong>Sincronización en tiempo real</strong> mediante Google Cloud Firebase Firestore como único motor NoSQL sin latencia perceptible.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-slate-900 text-base font-bold leading-none select-none">&#9658;</span>
                    <span><strong>Todos los Requerimientos Funcionales (RF-01 al RF-10)</strong> articulados entre clientes táctiles (44px), contenedor Cloud Run y base de datos.</span>
                  </li>
                </ul>
              </div>

              {/* Columna Derecha: Diagrama UML Vertical Compacto */}
              <div className="lg:col-span-7 bg-slate-50/70 p-3.5 sm:p-4 rounded-xl border border-slate-200 text-slate-800 text-[11px] space-y-2.5">
                {/* 1. Lado Cliente */}
                <div className="border border-slate-300 rounded-lg p-2.5 bg-white space-y-1.5 shadow-2xs">
                  <div className="text-center font-bold text-[11px] text-slate-800 border-b border-slate-100 pb-1">
                    Lado Cliente (Frontend - React 19 / PWA Mobile-First)
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                    <div className="p-1.5 rounded bg-slate-50 border border-slate-200">
                      <strong className="block text-slate-800">Terminal PC</strong>
                      <span className="text-slate-500 block text-[9px]">Recepción & Admin</span>
                      <span className="text-sky-700 font-mono text-[9px] block">RF-01, 02, 03, 06, 08</span>
                    </div>
                    <div className="p-1.5 rounded bg-sky-50 border border-sky-200">
                      <strong className="block text-sky-900">Tablet Odontólogo</strong>
                      <span className="text-slate-500 block text-[9px]">Sillón Dental 44px</span>
                      <span className="text-sky-700 font-mono text-[9px] block">RF-04, RF-05, RF-07</span>
                    </div>
                    <div className="p-1.5 rounded bg-slate-50 border border-slate-200">
                      <strong className="block text-slate-800">Smartphone</strong>
                      <span className="text-slate-500 block text-[9px]">Triaje & Asistente</span>
                      <span className="text-sky-700 font-mono text-[9px] block">RF-02, RF-03</span>
                    </div>
                  </div>
                </div>

                {/* Conector Protocolo */}
                <div className="text-center py-0.5">
                  <span className="text-[10px] font-mono font-bold text-sky-800 bg-sky-100 px-2 py-0.5 rounded border border-sky-200 inline-block">
                    &laquo;protocol&raquo; HTTPS / REST (JSON) &middot; Port 443
                  </span>
                  <div className="text-slate-400 font-bold leading-none text-xs">&darr;</div>
                </div>

                {/* 2. Servidor Cloud Run */}
                <div className="border border-indigo-200 rounded-lg p-2.5 bg-indigo-50/40 space-y-2">
                  <div className="text-center font-bold text-[11px] text-indigo-950 border-b border-indigo-100 pb-1">
                    Servidor Cloud - Google Cloud Run (Contenedor Docker)
                  </div>
                  
                  <div className="bg-white rounded p-2 border border-indigo-100 space-y-1.5 text-[10px]">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                      <strong className="text-slate-800">Servidor Backend [Node.js + Express 4 :3000]</strong>
                      <div className="flex gap-1">
                        <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[9px]">API REST Gateway</span>
                        <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded text-[9px]">Docx Engine [RF-10]</span>
                      </div>
                    </div>

                    <div className="p-1.5 rounded bg-slate-50 border border-slate-200">
                      <span className="font-bold text-slate-600 block text-[9px] mb-1">Lógica de Negocio (Servicios Clínicos):</span>
                      <div className="grid grid-cols-3 gap-1 text-[9px] text-center font-medium">
                        <span className="bg-white p-1 rounded border border-slate-200">Pacientes & DNI</span>
                        <span className="bg-white p-1 rounded border border-slate-200">Agenda & Citas</span>
                        <span className="bg-white p-1 rounded border border-slate-200">Odontograma FDI</span>
                        <span className="bg-white p-1 rounded border border-slate-200">Historias Clínicas</span>
                        <span className="bg-white p-1 rounded border border-slate-200">Caja & Boletas</span>
                        <span className="bg-white p-1 rounded border border-slate-200">Alertas & RBAC</span>
                      </div>
                    </div>

                    <div className="text-center font-mono text-[9px] text-slate-700 bg-slate-100 p-1 rounded border border-slate-200">
                      Capa de Persistencia: Gestor de Datos (src/services/api.ts)
                    </div>
                  </div>
                </div>

                {/* Conector Protocolo DB */}
                <div className="text-center py-0.5">
                  <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-200 inline-block">
                    &laquo;protocol&raquo; gRPC / HTTPS (Port 443) &middot; Consultas NoSQL Atómicas
                  </span>
                  <div className="text-slate-400 font-bold leading-none text-xs">&darr;</div>
                </div>

                {/* 3. Google Cloud Firebase Firestore */}
                <div className="border border-amber-300 rounded-lg p-2.5 bg-amber-50/60 space-y-1.5">
                  <div className="text-center font-bold text-[11px] text-amber-950 border-b border-amber-200 pb-1">
                    Google Cloud Firebase (ÚNICA PLATAFORMA DE BASE DE DATOS)
                  </div>
                  <div className="bg-white rounded p-2 border border-amber-200 text-[10px] space-y-1">
                    <div className="text-slate-700 text-center font-medium">
                      Base de Datos NoSQL Documental en Tiempo Real
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-center font-mono text-[9px] text-amber-900">
                      <span className="bg-amber-50 p-1 rounded border border-amber-100">/patients</span>
                      <span className="bg-amber-50 p-1 rounded border border-amber-100">/appointments</span>
                      <span className="bg-amber-50 p-1 rounded border border-amber-100">/clinical_records</span>
                      <span className="bg-amber-50 p-1 rounded border border-amber-100">/payments</span>
                      <span className="bg-amber-50 p-1 rounded border border-amber-100">/professionals</span>
                      <span className="bg-amber-50 p-1 rounded border border-amber-100">/audit_logs</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PlantUML Code Snippet Container */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Code2 size={15} className="text-sky-600" />
                <span>Código Fuente UML Oficial (PlantUML @startuml):</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopyUml(pumlDeployment, 'deployment')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-all cursor-pointer"
              >
                {copiedUmlKey === 'deployment' ? (
                  <>
                    <Check size={13} className="text-emerald-600" />
                    <span className="text-emerald-700">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copiar Código PlantUML</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-900 text-amber-300 font-mono text-xs overflow-x-auto leading-relaxed max-h-[380px]">
{pumlDeployment}
            </pre>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 05: DIAGRAMA DE ARQUITECTURA POR CAPAS CON CÓDIGO UML */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 m-0">
              <span className="text-sky-600 font-mono">05.</span>
              <span>Diagrama de Arquitectura por Capas (Layered Architecture - Código UML)</span>
            </h3>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200 shrink-0">
              UML 2.5 Layered Spec
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Estructuración vertical en 5 niveles ortogonales que separan la interfaz de usuario, la gestión de estado de sesión, las reglas del dominio clínico y la persistencia en Google Cloud:
          </p>

          {/* Visual Interactive Layer Stack */}
          <div className="space-y-3 font-sans">
            {/* Capa 1 */}
            <div className="p-4 rounded-2xl bg-sky-50/80 border-2 border-sky-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-800 flex items-center gap-2">
                  <Monitor size={16} />
                  <span>Capa 1: Presentación e Interacción de Usuario (UI / View Layer)</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-200 text-sky-900">React 19 + Tailwind v4</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-sky-100 font-medium text-slate-800 text-center">
                  Vistas Móviles y Táctiles (MobileBottomNav)
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-sky-100 font-medium text-slate-800 text-center">
                  Odontograma 2D Interactivo (FDI Two-Digit)
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-sky-100 font-medium text-slate-800 text-center">
                  Formularios Clínicos y Modales Blindados
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-sky-100 font-medium text-slate-800 text-center">
                  Data Grids Tabulares Desktop (tabular-nums)
                </div>
              </div>
            </div>

            <div className="flex justify-center text-slate-400">
              <ArrowRight size={18} className="rotate-90" />
            </div>

            {/* Capa 2 */}
            <div className="p-4 rounded-2xl bg-indigo-50/80 border-2 border-indigo-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-800 flex items-center gap-2">
                  <Workflow size={16} />
                  <span>Capa 2: Estado, Seguridad y Lógica de Aplicación (Application Layer)</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-200 text-indigo-900">React Context + Hooks</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-indigo-100 font-medium text-slate-800 text-center">
                  <strong>AuthContext:</strong> RBAC, sesión en memoria y protección de rutas
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-indigo-100 font-medium text-slate-800 text-center">
                  <strong>NotificationContext:</strong> Alertas reactivas de caja y turnos
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-indigo-100 font-medium text-slate-800 text-center">
                  <strong>EventBus Custom:</strong> <code>orthosmile:*</code> comunicación desacoplada
                </div>
              </div>
            </div>

            <div className="flex justify-center text-slate-400">
              <ArrowRight size={18} className="rotate-90" />
            </div>

            {/* Capa 3 */}
            <div className="p-4 rounded-2xl bg-purple-50/80 border-2 border-purple-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-800 flex items-center gap-2">
                  <HardDrive size={16} />
                  <span>Capa 3: Dominio, Reglas Clínicas y Repositorio (Domain & Service Layer)</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-200 text-purple-900">Service Repository (api.ts)</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-purple-100 font-medium text-slate-800 text-center">
                  Validador DNI Peruano (8 dígitos regex)
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-purple-100 font-medium text-slate-800 text-center">
                  Cálculo de Hallazgos FDI y Caras Dentales
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-purple-100 font-medium text-slate-800 text-center">
                  Balances de Caja y Emisión de Boletas (PEN)
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-purple-100 font-medium text-slate-800 text-center">
                  Contratos Tipados TypeScript (models.ts)
                </div>
              </div>
            </div>

            <div className="flex justify-center text-slate-400">
              <ArrowRight size={18} className="rotate-90" />
            </div>

            {/* Capa 4 */}
            <div className="p-4 rounded-2xl bg-emerald-50/80 border-2 border-emerald-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-2">
                  <Server size={16} />
                  <span>Capa 4: API Gateway, Servidor y Transporte (Transport & Gateway Layer)</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-200 text-emerald-900">Express 4 + Node.js (3000)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-emerald-100 font-medium text-slate-800 text-center">
                  Endpoints RESTful modulares <code>/api/v1/*</code>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-emerald-100 font-medium text-slate-800 text-center">
                  Compilador dinámico OpenXML Word (.docx)
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-emerald-100 font-medium text-slate-800 text-center">
                  Middlewares de seguridad CORS, nosniff y proxies
                </div>
              </div>
            </div>

            <div className="flex justify-center text-slate-400">
              <ArrowRight size={18} className="rotate-90" />
            </div>

            {/* Capa 5 */}
            <div className="p-4 rounded-2xl bg-amber-50/80 border-2 border-amber-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-2">
                  <Database size={16} />
                  <span>Capa 5: Datos y Persistencia en la Nube (Data & Persistence Tier)</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900">Google Cloud Firebase Firestore (NoSQL Exclusivo)</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-amber-100 font-medium text-slate-800 text-center">
                  Colección <code>patients</code> (Expedientes)
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100 font-medium text-slate-800 text-center">
                  Colección <code>appointments</code> (Turnos)
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100 font-medium text-slate-800 text-center">
                  Colecciones <code>clinical_records</code> y <code>payments</code>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100 font-medium text-slate-800 text-center">
                  Colección <code>audit_logs</code> (Eventos inmutables)
                </div>
              </div>
            </div>
          </div>

          {/* PlantUML Code Snippet Container */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Code2 size={15} className="text-sky-600" />
                <span>Código Fuente UML Oficial (PlantUML @startuml):</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopyUml(pumlLayers, 'layers')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-all cursor-pointer"
              >
                {copiedUmlKey === 'layers' ? (
                  <>
                    <Check size={13} className="text-emerald-600" />
                    <span className="text-emerald-700">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copiar Código PlantUML</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto leading-relaxed max-h-[380px]">
{pumlLayers}
            </pre>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 06: DIAGRAMA DE COMPONENTES CON CÓDIGO UML */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 m-0">
              <span className="text-sky-600 font-mono">06.</span>
              <span>Diagrama de Componentes (Component Diagram - Código UML)</span>
            </h3>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200 shrink-0">
              UML 2.5 Component Spec
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Mapeo formal de los componentes modulares de la interfaz gráfica, sus interfaces expuestas y consumidas, el bus de eventos y las conexiones con el backend y el SDK de Firestore:
          </p>

          <pre className="p-4 rounded-2xl bg-slate-900 text-sky-300 font-mono text-xs overflow-x-auto leading-relaxed">
{`+---------------------------------------------------------------------------------------------------+
| CLIENT-SIDE APPLICATION RUNTIME (React SPA / PWA)                                                 |
|                                                                                                   |
|  [AppRouter] ----> [MainLayout] <=====> [MobileBottomNav] & [Sidebar] & [Header]                  |
|         |                                                                                         |
|         +---> [AuthModule] (LoginPage, RoleGuard)                                                 |
|         |        |                                                                                |
|         |        v consumes                                                                       |
|         |     (IAuthService) <----+                                                               |
|         |                         |                                                               |
|         +---> [PatientModule] --------> (IPatientService) --------+                               |
|         |        ^                                                |                               |
|         |        | references                                     |                               |
|         +---> [AppointmentModule] ----> (IAppointmentService) ----+                               |
|         |        |                                                |                               |
|         |        v updates status                                 |                               |
|         +---> [ClinicalModule] -------> (IClinicalService) -------+                               |
|         |        |                                                |                               |
|         |        v records findings                               |                               |
|         +---> [OdontogramModule] -----> (IOdontogramService) -----+                               |
|         |        |                                                |                               |
|         |        v bills attention                                |                               |
|         +---> [PaymentModule] --------> (IPaymentService) --------+                               |
|         |                                                         |                               |
|         +---> [NotificationModule] <--- [EventBus: orthosmile:*] -+                               |
|         |                                                         |                               |
|         +---> [DatabaseViewerModule] -> (IDatabaseService) -------+                               |
|         |                                                         |                               |
|         +---> [ReportModule] ---------> (IReportDownloadService) -+                               |
|                                                                   |                               |
|                                                                   v                               |
|                                                        +---------------------+                    |
|                                                        | [ApiService Router] |                    |
|                                                        | (src/services/api)  |                    |
+-------------------------------------------------------------------|-------------------------------+
                                                                    |
                                        +---------------------------+---------------------------+
                                        |                                                       |
                                        v (Firebase SDK / gRPC)                                 v (HTTP Fetch)
                        +-------------------------------+                       +-------------------------------+
                        | GOOGLE CLOUD FIREBASE         |                       | BACKEND APPLICATION SERVER    |
                        | - Firestore DB (NoSQL)        |                       | - Node.js Express 4 (:3000)   |
                        |   * patients                  |                       | - REST Endpoints (/api/v1/*)  |
                        |   * appointments              |                       | - DocxReportGenerator Engine  |
                        |   * clinical_records          |                       +-------------------------------+
                        |   * payments                  |
                        |   * audit_logs                |
                        +-------------------------------+`}
          </pre>

          {/* PlantUML Code Snippet Container */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Code2 size={15} className="text-sky-600" />
                <span>Código Fuente UML Oficial (PlantUML @startuml):</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopyUml(pumlComponents, 'components')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-all cursor-pointer"
              >
                {copiedUmlKey === 'components' ? (
                  <>
                    <Check size={13} className="text-emerald-600" />
                    <span className="text-emerald-700">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copiar Código PlantUML</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-900 text-sky-300 font-mono text-xs overflow-x-auto leading-relaxed max-h-[380px]">
{pumlComponents}
            </pre>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 07: ARQUITECTURA DE BASE DE DATOS (FIREBASE FIRESTORE NOSQL) */}
        {/* ========================================================================= */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 m-0">
              <span className="text-sky-600 font-mono">07.</span>
              <span>Arquitectura de Base de Datos (Google Cloud Firebase Firestore NoSQL)</span>
            </h3>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold border border-amber-200 shrink-0">
              100% NoSQL Documental · Tiempo Real
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>OrthoSmile-Medic</strong> adopta una arquitectura de persistencia <strong>exclusivamente NoSQL orientada a documentos</strong> sobre <strong>Google Cloud Firebase Firestore</strong> (sin motores SQL ni esquemas híbridos). La instancia dedicada se conecta vía gRPC/HTTPS (puerto 443) desde <code>src/lib/firebase.ts</code> y valida conectividad en vivo al arrancar mediante <code>testFirestoreConnection()</code>.
          </p>

          {/* Ficha Técnica de Instancia Cloud */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">Database ID Oficial</span>
              <code className="text-[11px] font-mono font-bold text-slate-800 break-all">
                ai-studio-orthosmilemedic-34e1a974-84f6-4217-b1de-0313a4cdeb84
              </code>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">Contrato y Reglas</span>
              <div className="font-semibold text-slate-800">
                <code>firebase-blueprint.json</code> &amp; <code>firestore.rules</code>
              </div>
              <span className="text-slate-500 block">Tipado estricto en <code>src/types/models.ts</code></span>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">Claves Primarias (Doc IDs)</span>
              <div className="font-semibold text-slate-800">Cronológicas Determinísticas</div>
              <span className="text-slate-500 block"><code>String(Date.now())</code> sin colisiones ni auto-incrementos</span>
            </div>
          </div>

          {/* Tabla Maestra de las 7 Colecciones Documentales */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/90 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2 m-0">
                <Database size={16} className="text-amber-600" />
                <span>Catálogo de Colecciones Documentales (7 Colecciones Raíz)</span>
              </h4>
              <span className="text-[10px] font-mono font-bold bg-white text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200">
                Inspectable en RF-09
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden bg-white">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Colección Firestore</th>
                    <th className="p-2.5">Campos Clave &amp; Subdocumentos</th>
                    <th className="p-2.5">Referencias / Cardinalidad</th>
                    <th className="p-2.5">RF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-amber-800">/users/{'{userId}'}</td>
                    <td className="p-2.5"><code>username</code>, <code>fullName</code>, <code>role</code> (ADMIN / ODONTOLOGO / RECEP / CAJA), <code>email</code>, <code>active</code></td>
                    <td className="p-2.5">1 — 0..1 con <code>professionals</code></td>
                    <td className="p-2.5 font-mono font-bold text-sky-700">RF-01</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-amber-800">/professionals/{'{id}'}</td>
                    <td className="p-2.5"><code>firstName</code>, <code>lastName</code>, <code>licenseNumber</code> (COP), <code>specialty</code>, <code>phone</code>, <code>active</code></td>
                    <td className="p-2.5"><code>userId</code> → <code>users</code> (1 — N con citas)</td>
                    <td className="p-2.5 font-mono font-bold text-sky-700">RF-07</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-amber-800">/patients/{'{id}'}</td>
                    <td className="p-2.5"><code>firstName</code>, <code>lastName</code>, <code>documentType</code>, <code>documentNumber</code> (DNI 8 dígitos), <strong>Mapas embebidos:</strong> <code>odontogram</code> y <code>odontogramDetails</code> (32 piezas FDI)</td>
                    <td className="p-2.5">1 — 1 embebido FDI; 1 — N con citas e historias</td>
                    <td className="p-2.5 font-mono font-bold text-sky-700">RF-02, RF-04</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-amber-800">/appointments/{'{id}'}</td>
                    <td className="p-2.5"><code>scheduledStart/End</code>, <code>status</code> (PROGRAMADA..ATENDIDA), <code>reason</code>, <strong>Desnormalizado:</strong> <code>isPaid</code>, <code>paidAmount</code>, <code>paymentId</code>, <code>paymentMethod</code></td>
                    <td className="p-2.5"><code>patientId</code> → <code>patients</code>; <code>professionalId</code> → <code>professionals</code></td>
                    <td className="p-2.5 font-mono font-bold text-sky-700">RF-03, RF-08</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-amber-800">/clinical_records/{'{id}'}</td>
                    <td className="p-2.5"><code>attentionDate</code>, <code>chiefComplaint</code>, <code>diagnosis</code>, <code>treatmentPlan</code>, <code>clinicalNotes</code></td>
                    <td className="p-2.5"><code>appointmentId</code>, <code>patientId</code>, <code>professionalId</code></td>
                    <td className="p-2.5 font-mono font-bold text-sky-700">RF-05</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-amber-800">/payments/{'{id}'}</td>
                    <td className="p-2.5"><code>amount</code>, <code>currency</code> ('PEN'), <code>paymentMethod</code> (EFECTIVO / YAPE / PLIN / TARJETA), <code>status</code>, <code>reference</code>, <code>paidAt</code></td>
                    <td className="p-2.5"><code>clinicalRecordId</code>, <code>patientId</code>, <code>appointmentId</code></td>
                    <td className="p-2.5 font-mono font-bold text-sky-700">RF-06, RF-08</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono font-bold text-amber-800">/audit_logs/{'{id}'}</td>
                    <td className="p-2.5"><code>action</code> (LOGIN / CREATE / DELETE / STATUS_CHANGE), <code>entityName</code>, <code>entityId</code>, <code>username</code>, <code>timestamp</code>, <code>details</code></td>
                    <td className="p-2.5">Bitácora inmutable transversal</td>
                    <td className="p-2.5 font-mono font-bold text-sky-700">RF-01, RF-09</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Patrones de Diseño de Datos, Consistencia y Resiliencia */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
            <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-2xs space-y-1.5">
              <div className="font-bold text-sky-800 flex items-center gap-2">
                <Layers size={16} className="text-sky-600 shrink-0" />
                <span>1. Embebido Anatómico FDI en Pacientes (1 Lectura)</span>
              </div>
              <p className="text-slate-600 leading-relaxed m-0">
                El odontograma de 32 piezas (<code>odontogram</code>) y sus caras/observaciones (<code>odontogramDetails</code>) se almacenan embebidos dentro de <code>/patients/{'{id}'}</code> mediante <code>setDoc(..., {'{ merge: true }'})</code>. Esto evita subcolecciones costosas y carga ficha + odontograma en <strong>una única lectura</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-2xs space-y-1.5">
              <div className="font-bold text-amber-800 flex items-center gap-2">
                <RefreshCw size={16} className="text-amber-600 shrink-0" />
                <span>2. Desnormalización de Cobro en Citas &amp; Cascada</span>
              </div>
              <p className="text-slate-600 leading-relaxed m-0">
                Al registrar un pago (<code>api.createPayment</code>), Firestore actualiza inmediatamente la cita asociada con <code>isPaid: true</code>, <code>paidAmount</code> y <code>paymentMethod</code>. Asimismo, al crear una historia clínica (<code>api.createClinicalRecord</code>) la cita transiciona automáticamente a estado <code>ATENDIDA</code>.
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-2xs space-y-1.5">
              <div className="font-bold text-emerald-800 flex items-center gap-2">
                <Shield size={16} className="text-emerald-600 shrink-0" />
                <span>3. Sanitización Recursiva &amp; Política Cero Mocks</span>
              </div>
              <p className="text-slate-600 leading-relaxed m-0">
                Firestore rechaza atributos <code>undefined</code>. La utilidad <code>sanitizeForFirestore()</code> limpia recursivamente cada payload antes de ejecutar <code>setDoc</code> o <code>updateDoc</code>. Además, si una colección está vacía, la capa de servicios retorna <code>[]</code> reales sin inyectar datos ficticios.
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-2xs space-y-1.5">
              <div className="font-bold text-indigo-800 flex items-center gap-2">
                <Lock size={16} className="text-indigo-600 shrink-0" />
                <span>4. Resiliencia Sillón Dental &amp; Auditoría Inmutable</span>
              </div>
              <p className="text-slate-600 leading-relaxed m-0">
                El odontograma mantiene respaldo síncrono en <code>localStorage</code> ante microcortes de Wi-Fi en consultorio, priorizando siempre la lectura remota. Toda operación crítica registra trazabilidad ISO-8601 en <code>/audit_logs</code> y emite eventos reactivos <code>orthosmile:*</code>.
              </p>
            </div>
          </div>

          {/* Arquitectura de Índices de Firestore */}
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2 m-0">
                <Database size={16} className="text-amber-600" />
                <span>Arquitectura de Índices de Firestore (<code>firestore.indexes.json</code>)</span>
              </h4>
              <span className="text-[10px] font-mono font-bold bg-white text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200 shrink-0">
                Automáticos · Compuestos · Exenciones
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white border border-amber-200/70 space-y-1.5">
                <div className="font-bold text-amber-900">1. Índices Automáticos de Campo Único (Single-Field Auto)</div>
                <ul className="text-slate-600 space-y-1 pl-4 list-disc m-0">
                  <li><code>patients</code>: <code>documentNumber</code>, <code>createdAt</code>, <code>active</code></li>
                  <li><code>appointments</code>: <code>patientId</code>, <code>professionalId</code>, <code>scheduledStart</code>, <code>status</code>, <code>isPaid</code></li>
                  <li><code>clinical_records</code>: <code>patientId</code>, <code>appointmentId</code>, <code>attentionDate</code></li>
                  <li><code>payments</code> / <code>audit_logs</code>: <code>paidAt</code>, <code>status</code>, <code>entityName</code>, <code>timestamp</code></li>
                </ul>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-rose-200/70 space-y-1.5">
                <div className="font-bold text-rose-900">2. Exenciones de Indexación (Field Overrides — Optimización)</div>
                <ul className="text-slate-600 space-y-1 pl-4 list-disc m-0">
                  <li><code>patients.odontogram.*</code>: <strong>Exento</strong> (evita 32 índices dinámicos por pieza FDI).</li>
                  <li><code>patients.odontogramDetails.*</code>: <strong>Exento</strong> (mapas anidados + arreglo <code>surfaces[]</code>).</li>
                  <li><code>audit_logs.details</code>: <strong>Exento</strong> (cadena descriptiva larga sin filtro <code>where</code>).</li>
                  <li><code>appointments.notes</code> / <code>clinicalNotes</code>: <strong>Exentos</strong> (texto clínico libre).</li>
                </ul>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-amber-200/80 rounded-xl overflow-hidden bg-white">
                <thead className="bg-amber-100/70 text-amber-950 font-bold border-b border-amber-200">
                  <tr>
                    <th className="p-2.5">ID Lógico del Índice</th>
                    <th className="p-2.5">Colección</th>
                    <th className="p-2.5">Campos Indexados &amp; Dirección</th>
                    <th className="p-2.5">Consulta Clínica Optimizada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_patients_active</td>
                    <td className="p-2 font-mono">patients</td>
                    <td className="p-2 font-mono text-[11px]">active ASC, createdAt DESC</td>
                    <td className="p-2">Listado activo de pacientes recientes (RF-02)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_patients_dni</td>
                    <td className="p-2 font-mono">patients</td>
                    <td className="p-2 font-mono text-[11px]">documentType ASC, documentNumber ASC</td>
                    <td className="p-2">Búsqueda exacta y control de DNI único (RF-02)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_appt_prof_date</td>
                    <td className="p-2 font-mono">appointments</td>
                    <td className="p-2 font-mono text-[11px]">professionalId ASC, scheduledStart ASC</td>
                    <td className="p-2">Agenda cronológica por odontólogo (RF-03)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_appt_pat_date</td>
                    <td className="p-2 font-mono">appointments</td>
                    <td className="p-2 font-mono text-[11px]">patientId ASC, scheduledStart DESC</td>
                    <td className="p-2">Historial de citas por paciente (RF-03)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_appt_alert_debt</td>
                    <td className="p-2 font-mono">appointments</td>
                    <td className="p-2 font-mono text-[11px]">status ASC, isPaid ASC, scheduledStart ASC</td>
                    <td className="p-2">Alertas de citas atendidas sin pago (RF-08)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_clin_pat_hist</td>
                    <td className="p-2 font-mono">clinical_records</td>
                    <td className="p-2 font-mono text-[11px]">patientId ASC, attentionDate DESC</td>
                    <td className="p-2">Evolución clínica cronológica (RF-05)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_pay_pat_date</td>
                    <td className="p-2 font-mono">payments</td>
                    <td className="p-2 font-mono text-[11px]">patientId ASC, paidAt DESC</td>
                    <td className="p-2">Estado de cuenta y boletas por paciente (RF-06)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_pay_status_date</td>
                    <td className="p-2 font-mono">payments</td>
                    <td className="p-2 font-mono text-[11px]">status ASC, paidAt DESC</td>
                    <td className="p-2">Cierre de caja diario y conciliación PEN (RF-06)</td>
                  </tr>
                  <tr className="hover:bg-slate-50">
                    <td className="p-2 font-mono font-bold text-slate-800">idx_audit_entity</td>
                    <td className="p-2 font-mono">audit_logs</td>
                    <td className="p-2 font-mono text-[11px]">entityName ASC, timestamp DESC</td>
                    <td className="p-2">Bitácora filtrada por entidad y fecha (RF-01, RF-09)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Estructura Real de los Documentos en Firestore (JSON Canónico) */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Code2 size={15} className="text-sky-600" />
                <span>Estructura Real de los Documentos en Firestore (JSON Canónico Persistido por <code>api.ts</code>):</span>
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 font-semibold">
                _docId = String(Date.now())
              </span>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-900 text-sky-200 font-mono text-[11px] overflow-x-auto leading-relaxed max-h-[380px]">
{`// 1. /patients/1730059200123 (Incluye mapas embebidos FDI del Odontograma)
{
  "id": 1730059200123,
  "firstName": "Lucía",
  "lastName": "Mendoza Quispe",
  "documentType": "DNI",
  "documentNumber": "72458910",
  "birthDate": "1996-04-12",
  "phone": "987654321",
  "email": "lucia.mendoza@correo.pe",
  "active": true,
  "createdAt": "2026-10-27T14:20:00.123Z",
  "updatedAt": "2026-10-27T16:45:10.000Z",
  "odontogram": { "18": "CARIES", "16": "CURADO", "11": "ORTODONCIA", "36": "ENDODONCIA" },
  "odontogramDetails": {
    "18": { "condition": "CARIES", "surfaces": ["O", "M"], "notes": "Caries dentinaria profunda" }
  }
}

// 2. /appointments/1730059310450 (Campos de cobro desnormalizados desde Caja)
{
  "id": 1730059310450, "patientId": 1730059200123, "professionalId": 1,
  "scheduledStart": "2026-10-27T16:00:00.000Z", "scheduledEnd": "2026-10-27T16:45:00.000Z",
  "status": "ATENDIDA", "reason": "Control de Brackets + Evaluación Pieza 18",
  "isPaid": true, "paidAmount": 120, "paymentId": 1730061100999,
  "paymentMethod": "YAPE", "paymentReference": "B001-061100"
}

// 3. /clinical_records/1730060900321 & /payments/1730061100999
{
  "clinical_record": { "id": 1730060900321, "appointmentId": 1730059310450, "patientId": 1730059200123, "diagnosis": "Caries pieza 18", "treatmentPlan": "Restauración resina" },
  "payment": { "id": 1730061100999, "clinicalRecordId": 1730060900321, "amount": 120, "currency": "PEN", "paymentMethod": "YAPE", "status": "PAGADO" }
}`}
            </pre>
          </div>

          {/* PlantUML Code Snippet Container 1 - Modelo ER Documental */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Code2 size={15} className="text-amber-600" />
                <span>Código UML Oficial 7.A — Modelo Entidad-Relación Documental (PlantUML @startuml):</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopyUml(pumlDatabase, 'database')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-all cursor-pointer"
              >
                {copiedUmlKey === 'database' ? (
                  <>
                    <Check size={13} className="text-emerald-600" />
                    <span className="text-emerald-700">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copiar Código PlantUML</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-900 text-amber-300 font-mono text-xs overflow-x-auto leading-relaxed max-h-[380px]">
{pumlDatabase}
            </pre>
          </div>

          {/* PlantUML Code Snippet Container 2 - Índices de Firestore y Estructura Real de Documentos */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Code2 size={15} className="text-sky-600" />
                <span>Código UML Oficial 7.B — Índices de Firestore y Estructura Real de Documentos (PlantUML @startuml):</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopyUml(pumlDatabaseIndexes, 'database-indexes')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition-all cursor-pointer"
              >
                {copiedUmlKey === 'database-indexes' ? (
                  <>
                    <Check size={13} className="text-emerald-600" />
                    <span className="text-emerald-700">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copiar Código PlantUML</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 rounded-2xl bg-slate-900 text-emerald-300 font-mono text-xs overflow-x-auto leading-relaxed max-h-[400px]">
{pumlDatabaseIndexes}
            </pre>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 08: STACK TECNOLÓGICO Y HERRAMIENTAS */}
        {/* ========================================================================= */}
        <section className="space-y-4">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <span className="text-sky-600 font-mono">08.</span>
            <span>Stack Tecnológico y Herramientas de Desarrollo</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 text-sky-700 font-bold text-sm">
                <Smartphone size={18} />
                <span>Frontend Client</span>
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 pl-4 list-disc">
                <li><strong>React 19:</strong> Concurrencia y componentes funcionales con hooks personalizados.</li>
                <li><strong>TypeScript 5.7+:</strong> Interfaces rígidas para datos médicos y financieros.</li>
                <li><strong>Tailwind CSS v4:</strong> Diseño táctil utilitario libre de dependencias Bootstrap.</li>
                <li><strong>Vite 6:</strong> Bundler optimizado con Rollup y Fast Refresh.</li>
                <li><strong>Lucide React:</strong> Iconografía médica con affordance claro.</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                <Server size={18} />
                <span>Backend &amp; API</span>
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 pl-4 list-disc">
                <li><strong>Node.js &amp; Express 4:</strong> Servidor montado en puerto 3000 con arquitectura REST.</li>
                <li><strong>RESTful API (<code>/api/v1/*</code>):</strong> Endpoints para pacientes, citas y pagos.</li>
                <li><strong>Biblioteca docx:</strong> Motor de compilación OpenXML Word para reportes oficiales.</li>
                <li><strong>CORS &amp; Security Headers:</strong> Protección contra ataques XSS, nosniff y clickjacking.</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center gap-2 text-amber-700 font-bold text-sm">
                <Database size={18} />
                <span>Cloud &amp; Persistence</span>
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 pl-4 list-disc">
                <li><strong>Google Cloud Firebase Firestore:</strong> Almacén NoSQL en tiempo real sin mocks.</li>
                <li><strong>Firebase Auth SDK:</strong> Autenticación con listeners <code>onAuthStateChanged</code>.</li>
                <li><strong>Audit Logging:</strong> Colección <code>audit_logs</code> inmutable con marcas temporales.</li>
                <li><strong>Session &amp; Memory Cache:</strong> Resiliencia ante bloqueo de cookies en iframes.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 09: ESTRUCTURA Y ORGANIZACIÓN DEL CÓDIGO */}
        {/* ========================================================================= */}
        <section className="space-y-3">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <span className="text-sky-600 font-mono">09.</span>
            <span>Estructura y Organización de Código (Feature-Driven)</span>
          </h3>
          <p className="text-sm text-slate-600">
            Estructura física del repositorio organizada por dominios clínicos y separación de responsabilidades:
          </p>
          <pre className="p-4 rounded-2xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto leading-relaxed">
{`src/
├── app/                  # Proveedores globales de estado y enrutamiento (AppProviders)
├── components/
│   ├── layout/          # MainLayout, Header, Sidebar y MobileBottomNav (Navegación táctil 44px)
│   └── notifications/   # Panel de alertas reactivas de citas y caja (NotificationPanel)
├── context/             # AuthContext (Sesión y RBAC) y NotificationContext (Alertas reactivas)
├── features/            # Módulos clínicos de negocio (Feature-Driven Architecture)
│   ├── appointments/    # Agenda de citas con filtros y cambios de estado (AppointmentListPage)
│   ├── auth/            # Página de autenticación segura con roles (LoginPage)
│   ├── clinical/        # Odontograma FDI (OdontogramPage) e Historias (ClinicalHistoryPage)
│   ├── database/        # Inspector en tiempo real de Firebase Firestore (DatabaseViewerPage)
│   ├── patients/        # Directorio de pacientes y formulario clínico (PatientListPage/Form)
│   ├── payments/        # Caja, balance recaudado y emisión de comprobantes (PaymentListPage)
│   ├── professionals/   # Directorio médico acreditado por el COP (ProfessionalListPage)
│   └── report/          # Visor y generador de Informe Técnico Oficial (TechnicalReportPage)
├── lib/                 # Inicialización oficial de Firebase y Firestore (firebase.ts)
├── server/              # Servidor Express, generador DOCX (generateDocxReport.ts) y rutas REST
├── services/            # Repositorio centralizado de datos e interfaz con Firestore (api.ts)
└── types/               # Modelos e interfaces TypeScript (User, Patient, Appointment, etc.)`}
          </pre>
        </section>

        {/* ========================================================================= */}
        {/* SECCIÓN 10: CALIDAD, QA/QX Y ACCESIBILIDAD */}
        {/* ========================================================================= */}
        <section className="space-y-3">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <span className="text-sky-600 font-mono">10.</span>
            <span>Criterios de Calidad, QA/QX y Accesibilidad (WCAG AA)</span>
          </h3>
          <ul className="text-xs sm:text-sm text-slate-600 space-y-2.5 pl-5 list-disc">
            <li><strong>Contraste WCAG AA:</strong> Paleta de colores calculada para superar estrictamente la relación de contraste 4.5:1 en todos los textos e insignias médicas.</li>
            <li><strong>Erradicación Total de <code>window.alert</code>:</strong> Todos los avisos se canalizan a través de modales no intrusivos y banners contextuales accesibles.</li>
            <li><strong>Cifras Tabulares (<code>font-variant-numeric: tabular-nums</code>):</strong> Alineación decimal vertical estricta en importes de caja (S/), fechas y números de DNI para evitar oscilaciones visuales.</li>
            <li><strong>Hitboxes Táctiles Ergonómicos:</strong> Todos los botones y cierres de modal cumplen la norma mínima de 44×44 píxeles para uso seguro con guantes en pantallas táctiles.</li>
            <li><strong>Navegación Modal Blindada:</strong> Desvinculación atómica de <code>URLSearchParams</code> al abrirse, soporte universal para tecla Escape y prevención de bucles o congelamientos al cerrar ventanas modales.</li>
            <li><strong>Trazabilidad y Cero Falsos Positivos:</strong> Sincronización atómica entre el cobro en caja y la marca de pago en la cita correspondiente en Firestore, sin datos residuales.</li>
          </ul>
        </section>

        {/* Sign-off Footer */}
        <footer className="pt-8 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="font-bold text-slate-800">Equipo de Arquitectura e Ingeniería de Software</div>
            <div>OrthoSmile-Medic Medical Systems</div>
          </div>
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
              <Award size={14} />
              <span>Aprobado para Producción</span>
            </span>
          </div>
        </footer>
      </article>
    </div>
  )
}
