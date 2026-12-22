import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import path from 'path'
import fs from 'fs'
import { db } from '../lib/firebase.js'
import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
} from 'firebase/firestore'
import {
  checkLoginRateLimit,
  recordLoginFailure,
  recordLoginSuccess,
  hashPassword,
  verifyPassword,
  generateSignedToken,
  verifySignedToken,
  sanitizeString,
  SignedTokenPayload,
} from '../utils/security.js'
import type { UserRole, AppointmentStatus } from '../types/index.js'

declare global {
  namespace Express {
    interface Request {
      authUser?: SignedTokenPayload
      authViaCookie?: boolean
    }
  }
}

const SESSION_COOKIE_NAME = 'osm_session'
const VALID_ROLES: UserRole[] = ['ADMINISTRADOR', 'ODONTOLOGO', 'RECEPCIONISTA', 'CAJA']
const VALID_APPT_STATUSES: AppointmentStatus[] = [
  'PROGRAMADA',
  'CONFIRMADA',
  'CANCELADA',
  'ATENDIDA',
  'NO_ASISTIO',
]

function normalizeRole(raw: unknown): UserRole {
  if (typeof raw !== 'string') return 'RECEPCIONISTA'
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase()
  if (VALID_ROLES.includes(cleaned as UserRole)) return cleaned as UserRole
  if (['ADMIN', 'ADMINISTRADOR', 'DIRECTOR', 'GERENTE', 'SUPERADMIN'].includes(cleaned)) {
    return 'ADMINISTRADOR'
  }
  if (['ODONTOLOGO', 'DOCTOR', 'DR', 'DENTISTA', 'ORTODONCISTA', 'ESPECIALISTA'].includes(cleaned)) {
    return 'ODONTOLOGO'
  }
  if (['CAJA', 'CAJERO', 'CAJERA', 'TESORERIA', 'PAGOS', 'FACTURACION'].includes(cleaned)) {
    return 'CAJA'
  }
  return 'RECEPCIONISTA'
}

function sanitizeForFirestore<T extends Record<string, any>>(obj: T): Record<string, any> {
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

function parseCookies(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {}
  if (!cookieHeader) return cookies
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=')
    if (idx === -1) return
    const key = part.slice(0, idx).trim()
    const val = decodeURIComponent(part.slice(idx + 1).trim())
    cookies[key] = val
  })
  return cookies
}

function setSessionCookie(res: Response, token: string) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  })
}

function clearSessionCookie(res: Response) {
  res.cookie(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 0,
    path: '/',
  })
}

async function addAudit(
  action: string,
  entityName: string,
  entityId: string | number,
  username: string,
  details = ''
) {
  try {
    const now = Date.now()
    const logId = `${now}-${Math.random().toString(36).slice(2, 6)}`
    await setDoc(
      doc(db, 'audit_logs', logId),
      sanitizeForFirestore({
        id: now,
        action,
        entityName,
        entityId,
        username: username || 'sistema',
        timestamp: new Date(now).toISOString(),
        details: sanitizeString(details, 500),
      })
    )
  } catch (err) {
    console.warn('[Audit Write Warning]:', err instanceof Error ? err.message : err)
  }
}

async function hasAnyAdminUser(): Promise<boolean> {
  const snap = await getDocs(
    query(collection(db, 'users'), where('role', '==', 'ADMINISTRADOR'), limit(5))
  )
  return snap.docs.some((d) => d.data().active !== false)
}

function stripSensitiveUserFields(id: string | number, data: Record<string, any>) {
  return {
    id: Number(id) || Number(data.id) || id,
    userId: Number(id) || Number(data.id) || id,
    username: data.username,
    fullName: data.fullName || data.username,
    role: normalizeRole(data.role),
    email: data.email || '',
    active: data.active !== false,
    createdAt: data.createdAt,
  }
}

function isOriginAllowed(req: Request, origin?: string): boolean {
  if (!origin) return true
  try {
    const parsed = new URL(origin)
    const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || ''
    const cleanHost = host.split(',')[0].trim()
    if (cleanHost && parsed.host === cleanHost) return true
    if (req.hostname && parsed.hostname === req.hostname) return true
    if (process.env.APP_URL) {
      try {
        if (parsed.origin === new URL(process.env.APP_URL).origin) return true
      } catch {
        // ignore invalid APP_URL
      }
    }
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return true
    return false
  } catch {
    return false
  }
}

