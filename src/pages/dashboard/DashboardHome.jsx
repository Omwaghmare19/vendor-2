import { useAuth } from '../../context/AuthContext'
import FoodDashboard from './FoodDashboard'
import MedicalDashboard from './MedicalDashboard'
import KiranaDashboard from './KiranaDashboard'
import RetailDashboard from './RetailDashboard'

function DashboardSpinner() {
    return (
        <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', height: '60vh'
        }}>
            <div style={{
                width: '36px', height: '36px',
                border: '3px solid #E8EDF5',
                borderTop: '3px solid #FF6B1A',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    )
}

export default function DashboardHome() {
    const { businessType, authReady } = useAuth()

    // Never render until businessType is confirmed from Firestore
    if (!authReady || !businessType) return <DashboardSpinner />

    const dashboards = {
        food: <FoodDashboard />,
        medical: <MedicalDashboard />,
        kirana: <KiranaDashboard />,
        retail: <RetailDashboard />,
    }

    return dashboards[businessType] || <FoodDashboard />
}
