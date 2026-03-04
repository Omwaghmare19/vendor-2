import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function LoadingScreen() {
    return (
        <div style={{
            width: '100vw', height: '100vh',
            background: '#FFFFFF',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: '20px'
        }}>
            <div style={{
                fontFamily: 'Sora, sans-serif', fontSize: '28px', fontWeight: 800,
                color: '#0F172A',
                display: 'flex', alignItems: 'center', gap: '2px'
            }}>
                Vendor<span style={{ color: '#FF6B1A' }}>IQ</span>
            </div>
            <div style={{
                width: '40px', height: '40px',
                border: '3px solid #E8EDF5',
                borderTop: '3px solid #FF6B1A',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
            <p style={{ color: '#64748B', fontSize: '14px', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                Loading your dashboard...
            </p>
        </div>
    )
}

export default function ProtectedRoute({ children }) {
    const { user, authReady } = useAuth()
    if (!authReady) return <LoadingScreen />
    if (!user) return <Navigate to="/login" replace />
    return children
}
