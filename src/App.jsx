import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'
import { Toaster } from 'react-hot-toast'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import DashboardHome from './pages/dashboard/DashboardHome'
import InventoryPage from './pages/dashboard/InventoryPage'
import LogSalesPage from './pages/dashboard/LogSalesPage'
import ForecastPage from './pages/dashboard/ForecastPage'
import ChatPage from './pages/dashboard/ChatPage'
import AnalyticsPage from './pages/dashboard/AnalyticsPage'
import SettingsPage from './pages/dashboard/SettingsPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: {
            background: '#0F0F10',
            color: 'white',
            fontFamily: 'Inter',
            fontSize: '14px',
            borderRadius: '10px',
            padding: '12px 20px'
          },
          success: { iconTheme: { primary: '#16A34A', secondary: 'white' } },
          error: { iconTheme: { primary: '#EF4444', secondary: 'white' } },
          duration: 3000
        }} />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<DashboardHome />} />
            <Route path="inventory" element={<InventoryPage />} />
            <Route path="log-sales" element={<LogSalesPage />} />
            <Route path="forecast" element={<ForecastPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
