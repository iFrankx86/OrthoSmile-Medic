import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType,
} from 'docx'

export async function generateTechnicalReportDocx(): Promise<Buffer> {
  const primaryBlue = '0284C7'
  const darkSlate = '0F172A'
  const subtleGray = 'F1F5F9'
  const borderGray = 'CBD5E1'

  const cellBorder = {
    top: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    left: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    right: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
  }

  const doc = new Document({
    title: 'Informe Técnico - OrthoSmile-Medic',
    description: 'Documento técnico integral de arquitectura, descripción del sistema, diagramas y patrones de software.',
    creator: 'Equipo de Arquitectura de Software OrthoSmile-Medic',
    styles: {
      default: {
        document: {
          run: {
            font: 'Arial',
            size: 22, // 11pt
            color: '334155',
          },
          paragraph: {
            spacing: {
              line: 300,
              after: 160,
            },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch
              bottom: 1440,
              left: 1440,
              right: 1440,
            },
          },
        },
        children: [
          // Portada / Header
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 120 },
            children: [
              new TextRun({
                text: 'DOCUMENTO DE ESPECIFICACIÓN TÉCNICA OFICIAL',
                bold: true,
                size: 20,
                color: primaryBlue,
              }),
            ],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: 'ORTHOSMILE-MEDIC',
                bold: true,
                size: 44,
                color: darkSlate,
              }),
            ],
          }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 360 },
            children: [
              new TextRun({
                text: 'Sistema Integral de Gestión Clínica Odontológica, Ortodoncia y Facturación',
                italics: true,
                size: 26,
                color: '64748B',
              }),
            ],
          }),

          // Metadata Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 30, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Proyecto:', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 70, type: WidthType.PERCENTAGE },
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'OrthoSmile-Medic (Centro Especializado de Ortodoncia)' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Tipo de Aplicación:', bold: true })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Full-Stack Progressive Web Application (PWA / SPA) con enfoque Mobile-First' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Base de Datos Principal:', bold: true })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Google Cloud Firebase Firestore (NoSQL Documental en Tiempo Real)' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Patrón Arquitectónico:', bold: true })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Monolito Modular por Capas (N-Tier) + Service Repository + Event-Driven' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Fecha de Emisión:', bold: true })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: '27 de Octubre de 2026' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Control de Acceso / Roles:', bold: true })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'RBAC (Administrador, Odontólogo Especialista, Recepcionista)' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Auditoría / QA-QX:', bold: true })] })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Aprobado para estándares ergonómicos médicos táctiles y norma WCAG AA' })],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 360, after: 120 } }),

          // =========================================================================
          // 1. RESUMEN EJECUTIVO Y DESCRIPCIÓN DEL SISTEMA
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 300, after: 120 },
            children: [
              new TextRun({
                text: '1. Resumen Ejecutivo y Descripción Integral del Sistema',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: '¿En qué consiste OrthoSmile-Medic? ',
                bold: true,
              }),
              new TextRun(
                'Es una plataforma integral de software de grado médico concebida específicamente para sistematizar, digitalizar y optimizar las operaciones asistenciales, clínicas y financieras de centros odontológicos y consultorios especializados en ortodoncia, odontopediatría y rehabilitación oral.'
              ),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun(
                'La solución cubre de extremo a extremo el ciclo de vida del paciente en la clínica, articulando armónicamente las siguientes etapas funcionales:'
              ),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Admisión y Padrón Clínico: ', bold: true }),
              new TextRun('Filiación de pacientes con validación estricta de DNI peruano (8 dígitos numéricos), datos de contacto, historial de consultas y accesos directos táctiles.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Agendamiento y Turnos Inteligentes: ', bold: true }),
              new TextRun('Asignación de citas vinculadas al odontólogo especialista tratante, segmentación por estados clínicos (Programada, Confirmada, Atendida, Cancelada) y sincronización reactiva en tiempo real.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Evaluación Odontológica en Sillón (Odontograma FDI): ', bold: true }),
              new TextRun('Levantamiento digital de las 32 piezas dentales permanentes bajo el estándar internacional de dos dígitos de la FDI, con segmentación por arcos (Superior/Inferior), caras y estados patológicos.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Expediente e Historia Clínica: ', bold: true }),
              new TextRun('Registro cronológico inmutable de atenciones médicas, motivo de consulta, diagnóstico presuntivo/definitivo, plan de tratamiento y notas clínicas especializadas.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Caja Diaria y Facturación (Boleta Oficial): ', bold: true }),
              new TextRun('Control de recaudación en moneda local (PEN S/), soporte multicanal de cobros (Efectivo, Yape/Plin, Tarjetas, Transferencias) y emisión de Boleta de Venta electrónica imprimible con trazabilidad de la cita atendida.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Auditoría y Trazabilidad Transversal: ', bold: true }),
              new TextRun('Registro de eventos sensibles en la colección audit_logs de Firestore para garantizar integridad médico-legal y cero datos residuales.'),
            ],
          }),

          // =========================================================================
          // 2. MÓDULOS DEL SISTEMA
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '2. Módulos y Subsistemas del Negocio Clínico',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun('El sistema se descompone en 9 módulos de negocio altamente cohesivos y desacoplados:'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '1. Módulo de Pacientes: ', bold: true }),
              new TextRun('Directorio con búsqueda reactiva por DNI, nombres, apellidos o teléfono; apertura y edición de expedientes clínicos completos y botones táctiles rápidos de citar, cobrar, ver historia u odontograma.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '2. Módulo de Citas y Agenda: ', bold: true }),
              new TextRun('Calendario de turnos médicos con filtros por fecha y odontólogo, transición de estados clínicos y confirmación modal atómica para cancelación o eliminación definitiva de citas en Firestore.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '3. Módulo de Odontograma Digital FDI: ', bold: true }),
              new TextRun('Lienzo visual con 32 piezas permanentes (cuadrantes 1 al 4: 18-11, 21-28, 48-41, 31-38), selector por cuadrantes anatómicos, herramientas diagnósticas de Caries, Obturado/Resina, Ausente, Corona y Endodoncia con cálculo de hallazgos.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '4. Módulo de Historias Clínicas: ', bold: true }),
              new TextRun('Expediente médico digital cronológico con motivo de consulta, diagnósticos CIE-10/odontológicos, planes de tratamiento y notas clínicas vinculadas a la colegiatura del odontólogo.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '5. Módulo de Caja, Cobros y Facturación: ', bold: true }),
              new TextRun('Balance de recaudación en moneda local (PEN S/), registro de cobros con desglose de medios de pago, validación de referencias bancarias y emisión de comprobante imprimible con formato oficial.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '6. Módulo de Cuerpo Médico: ', bold: true }),
              new TextRun('Directorio de especialistas odontológicos con número de matrícula profesional acreditado ante el Colegio Odontológico del Perú (COP) y subespecialidades.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '7. Módulo de Alertas Clínicas Proactivas: ', bold: true }),
              new TextRun('Sistema reactivo que identifica automáticamente citas del día por iniciar, pacientes en sala de espera y atenciones concluidas que carecen de pago registrado en caja.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '8. Inspector Firestore en Tiempo Real: ', bold: true }),
              new TextRun('Herramienta interna de visualización y consulta de colecciones en vivo (patients, appointments, payments, clinical_records, audit_logs) para administradores, con vistas tabulares y exportación en formato JSON.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '9. Módulo de Auditoría y Seguridad: ', bold: true }),
              new TextRun('Trazabilidad inmutable de inicios de sesión, altas, bajas físicas (deleteDoc) y transacciones financieras.'),
            ],
          }),

          new Paragraph({ spacing: { before: 180, after: 120 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Matriz de Trazabilidad: Requerimientos Funcionales (RF) en la Arquitectura UML:', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun('Todos los requerimientos funcionales del sistema (RF-01 al RF-10) actúan y forman parte activa de los diagramas de Despliegue, Capas y Componentes, interactuando con Google Cloud Firebase Firestore como único motor de base de datos:'),
            ],
          }),

          // RF Traceability Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 12, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Código', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 30, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Requerimiento Funcional (RF)', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 28, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Diagrama Despliegue / Capas', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 30, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Colección / Persistencia Firebase', bold: true })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-01', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Autenticación & Control de Acceso RBAC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AdminClient, ModAuth, Capa 1 (LoginPage), Capa 2 (AuthContext)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Firebase Auth Tokens JWT + Colección audit_logs' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-02', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Padrón de Pacientes & Validación DNI 8 dígitos' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AdminClient, AssistantPhone, ModPatients, Capa 1 y 3 (Validador DNI)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Colección Firestore patients' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-03', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Agenda, Turnos Clínicos & Estados de Cita' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AdminClient, AssistantPhone, ModAppts, Capa 1 y 2 (EventBus)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Colección Firestore appointments' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-04', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Odontograma Digital Interactivo FDI 32 Piezas' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'DoctorTablet (Touch 44px), ModOdonto, Capa 1 y 3 (Motor FDI)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Colección Firestore patients (campo odontogram)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-05', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Historias Clínicas & Diagnósticos Odontológicos' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'DoctorTablet, ModHistory, Capa 1 (ClinicalHistoryPage)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Colección Firestore clinical_records' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-06', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Caja Diaria, Cobros Multicanal & Boletas PEN' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AdminClient, ModPayments, Capa 1 y 3 (Motor Financiero PEN)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Colección Firestore payments' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-07', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Directorio de Profesionales Médicos COP' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AdminClient, DoctorTablet, ModProfs, Capa 1 (ProfessionalListPage)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Colección Firestore professionals' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-08', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Alertas Clínicas Proactivas (Sala de Espera y Deudas)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AdminClient, ModAlerts, Capa 1 (NotificationPanel), Capa 2 (NotifContext)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Colecciones Firestore appointments / payments' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-09', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Inspector Firestore en Tiempo Real & JSON Export' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AdminClient, ModDbInspector, Capa 1 (DatabaseViewerPage)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Auditoría en vivo de todas las colecciones Firestore' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'RF-10', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Generación Dinámica & Descarga de Informes DOCX' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AdminClient, DocxEngine, Capa 1 (TechnicalReport), Capa 4 (Express 4)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Servicio compilador sincronizado con Firestore' })] }),
                ],
              }),
            ],
          }),

          // =========================================================================
          // 3. PATRONES ARQUITECTÓNICOS Y DE DISEÑO
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '3. Patrones Arquitectónicos y Patrones de Diseño de Software',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun(
                'La ingeniería de OrthoSmile-Medic distingue formalmente entre Patrones Arquitectónicos (estructura macro del sistema y despliegue en la nube) y Patrones de Diseño de Software (soluciones tácticas en componentes, persistencia NoSQL, seguridad e interfaz clínica):'
              ),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: '3.1 Patrones Arquitectónicos (Nivel Macro / Sistema):', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Monolito Modular con Feature-Driven Architecture: ', bold: true }),
              new TextRun('Módulos verticales autónomos bajo src/features/* (appointments, patients, clinical, payments, database, report), evitando latencia y sobrecostos de microservicios distribuidos.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Arquitectura por Capas (N-Tier 5 Niveles): ', bold: true }),
              new TextRun('Flujo unidireccional: Presentación (React 19) -> Aplicación (Contexts) -> Dominio (api.ts) -> API Gateway (Express 4 :3000) -> Persistencia Cloud (Firebase Firestore).'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Cliente-Servidor Cloud + Event-Driven Pub-Sub: ', bold: true }),
              new TextRun('API Gateway RESTful (/api/v1/*) combinado con un bus de eventos nativo (window.dispatchEvent: orthosmile:*) que sincroniza caja, agenda y alertas sin dependencias circulares.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Serverless Cloud Persistence (100% NoSQL): ', bold: true }),
              new TextRun('Persistencia única y en tiempo real sobre Google Cloud Firebase Firestore y Firebase Authentication vía gRPC/HTTPS (puerto 443).'),
            ],
          }),

          new Paragraph({ spacing: { before: 140 } }),
          new Paragraph({
            children: [
              new TextRun({ text: '3.2 Patrones de Diseño de Software (Componentes, Datos e Interfaz):', bold: true, color: primaryBlue }),
            ],
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 28, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Patrón de Diseño', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 20, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Categoría', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 52, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Implementación en OrthoSmile-Medic', bold: true })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'Repository & Service Layer', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Acceso a Datos' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Centralizado en src/services/api.ts; desacopla Firestore de la UI y garantiza política Cero Mocks (snap.empty -> []).' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'Facade & Sanitizer Defensivo', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Estructural / Datos' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'sanitizeForFirestore() limpia recursivamente claves undefined antes de setDoc / updateDoc.' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'Embedded Document & Denormalization', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Modelado NoSQL' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Odontograma FDI embebido en /patients/{id} (1 lectura) y estado de cobro replicado en /appointments/{id}.' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'Context Provider & Route Guard', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Seguridad / RBAC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'AuthContext y NotificationContext inyectan sesión global con guardas ProtectedRoute / RoleGuard.' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'Observer Pattern (Reactivo)', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Comportamiento' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Listeners onAuthStateChanged y eventos CustomEvent (orthosmile:payment-registered, patient-deleted).' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'Multi-Tier Fallback Strategy', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Resiliencia' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Cascada Memoria -> localStorage -> sessionStorage -> Firestore para operar en iframes y sillón dental.' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'Builder Pattern (OpenXML)', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Creacional' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'src/server/generateDocxReport.ts compila secciones, tablas y UML en formato .docx oficial (RF-10).' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ children: [new TextRun({ text: 'Thumb-Zone 44px & Safe Modal', bold: true })] })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'HCI / Interfaz' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'MobileBottomNav táctil >=44x44px para guantes médicos y desvinculación de URLSearchParams + tecla Escape.' })] }),
                ],
              }),
            ],
          }),

          // =========================================================================
          // 4. DIAGRAMA DE ARQUITECTURA POR CAPAS
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '4. Diagrama de Arquitectura por Capas (Layered Architecture Diagram)',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun(
                'La descomposición vertical en 5 capas desacopladas garantiza la modularidad y mantenibilidad del sistema:'
              ),
            ],
          }),

          // Layer Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 25, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Capa / Nivel', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 25, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Tecnología Principal', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Responsabilidad & Componentes', bold: true })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: '1. Presentación (UI)' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'React 19 + Tailwind CSS v4' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Vistas móviles (MobileBottomNav), Odontograma 2D FDI interactivo, formularios clínicos y modales blindados.' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: '2. Aplicación & Estado' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'React Context + Custom Hooks' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'AuthContext (RBAC), NotificationContext (Alertas reactivas de cobro y sala de espera) y EventBus (orthosmile:*).' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: '3. Dominio & Servicios' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'TypeScript Service Layer (api.ts)' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Validación de DNI peruano (8 dígitos), cómputo de hallazgos FDI, balances de caja en Soles y contratos tipados (models.ts).' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: '4. API Gateway & Servidor' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Node.js + Express 4 (Puerto 3000)' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Endpoints RESTful /api/v1/*, generación dinámica de documentos Word (.docx), middlewares CORS y seguridad de cabeceras.' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: '5. Persistencia & Cloud' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Google Cloud Firebase Firestore (NoSQL Exclusivo)' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Almacén NoSQL en tiempo real exclusivo (colecciones patients, appointments, clinical_records, payments, professionals, audit_logs) y Firebase Auth.' })],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 180 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Código UML Oficial (PlantUML 2.5 - Arquitectura por Capas con RFs y Firebase):', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `@startuml Diagrama_Capas_OrthoSmile_Medic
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

