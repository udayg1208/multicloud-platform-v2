import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import Layout from '@/components/Layout'
import LoginPage from '@/pages/LoginPage'
import DashboardPage from '@/pages/DashboardPage'
import ApplicationsPage from '@/pages/ApplicationsPage'
import ProvidersPage from '@/pages/ProvidersPage'
import MonitoringPage from '@/pages/MonitoringPage'
import MigrationPage from '@/pages/MigrationPage'
import SettingsPage from '@/pages/SettingsPage'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

function App() {
  const { user, isLoading, checkAuth } = useAuthStore()

  React.useEffect(() => {
    checkAuth()
  }, [checkAuth])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/providers" element={<ProvidersPage />} />
        <Route path="/monitoring" element={<MonitoringPage />} />
        <Route path="/migration" element={<MigrationPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  )
}

export default App
