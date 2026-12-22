import React, { useState, useEffect, useCallback } from 'react'
import { Professional, User, UserRole } from '../../types'
import { api } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  Phone,
  Stethoscope,
  CheckCircle2,
  Plus,
  X,
  UserCog,
  Shield,
  Power,
  Users,
  Pencil,
} from 'lucide-react'

export const ProfessionalListPage: React.FC = () => {
  const { user: currentUser, hasRole } = useAuth()
  const { showToast } = useToast()
  const isAdmin = hasRole(['ADMINISTRADOR'])

  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'PROFESIONALES' | 'USUARIOS'>('PROFESIONALES')

  const [showProfModal, setShowProfModal] = useState(false)
  const [profForm, setProfForm] = useState({
    firstName: '',
    lastName: '',
    licenseNumber: '',
    specialty: '',
    phone: '',
  })
  const [savingProf, setSavingProf] = useState(false)

  const [showUserModal, setShowUserModal] = useState(false)
  const [userForm, setUserForm] = useState({
    username: '',
    fullName: '',
    email: '',
    role: 'RECEPCIONISTA' as UserRole,
    password: '',
  })
  const [savingUser, setSavingUser] = useState(false)

  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editUserForm, setEditUserForm] = useState({
    fullName: '',
    email: '',
    role: 'RECEPCIONISTA' as UserRole,
    password: '',
  })
  const [savingEditUser, setSavingEditUser] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [profs, usrs] = await Promise.all([
        api.getProfessionals(),
        isAdmin ? api.getUsers().catch(() => []) : Promise.resolve([]),
      ])
      setProfessionals(Array.isArray(profs) ? profs : [])
      setUsers(Array.isArray(usrs) ? usrs : [])
    } catch (err: any) {
      showToast(err?.message || 'Error al cargar los datos.', 'error')
    } finally {
      setLoading(false)
    }
  }, [isAdmin, showToast])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleCreateProfessional = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProf(true)
    try {
      await api.createProfessional(profForm)
      showToast('Profesional registrado correctamente.', 'success')
      setShowProfModal(false)
      setProfForm({ firstName: '', lastName: '', licenseNumber: '', specialty: '', phone: '' })
      await loadData()
    } catch (err: any) {
      showToast(err?.message || 'Error al registrar profesional.', 'error')
    } finally {
      setSavingProf(false)
    }
  }

  const handleToggleProfessional = async (prof: Professional) => {
    try {
      await api.toggleProfessionalStatus(prof.id, !prof.active)
      showToast(
        `Profesional ${!prof.active ? 'activado' : 'desactivado'} correctamente.`,
        'success'
      )
      await loadData()
    } catch (err: any) {
      showToast(err?.message || 'Error al actualizar estado.', 'error')
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (userForm.password.trim().length < 6) {
      showToast('La contraseña debe tener al menos 6 caracteres.', 'warning')
      return
    }
    setSavingUser(true)
    try {
      await api.createUser(userForm)
      showToast(`Usuario "${userForm.username}" creado correctamente.`, 'success')
      setShowUserModal(false)
      setUserForm({
        username: '',
        fullName: '',
        email: '',
        role: 'RECEPCIONISTA',
        password: '',
      })
      await loadData()
    } catch (err: any) {
      showToast(err?.message || 'Error al crear usuario.', 'error')
    } finally {
      setSavingUser(false)
    }
  }

  const handleToggleUser = async (u: User) => {
    if (currentUser && u.username === currentUser.username) {
      showToast('No puedes desactivar tu propia cuenta en sesión.', 'warning')
      return
    }
    try {
      await api.toggleUserStatus(u.id, u.active === false)
      showToast(`Usuario ${u.active === false ? 'activado' : 'desactivado'}.`, 'success')
      await loadData()
    } catch (err: any) {
      showToast(err?.message || 'Error al actualizar usuario.', 'error')
    }
  }

  const openEditUser = (u: User) => {
    setEditingUser(u)
    setEditUserForm({
      fullName: u.fullName || u.username,
      email: u.email || '',
      role: u.role,
      password: '',
    })
  }

  const handleSaveEditUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    const cleanPass = editUserForm.password.trim()
    if (cleanPass.length > 0 && cleanPass.length < 6) {
      showToast('La nueva contraseña debe tener al menos 6 caracteres.', 'warning')
      return
    }
    setSavingEditUser(true)
    try {
      await api.updateUser(editingUser.id, {
        fullName: editUserForm.fullName.trim(),
        email: editUserForm.email.trim(),
        role: editUserForm.role,
        ...(cleanPass ? { password: cleanPass } : {}),
      })
      showToast(
        `Usuario "${editingUser.username}" actualizado${cleanPass ? ' y clave restablecida' : ''}.`,
        'success'
      )
      setEditingUser(null)
      await loadData()
    } catch (err: any) {
      showToast(err?.message || 'Error al actualizar usuario.', 'error')
    } finally {
      setSavingEditUser(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Equipo Médico y Usuarios
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 m-0">
            Especialistas acreditados por el Colegio Odontológico del Perú (COP) y gestión de cuentas RBAC
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() =>
              activeTab === 'PROFESIONALES' ? setShowProfModal(true) : setShowUserModal(true)
            }
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition-colors min-h-[44px] cursor-pointer"
          >
            <Plus size={18} />
            <span>
              {activeTab === 'PROFESIONALES' ? 'Nuevo Profesional' : 'Nuevo Usuario'}
            </span>
          </button>
        )}
      </div>

      {isAdmin && (
        <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => setActiveTab('PROFESIONALES')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'PROFESIONALES'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Stethoscope size={15} />
            <span>Profesionales ({professionals.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('USUARIOS')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'USUARIOS'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCog size={15} />
            <span>Usuarios y Roles ({users.length})</span>
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
          <div className="w-8 h-8 border-3 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500 m-0">Cargando información...</p>
        </div>
      ) : activeTab === 'PROFESIONALES' ? (
        professionals.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-3">
            <Stethoscope size={32} className="mx-auto text-slate-300" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-700 m-0">
                No hay profesionales registrados en Firestore
              </p>
              <p className="text-xs text-slate-500 m-0">
                Agrega el primer odontólogo para poder asignarlo en la agenda de citas e historias clínicas.
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowProfModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Plus size={15} />
                <span>Registrar Profesional</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {professionals.map((prof) => (
              <div
                key={prof.id}
                className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-xs flex flex-col justify-between transition-all space-y-4 ${
                  prof.active ? 'border-slate-200/80 hover:border-slate-300' : 'border-slate-200 bg-slate-50/70 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 border border-sky-100 flex items-center justify-center font-bold text-lg shrink-0">
                      <Stethoscope size={24} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 m-0 leading-snug truncate">
                        Dr. {prof.firstName} {prof.lastName}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 bg-sky-50 border border-sky-200/60 px-2 py-0.5 rounded-full mt-1">
                        {prof.specialty}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Colegiatura Oficial:</span>
                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                        {prof.licenseNumber}
                      </span>
                    </div>

                    {prof.phone && (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Teléfono Directo:</span>
                        <a
                          href={`tel:${prof.phone}`}
                          className="font-mono font-medium text-sky-600 hover:underline tabular-nums"
                        >
                          {prof.phone}
                        </a>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Estado:</span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                          prof.active ? 'text-emerald-700' : 'text-slate-500'
                        }`}
                      >
                        <CheckCircle2 size={12} />
                        <span>{prof.active ? 'Habilitado COP' : 'Inactivo'}</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                  {prof.phone && (
                    <a
                      href={`tel:${prof.phone}`}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200/80 transition-colors min-h-[42px]"
                    >
                      <Phone size={14} className="text-emerald-600" />
                      <span>Contactar</span>
                    </a>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleToggleProfessional(prof)}
                      className="px-3 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors min-h-[42px] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Power size={13} />
                      <span>{prof.active ? 'Desactivar' : 'Activar'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Usuario</th>
                  <th className="p-3.5">Nombre Completo</th>
                  <th className="p-3.5">Rol RBAC</th>
                  <th className="p-3.5">Estado</th>
                  <th className="p-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      <Users size={24} className="mx-auto text-slate-300 mb-2" />
                      No hay usuarios registrados en la colección.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono font-bold text-slate-900">{u.username}</td>
                      <td className="p-3.5 text-slate-700">
                        <div>{u.fullName || u.username}</div>
                        {u.email && <div className="text-[11px] text-slate-400">{u.email}</div>}
                      </td>
                      <td className="p-3.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                          <Shield size={11} />
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            u.active !== false
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {u.active !== false ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditUser(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 text-[11px] font-semibold cursor-pointer"
                          >
                            <Pencil size={12} />
                            <span>Editar / Clave</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleUser(u)}
                            disabled={currentUser?.username === u.username}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 text-[11px] font-semibold cursor-pointer"
                          >
                            <Power size={12} />
                            <span>{u.active !== false ? 'Desactivar' : 'Activar'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Nuevo Profesional */}
      {showProfModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base m-0">Registrar Profesional COP</h3>
              <button
                type="button"
                onClick={() => setShowProfModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateProfessional} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Nombres *</label>
                  <input
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    value={profForm.firstName}
                    onChange={(e) => setProfForm({ ...profForm, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Apellidos *</label>
                  <input
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    value={profForm.lastName}
                    onChange={(e) => setProfForm({ ...profForm, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Colegiatura COP *</label>
                <input
                  required
                  placeholder="Ej. COP-18452"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  value={profForm.licenseNumber}
                  onChange={(e) => setProfForm({ ...profForm, licenseNumber: e.target.value })}
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Especialidad *</label>
                <input
                  required
                  placeholder="Ej. Ortodoncia y Ortopedia Maxilar"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  value={profForm.specialty}
                  onChange={(e) => setProfForm({ ...profForm, specialty: e.target.value })}
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Teléfono</label>
                <input
                  placeholder="+51 987 654 321"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  value={profForm.phone}
                  onChange={(e) => setProfForm({ ...profForm, phone: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProf}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {savingProf ? 'Guardando...' : 'Guardar Profesional'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Nuevo Usuario */}
      {showUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base m-0">Crear Cuenta de Usuario</h3>
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Nombre de usuario *</label>
                <input
                  required
                  placeholder="Ej. dr.chavez"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  value={userForm.username}
                  onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                />
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Nombre completo *</label>
                <input
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  value={userForm.fullName}
                  onChange={(e) => setUserForm({ ...userForm, fullName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Rol RBAC *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value as UserRole })}
                  >
                    <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                    <option value="ODONTOLOGO">ODONTOLOGO</option>
                    <option value="RECEPCIONISTA">RECEPCIONISTA</option>
                    <option value="CAJA">CAJA</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Correo</label>
                  <input
                    type="email"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Contraseña (mín. 6) *</label>
                <input
                  required
                  type="password"
                  minLength={6}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingUser}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {savingUser ? 'Creando...' : 'Crear Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Editar Usuario / Rol / Restablecer Contraseña */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base m-0">Editar Usuario</h3>
                <p className="text-[11px] font-mono text-slate-500 m-0">{editingUser.username}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveEditUser} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Nombre completo *</label>
                <input
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  value={editUserForm.fullName}
                  onChange={(e) => setEditUserForm({ ...editUserForm, fullName: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Rol RBAC *</label>
                  <select
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                    value={editUserForm.role}
                    onChange={(e) =>
                      setEditUserForm({ ...editUserForm, role: e.target.value as UserRole })
                    }
                    disabled={currentUser?.username === editingUser.username}
                  >
                    <option value="ADMINISTRADOR">ADMINISTRADOR</option>
                    <option value="ODONTOLOGO">ODONTOLOGO</option>
                    <option value="RECEPCIONISTA">RECEPCIONISTA</option>
                    <option value="CAJA">CAJA</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Correo</label>
                  <input
                    type="email"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                    value={editUserForm.email}
                    onChange={(e) => setEditUserForm({ ...editUserForm, email: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Nueva contraseña (opcional, mín. 6)
                </label>
                <input
                  type="password"
                  minLength={6}
                  placeholder="Dejar en blanco para mantener la actual"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  value={editUserForm.password}
                  onChange={(e) => setEditUserForm({ ...editUserForm, password: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEditUser}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {savingEditUser ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