// Express Auth Middlewares
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  let token: string | undefined
  let viaCookie = false

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim()
  } else {
    const cookies = parseCookies(req.headers.cookie)
    if (cookies[SESSION_COOKIE_NAME]) {
      token = cookies[SESSION_COOKIE_NAME]
      viaCookie = true
    }
  }

  const verified = verifySignedToken(token)
  if (!verified) {
    return res.status(401).json({ message: 'No autorizado. Inicie sesión nuevamente.' })
  }

  // CSRF defense for cookie-authenticated state-changing endpoints
  if (viaCookie && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin as string | undefined
    const xRequestedWith = req.headers['x-requested-with']
    if (origin && !isOriginAllowed(req, origin) && !xRequestedWith) {
      return res.status(403).json({ message: 'Origen de solicitud no permitido.' })
    }
  }

  req.authUser = verified
  req.authViaCookie = viaCookie
  return next()
}

function requireRole(allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.authUser || !allowedRoles.includes(req.authUser.role)) {
      return res.status(403).json({ message: 'No tienes permisos para realizar esta acción.' })
    }
    return next()
  }
}

export const app = express()
app.set('trust proxy', 1)

// Security Headers Middleware
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'geolocation=(), camera=(), microphone=()')
  next()
})

// Restricted CORS (same-host / localhost reflection, never wildcard on authenticated routes)
app.use(
  cors((req, callback) => {
    const origin = req.headers.origin as string | undefined
    if (!origin || isOriginAllowed(req as Request, origin)) {
      callback(null, { origin: origin || false, credentials: true })
    } else {
      callback(null, { origin: false, credentials: false })
    }
  })
)

app.use(express.json({ limit: '1mb' }))

export const apiRouter = express.Router()

// Disable HTTP caching for API responses
apiRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0')
  res.setHeader('Pragma', 'no-cache')
  res.setHeader('Expires', '0')
  next()
})

// 0. Health check (public)
apiRouter.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    database: 'firebase-firestore',
    timestamp: new Date().toISOString(),
  })
})

// 1. Auth Endpoints
apiRouter.get('/auth/status', async (_req: Request, res: Response) => {
  const envConfigured = Boolean(process.env.ADMIN_INITIAL_PASSWORD?.trim())
  if (envConfigured) {
    return res.json({ needsSetup: false, envConfigured: true })
  }
  try {
    const adminExists = await hasAnyAdminUser()
    return res.json({ needsSetup: !adminExists, envConfigured: false })
  } catch (err) {
    console.warn('[Auth Status Warning]:', err instanceof Error ? err.message : err)
    return res.json({ needsSetup: false, envConfigured: false })
  }
})

