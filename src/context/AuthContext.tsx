import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { User, UserRole } from '../types'
import { api, setApiSession } from '../services/api'

interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  loading: boolean
  needsSetup: boolean
  login: (username: string, password: string) => Promise<void>
  signIn: (username: string, password: string) => Promise<void>
  setupAdmin: (payload: {
    username: string
    password: string
    fullName?: string
    email?: string
  }) => Promise<void>
  logout: () => Promise<void>
  hasRole: (roles: UserRole[]) => boolean
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Session kept strictly in JS memory (persistent reload handled via HttpOnly cookie on Express)
let inMemoryUser: User | null = null
let inMemoryToken: string | null = null

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(inMemoryUser)
  const [token, setToken] = useState<string | null>(inMemoryToken)
  const [loading, setLoading] = useState(true)
  const [needsSetup, setNeedsSetup] = useState(false)

  useEffect(() => {
    let active = true

    async function hydrate() {
      try {
        // Purge any legacy client-stored credentials/tokens from older builds
        try {
          localStorage.removeItem('orthosmile_user')
          localStorage.removeItem('orthosmile_token')
          localStorage.removeItem('ortho_user')
          localStorage.removeItem('ortho_token')
          sessionStorage.removeItem('orthosmile_user')
          sessionStorage.removeItem('orthosmile_token')
          sessionStorage.removeItem('ortho_user')
          sessionStorage.removeItem('ortho_token')
        } catch {
          // ignore sandbox storage restrictions
        }

        const [sessionUser, status] = await Promise.all([
          api.getSession(),
          api.getAuthBootstrapStatus(),
        ])

        if (!active) return
        setNeedsSetup(Boolean(status.needsSetup))
        if (sessionUser) {
          inMemoryUser = sessionUser
          inMemoryToken = sessionUser.token || null
          setApiSession({ token: sessionUser.token || null, username: sessionUser.username })
          setUser(sessionUser)
          setToken(sessionUser.token || null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    hydrate()
    return () => {
      active = false
    }
  }, [])

  const signIn = useCallback(async (username: string, password: string): Promise<void> => {
    const rawUser = (username || '').trim()
    const cleanPass = (password || '').trim()
    if (!rawUser || !cleanPass) {
      throw new Error('Por favor ingrese su usuario y contraseña.')
    }

    const authUser = await api.login(rawUser, cleanPass)
    inMemoryUser = authUser
    inMemoryToken = authUser.token || null
    setApiSession({ token: authUser.token || null, username: authUser.username })
    setUser(authUser)
    setToken(authUser.token || null)
    setNeedsSetup(false)
  }, [])

  const setupAdmin = useCallback(
    async (payload: {
      username: string
      password: string
      fullName?: string
      email?: string
    }): Promise<void> => {
      const authUser = await api.setupInitialAdmin(payload)
      inMemoryUser = authUser
      inMemoryToken = authUser.token || null
      setApiSession({ token: authUser.token || null, username: authUser.username })
      setUser(authUser)
      setToken(authUser.token || null)
      setNeedsSetup(false)
    },
    []
  )

  const logout = useCallback(async () => {
    await api.logout()
    inMemoryUser = null
    inMemoryToken = null
    setApiSession({ token: null, username: 'sistema' })
    setUser(null)
    setToken(null)
  }, [])

  const hasRole = useCallback(
    (roles: UserRole[]) => {
      if (!user) return false
      return roles.includes(user.role)
    },
    [user]
  )

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <div className="w-9 h-9 border-3 border-sky-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium text-slate-500">Verificando sesión...</span>
      </div>
    )
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        needsSetup,
        login: signIn,
        signIn,
        setupAdmin,
        logout,
        hasRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
