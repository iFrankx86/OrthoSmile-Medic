import crypto from 'crypto'
import type { UserRole } from '../types/index.js'

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex')

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || EPHEMERAL_SESSION_SECRET
}

// Password hashing using scrypt with random salt
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const generatedSalt = salt || crypto.randomBytes(16).toString('hex')
  const hash = crypto.scryptSync(password, generatedSalt, 64).toString('hex')
  return { hash, salt: generatedSalt }
}

export function verifyPassword(providedPassword: string, storedHash: string, salt: string): boolean {
  try {
    if (!providedPassword || !storedHash || !salt) return false
    const { hash } = hashPassword(providedPassword, salt)
    const storedBuffer = Buffer.from(storedHash, 'hex')
    const testBuffer = Buffer.from(hash, 'hex')
    if (storedBuffer.length !== testBuffer.length) return false
    if (crypto.timingSafeEqual(storedBuffer, testBuffer)) return true

    // Legacy PBKDF2 verification fallback (read-only migration path)
    const pbkdf = crypto.pbkdf2Sync(providedPassword, salt, 10000, 64, 'sha512')
    return storedBuffer.length === pbkdf.length && crypto.timingSafeEqual(storedBuffer, pbkdf)
  } catch {
    return false
  }
}

export interface SignedTokenPayload {
  sub: number
  username: string
  role: UserRole
  fullName?: string
  email?: string
  exp: number
}

// Signed HMAC-SHA256 stateless session token (12h default TTL)
export function generateSignedToken(
  payload: Omit<SignedTokenPayload, 'exp'>,
  ttlSeconds = 60 * 60 * 12
): string {
  const fullPayload: SignedTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  }
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url')
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url')
  return `${encoded}.${sig}`
}

export function verifySignedToken(token: string | undefined | null): SignedTokenPayload | null {
  try {
    if (!token || typeof token !== 'string') return null
    const parts = token.split('.')
    if (parts.length !== 2) return null
    const [encoded, providedSig] = parts
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url')
    const a = Buffer.from(providedSig)
    const b = Buffer.from(expectedSig)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedTokenPayload
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null
    return decoded
  } catch {
    return null
  }
}

// Backwards-compatible alias kept for callers referencing previous helper name
export function generateSecureToken(userId: number, username = 'user', role: UserRole = 'RECEPCIONISTA'): string {
  return generateSignedToken({ sub: userId, username, role })
}

// In-Memory Rate Limiter for Brute Force Prevention
interface RateLimitEntry {
  attempts: number
  lockedUntil: number
}

const loginAttempts = new Map<string, RateLimitEntry>()

export function checkLoginRateLimit(
  key: string,
  maxAttempts = 8,
  lockDurationMs = 5 * 60 * 1000
): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now()
  const entry = loginAttempts.get(key)
  if (!entry) return { allowed: true }
  if (entry.lockedUntil > now) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.lockedUntil - now) / 1000) }
  }
  if (entry.attempts >= maxAttempts) {
    entry.lockedUntil = now + lockDurationMs
    return { allowed: false, retryAfterSeconds: Math.ceil(lockDurationMs / 1000) }
  }
  return { allowed: true }
}

export function recordLoginFailure(key: string, maxAttempts = 8, lockDurationMs = 5 * 60 * 1000) {
  const now = Date.now()
  const entry = loginAttempts.get(key) || { attempts: 0, lockedUntil: 0 }
  entry.attempts += 1
  if (entry.attempts >= maxAttempts) {
    entry.lockedUntil = now + lockDurationMs
  }
  loginAttempts.set(key, entry)
}

export function recordLoginSuccess(key: string) {
  loginAttempts.delete(key)
}

// Input sanitizer to prevent script injection in stored fields
export function sanitizeString(val: unknown, maxLength = 500): string {
  if (typeof val !== 'string') return ''
  return val
    .trim()
    .replace(/[<>]/g, '')
    .substring(0, maxLength)
}