// One-time initial admin claim (locks automatically once an admin exists or ADMIN_INITIAL_PASSWORD is set)
apiRouter.post('/auth/setup', async (req: Request, res: Response) => {
  if (process.env.ADMIN_INITIAL_PASSWORD?.trim()) {
    return res.status(403).json({
      message: 'La configuración inicial está deshabilitada porque existe una clave configurada en el entorno.',
    })
  }
  try {
    const adminExists = await hasAnyAdminUser()
    if (adminExists) {
      return res.status(403).json({
        message: 'La cuenta administradora ya fue configurada. Inicie sesión normalmente.',
      })
    }

    const body = req.body || {}
    const username = sanitizeString(body.username || 'admin', 50).toLowerCase()
    const password = typeof body.password === 'string' ? body.password.trim() : ''
    const fullName = sanitizeString(body.fullName || 'Administrador General', 100)
    const email = sanitizeString(body.email || '', 120)

    if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
      return res.status(400).json({ message: 'Usuario inválido (mín. 3 caracteres alfanuméricos).' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres.' })
    }

    const { hash, salt } = hashPassword(password)
    const newId = Date.now()
    const nowIso = new Date(newId).toISOString()

    await setDoc(doc(db, 'users', String(newId)), {
      id: newId,
      username,
      fullName,
      role: 'ADMINISTRADOR' as UserRole,
      email,
      active: true,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: nowIso,
      updatedAt: nowIso,
    })

    const token = generateSignedToken({
      sub: newId,
      username,
      role: 'ADMINISTRADOR',
      fullName,
      email,
    })
    setSessionCookie(res, token)
    await addAudit('SETUP', 'USER', newId, username, 'Cuenta administradora inicial configurada')

    return res.status(201).json({
      id: newId,
      userId: newId,
      username,
      fullName,
      role: 'ADMINISTRADOR',
      email,
      token,
    })
  } catch (err: any) {
    console.error('[Auth Setup Error]:', err)
    return res.status(500).json({ message: err?.message || 'Error al configurar el administrador.' })
  }
})

apiRouter.post('/auth/login', async (req: Request, res: Response) => {
  const { username, password } = req.body || {}
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || '127.0.0.1'
  const cleanUser = sanitizeString(username || '', 50).toLowerCase()
  const cleanPass = typeof password === 'string' ? password.trim() : ''
  const rateLimitKey = `${clientIp}_${cleanUser}`

  const rateCheck = checkLoginRateLimit(rateLimitKey)
  if (!rateCheck.allowed) {
    return res.status(429).json({
      message: `Demasiados intentos fallidos. Intente nuevamente en ${rateCheck.retryAfterSeconds} segundos.`,
    })
  }

  if (!cleanUser || !cleanPass) {
    return res.status(400).json({ message: 'Ingrese su usuario y contraseña.' })
  }

  // Optional environment-configured admin override (no literal hardcoded secrets)
  const envAdminPass = process.env.ADMIN_INITIAL_PASSWORD?.trim()
  if (envAdminPass && (cleanUser === 'admin' || cleanUser === 'administrador')) {
    const { hash: envHash, salt: envSalt } = hashPassword(envAdminPass)
    if (verifyPassword(cleanPass, envHash, envSalt)) {
      recordLoginSuccess(rateLimitKey)
      const token = generateSignedToken({
        sub: 1,
        username: 'admin',
        role: 'ADMINISTRADOR',
        fullName: 'Administrador General',
      })
      setSessionCookie(res, token)
      await addAudit('LOGIN', 'USER', 1, 'admin', 'Inicio de sesión exitoso (Admin ENV)')
      return res.json({
        id: 1,
        userId: 1,
        username: 'admin',
        fullName: 'Administrador General',
        role: 'ADMINISTRADOR',
        token,
      })
    }
  }

  // Firestore users lookup (by username or email) with scrypt password verification
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)))
    const matchedDoc = snap.docs.find((d) => {
      const u = d.data()
      const uname = String(u.username || '').trim().toLowerCase()
      const uemail = String(u.email || '').trim().toLowerCase()
      return uname === cleanUser || (uemail.length > 0 && uemail === cleanUser)
    })

    if (!matchedDoc) {
      recordLoginFailure(rateLimitKey)
      return res.status(401).json({
        message: 'Usuario o contraseña incorrectos. Si olvidó su clave, solicite restablecimiento al administrador.',
      })
    }

    const u = matchedDoc.data()
    if (u.active === false) {
      return res.status(403).json({ message: 'Esta cuenta se encuentra desactivada.' })
    }

    let valid = false
    if (u.passwordHash && u.passwordSalt) {
      valid = verifyPassword(cleanPass, String(u.passwordHash), String(u.passwordSalt))
    } else if (typeof u.password === 'string' && u.password.length > 0 && u.password === cleanPass) {
      // Seamless one-time migration from legacy plaintext field to scrypt hash
      valid = true
      try {
        const migrated = hashPassword(cleanPass)
        await setDoc(
          doc(db, 'users', matchedDoc.id),
          sanitizeForFirestore({
            ...u,
            password: '',
            passwordHash: migrated.hash,
            passwordSalt: migrated.salt,
            updatedAt: new Date().toISOString(),
          }),
          { merge: true }
        )
      } catch (migErr) {
        console.warn('[Password Migration Warning]:', migErr instanceof Error ? migErr.message : migErr)
      }
    }

    if (!valid) {
      recordLoginFailure(rateLimitKey)
      return res.status(401).json({
        message: 'Usuario o contraseña incorrectos. Si olvidó su clave, solicite restablecimiento al administrador.',
      })
    }

    recordLoginSuccess(rateLimitKey)
    const userId = Number(matchedDoc.id) || Number(u.id) || Date.now()
    const role: UserRole = normalizeRole(u.role)
    const token = generateSignedToken({
      sub: userId,
      username: u.username,
      role,
      fullName: u.fullName || u.username,
      email: u.email || '',
    })
    setSessionCookie(res, token)
    await addAudit('LOGIN', 'USER', userId, u.username, 'Inicio de sesión exitoso')

    return res.json({
      id: userId,
      userId,
      username: u.username,
      fullName: u.fullName || u.username,
      role,
      email: u.email || '',
      token,
    })
  } catch (err: any) {
    console.error('[Auth Login Error]:', err)
    return res.status(500).json({ message: 'Error interno al verificar credenciales.' })
  }
})

