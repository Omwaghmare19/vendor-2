import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardStats, getRecentSales, getLowStockItems, getExpiringItems } from '../../lib/db'
import { getGeminiResponse, getGeminiJSON } from '../../lib/gemini'
import { getSeason, getGreeting, getDaysUntilExpiry } from '../../lib/utils'
import { StatCard, CardShell, Shimmer, QuickActions } from './dashboardHelpers'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const ACCENT = '#0EA5E9', LIGHT = '#F0F9FF', MID = '#7DD3FC', DARK = '#0284C7'

export default function MedicalDashboard() {
    const { user, userProfile } = useAuth()
    const [stats, setStats] = useState(null)
    const [inventory, setInventory] = useState([])
    const [lowStock, setLowStock] = useState([])
    const [expiring, setExpiring] = useState([])
    const [insight, setInsight] = useState(null)
    const [seasonal, setSeasonal] = useState(null)
    const [loading, setLoading] = useState(true)

    const firstName = userProfile?.name?.split(' ')[0] || 'Vendor'
    const greeting = getGreeting()
    const season = getSeason()
    const month = new Date().toLocaleDateString('en-IN', { month: 'long' })

    useEffect(() => {
        if (!user) return
        async function loadData() {
            const [statsRes, lowRes, expiryRes] = await Promise.all([
                getDashboardStats(user.uid),
                getLowStockItems(user.uid),
                getExpiringItems(user.uid, 30)
            ])
            setStats(statsRes.data)
            setInventory(statsRes.data?.lowStockItems || [])
            setLowStock(lowRes.data)
            setExpiring(expiryRes.data)
            setLoading(false)

            const insightPrompt = `Give ONE practical stock tip for a pharmacy in India. Season: ${season}, Month: ${month}. Max 12 words. No emojis. Start with action verb.`
            const insightRes = await getGeminiResponse(insightPrompt)
            if (insightRes.data) setInsight(insightRes.data)

            const seasonalPrompt = `You are a pharmacy advisor. Season: ${season}, Month: ${month}. List 3 medicines with rising demand in India. Respond only with valid JSON: {"alerts":[{"medicine":"Paracetamol","reason":"Fever season","urgency":"High","suggestStock":50},{"medicine":"ORS","reason":"Dehydration","urgency":"Medium","suggestStock":30},{"medicine":"Vitamin C","reason":"Immunity","urgency":"Low","suggestStock":20}]}`
            const seasonalRes = await getGeminiJSON(seasonalPrompt)
            if (seasonalRes.data?.alerts) setSeasonal(seasonalRes.data.alerts)
        }
        loadData()
    }, [user])

    const chartData = lowStock.slice(0, 10).map(item => ({
        name: item.productName?.slice(0, 15) || 'Item',
        stock: item.currentStock,
        reorder: item.reorderLevel
    }))

    const barColor = (item) => {
        if (item.stock <= item.reorder) return '#EF4444'
        if (item.stock <= item.reorder * 2) return '#F59E0B'
        return '#16A34A'
    }

    if (loading) return (
        <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1, 2, 3, 4].map(i => <Shimmer key={i} height={80} />)}
        </div>
    )

    return (
        <div style={{ padding: '32px', animation: 'fadeUp 0.4s ease' }}>
            {/* Greeting Header */}
            <div style={{
                background: `linear-gradient(135deg, ${LIGHT}, #FFFFFF)`,
                border: `1px solid ${MID}`, borderRadius: '20px',
                padding: '28px 32px', marginBottom: '24px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
                <div>
                    <h1 style={{ fontFamily: 'Sora', fontSize: '26px', fontWeight: 700, color: '#0F0F10', margin: '0 0 4px' }}>{greeting}, {firstName}!</h1>
                    <div style={{ fontSize: '14px', color: '#6B7280' }}>Medical store intelligence for today.</div>
                    {insight && (
                        <div style={{
                            marginTop: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px',
                            background: LIGHT, border: `1px solid ${MID}`, borderRadius: '999px', padding: '8px 16px',
                            fontSize: '13px', fontWeight: 500, color: DARK
                        }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill={DARK}><path d="M12 2L9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2z" /></svg>
                            {insight}
                        </div>
                    )}
                </div>
                <svg width="100" height="100" viewBox="0 0 100 100" style={{ animation: 'float 6s ease-in-out infinite', flexShrink: 0 }}>
                    <circle cx="50" cy="50" r="45" fill={LIGHT} stroke={MID} strokeWidth="1" />
                    <rect x="40" y="25" width="20" height="50" rx="3" fill={ACCENT} opacity="0.6" />
                    <rect x="25" y="40" width="50" height="20" rx="3" fill={ACCENT} opacity="0.6" />
                </svg>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <StatCard label="Low Stock" value={stats?.lowStockCount || 0} sub="medicines need reorder" accentColor={ACCENT} danger />
                <StatCard label="Expiring Soon" value={expiring.length} sub="items expire within 30 days" accentColor={ACCENT} danger={expiring.length > 0} />
                <StatCard label="Dispensed Today" value={stats?.todaySold || 0} sub="units sold today" accentColor={ACCENT} />
                <StatCard label="Stock Health" value={stats?.stockHealth || 100} sub="inventory adequate" accentColor={ACCENT} isPercent />
            </div>

            {/* Main Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: '20px' }}>
                {/* Inventory Bar Chart */}
                <CardShell>
                    <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Current Stock Levels</div>
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 16 }}>
                                <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} width={90} />
                                <Tooltip formatter={(v, n) => [v, n === 'stock' ? 'Current Stock' : 'Reorder Level']} />
                                <Bar dataKey="stock" radius={[0, 4, 4, 0]} animationDuration={1000}>
                                    {chartData.map((entry, i) => <Cell key={i} fill={entry.stock <= entry.reorder ? '#EF4444' : entry.stock <= entry.reorder * 2 ? '#F59E0B' : '#16A34A'} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', fontSize: '14px' }}>Add inventory to see stock levels</div>
                    )}
                </CardShell>

                {/* Right Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* Seasonal Intelligence */}
                    <div style={{ background: `linear-gradient(135deg, ${LIGHT}, white)`, border: `1px solid ${MID}`, borderRadius: '16px', padding: '20px' }}>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '12px' }}>Seasonal Demand Intelligence</div>
                        {seasonal ? seasonal.map((a, i) => (
                            <div key={i} style={{ padding: '10px 0', borderTop: i > 0 ? '1px solid #E0F2FE' : 'none' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F0F10' }}>{a.medicine}</div>
                                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: a.urgency === 'High' ? '#FEE2E2' : '#FEF3C7', color: a.urgency === 'High' ? '#EF4444' : '#D97706' }}>{a.urgency}</span>
                                </div>
                                <div style={{ fontSize: '12px', color: '#6B7280' }}>{a.reason} — Suggest stocking {a.suggestStock} units</div>
                            </div>
                        )) : <div style={{ fontSize: '13px', color: '#9CA3AF' }}>Loading intelligence...</div>}
                    </div>

                    {/* Expiry Timeline */}
                    {expiring.length > 0 && (
                        <CardShell>
                            <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '12px' }}>Expiring Soon</div>
                            {expiring.slice(0, 4).map(item => {
                                const days = getDaysUntilExpiry(item.expiryDate)
                                return (
                                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderTop: '1px solid #F3F4F6', fontSize: '13px' }}>
                                        <span style={{ color: '#374151' }}>{item.productName}</span>
                                        <span style={{ color: days < 7 ? '#EF4444' : '#F59E0B', fontWeight: 600 }}>{days}d left</span>
                                    </div>
                                )
                            })}
                            <a href="/dashboard/inventory" style={{ display: 'block', marginTop: '10px', fontSize: '13px', color: DARK, fontWeight: 500 }}>View Expiry Calendar →</a>
                        </CardShell>
                    )}

                    <QuickActions accent={DARK} bg={LIGHT} border={MID} links={[
                        { label: 'Log Sales', href: '/dashboard/log-sales' },
                        { label: 'Get Forecast', href: '/dashboard/forecast' },
                        { label: 'Chat Assistant', href: '/dashboard/chat' }
                    ]} />
                </div>
            </div>
        </div>
    )
}