@enduml`,
                font: 'Courier New',
                size: 15,
                color: '1E293B',
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 180 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Esquema de Flujo Vertical entre Capas:', bold: true }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `+-------------------------------------------------------------------------------+
|  1. CAPA DE PRESENTACIÓN (UI / VIEW LAYER)                                    |
|     - Componentes React 19 + Tailwind CSS v4 + Lucide React                   |
|     - MobileBottomNav (Touch Ergonomics 44px) & DesktopLayout DataGrids       |
|     - Odontograma 2D FDI (Two-Digit System) & Modales con Cierre Blindado     |
+-------------------------------------------------------------------------------+
                                      |
                                      v (Props / Events / Custom Hooks)
+-------------------------------------------------------------------------------+
|  2. CAPA DE ESTADO Y SEGURIDAD DE APLICACIÓN (APPLICATION LAYER)              |
|     - AuthContext (RBAC: Admin, Odontólogo, Recepcionista)                    |
|     - NotificationContext (Alertas reactivas de cobro y sala de espera)       |
|     - EventBus Desacoplado: window.dispatchEvent('orthosmile:*')              |
+-------------------------------------------------------------------------------+
                                      |
                                      v (Service Layer Calls)
+-------------------------------------------------------------------------------+
|  3. CAPA DE DOMINIO Y REPOSITORIO DE SERVICIOS (DOMAIN & SERVICE LAYER)       |
|     - src/services/api.ts (Patrón Repositorio desacoplado)                    |
|     - Validaciones de Reglas de Negocio (DNI regex, FDI surfaces, Balance PEN)|
|     - Contratos e Interfaces TypeScript rígidas (src/types/models.ts)         |
+-------------------------------------------------------------------------------+
                                      |
                                      v (HTTPS / RESTful API / SDK)