apiRouter.get('/auth/me', requireAuth, (req: Request, res: Response) => {
  const u = req.authUser!
  return res.json({
    id: u.sub,
    userId: u.sub,
    username: u.username,
    fullName: u.fullName || u.username,
    role: u.role,
    email: u.email || '',
  })
})

apiRouter.post('/auth/logout', (_req: Request, res: Response) => {
  clearSessionCookie(res)
  return res.json({ message: 'Sesión cerrada correctamente.' })
})

// 2. Users Management (Admin only)
apiRouter.get('/users', requireAuth, requireRole(['ADMINISTRADOR']), async (_req: Request, res: Response) => {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)))
    const list = snap.docs.map((d) => stripSensitiveUserFields(d.id, d.data()))
    return res.json(list)
  } catch (err: any) {
    return res.status(500).json({ message: err?.message || 'Error al obtener usuarios.' })
  }
})

apiRouter.post('/users', requireAuth, requireRole(['ADMINISTRADOR']), async (req: Request, res: Response) => {
  const body = req.body || {}
  const username = sanitizeString(body.username || '', 50).toLowerCase()
  const fullName = sanitizeString(body.fullName || username, 100)
  const email = sanitizeString(body.email || '', 120)
  const role: UserRole = normalizeRole(body.role)
  const password = typeof body.password === 'string' ? body.password.trim() : ''

  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    return res.status(400).json({ message: 'El usuario debe tener al menos 3 caracteres válidos.' })
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres.' })
  }

  try {
    const existingSnap = await getDocs(query(collection(db, 'users'), limit(100)))
    if (existingSnap.docs.some((d) => String(d.data().username || '').toLowerCase() === username)) {
      return res.status(409).json({ message: `El usuario "${username}" ya existe.` })
    }

    const { hash, salt } = hashPassword(password)
    const newId = Date.now()
    const nowIso = new Date(newId).toISOString()
    const newUser = {
      id: newId,
      username,
      fullName,
      role,
      email,
      active: true,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: nowIso,
      updatedAt: nowIso,
    }
    await setDoc(doc(db, 'users', String(newId)), newUser)
    await addAudit('CREATE', 'USER', newId, req.authUser!.username, `Usuario ${username} (${role}) creado`)
    return res.status(201).json(stripSensitiveUserFields(newId, newUser))
  } catch (err: any) {
    return res.status(500).json({ message: err?.message || 'Error al crear usuario.' })
  }
})

apiRouter.patch(
  '/users/:id/status',
  requireAuth,
  requireRole(['ADMINISTRADOR']),
  async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 64)
    const active = Boolean(req.body?.active)
    try {
      const ref = doc(db, 'users', id)
      const snap = await getDoc(ref)
      if (!snap.exists()) {
        return res.status(404).json({ message: 'Usuario no encontrado.' })
      }
      await updateDoc(ref, { active, updatedAt: new Date().toISOString() })
      await addAudit(
        'STATUS_CHANGE',
        'USER',
        id,
        req.authUser!.username,
        `Usuario ${snap.data().username} ${active ? 'activado' : 'desactivado'}`
      )
      return res.json(stripSensitiveUserFields(id, { ...snap.data(), active }))
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al actualizar usuario.' })
    }
  }
)

apiRouter.patch(
  '/users/:id',
  requireAuth,
  requireRole(['ADMINISTRADOR']),
  async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 64)
    const body = req.body || {}
    try {
      const ref = doc(db, 'users', id)
      const snap = await getDoc(ref)
      if (!snap.exists()) {
        return res.status(404).json({ message: 'Usuario no encontrado.' })
      }
      const current = snap.data()
      const updates: Record<string, any> = {
        updatedAt: new Date().toISOString(),
      }
      if (body.fullName !== undefined) {
        updates.fullName = sanitizeString(body.fullName, 100) || current.fullName || current.username
      }
      if (body.email !== undefined) {
        updates.email = sanitizeString(body.email, 120)
      }
      if (body.role !== undefined) {
        const nextRole = normalizeRole(body.role)
        if (current.username === req.authUser!.username && nextRole !== 'ADMINISTRADOR') {
          return res.status(400).json({
            message: 'No puedes quitarte tu propio rol de ADMINISTRADOR.',
          })
        }
        updates.role = nextRole
      }
      if (typeof body.password === 'string' && body.password.trim().length > 0) {
        const nextPass = body.password.trim()
        if (nextPass.length < 6) {
          return res.status(400).json({ message: 'La nueva contraseña debe tener al menos 6 caracteres.' })
        }
        const { hash, salt } = hashPassword(nextPass)
        updates.passwordHash = hash
        updates.passwordSalt = salt
        updates.password = ''
      }

      await setDoc(ref, sanitizeForFirestore(updates), { merge: true })
      await addAudit(
        'UPDATE',
        'USER',
        id,
        req.authUser!.username,
        `Usuario ${current.username} actualizado${updates.passwordHash ? ' (clave restablecida)' : ''}${updates.role ? ` (rol: ${updates.role})` : ''}`
      )
      const updated = await getDoc(ref)
      return res.json(stripSensitiveUserFields(id, updated.data() || {}))
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al actualizar el usuario.' })
    }
  }
)

