import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getDashboardStats, getRecentSales, getLowStockItems } from '../../lib/db'
import { getGeminiResponse, getGeminiJSON } from '../../lib/gemini'
import { getSeason, getGreeting, formatINR } from '../../lib/utils'
import { StatCard, CardShell, Shimmer, QuickActions } from './dashboardHelpers'
import { PieChart, Pie, Cell, Tooltip, Legend, AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'

const ACCENT = '#8B5CF6', LIGHT = '#F5F3FF', MID = '#C4B5FD', DARK = '#7C3AED'
const PIE_COLORS = ['#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#EDE9FE']

export default function RetailDashboard() {
    const { user, userProfile } = useAuth()
    const [stats, setStats] = useState(null)
    const [weekly, setWeekly] = useState([])
    const [lowStock, setLowStock] = useState([])
    const [insight, setInsight] = useState(null)
    const [trends, setTrends] = useState(null)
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

            const insightPrompt = `Give ONE retail trend tip for a local shop in India. Season: ${season}. Max 12 words. No emojis. Action verb first.`
            const insightRes = await getGeminiResponse(insightPrompt)
            if (insightRes.data) setInsight(insightRes.data)

            const trendsPrompt = `You are a retail trend advisor India. Season: ${season}, Month: ${month}. Give 3 current trending product recommendations. Respond only with valid JSON: {"trends":[{"category":"Ethnic Wear","trend":"Festival season demand rising","action":"Stock kurtas and sarees","opportunity":"High"},{"category":"Footwear","trend":"Sandals trending for summer","action":"Increase sandal inventory","opportunity":"High"},{"category":"Accessories","trend":"Bead jewelry popular","action":"Add to display","opportunity":"Medium"}]}`
            const trendsRes = await getGeminiJSON(trendsPrompt)
            if (trendsRes.data?.trends) setTrends(trendsRes.data.trends)
        }
        loadData()
    }, [user])

    const areaData = weekly.map(s => ({
        date: s.date ? s.date.slice(5) : '',
        revenue: (s.unitsSold || 0) * (s.sellingPrice || 0),
        sold: s.unitsSold || 0
    }))

    // Mock category data based on sales if no real data
    const pieData = weekly.length > 0
        ? [{ name: 'Clothing', value: 45 }, { name: 'Footwear', value: 25 }, { name: 'Accessories', value: 18 }, { name: 'Other', value: 12 }]
        : [{ name: 'No data', value: 1 }]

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
                    <div style={{ fontSize: '14px', color: '#6B7280' }}>Retail shop intelligence for today.</div>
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
                    <path d="M 30 60 L 40 30 L 60 30 L 70 60 Z" fill={MID} opacity="0.5" />
                    <circle cx="50" cy="25" r="6" fill={ACCENT} opacity="0.6" />
                </svg>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <StatCard label="Stock Health" value={stats?.stockHealth || 100} sub="inventory moving" accentColor={ACCENT} isPercent />
                <StatCard label="Dead Stock" value={lowStock.filter(i => i.currentStock > 0).length} sub="items not selling (30d)" accentColor={ACCENT} danger />
                <StatCard label="Today's Revenue" value={Math.round(stats?.todayRevenue || 0)} sub="earned today" accentColor={ACCENT} />
                <StatCard label="Total Products" value={stats?.totalProducts || 0} sub="in inventory" accentColor={ACCENT} />
            </div>

            {/* Main Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: '20px' }}>
                {/* Left — Charts */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <CardShell>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Sales by Category</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <ResponsiveContainer width={200} height={200}>
                                <PieChart>
                                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} animationDuration={1000}>
                                        {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ flex: 1 }}>
                                {pieData.map((d, i) => (
                                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: PIE_COLORS[i % PIE_COLORS.length] }} />
                                        <div style={{ fontSize: '13px', color: '#374151', flex: 1 }}>{d.name}</div>
                                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F0F10' }}>{d.value}%</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardShell>

                    <CardShell>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Revenue — Last 7 Days</div>
                        <ResponsiveContainer width="100%" height={140}>
                            <AreaChart data={areaData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="retailGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={ACCENT} stopOpacity={0.15} />
                                        <stop offset="95%" stopColor={ACCENT} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Area dataKey="sold" stroke={ACCENT} fill="url(#retailGrad)" strokeWidth={2} animationDuration={1000} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardShell>
                </div>

                {/* Right Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* Trend Intelligence */}
                    <div style={{ background: `linear-gradient(135deg, ${LIGHT}, white)`, border: `1px solid ${MID}`, borderRadius: '16px', padding: '20px' }}>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '12px' }}>Current Trend Intelligence</div>
                        {trends ? trends.map((t, i) => (
                            <div key={i} style={{ padding: '10px 0', borderTop: i > 0 ? '1px solid #EDE9FE' : 'none' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F0F10' }}>{t.category}</div>
                                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: t.opportunity === 'High' ? LIGHT : '#F3F4F6', color: t.opportunity === 'High' ? ACCENT : '#6B7280' }}>{t.opportunity}</span>
                                </div>
                                <div style={{ fontSize: '12px', color: '#6B7280' }}>{t.trend}</div>
                            </div>
                        )) : <div style={{ fontSize: '13px', color: '#9CA3AF' }}>Loading trends...</div>}
                    </div>

                    {/* Dead Stock */}
                    {lowStock.length > 0 && (
                        <CardShell>
                            <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '12px' }}>Action Needed</div>
                            {lowStock.slice(0, 3).map(item => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderTop: '1px solid #F3F4F6', fontSize: '13px', gap: '8px' }}>
                                    <span style={{ color: '#374151', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.productName}</span>
                                    <span style={{ fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '999px', background: LIGHT, color: ACCENT, flexShrink: 0 }}>Discount</span>
                                </div>
                            ))}
                        </CardShell>
                    )}

                    <QuickActions accent={DARK} bg={LIGHT} border={MID} links={[
                        { label: 'Log Sales', href: '/dashboard/log-sales' },
                        { label: 'Trend Forecast', href: '/dashboard/forecast' },
                        { label: 'Chat Assistant', href: '/dashboard/chat' }
                    ]} />
                </div>
            </div>
        </div>
    )
}
