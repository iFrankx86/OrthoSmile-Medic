import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { ErrorBoundary } from './components/ErrorBoundary'
import { LoginPage } from './features/auth/LoginPage'
import { MainLayout } from './components/layout/MainLayout'
import { PatientListPage } from './features/patients/PatientListPage'
import { PatientFormPage } from './features/patients/PatientFormPage'
import { AppointmentListPage } from './features/appointments/AppointmentListPage'
import { ClinicalHistoryPage } from './features/clinical/ClinicalHistoryPage'
import { OdontogramPage } from './features/clinical/OdontogramPage'
import { PaymentListPage } from './features/payments/PaymentListPage'
import { ProfessionalListPage } from './features/professionals/ProfessionalListPage'
import { DatabaseViewerPage } from './features/database/DatabaseViewerPage'
import { TechnicalReportPage } from './features/report/TechnicalReportPage'
import { UserRole } from './types'

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: UserRole[] }> = ({
  children,
  allowedRoles,
}) => {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = user.role === 'CAJA' ? '/pagos' : '/pacientes'
    return <Navigate to={fallback} replace />
  }

  return <>{children}</>
}

const RoleHomeRedirect: React.FC = () => {
  const { user } = useAuth()
  const target = user?.role === 'CAJA' ? '/pagos' : '/pacientes'
  return <Navigate to={target} replace />
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<RoleHomeRedirect />} />
                <Route
                  path="pacientes"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']}>
                      <PatientListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="pacientes/nuevo"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']}>
                      <PatientFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="pacientes/:id/editar"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']}>
                      <PatientFormPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="citas"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO']}>
                      <AppointmentListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="historias"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'ODONTOLOGO']}>
                      <ClinicalHistoryPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="odontograma"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'ODONTOLOGO']}>
                      <OdontogramPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="pagos"
                  element={
                    <ProtectedRoute
                      allowedRoles={['ADMINISTRADOR', 'RECEPCIONISTA', 'ODONTOLOGO', 'CAJA']}
                    >
                      <PaymentListPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="payments" element={<Navigate to="/pagos" replace />} />
                <Route path="caja" element={<Navigate to="/pagos" replace />} />
                <Route path="cobros" element={<Navigate to="/pagos" replace />} />
                <Route path="cobrar" element={<Navigate to="/pagos" replace />} />
                <Route
                  path="profesionales"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'ODONTOLOGO', 'RECEPCIONISTA']}>
                      <ProfessionalListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="database"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
                      <DatabaseViewerPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="informe"
                  element={
                    <ProtectedRoute allowedRoles={['ADMINISTRADOR']}>
                      <TechnicalReportPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}