// 3. Professionals Endpoints (Firestore only)
apiRouter.get('/professionals', requireAuth, async (_req: Request, res: Response) => {
  try {
    const snap = await getDocs(query(collection(db, 'professionals'), limit(100)))
    const list = snap.docs.map((d) => ({ id: Number(d.id) || d.id, ...d.data() }))
    return res.json(list)
  } catch (err: any) {
    return res.status(500).json({ message: err?.message || 'Error al obtener profesionales.' })
  }
})

apiRouter.post('/professionals', requireAuth, requireRole(['ADMINISTRADOR']), async (req: Request, res: Response) => {
  const body = req.body || {}
  const firstName = sanitizeString(body.firstName, 60)
  const lastName = sanitizeString(body.lastName, 60)
  const specialty = sanitizeString(body.specialty, 100)
  const licenseNumber = sanitizeString(body.licenseNumber || '', 40)
  const phone = sanitizeString(body.phone || '', 30)

  if (!firstName || !lastName || !specialty || !licenseNumber) {
    return res.status(400).json({ message: 'Nombre, apellido, especialidad y colegiatura COP son obligatorios.' })
  }

  const newId = Date.now()
  const nowIso = new Date(newId).toISOString()
  const newProf = sanitizeForFirestore({
    id: newId,
    userId: body.userId ? Number(body.userId) : undefined,
    firstName,
    lastName,
    licenseNumber,
    specialty,
    phone,
    active: body.active !== false,
    createdAt: nowIso,
    updatedAt: nowIso,
  })
  try {
    await setDoc(doc(db, 'professionals', String(newId)), newProf)
    await addAudit('CREATE', 'PROFESSIONAL', newId, req.authUser!.username, `Profesional ${firstName} ${lastName} creado`)
    return res.status(201).json(newProf)
  } catch (err: any) {
    return res.status(500).json({ message: err?.message || 'Error al guardar profesional.' })
  }
})

// 4. Patients Endpoints (Firestore only)
apiRouter.get(
  '/patients',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']),
  async (req: Request, res: Response) => {
    const q = req.query.q ? String(req.query.q).toLowerCase().trim() : ''
    try {
      const snap = await getDocs(query(collection(db, 'patients'), limit(250)))
      let list: any[] = snap.docs.map((d) => ({
        id: Number(d.id) || Number(d.data().id) || d.id,
        ...d.data(),
      }))
      list.sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime() ||
          Number(b.id) - Number(a.id)
      )
      if (q) {
        list = list.filter(
          (p) =>
            String(p.firstName || '').toLowerCase().includes(q) ||
            String(p.lastName || '').toLowerCase().includes(q) ||
            String(p.documentNumber || '').toLowerCase().includes(q)
        )
      }
      return res.json(list)
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al consultar pacientes.' })
    }
  }
)

apiRouter.post(
  '/patients',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']),
  async (req: Request, res: Response) => {
    const body = req.body || {}
    const firstName = sanitizeString(body.firstName, 60)
    const lastName = sanitizeString(body.lastName, 60)
    const documentType = sanitizeString(body.documentType || 'DNI', 20)
    const documentNumber = sanitizeString(body.documentNumber, 30)

    if (!firstName || !lastName || !documentNumber) {
      return res.status(400).json({ message: 'Nombre, apellido y número de documento son obligatorios.' })
    }
    if (documentType === 'DNI' && !/^\d{8}$/.test(documentNumber)) {
      return res.status(400).json({ message: 'El DNI debe tener exactamente 8 dígitos numéricos.' })
    }

    try {
      const dupSnap = await getDocs(
        query(collection(db, 'patients'), where('documentNumber', '==', documentNumber), limit(5))
      )
      if (dupSnap.docs.some((d) => (d.data().documentType || 'DNI') === documentType)) {
        return res.status(409).json({ message: `Ya existe un paciente con ${documentType} ${documentNumber}.` })
      }

      const newId = Date.now()
      const nowIso = new Date(newId).toISOString()
      const newPatient = sanitizeForFirestore({
        id: newId,
        firstName,
        lastName,
        documentType,
        documentNumber,
        birthDate: sanitizeString(body.birthDate || '2000-01-01', 20),
        email: sanitizeString(body.email || '', 120),
        phone: sanitizeString(body.phone || '', 30),
        address: sanitizeString(body.address || '', 200),
        active: body.active !== false,
        createdAt: nowIso,
        updatedAt: nowIso,
      })

      await setDoc(doc(db, 'patients', String(newId)), newPatient)
      await addAudit('CREATE', 'PATIENT', newId, req.authUser!.username, `Paciente ${firstName} ${lastName} creado`)
      return res.status(201).json(newPatient)
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al registrar paciente.' })
    }
  }
)