+-------------------------------------------------------------------------------+
|  4. CAPA DE TRANSPORTE Y API GATEWAY (TRANSPORT & BACKEND LAYER)              |
|     - Servidor Node.js + Express 4 (Puerto 3000)                              |
|     - Endpoints RESTful: /api/v1/{patients, appointments, payments, etc.}    |
|     - Motor de Compilación OpenXML Word: src/server/generateDocxReport.ts     |
+-------------------------------------------------------------------------------+
                                      |
                                      v (TLS 1.3 / gRPC / TCP 443)
+-------------------------------------------------------------------------------+
|  5. CAPA DE PERSISTENCIA Y CLOUD (FIREBASE FIRESTORE EXCLUSIVO)                |
|     - Google Cloud Firebase Firestore (Colecciones NoSQL Documentales)         |
|     - Firebase Authentication SDK (Identidad y tokens JWT)                    |
|     - Colecciones: patients, appointments, clinical_records, payments, etc.   |
+-------------------------------------------------------------------------------+`,
                font: 'Courier New',
                size: 15,
              }),
            ],
          }),

          // =========================================================================
          // 5. DIAGRAMA DE COMPONENTES
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '5. Diagrama de Componentes (Component Diagram)',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun(
                'El diagrama de componentes muestra los módulos cliente con todos sus requerimientos funcionales (RF-01 al RF-10), sus interfaces de servicio, el bus de eventos y las dependencias exclusivas hacia el servidor y Firebase:'
              ),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Código UML Oficial (PlantUML 2.5 - Diagrama de Componentes):', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `@startuml Diagrama_Componentes_OrthoSmile_Medic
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

