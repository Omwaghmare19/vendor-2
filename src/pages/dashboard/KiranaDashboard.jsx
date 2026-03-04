import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardStats, getRecentSales, getLowStockItems } from '../../lib/db'
import { getGeminiResponse, getGeminiJSON } from '../../lib/gemini'
import { getSeason, getGreeting, formatINR } from '../../lib/utils'
import { StatCard, CardShell, Shimmer, QuickActions } from './dashboardHelpers'
import { ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'

const ACCENT = '#16A34A', LIGHT = '#F0FDF4', MID = '#86EFAC', DARK = '#15803D'

export default function KiranaDashboard() {
    const { user, userProfile } = useAuth()
    const [stats, setStats] = useState(null)
    const [weekly, setWeekly] = useState([])
    const [lowStock, setLowStock] = useState([])
    const [insight, setInsight] = useState(null)
    const [suggestions, setSuggestions] = useState(null)
    const [loading, setLoading] = useState(true)

    const firstName = userProfile?.name?.split(' ')[0] || 'Vendor'
    const greeting = getGreeting()
    const season = getSeason()
    const month = new Date().toLocaleDateString('en-IN', { month: 'long' })

    useEffect(() => {
        if (!user) return
        async function loadData() {
            const [statsRes, salesRes, lowRes] = await Promise.all([
                getDashboardStats(user.uid),
                getRecentSales(user.uid, 7),
                getLowStockItems(user.uid)
            ])
            setStats(statsRes.data)
            setWeekly(salesRes.data.reverse())
            setLowStock(lowRes.data)
            setLoading(false)

            const insightPrompt = `Give ONE inventory tip for a kirana grocery store in India. Season: ${season}. Max 12 words. No emojis. Action verb first.`
            const insightRes = await getGeminiResponse(insightPrompt)
            if (insightRes.data) setInsight(insightRes.data)

            const suggestionsPrompt = `You are a kirana store advisor. Season: ${season}, Month: ${month}. Give 3 temperature/season-driven product stocking suggestions. Respond only with valid JSON: {"suggestions":[{"product":"Cold Drinks","action":"Order More","reason":"Summer heat increases demand","urgency":"High"},{"product":"Rice","action":"Stock Up","reason":"Festival season approaching","urgency":"Medium"},{"product":"Agarbatti","action":"Watch","reason":"Festival demand expected","urgency":"Low"}]}`
            const suggestionsRes = await getGeminiJSON(suggestionsPrompt)
            if (suggestionsRes.data?.suggestions) setSuggestions(suggestionsRes.data.suggestions)
        }
        loadData()
    }, [user])

    const chartData = weekly.map(s => ({
        date: s.date ? s.date.slice(5) : '',
        revenue: (s.unitsSold || 0) * (s.sellingPrice || 0),
        sold: s.unitsSold || 0
    }))

    const CustomTooltip = ({ active, payload, label }) => {
        if (!active || !payload?.length) return null
        return (
            <div style={{ background: 'white', border: '1px solid #EBEBEF', borderRadius: '10px', padding: '10px 14px', fontSize: '13px' }}>
                <div style={{ fontWeight: 600, marginBottom: '4px' }}>{label}</div>
                {payload.map(p => <div key={p.name} style={{ color: p.color }}>{p.name}: {p.dataKey === 'revenue' ? formatINR(p.value) : p.value}</div>)}
            </div>
        )
    }

    if (loading) return (
        <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1, 2, 3, 4].map(i => <Shimmer key={i} height={80} />)}
        </div>
    )

    return (
        <div style={{ padding: '32px', animation: 'fadeUp 0.4s ease' }}>
            {/* Greeting */}
            <div style={{
                background: `linear-gradient(135deg, ${LIGHT}, #FFFFFF)`,
                border: `1px solid ${MID}`, borderRadius: '20px',
                padding: '28px 32px', marginBottom: '24px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
                <div>
                    <h1 style={{ fontFamily: 'Sora', fontSize: '26px', fontWeight: 700, color: '#0F0F10', margin: '0 0 4px' }}>{greeting}, {firstName}!</h1>
                    <div style={{ fontSize: '14px', color: '#6B7280' }}>Kirana store intelligence for today.</div>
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
                    <rect x="25" y="35" width="50" height="35" rx="4" fill={MID} opacity="0.5" />
                    <path d="M 35 35 L 30 20 L 70 20 L 65 35" fill={ACCENT} opacity="0.5" />
                    <circle cx="35" cy="72" r="4" fill={DARK} />
                    <circle cx="65" cy="72" r="4" fill={DARK} />
                </svg>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <StatCard label="Stock Health" value={stats?.stockHealth || 100} sub="inventory adequate" accentColor={ACCENT} isPercent />
                <StatCard label="Low Stock" value={stats?.lowStockCount || 0} sub="items need reorder" accentColor={ACCENT} danger />
                <StatCard label="Today's Revenue" value={Math.round(stats?.todayRevenue || 0)} sub="earned today" accentColor={ACCENT} />
                <StatCard label="Total Products" value={stats?.totalProducts || 0} sub="in inventory" accentColor={ACCENT} />
            </div>

            {/* Main Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: '20px' }}>
                {/* Revenue Chart */}
                <CardShell>
                    <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Revenue — Last 7 Days</div>
                    <ResponsiveContainer width="100%" height={240}>
                        <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                            <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="sold" name="Units Sold" fill={ACCENT} radius={[4, 4, 0, 0]} barSize={28} animationDuration={1000} />
                            <Line dataKey="revenue" name="Revenue" stroke={MID} strokeWidth={2} strokeDasharray="4 3" dot={false} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </CardShell>

                {/* Right Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* Temperature Intelligence */}
                    <div style={{ background: `linear-gradient(135deg, ${LIGHT}, white)`, border: `1px solid ${MID}`, borderRadius: '16px', padding: '20px' }}>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '12px' }}>Smart Stock Intelligence</div>
                        {suggestions ? suggestions.map((s, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '8px 0', borderTop: i > 0 ? '1px solid #DCFCE7' : 'none', gap: '8px' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F0F10' }}>{s.product}</div>
                                    <div style={{ fontSize: '12px', color: '#6B7280' }}>{s.reason}</div>
                                </div>
                                <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', flexShrink: 0, background: s.urgency === 'High' ? '#DCFCE7' : s.urgency === 'Medium' ? '#FEF3C7' : '#F3F4F6', color: s.urgency === 'High' ? ACCENT : s.urgency === 'Medium' ? '#D97706' : '#6B7280' }}>{s.action}</span>
                            </div>
                        )) : <div style={{ fontSize: '13px', color: '#9CA3AF' }}>Loading suggestions...</div>}
                    </div>

                    {/* Reorder Card */}
                    {lowStock.length > 0 && (
                        <CardShell>
                            <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '12px' }}>Reorder Needed</div>
                            {lowStock.slice(0, 3).map(item => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderTop: '1px solid #F3F4F6', fontSize: '13px' }}>
                                    <span style={{ color: '#374151' }}>{item.productName}</span>
                                    <span style={{ color: '#EF4444', fontWeight: 600 }}>{item.currentStock} left</span>
                                </div>
                            ))}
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