apiRouter.put(
  '/patients/:id',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']),
  async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 64)
    const body = req.body || {}
    try {
      const ref = doc(db, 'patients', id)
      const snap = await getDoc(ref)
      if (!snap.exists()) {
        return res.status(404).json({ message: 'Paciente no encontrado.' })
      }
      const updates = sanitizeForFirestore({
        firstName: body.firstName !== undefined ? sanitizeString(body.firstName, 60) : undefined,
        lastName: body.lastName !== undefined ? sanitizeString(body.lastName, 60) : undefined,
        documentType: body.documentType !== undefined ? sanitizeString(body.documentType, 20) : undefined,
        documentNumber: body.documentNumber !== undefined ? sanitizeString(body.documentNumber, 30) : undefined,
        birthDate: body.birthDate !== undefined ? sanitizeString(body.birthDate, 20) : undefined,
        email: body.email !== undefined ? sanitizeString(body.email, 120) : undefined,
        phone: body.phone !== undefined ? sanitizeString(body.phone, 30) : undefined,
        address: body.address !== undefined ? sanitizeString(body.address, 200) : undefined,
        active: body.active !== undefined ? Boolean(body.active) : undefined,
        updatedAt: new Date().toISOString(),
      })
      await setDoc(ref, updates, { merge: true })
      await addAudit('UPDATE', 'PATIENT', id, req.authUser!.username, `Paciente #${id} actualizado`)
      const updated = await getDoc(ref)
      return res.json({ id: Number(id) || id, ...updated.data() })
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al actualizar paciente.' })
    }
  }
)

apiRouter.delete(
  '/patients/:id',
  requireAuth,
  requireRole(['ADMINISTRADOR']),
  async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 64)
    try {
      await deleteDoc(doc(db, 'patients', id))
      await addAudit('DELETE', 'PATIENT', id, req.authUser!.username, `Paciente #${id} eliminado`)
      return res.json({ success: true, id })
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al eliminar paciente.' })
    }
  }
)

// 5. Appointments Endpoints (Firestore only)
apiRouter.get(
  '/appointments',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO', 'CAJA']),
  async (_req: Request, res: Response) => {
    try {
      const snap = await getDocs(query(collection(db, 'appointments'), limit(500)))
      const list = snap.docs
        .map((d) => ({
          id: Number(d.id) || Number(d.data().id) || d.id,
          ...d.data(),
        }))
        .sort(
          (a: any, b: any) =>
            new Date(a.scheduledStart || 0).getTime() - new Date(b.scheduledStart || 0).getTime()
        )
      return res.json(list)
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al consultar citas.' })
    }
  }
)

apiRouter.post(
  '/appointments',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']),
  async (req: Request, res: Response) => {
    const body = req.body || {}
    const patientId = Number(body.patientId)
    const professionalId = Number(body.professionalId)
    if (!patientId || !professionalId || !body.scheduledStart) {
      return res.status(400).json({ message: 'Paciente, profesional y fecha de inicio requeridos.' })
    }
    const scheduledStart = new Date(body.scheduledStart).toISOString()
    const scheduledEnd = body.scheduledEnd
      ? new Date(body.scheduledEnd).toISOString()
      : new Date(new Date(scheduledStart).getTime() + 45 * 60000).toISOString()

    if (new Date(scheduledEnd).getTime() <= new Date(scheduledStart).getTime()) {
      return res.status(400).json({ message: 'La hora de fin debe ser posterior a la de inicio.' })
    }

    try {
      const newId = Date.now()
      const nowIso = new Date(newId).toISOString()
      const newAppt = sanitizeForFirestore({
        id: newId,
        patientId,
        professionalId,
        scheduledStart,
        scheduledEnd,
        status: VALID_APPT_STATUSES.includes(body.status) ? body.status : 'PROGRAMADA',
        reason: sanitizeString(body.reason || 'Consulta General', 200),
        notes: sanitizeString(body.notes || '', 500),
        isPaid: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      })
      await setDoc(doc(db, 'appointments', String(newId)), newAppt)
      await addAudit('CREATE', 'APPOINTMENT', newId, req.authUser!.username, `Cita #${newId} registrada`)
      return res.status(201).json(newAppt)
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al registrar cita.' })
    }
  }
)

