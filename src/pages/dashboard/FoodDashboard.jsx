import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardStats, getRecentSales, getLowStockItems } from '../../lib/db'
import { getGeminiResponse, getGeminiJSON } from '../../lib/gemini'
import { getSeason, getGreeting, formatINR } from '../../lib/utils'
import { StatCard, CardShell, Shimmer, SectionLabel, QuickActions } from './dashboardHelpers'
import { BarChart, Bar, LineChart, Line, ComposedChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const ACCENT = '#F97316', LIGHT = '#FFF4ED', MID = '#FDBA74', DARK = '#EA580C'

export default function FoodDashboard() {
    const { user, userProfile } = useAuth()
    const [stats, setStats] = useState(null)
    const [weekly, setWeekly] = useState([])
    const [lowStock, setLowStock] = useState([])
    const [insight, setInsight] = useState(null)
    const [signals, setSignals] = useState(null)
    const [loading, setLoading] = useState(true)

    const firstName = userProfile?.name?.split(' ')[0] || 'Vendor'
    const greeting = getGreeting()
    const season = getSeason()
    const weekday = new Date().toLocaleDateString('en-IN', { weekday: 'long' })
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

            // Fetch Gemini insight
            const insightPrompt = `Give ONE practical tip for a street food vendor in India for today. Day: ${weekday}. Season: ${season}. Max 12 words. No emojis. Start with action verb.`
            const insightRes = await getGeminiResponse(insightPrompt)
            if (insightRes.data) setInsight(insightRes.data)

            // Fetch AI signals
            const signalsPrompt = `List 3 demand signals for a street food vendor. Day: ${weekday}, Season: ${season}. Respond only with valid JSON: {"signals":[{"icon":"weather","text":"signal text","impact":"+10%"},{"icon":"event","text":"signal text","impact":"-5%"},{"icon":"trend","text":"signal text","impact":"+8%"}]}`
            const signalsRes = await getGeminiJSON(signalsPrompt)
            if (signalsRes.data?.signals) setSignals(signalsRes.data.signals)
        }
        loadData()
    }, [user])

    const chartData = weekly.map(s => ({
        date: s.date ? s.date.slice(5) : '',
        sold: s.unitsSold || 0,
        prepared: s.unitsPrepared || 0,
    }))

    const CustomTooltip = ({ active, payload, label }) => {
        if (!active || !payload?.length) return null
        return (
            <div style={{ background: 'white', border: '1px solid #EBEBEF', borderRadius: '10px', padding: '10px 14px', fontSize: '13px', fontFamily: 'Inter' }}>
                <div style={{ fontWeight: 600, marginBottom: '4px', color: '#0F0F10' }}>{label}</div>
                {payload.map(p => <div key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</div>)}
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
            {/* Greeting Hero */}
            <div style={{
                background: `linear-gradient(135deg, ${LIGHT}, #FFFFFF)`,
                border: `1px solid ${MID}`, borderRadius: '20px',
                padding: '28px 32px', marginBottom: '24px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
                <div>
                    <h1 style={{ fontFamily: 'Sora', fontSize: '26px', fontWeight: 700, color: '#0F0F10', margin: '0 0 4px' }}>{greeting}, {firstName}!</h1>
                    <div style={{ fontSize: '14px', color: '#6B7280' }}>Food business intelligence for today.</div>
                    {insight && (
                        <div style={{
                            marginTop: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px',
                            background: LIGHT, border: `1px solid ${MID}`,
                            borderRadius: '999px', padding: '8px 16px',
                            fontSize: '13px', fontWeight: 500, color: DARK
                        }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill={DARK}><path d="M12 2L9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2z" /></svg>
                            {insight}
                        </div>
                    )}
                </div>
                <svg width="100" height="100" viewBox="0 0 100 100" style={{ animation: 'float 6s ease-in-out infinite', flexShrink: 0 }}>
                    <circle cx="50" cy="50" r="45" fill={LIGHT} stroke={MID} strokeWidth="1" />
                    <circle cx="50" cy="50" r="30" fill={MID} opacity="0.4" />
                    <circle cx="50" cy="50" r="15" fill={ACCENT} opacity="0.6" />
                </svg>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <StatCard label="Sold Today" value={stats?.todaySold || 0} sub="units sold" accentColor={ACCENT} />
                <StatCard label="Wasted Today" value={stats?.todayWasted || 0} sub="units wasted" accentColor={ACCENT} danger={stats?.todayWasted > 10} />
                <StatCard label="Low Stock" value={stats?.lowStockCount || 0} sub="items need reorder" accentColor={ACCENT} danger />
                <StatCard label="Stock Health" value={stats?.stockHealth || 100} sub="inventory adequate" accentColor={ACCENT} isPercent />
            </div>

            {/* Main Content Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: '20px' }}>
                {/* Sales Chart */}
                <CardShell>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10' }}>Sales — Last 7 Days</div>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                        <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                            <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="sold" name="Sold" fill={ACCENT} radius={[4, 4, 0, 0]} barSize={28} animationDuration={1000} />
                            <Line dataKey="prepared" name="Prepared" stroke={MID} strokeWidth={2} strokeDasharray="4 3" dot={false} animationDuration={1200} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </CardShell>

                {/* Right Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* AI Signals */}
                    <div style={{ background: `linear-gradient(135deg, ${LIGHT}, white)`, border: `1px solid ${MID}`, borderRadius: '16px', padding: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill={ACCENT}><path d="M12 2L9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2z" /></svg>
                            <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10' }}>Today's AI Signals</div>
                        </div>
                        {signals ? signals.map((s, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderTop: i > 0 ? '1px solid #F3F4F6' : 'none' }}>
                                <div style={{ fontSize: '13px', color: '#374151', flex: 1 }}>{s.text}</div>
                                <div style={{ fontSize: '12px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: s.impact?.startsWith('+') ? '#DCFCE7' : '#FEE2E2', color: s.impact?.startsWith('+') ? '#16A34A' : '#EF4444', flexShrink: 0, marginLeft: '8px' }}>{s.impact}</div>
                            </div>
                        )) : <div style={{ fontSize: '13px', color: '#9CA3AF' }}>Loading signals...</div>}
                    </div>

                    {/* Quick Actions */}
                    <QuickActions accent={DARK} bg={LIGHT} border={MID} links={[
                        { label: 'Log Today\'s Sales', href: '/dashboard/log-sales' },
                        { label: 'Get AI Forecast', href: '/dashboard/forecast' },
                        { label: 'Chat Assistant', href: '/dashboard/chat' }
                    ]} />

                    {/* Low Stock Alert */}
                    {lowStock.length > 0 && (
                        <div style={{ background: LIGHT, border: `1px solid ${MID}`, borderRadius: '16px', padding: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10' }}>Reorder Needed</div>
                                <div style={{ background: '#EF4444', color: 'white', borderRadius: '999px', padding: '2px 8px', fontSize: '11px', fontWeight: 700 }}>{lowStock.length}</div>
                            </div>
                            {lowStock.slice(0, 3).map(item => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderTop: '1px solid #F3F4F6', fontSize: '13px' }}>
                                    <span style={{ color: '#374151' }}>{item.productName}</span>
                                    <span style={{ color: '#EF4444', fontWeight: 600 }}>{item.currentStock} left</span>
                                </div>
                            ))}
                            <a href="/dashboard/inventory" style={{ display: 'block', marginTop: '10px', fontSize: '13px', color: DARK, fontWeight: 500 }}>View Inventory →</a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