@enduml`,
                font: 'Courier New',
                size: 15,
                color: '1E293B',
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 180 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Estructura Topológica de Componentes:', bold: true }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `+---------------------------------------------------------------------------------------------------+
| CLIENT-SIDE APPLICATION RUNTIME (React SPA / PWA)                                                 |
|                                                                                                   |
|  [AppRouter] ----> [MainLayout] <=====> [MobileBottomNav] & [Sidebar] & [Header]                  |
|         |                                                                                         |
|         +---> [RF-01: AuthModule] (LoginPage, RoleGuard)                                          |
|         |        |                                                                                |
|         |        v consumes                                                                       |
|         |     (IAuthService) <----+                                                               |
|         |                         |                                                               |
|         +---> [RF-02: PatientModule] ---> (IPatientService) ------+                               |
|         |        ^                                                |                               |
|         |        | references                                     |                               |
|         +---> [RF-03: AppointmentModule]->(IAppointmentService) --+                               |
|         |        |                                                |                               |
|         |        v updates status                                 |                               |
|         +---> [RF-05: ClinicalModule] --->(IClinicalService) -----+                               |
|         |        |                                                |                               |
|         |        v records findings                               |                               |
|         +---> [RF-04: OdontogramModule] ->(IOdontogramService) ---+                               |
|         |        |                                                |                               |
|         |        v bills attention                                |                               |
|         +---> [RF-06: PaymentModule] ---->(IPaymentService) ------+                               |
|         |                                                         |                               |
|         +---> [RF-08: NotificationModule]<--[EventBus:orthosmile:]+                               |
|         |                                                         |                               |
|         +---> [RF-09: DatabaseViewerModule]->(IDatabaseService) --+                               |
|         |                                                         |                               |
|         +---> [RF-10: ReportModule] ----> (IReportDownloadService)+                               |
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
                        |   * patients [RF-02]          |                       | - REST Endpoints (/api/v1/*)  |
                        |   * appointments [RF-03]      |                       | - DocxReportGenerator Engine  |
                        |   * clinical_records [RF-05]  |                       +-------------------------------+
                        |   * payments [RF-06]          |
                        |   * professionals [RF-07]     |
                        |   * audit_logs [RF-01]        |
                        +-------------------------------+`,
                font: 'Courier New',
                size: 15,
              }),
            ],
          }),

          // =========================================================================
          // 6. DIAGRAMA DE DESPLIEGUE
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '6. Diagrama de Despliegue Físico y Lógico (Deployment Diagram)',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun(
                'El diagrama de despliegue detalla la topología cliente-servidor en la nube, basada en contenedores Docker sobre Google Cloud Run, protocolos seguros HTTPS/gRPC con estereotipos <<protocol>>, y persistencia exclusiva en Google Cloud Firebase Firestore:'
              ),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Código UML Oficial (PlantUML 2.5 - Diagrama de Despliegue con RFs y Firebase):', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `@startuml Diagrama_Despliegue_OrthoSmile_Medic
top to bottom direction
skinparam componentStyle uml2
skinparam roundcorner 6
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontSize 10
skinparam nodesep 15
skinparam ranksep 22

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

' Flujo Vertical Compacto
AdminPC -down-> RestGateway : <<protocol>> HTTPS (TLS 1.3 / 443)\\n[Gestión y Caja]
DoctorTab -down-> RestGateway : <<protocol>> HTTPS (TLS 1.3 / 443)\\n[Odontograma FDI]
AssistPhone -down-> RestGateway : <<protocol>> HTTPS (TLS 1.3 / 443)\\n[Triaje y Citas]

RestGateway -down-> BusinessLogic : Despacho REST
DocxEngine -[hidden]left-> RestGateway

BusinessLogic -down-> PersistenceLayer : Invocación de Servicios

PersistenceLayer -down-> FirestoreDB : <<protocol>> gRPC / HTTPS (Port 443)\\n[Consultas NoSQL Atómicas en Tiempo Real]

@enduml`,
                font: 'Courier New',
                size: 15,
                color: '1E293B',
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 180 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Vista Diapositiva de Presentación PPT (16:9) - Infraestructura Cloud OrthoSmile-Medic:', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `====================================================================================================
DIAPOSITIVA DE PRESENTACIÓN PPT (16:9) · FORMATO EJECUTIVO DE ARQUITECTURA
====================================================================================================
+------------------------------------------+-------------------------------------------------------+
| 4. Arquitectura: Despliegue              |  [Lado Cliente (Frontend - React 19 / PWA)]           |
|                                          |   * Terminal PC (RF-01, 02, 03, 06, 08, 09, 10)       |
| Infraestructura Cloud                    |   * Tablet Odontólogo Sillón Dental (RF-04, 05, 07)   |
|                                          |   * Smartphone Asistente Triaje (RF-02, RF-03)        |
| > Implementación de arquitectura         |                             |                         |
|   robusta cliente-servidor basada        |                             v <<protocol>> HTTPS/JSON |
|   íntegramente en la nube sobre Google   |  [Servidor Cloud: Google Cloud Run (Docker)]           |
|   Cloud Platform.                        |   * Servidor Backend [Node.js v22 + Express 4]        |
|                                          |     - API REST Gateway (/api/v1/*)                    |
| > Garantía de conexiones seguras         |     - RF-10: Generador OpenXML DOCX                   |
|   mediante protocolos HTTPS / TLS 1.3    |     - Lógica de Negocio Clínica (RF-01 al RF-09)      |
|   para blindar las transacciones         |     - Capa de Persistencia (api.ts Gestor)            |
|   clínicas y recaudación de caja.        |                             |                         |
|                                          |                             v <<protocol>> gRPC/HTTPS |
| > Persistencia y sincronización en       |  [Google Cloud Firebase (ÚNICA PLATAFORMA DE DATOS)]  |
|   tiempo real mediante Google Cloud      |   * Cloud Firestore (Base NoSQL en Tiempo Real)       |
|   Firebase Firestore como único motor    |     - patients (RF-02, 04) · appointments (RF-03)     |
|   NoSQL sin latencia perceptible.        |     - clinical_records (RF-05) · payments (RF-06)     |
|                                          |     - professionals (RF-07) · audit_logs (RF-01)      |
| > Todos los Requerimientos Funcionales   |   * Firebase Authentication (Identidad y Tokens JWT)  |
|   (RF-01 al RF-10) completamente         |                                                       |
|   articulados en la topología.           |                                                       |
+------------------------------------------+-------------------------------------------------------+`,
                font: 'Courier New',
                size: 14,
              }),
            ],
          }),

          // Deployment Table
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 25, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Nodo / Entidad', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 25, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Tipo de Nodo', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 25, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Protocolo & Puerto', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 25, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Rol Operativo / RFs', bold: true })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Dispositivo Móvil / Tablet' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Cliente Final Táctil' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'HTTPS (TLS 1.3 / 443)' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Uso en sillón dental por el odontólogo (RF-04, RF-05, RF-07).' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Estación Desktop' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Cliente Administrativo' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'HTTPS (TLS 1.3 / 443)' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Recepción, citas, caja diaria e informes (RF-01, RF-02, RF-03, RF-06, RF-08, RF-10).' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Servidor Cloud Run / Node' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Servidor Aplicativo' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'HTTP (3000) / HTTPS' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Despacho SPA, API Gateway y generador DOCX (RF-10).' })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Google Cloud Firebase' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Única Base de Datos NoSQL' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'gRPC / HTTPS (443)' })],
                  }),
                  new TableCell({
                    borders: cellBorder,
                    children: [new Paragraph({ text: 'Persistencia documental en tiempo real para todos los módulos (RF-01 a RF-09).' })],
                  }),
                ],
              }),
            ],
          }),

          // =========================================================================
          // 7. ARQUITECTURA DE BASE DE DATOS (GOOGLE CLOUD FIREBASE FIRESTORE NOSQL)
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '7. Arquitectura de Base de Datos (Google Cloud Firebase Firestore NoSQL)',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun(
                'OrthoSmile-Medic implementa una arquitectura de persistencia 100% NoSQL orientada a documentos sobre Google Cloud Firebase Firestore (sin motores relacionales ni esquemas híbridos). La conexión se establece de manera segura mediante gRPC/HTTPS (puerto 443) desde src/lib/firebase.ts, ejecutando testFirestoreConnection() al arranque para validar disponibilidad en tiempo real.'
              ),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Database ID Oficial: ', bold: true }),
              new TextRun('ai-studio-orthosmilemedic-34e1a974-84f6-4217-b1de-0313a4cdeb84 (Proyecto GCP: gen-lang-client-0465390353).'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Contrato de Esquema y Seguridad: ', bold: true }),
              new TextRun('Declarado en firebase-blueprint.json, tipado estrictamente en src/types/models.ts y protegido por reglas en firestore.rules + control RBAC.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Estrategia de Claves Primarias: ', bold: true }),
              new TextRun('Identificadores cronológicos determinísticos basados en marcas de tiempo (String(Date.now())), evitando colisiones y secuencias bloqueantes.'),
            ],
          }),

          new Paragraph({ spacing: { before: 120 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Catálogo Oficial de Colecciones Documentales (7 Colecciones Raíz):', bold: true, color: primaryBlue }),
            ],
          }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 22, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Colección Firestore', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 42, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Campos Clave y Subdocumentos', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 24, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Referencias / Cardinalidad', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 12, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'RF', bold: true })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '/users/{userId}' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'username, fullName, role (ADMIN, ODONTOLOGO, RECEP, CAJA), email, active.' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '1 — 0..1 con professionals' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'RF-01' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '/professionals/{id}' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'firstName, lastName, licenseNumber (COP), specialty, phone, active.' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'userId -> users (1 — N con citas)' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'RF-07' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '/patients/{id}' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'firstName, lastName, documentType, documentNumber (DNI 8 dígitos), birthDate, phone + Mapas embebidos: odontogram y odontogramDetails (32 piezas FDI).' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '1 — 1 embebido FDI; 1 — N con citas e historias' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'RF-02, RF-04' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '/appointments/{id}' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'scheduledStart/End, status (PROGRAMADA..ATENDIDA), reason + Desnormalizado: isPaid, paidAmount, paymentId, paymentMethod.' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'patientId -> patients; professionalId -> professionals' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'RF-03, RF-08' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '/clinical_records/{id}' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'attentionDate, chiefComplaint, diagnosis, treatmentPlan, clinicalNotes.' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'appointmentId, patientId, professionalId' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'RF-05' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '/payments/{id}' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'amount, currency (PEN), paymentMethod (EFECTIVO, YAPE, PLIN, TARJETA, TRANSFERENCIA), status, reference, paidAt.' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'clinicalRecordId, patientId, appointmentId' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'RF-06, RF-08' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: '/audit_logs/{id}' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'action (LOGIN, CREATE, DELETE, STATUS_CHANGE), entityName, entityId, username, timestamp (ISO-8601), details.' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Bitácora inmutable transversal' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'RF-01, RF-09' })] }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 160 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Patrones de Modelado NoSQL, Integridad y Resiliencia:', bold: true }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '1. Embebido Anatómico FDI en Pacientes (1 Lectura): ', bold: true }),
              new TextRun('Los mapas odontogram y odontogramDetails de las 32 piezas dentales permanentes se persisten dentro de /patients/{id} mediante setDoc(..., { merge: true }), recuperando ficha y odontograma en una única lectura sin subcolecciones costosas.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '2. Desnormalización de Cobro y Cascada Clínica: ', bold: true }),
              new TextRun('Al registrar un pago (api.createPayment), el sistema actualiza inmediatamente la cita asociada con isPaid: true, paidAmount, paymentId y paymentMethod. Al crear una historia clínica (api.createClinicalRecord), la cita transiciona automáticamente a estado ATENDIDA.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '3. Sanitización Recursiva y Política Cero Mocks: ', bold: true }),
              new TextRun('sanitizeForFirestore() limpia recursivamente cualquier campo undefined antes de ejecutar setDoc/updateDoc. Cuando una colección en Firestore está vacía (snap.empty), la capa de servicios retorna [] reales sin datos ficticios.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: '4. Resiliencia en Sillón Dental y Auditoría Inmutable: ', bold: true }),
              new TextRun('El odontograma conserva respaldo síncrono en localStorage ante microcortes de red, priorizando siempre la nube. Toda mutación crítica se registra en /audit_logs y dispara eventos reactivos orthosmile:*.'),
            ],
          }),

          new Paragraph({ spacing: { before: 160 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Arquitectura de Índices de Firestore (firestore.indexes.json):', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Índices Automáticos de Campo Único (Single-Field Auto): ', bold: true }),
              new TextRun('Firestore indexa automáticamente campos escalares clave: patients (documentNumber, createdAt, active), appointments (patientId, professionalId, scheduledStart, status, isPaid), clinical_records (patientId, appointmentId, attentionDate), payments (patientId, status, paidAt) y audit_logs (entityName, username, timestamp).'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Exenciones de Indexación (Field Overrides): ', bold: true }),
              new TextRun('Se excluyen de indexación automática patients.odontogram.* (evita 32 índices dinámicos por pieza FDI), patients.odontogramDetails.*, audit_logs.details, appointments.notes y clinicalNotes para optimizar costos de escritura y latencia.'),
            ],
          }),
          new Paragraph({ spacing: { before: 80 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 22, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'ID Índice Compuesto', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 16, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Colección', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 32, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Campos y Dirección', bold: true })] })],
                  }),
                  new TableCell({
                    width: { size: 30, type: WidthType.PERCENTAGE },
                    shading: { fill: subtleGray, type: ShadingType.CLEAR },
                    borders: cellBorder,
                    children: [new Paragraph({ children: [new TextRun({ text: 'Consulta Clínica Optimizada', bold: true })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_patients_active' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'patients' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'active ASC, createdAt DESC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Listado activo reciente (RF-02)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_patients_dni' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'patients' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'documentType ASC, documentNumber ASC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Validación exacta de DNI (RF-02)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_appt_prof_date' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'appointments' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'professionalId ASC, scheduledStart ASC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Agenda por odontólogo (RF-03)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_appt_pat_date' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'appointments' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'patientId ASC, scheduledStart DESC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Historial de citas por paciente (RF-03)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_appt_alert_debt' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'appointments' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'status ASC, isPaid ASC, scheduledStart ASC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Alertas de citas por cobrar (RF-08)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_clin_pat_hist' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'clinical_records' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'patientId ASC, attentionDate DESC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Evolución clínica cronológica (RF-05)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_pay_pat_date' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'payments' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'patientId ASC, paidAt DESC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Estado de cuenta y boletas (RF-06)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_pay_status_date' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'payments' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'status ASC, paidAt DESC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Cierre de caja diaria PEN (RF-06)' })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'idx_audit_entity' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'audit_logs' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'entityName ASC, timestamp DESC' })] }),
                  new TableCell({ borders: cellBorder, children: [new Paragraph({ text: 'Bitácora por entidad y fecha (RF-01/09)' })] }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 160 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Estructura Real de los Documentos en Firestore (JSON Canónico):', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `// 1. /patients/1730059200123 (Mapas FDI embebidos en el documento paciente)
{
  "id": 1730059200123, "firstName": "Lucía", "lastName": "Mendoza Quispe",
  "documentType": "DNI", "documentNumber": "72458910", "birthDate": "1996-04-12",
  "phone": "987654321", "active": true,
  "createdAt": "2026-10-27T14:20:00.123Z", "updatedAt": "2026-10-27T16:45:10.000Z",
  "odontogram": { "18": "CARIES", "16": "CURADO", "11": "ORTODONCIA", "36": "ENDODONCIA" },
  "odontogramDetails": {
    "18": { "condition": "CARIES", "surfaces": ["O", "M"], "notes": "Caries dentinaria profunda" }
  }
}

// 2. /appointments/1730059310450 (Desnormalización de resumen de cobro)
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
}`,
                font: 'Courier New',
                size: 15,
                color: '1E293B',
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 160 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Código UML Oficial 7.A (PlantUML 2.5 - Modelo Entidad-Relación Documental Firestore):', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `@startuml Diagrama_Base_Datos_OrthoSmile_Medic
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

@enduml`,
                font: 'Courier New',
                size: 15,
                color: '1E293B',
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 160 } }),
          new Paragraph({
            children: [
              new TextRun({ text: 'Código UML Oficial 7.B (PlantUML 2.5 - Índices de Firestore y Estructura Real de Documentos):', bold: true, color: primaryBlue }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `@startuml Firestore_Indices_y_Estructura_Real_OrthoSmile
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

@enduml`,
                font: 'Courier New',
                size: 15,
                color: '1E293B',
              }),
            ],
          }),

          // =========================================================================
          // 8. STACK TECNOLÓGICO
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '8. Stack Tecnológico y Especificación Técnica',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'React 19 & TypeScript 5.7+: ', bold: true }),
              new TextRun('Frontend reactivo con tipado estricto para entidades clínicas y concurrent rendering.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Tailwind CSS v4: ', bold: true }),
              new TextRun('Diseño táctil ergonómico sin Bootstrap, optimizado para smartphones y tablets médicas.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Node.js & Express 4: ', bold: true }),
              new TextRun('Servidor unificado montado en puerto 3000 con endpoints RESTful /api/v1/*.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Google Cloud Firebase Firestore: ', bold: true }),
              new TextRun('Base de datos NoSQL distribuida con listeners en tiempo real y reglas de seguridad declarativas.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Biblioteca docx (OpenXML Engine): ', bold: true }),
              new TextRun('Compilación dinámica de informes técnicos en formato Microsoft Word (.docx).'),
            ],
          }),

          // =========================================================================
          // 9. ESTRUCTURA DEL PROYECTO
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '9. Estructura y Organización del Repositorio (Feature-Driven)',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `src/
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
└── types/               # Modelos e interfaces TypeScript (User, Patient, Appointment, etc.)`,
                font: 'Courier New',
                size: 16,
              }),
            ],
          }),

          // =========================================================================
          // 10. CRITERIOS DE CALIDAD Y QA/QX
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '10. Criterios de Calidad, QA/QX y Accesibilidad (WCAG AA)',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Contraste y Legibilidad WCAG AA: ', bold: true }),
              new TextRun('Relación de contraste superior a 4.5:1 en todos los textos sobre lienzo neutro (#F8FAFC).'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Cifras Tabulares (font-variant-numeric: tabular-nums): ', bold: true }),
              new TextRun('Alineación decimal vertical estricta para números de DNI, fechas, teléfonos y balances económicos.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Erradicación de Alertas Nativas: ', bold: true }),
              new TextRun('Eliminación total de ventanas emergentes invasivas (alert), reemplazándolas por banners contextuales accesibles.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Hitboxes Táctiles Ergonómicos: ', bold: true }),
              new TextRun('Botones y controles con dimensión mínima de 44x44 píxeles para uso seguro con guantes médicos.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Navegación Modal Blindada y Sin Trabas: ', bold: true }),
              new TextRun('Desvinculación síncrona inmediata de parámetros URLSearchParams al abrirse modales, soporte universal de cierre con tecla Escape, fondos backdrop interactivos y prevención de congelamientos en toda la suite clínica.'),
            ],
          }),
          new Paragraph({
            bullet: { level: 0 },
            children: [
              new TextRun({ text: 'Trazabilidad y Cero Falsos Positivos: ', bold: true }),
              new TextRun('Sincronización atómica entre el cobro en caja y la marca de pago en la cita correspondiente en Firestore, sin datos residuales.'),
            ],
          }),

          // =========================================================================
          // 11. CONCLUSIÓN Y DICTAMEN
          // =========================================================================
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [
              new TextRun({
                text: '11. Conclusión y Dictamen de Aprobación de Arquitectura',
                bold: true,
                size: 30,
                color: primaryBlue,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun(
                'El proyecto OrthoSmile-Medic satisface ampliamente los estándares de ingeniería de software moderno para aplicaciones médicas. Su diseño Mobile-First garantiza que el personal clínico pueda operar de forma táctil y ergonómica desde el sillón odontológico, mientras que su arquitectura modular basada en React 19, TypeScript y Firebase Firestore ofrece alta disponibilidad, sincronización instantánea y trazabilidad inmutable de datos para auditorías médico-legales.'
              ),
            ],
          }),
          new Paragraph({
            spacing: { before: 240 },
            children: [
              new TextRun({
                text: 'Dictamen: APROBADO PARA PRODUCCIÓN Y DESPLIEGUE CLÍNICO.',
                bold: true,
                color: primaryBlue,
              }),
            ],
          }),
        ],
      },
    ],
  })

  return await Packer.toBuffer(doc)
}