apiRouter.patch(
  '/appointments/:id/status',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']),
  async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 64)
    const status = req.body?.status
    if (!VALID_APPT_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Estado de cita inválido.' })
    }
    try {
      const ref = doc(db, 'appointments', id)
      await updateDoc(ref, { status, updatedAt: new Date().toISOString() })
      await addAudit('STATUS_CHANGE', 'APPOINTMENT', id, req.authUser!.username, `Estado de cita cambiado a ${status}`)
      return res.json({ id, status })
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al actualizar estado.' })
    }
  }
)

apiRouter.delete(
  '/appointments/:id',
  requireAuth,
  requireRole(['ADMINISTRADOR']),
  async (req: Request, res: Response) => {
    const id = sanitizeString(req.params.id, 64)
    try {
      await deleteDoc(doc(db, 'appointments', id))
      await addAudit('DELETE', 'APPOINTMENT', id, req.authUser!.username, `Cita #${id} eliminada`)
      return res.json({ success: true, id })
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al eliminar cita.' })
    }
  }
)

// 6. Clinical Records Endpoints (Firestore only)
apiRouter.get(
  '/clinical-records',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'ODONTOLOGO']),
  async (_req: Request, res: Response) => {
    try {
      const snap = await getDocs(query(collection(db, 'clinical_records'), limit(300)))
      const list = snap.docs.map((d) => ({ id: Number(d.id) || d.id, ...d.data() }))
      return res.json(list)
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al consultar historias clínicas.' })
    }
  }
)

apiRouter.post(
  '/clinical-records',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'ODONTOLOGO']),
  async (req: Request, res: Response) => {
    const body = req.body || {}
    const patientId = Number(body.patientId)
    const professionalId = Number(body.professionalId)
    const chiefComplaint = sanitizeString(body.chiefComplaint || '', 500)
    if (!patientId || !professionalId || !chiefComplaint) {
      return res.status(400).json({ message: 'Paciente, profesional y motivo principal son obligatorios.' })
    }

    try {
      const newId = Date.now()
      const nowIso = new Date(newId).toISOString()
      const newRec = sanitizeForFirestore({
        id: newId,
        appointmentId: Number(body.appointmentId) || 0,
        patientId,
        professionalId,
        attentionDate: body.attentionDate || nowIso,
        chiefComplaint,
        diagnosis: sanitizeString(body.diagnosis || '', 500),
        treatmentPlan: sanitizeString(body.treatmentPlan || '', 1000),
        clinicalNotes: sanitizeString(body.clinicalNotes || '', 1000),
        createdAt: nowIso,
        updatedAt: nowIso,
      })
      await setDoc(doc(db, 'clinical_records', String(newId)), newRec)
      if (newRec.appointmentId > 0) {
        await updateDoc(doc(db, 'appointments', String(newRec.appointmentId)), {
          status: 'ATENDIDA',
          updatedAt: nowIso,
        }).catch(() => {})
      }
      await addAudit('CREATE', 'CLINICAL_RECORD', newId, req.authUser!.username, `Historial clínico para paciente #${patientId}`)
      return res.status(201).json(newRec)
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al registrar historia clínica.' })
    }
  }
)

// 7. Payments Endpoints (Firestore only)
apiRouter.get(
  '/payments',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO', 'CAJA']),
  async (_req: Request, res: Response) => {
    try {
      const snap = await getDocs(query(collection(db, 'payments'), limit(300)))
      const list = snap.docs.map((d) => ({ id: Number(d.id) || d.id, ...d.data() }))
      return res.json(list)
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al consultar pagos.' })
    }
  }
)

