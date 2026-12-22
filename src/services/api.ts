import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
} from 'firebase/firestore'
import { db, handleFirestoreError, OperationType } from '../lib/firebase'
import {
  User,
  UserRole,
  Professional,
  Patient,
  Appointment,
  ClinicalRecord,
  Payment,
  AuditLog,
  AppointmentStatus,
  PaymentStatus,
} from '../types'

// Active session context kept strictly in memory (used for audit attribution & Bearer headers)
let activeToken: string | null = null
let activeUsername = 'sistema'

export function setApiSession(session: { token: string | null; username?: string | null }) {
  activeToken = session.token
  activeUsername = session.username?.trim() || 'sistema'
}

export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`
  }
  return headers
}

// Strip undefined values recursively for Firebase Firestore compliance
export function sanitizeForFirestore<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
        result[key] = sanitizeForFirestore(value)
      } else {
        result[key] = value
      }
    }
  }
  return result
}

// Audit logger attributing the real authenticated user
async function logAudit(
  action: string,
  entityName: string,
  entityId: string | number,
  details = '',
  explicitUsername?: string
) {
  try {
    const now = Date.now()
    const logId = `${now}-${Math.random().toString(36).slice(2, 6)}`
    const log: AuditLog = {
      id: now,
      action,
      entityName,
      entityId,
      username: explicitUsername || activeUsername || 'sistema',
      timestamp: new Date(now).toISOString(),
      details: details || '',
    }
    await setDoc(doc(db, 'audit_logs', logId), sanitizeForFirestore(log))
  } catch (err) {
    console.warn('[Audit Warning]: No se pudo registrar auditoría:', err instanceof Error ? err.message : err)
  }
}

const VALID_APPT_STATUSES: AppointmentStatus[] = [
  'PROGRAMADA',
  'CONFIRMADA',
  'CANCELADA',
  'ATENDIDA',
  'NO_ASISTIO',
]

function assertValidRange(startIso: string, endIso: string) {
  const s = new Date(startIso).getTime()
  const e = new Date(endIso).getTime()
  if (Number.isNaN(s) || Number.isNaN(e)) {
    throw new Error('Las fechas de inicio o fin de la cita no son válidas.')
  }
  if (e <= s) {
    throw new Error('La hora de fin debe ser posterior a la hora de inicio.')
  }
}

export const api = {
  // Server-verified authentication (no passwords or master keys in client bundle)
  getAuthBootstrapStatus: async (): Promise<{ needsSetup: boolean; envConfigured: boolean }> => {
    const res = await fetch('/api/v1/auth/status', { credentials: 'include' })
    if (!res.ok) {
      return { needsSetup: false, envConfigured: false }
    }
    return res.json()
  },

  setupInitialAdmin: async (payload: {
    username: string
    password: string
    fullName?: string
    email?: string
  }): Promise<User> => {
    const res = await fetch('/api/v1/auth/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || 'No se pudo configurar la cuenta administradora.')
    }
    setApiSession({ token: data.token || null, username: data.username })
    return {
      id: Number(data.id || data.userId),
      userId: Number(data.userId || data.id),
      username: data.username,
      fullName: data.fullName || data.username,
      role: data.role as UserRole,
      email: data.email,
      token: data.token,
    }
  },

  login: async (username: string, password: string): Promise<User> => {
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username: username.trim(), password: password.trim() }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || 'Credenciales inválidas. Verifique su usuario y contraseña.')
    }
    setApiSession({ token: data.token || null, username: data.username })
    return {
      id: Number(data.id || data.userId),
      userId: Number(data.userId || data.id),
      username: data.username,
      fullName: data.fullName || data.username,
      role: data.role as UserRole,
      email: data.email,
      token: data.token,
    }
  },

  getSession: async (): Promise<User | null> => {
    try {
      const res = await fetch('/api/v1/auth/me', {
        headers: getAuthHeaders(),
        credentials: 'include',
      })
      if (!res.ok) return null
      const data = await res.json()
      setApiSession({ token: data.token || activeToken, username: data.username })
      return {
        id: Number(data.id || data.userId),
        userId: Number(data.userId || data.id),
        username: data.username,
        fullName: data.fullName || data.username,
        role: data.role as UserRole,
        email: data.email,
        token: data.token || activeToken || undefined,
      }
    } catch {
      return null
    }
  },

  logout: async () => {
    try {
      await fetch('/api/v1/auth/logout', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
      })
    } catch {
      // ignore network errors on logout
    }
    setApiSession({ token: null, username: 'sistema' })
  },

  // Admin User Management (server-side hashed passwords)
  getUsers: async (): Promise<User[]> => {
    const res = await fetch('/api/v1/users', {
      headers: getAuthHeaders(),
      credentials: 'include',
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || 'No se pudieron obtener los usuarios.')
    }
    return data
  },

  createUser: async (payload: {
    username: string
    password: string
    fullName: string
    role: UserRole
    email?: string
  }): Promise<User> => {
    const res = await fetch('/api/v1/users', {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || 'No se pudo crear el usuario.')
    }
    return data
  },

  toggleUserStatus: async (id: number | string, active: boolean): Promise<User> => {
    const res = await fetch(`/api/v1/users/${encodeURIComponent(String(id))}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ active }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || 'No se pudo actualizar el estado del usuario.')
    }
    return data
  },

  updateUser: async (
    id: number | string,
    payload: {
      fullName?: string
      email?: string
      role?: UserRole
      password?: string
    }
  ): Promise<User> => {
    const res = await fetch(`/api/v1/users/${encodeURIComponent(String(id))}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || 'No se pudo actualizar el usuario.')
    }
    return data
  },

  // Patients via Firebase Firestore
  getPatients: async (queryStr?: string): Promise<Patient[]> => {
    try {
      const snap = await getDocs(query(collection(db, 'patients'), limit(250)))
      const list: Patient[] = []
      snap.forEach((d) => {
        const data = d.data()
        list.push({
          id: Number(d.id) || Number(data.id) || (d.id as any),
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          documentType: data.documentType || 'DNI',
          documentNumber: data.documentNumber || '',
          birthDate: data.birthDate || '2000-01-01',
          email: data.email,
          phone: data.phone,
          address: data.address,
          active: data.active !== false,
          odontogram: data.odontogram,
          odontogramDetails: data.odontogramDetails,
          createdAt: data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt || new Date().toISOString(),
        })
      })

      list.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime() ||
          Number(b.id) - Number(a.id)
      )

      if (queryStr) {
        const q = queryStr.toLowerCase().trim()
        return list.filter(
          (p) =>
            p.firstName.toLowerCase().includes(q) ||
            p.lastName.toLowerCase().includes(q) ||
            p.documentNumber.toLowerCase().includes(q)
        )
      }
      return list
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'patients')
    }
  },

  getPatient: async (id: number): Promise<Patient> => {
    const path = `patients/${id}`
    try {
      const snap = await getDoc(doc(db, 'patients', String(id)))
      if (!snap.exists()) {
        throw new Error('Paciente no encontrado')
      }
      const data = snap.data()
      return {
        id: Number(snap.id) || id,
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        documentType: data.documentType || 'DNI',
        documentNumber: data.documentNumber || '',
        birthDate: data.birthDate || '2000-01-01',
        email: data.email,
        phone: data.phone,
        address: data.address,
        active: data.active !== false,
        odontogram: data.odontogram,
        odontogramDetails: data.odontogramDetails,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'Paciente no encontrado') throw err
      handleFirestoreError(err, OperationType.GET, path)
    }
  },

  createPatient: async (data: Partial<Patient>): Promise<Patient> => {
    const cleanFirstName = String(data.firstName || '').trim()
    const cleanLastName = String(data.lastName || '').trim()
    const cleanDocNum = String(data.documentNumber || '').trim()
    const cleanDocType = data.documentType || 'DNI'

    if (!cleanFirstName || !cleanLastName) {
      throw new Error('Nombre y apellido son obligatorios.')
    }
    if (!cleanDocNum) {
      throw new Error('El número de documento es obligatorio.')
    }
    if (cleanDocType === 'DNI' && !/^\d{8}$/.test(cleanDocNum)) {
      throw new Error('El DNI debe tener exactamente 8 dígitos numéricos válidos.')
    }

    // Prevent duplicate document numbers
    try {
      const dupSnap = await getDocs(
        query(collection(db, 'patients'), where('documentNumber', '==', cleanDocNum), limit(5))
      )
      const duplicate = dupSnap.docs.find((d) => (d.data().documentType || 'DNI') === cleanDocType)
      if (duplicate) {
        const existingPat = duplicate.data()
        throw new Error(
          `Ya existe un paciente registrado con ${cleanDocType} ${cleanDocNum} (${existingPat.firstName || ''} ${existingPat.lastName || ''}).`.trim()
        )
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('Ya existe un paciente')) throw err
      handleFirestoreError(err, OperationType.LIST, 'patients')
    }

    const newId = Date.now()
    const nowIso = new Date(newId).toISOString()
    const newPatient: Patient = {
      id: newId,
      firstName: cleanFirstName,
      lastName: cleanLastName,
      documentType: cleanDocType,
      documentNumber: cleanDocNum,
      birthDate: data.birthDate || '2000-01-01',
      email: data.email ? String(data.email).trim() : undefined,
      phone: data.phone ? String(data.phone).trim() : undefined,
      address: data.address ? String(data.address).trim() : undefined,
      active: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    }

    try {
      await setDoc(doc(db, 'patients', String(newId)), sanitizeForFirestore(newPatient))
      await logAudit(
        'CREATE',
        'PATIENT',
        newId,
        `Paciente ${newPatient.firstName} ${newPatient.lastName} (${cleanDocType}: ${cleanDocNum}) registrado`
      )
      return newPatient
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `patients/${newId}`)
    }
  },

  deletePatient: async (id: number): Promise<void> => {
    const path = `patients/${id}`
    try {
      // Remove linked future appointments? Use logical safety check: block hard delete if clinical records exist?
      // Soft-cascade: mark active appointments canceled or keep audit trail clear
      await deleteDoc(doc(db, 'patients', String(id)))
      await logAudit('DELETE', 'PATIENT', id, `Paciente #${id} eliminado de la base de datos`)
      window.dispatchEvent(new CustomEvent('orthosmile:patient-deleted', { detail: { id } }))
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path)
    }
  },

  updatePatient: async (id: number, data: Partial<Patient>): Promise<Patient> => {
    const path = `patients/${id}`
    if (data.documentNumber !== undefined) {
      const cleanDocNum = String(data.documentNumber || '').trim()
      const cleanDocType = data.documentType || 'DNI'
      if (cleanDocType === 'DNI' && !/^\d{8}$/.test(cleanDocNum)) {
        throw new Error('El DNI debe tener exactamente 8 dígitos numéricos válidos.')
      }
      try {
        const dupSnap = await getDocs(
          query(collection(db, 'patients'), where('documentNumber', '==', cleanDocNum), limit(5))
        )
        const duplicate = dupSnap.docs.find(
          (d) => d.id !== String(id) && (d.data().documentType || 'DNI') === cleanDocType
        )
        if (duplicate) {
          throw new Error(`Ya existe otro paciente registrado con ${cleanDocType} ${cleanDocNum}.`)
        }
      } catch (err) {
        if (err instanceof Error && err.message.startsWith('Ya existe otro paciente')) throw err
        handleFirestoreError(err, OperationType.LIST, 'patients')
      }
    }

    try {
      const docRef = doc(db, 'patients', String(id))
      await setDoc(docRef, sanitizeForFirestore({ ...data, updatedAt: new Date().toISOString() }), {
        merge: true,
      })
      await logAudit('UPDATE', 'PATIENT', id, `Ficha de paciente #${id} actualizada`)
      const snap = await getDoc(docRef)
      if (!snap.exists()) {
        throw new Error('Paciente no encontrado después de actualizar.')
      }
      return { id, ...snap.data() } as Patient
    } catch (err) {
      if (err instanceof Error && err.message.includes('no encontrado')) throw err
      handleFirestoreError(err, OperationType.UPDATE, path)
    }
  },

  togglePatientStatus: async (id: number, active: boolean): Promise<Patient> => {
    return api.updatePatient(id, { active })
  },

  // Professionals via Firebase Firestore (zero fake fallback data)
  getProfessionals: async (): Promise<Professional[]> => {
    try {
      const snap = await getDocs(query(collection(db, 'professionals'), limit(100)))
      const list: Professional[] = []
      snap.forEach((d) => {
        const data = d.data()
        list.push({
          id: Number(d.id) || Number(data.id) || (d.id as any),
          userId: data.userId ? Number(data.userId) : undefined,
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          licenseNumber: data.licenseNumber || '',
          specialty: data.specialty || '',
          phone: data.phone,
          active: data.active !== false,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        })
      })
      return list
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'professionals')
    }
  },

  getProfessional: async (id: number): Promise<Professional> => {
    const list = await api.getProfessionals()
    const found = list.find((p) => Number(p.id) === Number(id))
    if (found) return found
    throw new Error('Profesional no encontrado')
  },

  createProfessional: async (data: Partial<Professional>): Promise<Professional> => {
    const firstName = String(data.firstName || '').trim()
    const lastName = String(data.lastName || '').trim()
    const licenseNumber = String(data.licenseNumber || '').trim()
    const specialty = String(data.specialty || '').trim()
    if (!firstName || !lastName || !licenseNumber || !specialty) {
      throw new Error('Nombre, apellido, colegiatura COP y especialidad son obligatorios.')
    }

    const newId = Date.now()
    const nowIso = new Date(newId).toISOString()
    const newProf: Professional = {
      id: newId,
      userId: data.userId ? Number(data.userId) : undefined,
      firstName,
      lastName,
      licenseNumber,
      specialty,
      phone: data.phone ? String(data.phone).trim() : undefined,
      active: data.active !== false,
      createdAt: nowIso,
      updatedAt: nowIso,
    }
    try {
      await setDoc(doc(db, 'professionals', String(newId)), sanitizeForFirestore(newProf))
      await logAudit('CREATE', 'PROFESSIONAL', newId, `Profesional ${firstName} ${lastName} (${licenseNumber}) registrado`)
      return newProf
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `professionals/${newId}`)
    }
  },

  updateProfessional: async (id: number, data: Partial<Professional>): Promise<Professional> => {
    const path = `professionals/${id}`
    try {
      const docRef = doc(db, 'professionals', String(id))
      await setDoc(docRef, sanitizeForFirestore({ ...data, updatedAt: new Date().toISOString() }), {
        merge: true,
      })
      await logAudit('UPDATE', 'PROFESSIONAL', id, `Profesional #${id} actualizado`)
      const snap = await getDoc(docRef)
      if (!snap.exists()) {
        throw new Error('Profesional no encontrado.')
      }
      return { id, ...snap.data() } as Professional
    } catch (err) {
      if (err instanceof Error && err.message.includes('no encontrado')) throw err
      handleFirestoreError(err, OperationType.UPDATE, path)
    }
  },

  toggleProfessionalStatus: async (id: number, active: boolean): Promise<Professional> => {
    return api.updateProfessional(id, { active })
  },

  // Appointments via Firebase Firestore
  getAppointments: async (params?: {
    start?: string
    end?: string
    professionalId?: number
  }): Promise<Appointment[]> => {
    try {
      const snap = await getDocs(query(collection(db, 'appointments'), limit(500)))
      let list: Appointment[] = []
      snap.forEach((d) => {
        const data = d.data()
        list.push({
          id: Number(d.id) || Number(data.id) || (d.id as any),
          patientId: Number(data.patientId) || (data.patientId as any),
          professionalId: Number(data.professionalId) || (data.professionalId as any),
          scheduledStart: data.scheduledStart,
          scheduledEnd: data.scheduledEnd,
          status: data.status,
          reason: data.reason,
          notes: data.notes,
          isPaid: Boolean(data.isPaid),
          paidAmount: data.paidAmount !== undefined ? Number(data.paidAmount) : undefined,
          paymentId: data.paymentId ? Number(data.paymentId) : undefined,
          paymentMethod: data.paymentMethod,
          paymentReference: data.paymentReference,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        })
      })

      list.sort(
        (a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime()
      )

      if (params?.professionalId) {
        list = list.filter((a) => String(a.professionalId) === String(params.professionalId))
      }
      if (params?.start) {
        const startTs = new Date(params.start).getTime()
        if (!Number.isNaN(startTs)) {
          list = list.filter((a) => new Date(a.scheduledStart).getTime() >= startTs)
        }
      }
      if (params?.end) {
        const endTs = new Date(params.end).getTime()
        if (!Number.isNaN(endTs)) {
          list = list.filter((a) => new Date(a.scheduledStart).getTime() <= endTs)
        }
      }
      return list
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'appointments')
    }
  },

  createAppointment: async (data: Partial<Appointment>): Promise<Appointment> => {
    const patientId = Number(data.patientId)
    const professionalId = Number(data.professionalId)
    if (!patientId || !professionalId || !data.scheduledStart) {
      throw new Error('Paciente, profesional y fecha de inicio son obligatorios.')
    }
    const scheduledStart = new Date(data.scheduledStart).toISOString()
    const scheduledEnd = data.scheduledEnd
      ? new Date(data.scheduledEnd).toISOString()
      : new Date(new Date(scheduledStart).getTime() + 45 * 60000).toISOString()

    assertValidRange(scheduledStart, scheduledEnd)

    // Detect overlapping time slots for the same professional
    try {
      const existingSnap = await getDocs(
        query(
          collection(db, 'appointments'),
          where('professionalId', '==', professionalId),
          limit(200)
        )
      )
      const newStart = new Date(scheduledStart).getTime()
      const newEnd = new Date(scheduledEnd).getTime()
      const conflict = existingSnap.docs.find((d) => {
        const a = d.data()
        if (a.status === 'CANCELADA' || a.status === 'NO_ASISTIO') return false
        const aStart = new Date(a.scheduledStart).getTime()
        const aEnd = new Date(a.scheduledEnd || a.scheduledStart).getTime()
        return newStart < aEnd && newEnd > aStart
      })
      if (conflict) {
        const c = conflict.data()
        const startLabel = new Date(c.scheduledStart).toLocaleString('es-PE', {
          dateStyle: 'short',
          timeStyle: 'short',
        })
        throw new Error(
          `Conflicto de horario: el especialista ya tiene una cita registrada el ${startLabel}.`
        )
      }
    } catch (err) {
      if (err instanceof Error && err.message.startsWith('Conflicto de horario')) throw err
      handleFirestoreError(err, OperationType.LIST, 'appointments')
    }

    const newId = Date.now()
    const nowIso = new Date(newId).toISOString()
    const status: AppointmentStatus =
      data.status && VALID_APPT_STATUSES.includes(data.status) ? data.status : 'PROGRAMADA'

    const newAppt: Appointment = {
      id: newId,
      patientId,
      professionalId,
      scheduledStart,
      scheduledEnd,
      status,
      reason: String(data.reason || 'Consulta Odontológica').trim(),
      notes: String(data.notes || '').trim(),
      isPaid: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    }

    try {
      await setDoc(doc(db, 'appointments', String(newId)), sanitizeForFirestore(newAppt))
      await logAudit('CREATE', 'APPOINTMENT', newId, `Cita #${newId} agendada`)
      return newAppt
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `appointments/${newId}`)
    }
  },

  deleteAppointment: async (id: number): Promise<void> => {
    const path = `appointments/${id}`
    try {
      await deleteDoc(doc(db, 'appointments', String(id)))
      await logAudit('DELETE', 'APPOINTMENT', id, `Cita #${id} eliminada`)
      window.dispatchEvent(new CustomEvent('orthosmile:appointment-deleted', { detail: { id } }))
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path)
    }
  },

  updateAppointment: async (id: number, data: Partial<Appointment>): Promise<Appointment> => {
    const path = `appointments/${id}`
    try {
      const docRef = doc(db, 'appointments', String(id))
      await setDoc(docRef, sanitizeForFirestore({ ...data, updatedAt: new Date().toISOString() }), {
        merge: true,
      })
      await logAudit('UPDATE', 'APPOINTMENT', id, `Cita #${id} actualizada`)
      const snap = await getDoc(docRef)
      if (!snap.exists()) {
        throw new Error('Cita no encontrada.')
      }
      return { id, ...snap.data() } as Appointment
    } catch (err) {
      if (err instanceof Error && err.message.includes('no encontrada')) throw err
      handleFirestoreError(err, OperationType.UPDATE, path)
    }
  },

  updateAppointmentStatus: async (
    id: number,
    status: AppointmentStatus,
    notes?: string
  ): Promise<Appointment> => {
    if (!VALID_APPT_STATUSES.includes(status)) {
      throw new Error(`Estado de cita inválido: ${status}`)
    }
    const path = `appointments/${id}`
    try {
      const docRef = doc(db, 'appointments', String(id))
      const updateData: Record<string, any> = {
        status,
        updatedAt: new Date().toISOString(),
      }
      if (notes !== undefined) updateData.notes = notes
      await updateDoc(docRef, sanitizeForFirestore(updateData))
      await logAudit('STATUS_CHANGE', 'APPOINTMENT', id, `Estado de cita cambiado a ${status}`)
      const snap = await getDoc(docRef)
      if (!snap.exists()) {
        throw new Error('Cita no encontrada.')
      }
      return { id, ...snap.data() } as Appointment
    } catch (err) {
      if (err instanceof Error && err.message.includes('no encontrada')) throw err
      handleFirestoreError(err, OperationType.UPDATE, path)
    }
  },

  // Clinical Records via Firebase Firestore
  getClinicalRecords: async (params?: {
    patientId?: number
    appointmentId?: number
  }): Promise<ClinicalRecord[]> => {
    try {
      const snap = await getDocs(query(collection(db, 'clinical_records'), limit(300)))
      let list: ClinicalRecord[] = []
      snap.forEach((d) => {
        const data = d.data()
        list.push({
          id: Number(d.id) || Number(data.id) || (d.id as any),
          appointmentId: Number(data.appointmentId),
          patientId: Number(data.patientId),
          professionalId: Number(data.professionalId),
          attentionDate: data.attentionDate,
          chiefComplaint: data.chiefComplaint || '',
          diagnosis: data.diagnosis,
          treatmentPlan: data.treatmentPlan,
          clinicalNotes: data.clinicalNotes || '',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        })
      })
      list.sort(
        (a, b) => new Date(b.attentionDate || 0).getTime() - new Date(a.attentionDate || 0).getTime()
      )
      if (params?.patientId) {
        list = list.filter((r) => r.patientId === Number(params.patientId))
      }
      if (params?.appointmentId) {
        list = list.filter((r) => r.appointmentId === Number(params.appointmentId))
      }
      return list
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'clinical_records')
    }
  },

  getClinicalRecordsByPatient: async (patientId: number): Promise<ClinicalRecord[]> => {
    return api.getClinicalRecords({ patientId })
  },

  createClinicalRecord: async (data: Partial<ClinicalRecord>): Promise<ClinicalRecord> => {
    const patientId = Number(data.patientId)
    const professionalId = Number(data.professionalId)
    if (!patientId || !professionalId || !String(data.chiefComplaint || '').trim()) {
      throw new Error('Paciente, profesional y motivo principal son obligatorios.')
    }
    const newId = Date.now()
    const nowIso = new Date(newId).toISOString()
    const newRecord: ClinicalRecord = {
      id: newId,
      appointmentId: Number(data.appointmentId) || 0,
      patientId,
      professionalId,
      attentionDate: data.attentionDate || nowIso,
      chiefComplaint: String(data.chiefComplaint || '').trim(),
      diagnosis: String(data.diagnosis || '').trim(),
      treatmentPlan: String(data.treatmentPlan || '').trim(),
      clinicalNotes: String(data.clinicalNotes || '').trim(),
      createdAt: nowIso,
      updatedAt: nowIso,
    }
    try {
      await setDoc(doc(db, 'clinical_records', String(newId)), sanitizeForFirestore(newRecord))
      if (newRecord.appointmentId > 0) {
        await api.updateAppointmentStatus(newRecord.appointmentId, 'ATENDIDA')
      }
      await logAudit('CREATE', 'CLINICAL_RECORD', newId, `Historia clínica registrada para paciente #${patientId}`)
      return newRecord
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `clinical_records/${newId}`)
    }
  },

  // Payments via Firebase Firestore
  getPayments: async (params?: {
    patientId?: number
    status?: PaymentStatus
  }): Promise<Payment[]> => {
    try {
      const snap = await getDocs(query(collection(db, 'payments'), limit(300)))
      let list: Payment[] = []
      snap.forEach((d) => {
        const data = d.data()
        list.push({
          id: Number(d.id) || Number(data.id) || (d.id as any),
          clinicalRecordId: data.clinicalRecordId ? Number(data.clinicalRecordId) : undefined,
          patientId: data.patientId ? Number(data.patientId) : undefined,
          appointmentId: data.appointmentId ? Number(data.appointmentId) : undefined,
          amount: Number(data.amount),
          currency: data.currency || 'PEN',
          paymentMethod: data.paymentMethod || 'EFECTIVO',
          status: data.status || 'PAGADO',
          reference: data.reference,
          notes: data.notes,
          paidAt: data.paidAt,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        })
      })
      list.sort(
        (a, b) => new Date(b.paidAt || 0).getTime() - new Date(a.paidAt || 0).getTime()
      )
      if (params?.patientId) {
        list = list.filter((p) => p.patientId === Number(params.patientId))
      }
      if (params?.status) {
        list = list.filter((p) => p.status === params.status)
      }
      return list
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'payments')
    }
  },

  createPayment: async (data: Partial<Payment>): Promise<Payment> => {
    const amount = Number(data.amount)
    if (Number.isNaN(amount) || amount <= 0) {
      throw new Error('El monto del pago debe ser mayor a S/ 0.00.')
    }
    const newId = Date.now()
    const nowIso = new Date(newId).toISOString()
    const newPayment: Payment = {
      id: newId,
      clinicalRecordId: data.clinicalRecordId ? Number(data.clinicalRecordId) : undefined,
      patientId: data.patientId ? Number(data.patientId) : undefined,
      appointmentId: data.appointmentId ? Number(data.appointmentId) : undefined,
      amount,
      currency: data.currency || 'PEN',
      paymentMethod: data.paymentMethod || 'EFECTIVO',
      status: data.status || 'PAGADO',
      reference: String(data.reference || '').trim(),
      notes: String(data.notes || '').trim(),
      paidAt: data.paidAt || nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
    }
    try {
      await setDoc(doc(db, 'payments', String(newId)), sanitizeForFirestore(newPayment))

      if (newPayment.appointmentId) {
        const apptDocRef = doc(db, 'appointments', String(newPayment.appointmentId))
        await updateDoc(
          apptDocRef,
          sanitizeForFirestore({
            isPaid: newPayment.status === 'PAGADO' || newPayment.status === 'COMPLETADO',
            paidAmount: amount,
            paymentId: newId,
            paymentMethod: newPayment.paymentMethod,
            paymentReference: newPayment.reference || '',
            updatedAt: nowIso,
          })
        )
      }

      await logAudit(
        'CREATE',
        'PAYMENT',
        newId,
        `Pago registrado por ${newPayment.currency} ${amount.toFixed(2)} (${newPayment.paymentMethod})`
      )
      window.dispatchEvent(new CustomEvent('orthosmile:payment-registered', { detail: newPayment }))
      return newPayment
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `payments/${newId}`)
    }
  },

  // Audit Logs via Firebase Firestore
  getAuditLogs: async (): Promise<AuditLog[]> => {
    try {
      const snap = await getDocs(query(collection(db, 'audit_logs'), limit(200)))
      const list: AuditLog[] = []
      snap.forEach((d) => {
        const data = d.data()
        list.push({
          id: Number(d.id) || Number(data.id) || (d.id as any),
          action: data.action,
          entityName: data.entityName,
          entityId: data.entityId,
          username: data.username,
          timestamp: data.timestamp,
          details: data.details,
        })
      })
      return list.sort(
        (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
      )
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'audit_logs')
    }
  },
}
