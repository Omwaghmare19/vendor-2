import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getRecentSales, getInventory } from '../../lib/db'
import { CardShell, Shimmer } from './dashboardHelpers'
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart, Line } from 'recharts'

const TYPE_ACCENT = {
    food: { color: '#F97316', light: '#FFF4ED', mid: '#FDBA74' },
    medical: { color: '#0EA5E9', light: '#F0F9FF', mid: '#7DD3FC' },
    kirana: { color: '#16A34A', light: '#F0FDF4', mid: '#86EFAC' },
    retail: { color: '#8B5CF6', light: '#F5F3FF', mid: '#C4B5FD' }
}

const PIE_COLORS_MAP = {
    food: ['#F97316', '#FB923C', '#FDBA74', '#FED7AA', '#FFF4ED'],
    medical: ['#0EA5E9', '#38BDF8', '#7DD3FC', '#BAE6FD', '#E0F2FE'],
    kirana: ['#16A34A', '#22C55E', '#86EFAC', '#BBF7D0', '#DCFCE7'],
    retail: ['#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#EDE9FE']
}

export default function AnalyticsPage() {
    const { user, businessType } = useAuth()
    const { color, light, mid } = TYPE_ACCENT[businessType] || TYPE_ACCENT.food
    const pieColors = PIE_COLORS_MAP[businessType] || PIE_COLORS_MAP.food

    const [sales, setSales] = useState([])
    const [inventory, setInventory] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!user) return
        Promise.all([
            getRecentSales(user.uid, 30),
            getInventory(user.uid)
        ]).then(([salesRes, invRes]) => {
            setSales(salesRes.data.reverse())
            setInventory(invRes.data)
            setLoading(false)
        })
    }, [user])

    // Derived data
    const chartData = sales.map(s => ({
        date: s.date ? s.date.slice(5) : '',
        sold: s.unitsSold || 0,
        prepared: s.unitsPrepared || 0,
        wasted: s.unitsWasted || 0,
        revenue: (s.unitsSold || 0) * (s.sellingPrice || 0)
    }))

    const topProducts = sales.reduce((acc, s) => {
        acc[s.productName] = (acc[s.productName] || 0) + (s.unitsSold || 0)
        return acc
    }, {})
    const pieData = Object.entries(topProducts).slice(0, 5).map(([name, value]) => ({ name, value }))
    const pieTotal = pieData.reduce((s, d) => s + d.value, 0)

    // Heatmap
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const heatmapData = days.map(day => {
        const daySales = sales.filter(s => {
            const d = new Date(s.createdAt?.seconds ? s.createdAt.seconds * 1000 : null)
            return d.toLocaleDateString('en-IN', { weekday: 'short' }).startsWith(day.slice(0, 3))
        })
        return {
            day,
            value: daySales.reduce((s, l) => s + (l.unitsSold || 0), 0)
        }
    })
    const maxHeat = Math.max(...heatmapData.map(d => d.value), 1)

    if (loading) return (
        <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[1, 2, 3].map(i => <Shimmer key={i} height={200} />)}
        </div>
    )

    return (
        <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
                <h2 style={{ fontFamily: 'Sora', fontSize: '22px', fontWeight: 700, color: '#0F0F10', margin: '0 0 4px' }}>Analytics</h2>
                <div style={{ fontSize: '14px', color: '#6B7280' }}>Insights from your last 30 days of activity</div>
            </div>

            {/* Overview Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '35% 1fr', gap: '20px' }}>
                {/* Donut */}
                <CardShell>
                    <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Top Products by Volume</div>
                    {pieData.length > 0 ? (
                        <>
                            <ResponsiveContainer width="100%" height={200}>
                                <PieChart>
                                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} animationDuration={1000}>
                                        {pieData.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                                {pieData.map((d, i) => (
                                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: pieColors[i % pieColors.length] }} />
                                            <span style={{ color: '#374151' }}>{d.name}</span>
                                        </div>
                                        <span style={{ fontWeight: 600, color: '#0F0F10' }}>{pieTotal ? Math.round((d.value / pieTotal) * 100) : 0}%</span>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', fontSize: '14px' }}>Log sales to see analytics</div>}
                </CardShell>

                {/* 30-day Chart */}
                <CardShell>
                    <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>30-Day Sales Trend</div>
                    <ResponsiveContainer width="100%" height={240}>
                        <ComposedChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="areaGrad30" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={color} stopOpacity={0.12} />
                                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} interval={3} />
                            <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <Tooltip />
                            <Area dataKey="sold" stroke={color} fill="url(#areaGrad30)" strokeWidth={2} animationDuration={1200} />
                            <Line dataKey="wasted" stroke="#EF4444" strokeWidth={1.5} dot={false} animationDuration={1200} />
                        </ComposedChart>
                    </ResponsiveContainer>
                </CardShell>
            </div>

            {/* Heatmap Section */}
            <CardShell>
                <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Weekly Sales Pattern</div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {heatmapData.map((d, i) => {
                        const intensity = d.value / maxHeat
                        return (
                            <div key={d.day} title={`${d.day}: ${d.value} units`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                                <div style={{ width: '100%', paddingTop: '100%', position: 'relative' }}>
                                    <div style={{
                                        position: 'absolute', inset: 0, borderRadius: '8px', cursor: 'default',
                                        background: intensity > 0 ? color : '#F3F4F6', opacity: intensity > 0 ? (0.15 + intensity * 0.85) : 1,
                                        transition: 'all 0.3s ease', border: `1px solid ${intensity > 0 ? color + '30' : '#E5E7EB'}`,
                                        animation: `countUp 0.5s ease ${i * 0.07}s both`
                                    }} />
                                </div>
                                <div style={{ fontSize: '11px', color: '#9CA3AF', fontWeight: 500 }}>{d.day}</div>
                                <div style={{ fontSize: '11px', fontWeight: 600, color: intensity > 0.5 ? color : '#6B7280' }}>{d.value}</div>
                            </div>
                        )
                    })}
                </div>
            </CardShell>

            {/* Bottom specific section */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {/* Top items bar chart */}
                <CardShell>
                    <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Volume by Product</div>
                    {pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={180}>
                            <BarChart data={pieData.slice(0, 5)} layout="vertical" margin={{ left: 0, right: 16 }}>
                                <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} width={80} />
                                <Tooltip />
                                <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} animationDuration={1000} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', fontSize: '14px' }}>No data yet</div>}
                </CardShell>

                {/* Inventory health */}
                <CardShell>
                    <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Inventory Health</div>
                    {inventory.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {inventory.slice(0, 6).map(item => {
                                const health = item.reorderLevel > 0 ? Math.min(100, (item.currentStock / item.reorderLevel) * 50) : 60
                                const isLow = item.currentStock <= item.reorderLevel
                                return (
                                    <div key={item.id}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                                            <span style={{ color: '#374151', fontWeight: 500 }}>{item.productName}</span>
                                            <span style={{ color: isLow ? '#EF4444' : '#16A34A', fontWeight: 600 }}>{item.currentStock} {item.unitType}</span>
                                        </div>
                                        <div style={{ height: '6px', background: '#F3F4F6', borderRadius: '999px', overflow: 'hidden' }}>
                                            <div style={{ height: '100%', width: `${health}%`, background: isLow ? '#EF4444' : color, borderRadius: '999px', transition: 'width 1s ease' }} />
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ) : <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', fontSize: '14px' }}>Add inventory items</div>}
                </CardShell>
            </div>
        </div>
    )
}