apiRouter.post(
  '/payments',
  requireAuth,
  requireRole(['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO', 'CAJA']),
  async (req: Request, res: Response) => {
    const body = req.body || {}
    const amount = Number(body.amount)
    if (Number.isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: 'El monto del pago debe ser mayor a 0.' })
    }
    try {
      const newId = Date.now()
      const nowIso = new Date(newId).toISOString()
      const status = sanitizeString(body.status || 'PAGADO', 20)
      const paymentMethod = sanitizeString(body.paymentMethod || 'EFECTIVO', 30)
      const reference = sanitizeString(body.reference || '', 100)
      const newPayment = sanitizeForFirestore({
        id: newId,
        clinicalRecordId: body.clinicalRecordId ? Number(body.clinicalRecordId) : undefined,
        patientId: body.patientId ? Number(body.patientId) : undefined,
        appointmentId: body.appointmentId ? Number(body.appointmentId) : undefined,
        amount,
        currency: sanitizeString(body.currency || 'PEN', 10),
        paymentMethod,
        status,
        reference,
        notes: sanitizeString(body.notes || '', 500),
        paidAt: body.paidAt || nowIso,
        createdAt: nowIso,
        updatedAt: nowIso,
      })
      await setDoc(doc(db, 'payments', String(newId)), newPayment)
      if (newPayment.appointmentId) {
        await updateDoc(doc(db, 'appointments', String(newPayment.appointmentId)), {
          isPaid: status === 'PAGADO' || status === 'COMPLETADO',
          paidAmount: amount,
          paymentId: newId,
          paymentMethod,
          paymentReference: reference,
          updatedAt: nowIso,
        }).catch(() => {})
      }
      await addAudit('CREATE', 'PAYMENT', newId, req.authUser!.username, `Cobro de ${newPayment.currency} ${amount.toFixed(2)}`)
      return res.status(201).json(newPayment)
    } catch (err: any) {
      return res.status(500).json({ message: err?.message || 'Error al registrar pago.' })
    }
  }
)

// 8. Audit Logs (Firestore only, Admin only)
apiRouter.get('/audit-logs', requireAuth, requireRole(['ADMINISTRADOR']), async (_req: Request, res: Response) => {
  try {
    const snap = await getDocs(query(collection(db, 'audit_logs'), limit(200)))
    const list = snap.docs
      .map((d) => ({ id: Number(d.id) || d.id, ...d.data() }))
      .sort((a: any, b: any) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())
    return res.json(list)
  } catch (err: any) {
    return res.status(500).json({ message: err?.message || 'Error al consultar auditoría.' })
  }
})

// 9. Database Collections Inspector (Firestore only, Admin only, strips password hashes)
apiRouter.get('/database/tables', requireAuth, requireRole(['ADMINISTRADOR']), async (_req: Request, res: Response) => {
  const names = [
    'patients',
    'appointments',
    'clinical_records',
    'payments',
    'professionals',
    'users',
    'audit_logs',
  ]
  try {
    const result: Record<string, { count: number; data: any[] }> = {}
    for (const col of names) {
      const snap = await getDocs(query(collection(db, col), limit(100)))
      const data = snap.docs.map((d) =>
        col === 'users' ? stripSensitiveUserFields(d.id, d.data()) : { id: d.id, ...d.data() }
      )
      result[col] = { count: data.length, data }
    }
    return res.json(result)
  } catch (err: any) {
    return res.status(500).json({ message: err?.message || 'Error al inspeccionar colecciones.' })
  }
})

// 10. Technical Report Word (.docx) Download Endpoint (Admin only)
apiRouter.get(
  '/download-technical-report',
  requireAuth,
  requireRole(['ADMINISTRADOR']),
  async (_req: Request, res: Response) => {
    try {
      const { generateTechnicalReportDocx } = await import('./generateDocxReport')
      const buffer = await generateTechnicalReportDocx()
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
      res.setHeader('Content-Disposition', 'attachment; filename="Informe_Tecnico_OrthoSmile_Medic.docx"')
      return res.send(buffer)
    } catch (err) {
      console.error('[Report Dynamic Generation Error]:', err)
      const filePath = path.join(process.cwd(), 'public', 'Informe_Tecnico_OrthoSmile_Medic.docx')
      if (fs.existsSync(filePath)) {
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
        res.setHeader('Content-Disposition', 'attachment; filename="Informe_Tecnico_OrthoSmile_Medic.docx"')
        return res.sendFile(filePath)
      }
      return res.status(500).json({ error: 'No se pudo generar el informe técnico.' })
    }
  }
)

// Mount router cleanly under versioned API prefixes (no catch-all / mount)
app.use('/api/v1', apiRouter)
app.use('/api', apiRouter)

export default app
