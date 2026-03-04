import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { logoutUser } from '../lib/auth'
import { toast } from 'react-hot-toast'
import { useState } from 'react'

const BT_CONFIG = {
    food: { color: '#FF6B1A', light: 'rgba(255,107,26,0.12)', label: 'Food Vendor' },
    medical: { color: '#0EA5E9', light: 'rgba(14,165,233,0.12)', label: 'Medical Store' },
    kirana: { color: '#22C55E', light: 'rgba(34,197,94,0.12)', label: 'Kirana Store' },
    retail: { color: '#A855F7', light: 'rgba(168,85,247,0.12)', label: 'Retail Shop' },
}

const NAV_ITEMS = [
    {
        to: '/dashboard', label: 'Dashboard', exact: true,
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
    },
    {
        to: '/dashboard/inventory', label: 'Inventory',
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /></svg>
    },
    {
        to: '/dashboard/log-sales', label: 'Log Sales',
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
    },
    {
        to: '/dashboard/forecast', label: 'AI Forecast',
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
    },
    {
        to: '/dashboard/chat', label: 'Chat',
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
    },
    {
        to: '/dashboard/analytics', label: 'Analytics',
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>
    },
    {
        to: '/dashboard/settings', label: 'Settings',
        icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" /></svg>
    },
]

const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/dashboard/inventory': 'Inventory',
    '/dashboard/log-sales': 'Log Sales',
    '/dashboard/forecast': 'AI Forecast',
    '/dashboard/chat': 'Chat Assistant',
    '/dashboard/analytics': 'Analytics',
    '/dashboard/settings': 'Settings',
}

export default function DashboardLayout() {
    const { user, userProfile, businessType, authReady } = useAuth()
    const navigate = useNavigate()
    const [search, setSearch] = useState('')

    const bt = authReady && businessType ? BT_CONFIG[businessType] : null
    const accent = bt?.color || '#FF6B1A'
    const accentLight = bt?.light || 'rgba(255,107,26,0.12)'
    const btLabel = bt?.label || ''
    const userName = userProfile?.name || user?.email?.split('@')[0] || 'User'
    const userInitials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

    const handleLogout = async () => {
        await logoutUser()
        toast.success('Logged out')
        navigate('/')
    }

    const currentPath = window.location.pathname
    const pageTitle = PAGE_TITLES[currentPath] || 'Dashboard'

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#F7F9FC' }}>
            {/* ── SIDEBAR ── */}
            <aside style={{
                width: '220px', position: 'fixed', top: 0, left: 0, bottom: 0,
                background: '#FFFFFF', borderRight: '1px solid #E8EDF5', display: 'flex', flexDirection: 'column',
                zIndex: 100, overflow: 'hidden'
            }}>
                {/* Animated top glow bar */}
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
                    background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
                    animation: 'sidebarGlow 3s ease-in-out infinite'
                }} />

                {/* Logo */}
                <div style={{ padding: '28px 20px 20px', borderBottom: '1px solid #E8EDF5' }}>
                    <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '22px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
                        Vendor<span style={{ color: accent }}>IQ</span>
                    </div>
                    {authReady && btLabel && (
                        <div style={{
                            marginTop: '8px', display: 'inline-flex', alignItems: 'center', gap: '6px',
                            background: accentLight, border: `1px solid ${accent}30`,
                            borderRadius: '999px', padding: '3px 10px'
                        }}>
                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: accent }} />
                            <span style={{ fontSize: '11px', color: accent, fontWeight: 600 }}>{btLabel}</span>
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <nav style={{ flex: 1, padding: '16px 12px', overflow: 'auto' }}>
                    {NAV_ITEMS.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.exact}
                            style={({ isActive }) => ({
                                display: 'flex', alignItems: 'center', gap: '10px',
                                padding: '10px 12px', borderRadius: '10px', marginBottom: '2px',
                                textDecoration: 'none', transition: 'all 0.15s ease',
                                background: isActive ? accentLight : 'transparent',
                                color: isActive ? accent : '#64748B',
                                fontWeight: isActive ? 600 : 500,
                                fontSize: '14px', fontFamily: 'Inter, sans-serif'
                            })}
                            onMouseEnter={e => { if (e.currentTarget.style.background === 'transparent') e.currentTarget.style.background = '#F7F9FC' }}
                            onMouseLeave={e => { if (e.currentTarget.style.background === 'rgb(247, 249, 252)' || e.currentTarget.style.background === '#F7F9FC') e.currentTarget.style.background = 'transparent' }}
                        >
                            {({ isActive }) => (
                                <>
                                    <span style={{ color: isActive ? accent : '#9CA3AF', flexShrink: 0 }}>
                                        {item.icon}
                                    </span>
                                    {item.label}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* User + logout */}
                <div style={{ padding: '16px 12px', borderTop: '1px solid #E8EDF5' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                        <div style={{
                            width: '34px', height: '34px', borderRadius: '50%',
                            background: accentLight, color: accent, flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 700
                        }}>{userInitials}</div>
                        <div style={{ overflow: 'hidden' }}>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{userName}</div>
                            <div style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                        </div>
                    </div>
                    <button onClick={handleLogout} style={{
                        width: '100%', padding: '8px', borderRadius: '8px',
                        background: 'white', border: '1px solid #E8EDF5',
                        color: '#64748B', fontSize: '13px', fontFamily: 'Inter, sans-serif', fontWeight: 500,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                        transition: 'all 0.15s'
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.borderColor = '#FECACA' }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#64748B'; e.currentTarget.style.borderColor = '#E8EDF5' }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        Logout
                    </button>
                </div>
            </aside>

            {/* ── MAIN AREA ── */}
            <div style={{ marginLeft: '220px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                {/* Topbar */}
                <header style={{
                    position: 'sticky', top: 0, zIndex: 50,
                    background: 'rgba(247,249,252,0.95)', backdropFilter: 'blur(12px)',
                    borderBottom: '1px solid #E8EDF5', height: '64px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0 32px'
                }}>
                    <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>{pageTitle}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {/* Search */}
                        <div style={{ position: 'relative' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}>
                                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                            </svg>
                            <input
                                value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search..." style={{
                                    padding: '8px 14px 8px 34px', width: '240px',
                                    background: 'white', border: '1px solid #E8EDF5',
                                    borderRadius: '999px', fontSize: '13px', fontFamily: 'Inter, sans-serif',
                                    outline: 'none', color: '#0F172A', transition: 'all 0.2s'
                                }}
                                onFocus={e => { e.target.style.borderColor = accent; e.target.style.width = '280px' }}
                                onBlur={e => { e.target.style.borderColor = '#E8EDF5'; e.target.style.width = '240px' }}
                            />
                        </div>
                        {/* Avatar */}
                        <div style={{
                            width: '36px', height: '36px', borderRadius: '50%',
                            background: accent, cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'Sora, sans-serif', fontSize: '13px', fontWeight: 700, color: 'white'
                        }}>{userInitials}</div>
                    </div>
                </header>

                {/* Page content */}
                <main style={{ flex: 1, padding: '0' }}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
