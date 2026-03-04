import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { addSalesLog, getRecentSales } from '../../lib/db'
import { toast } from 'react-hot-toast'
import { CardShell } from './dashboardHelpers'

const LABELS = {
    food: { unitsPrepared: 'Units Prepared', unitsSold: 'Units Sold', productLabel: 'Food Item Name' },
    medical: { unitsPrepared: 'Opening Stock', unitsSold: 'Units Dispensed', productLabel: 'Medicine Name' },
    kirana: { unitsPrepared: 'Opening Stock', unitsSold: 'Units Sold', productLabel: 'Product Name' },
    retail: { unitsPrepared: 'Units in Stock', unitsSold: 'Units Sold', productLabel: 'Product Name' }
}

const TYPE_ACCENT = {
    food: { color: '#F97316', light: '#FFF4ED', mid: '#FDBA74' },
    medical: { color: '#0EA5E9', light: '#F0F9FF', mid: '#7DD3FC' },
    kirana: { color: '#16A34A', light: '#F0FDF4', mid: '#86EFAC' },
    retail: { color: '#8B5CF6', light: '#F5F3FF', mid: '#C4B5FD' }
}

const WEATHER_OPTIONS = ['Clear', 'Cloudy', 'Rainy', 'Hot']

export default function LogSalesPage() {
    const { user, businessType } = useAuth()
    const labels = LABELS[businessType] || LABELS.food
    const { color, light, mid } = TYPE_ACCENT[businessType] || TYPE_ACCENT.food

    const [form, setForm] = useState({
        productName: '', unitsPrepared: '', unitsSold: '',
        weather: 'Clear', isFestival: false, sellingPrice: '', notes: ''
    })
    const [loading, setLoading] = useState(false)
    const [recentLogs, setRecentLogs] = useState([])

    useEffect(() => {
        if (user) loadLogs()
    }, [user])

    const loadLogs = async () => {
        const { data } = await getRecentSales(user.uid, 7)
        setRecentLogs(data)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!form.productName || !form.unitsSold) return toast.error('Please fill product name and units sold')
        setLoading(true)
        const { error } = await addSalesLog(user.uid, { ...form, businessType })
        setLoading(false)
        if (error) { toast.error('Failed to log sales. Try again.'); return }
        toast.success('Sales logged successfully!')
        setForm({ productName: '', unitsPrepared: '', unitsSold: '', weather: 'Clear', isFestival: false, sellingPrice: '', notes: '' })
        loadLogs()
    }

    const waste = form.unitsPrepared && form.unitsSold
        ? Math.max(0, parseFloat(form.unitsPrepared) - parseFloat(form.unitsSold))
        : null

    return (
        <div style={{ padding: '32px' }}>
            <div style={{ maxWidth: '620px', margin: '0 auto' }}>
                <div style={{ marginBottom: '24px' }}>
                    <h2 style={{ fontFamily: 'Sora', fontSize: '22px', fontWeight: 700, color: '#0F0F10', margin: '0 0 4px' }}>Log Sales Entry</h2>
                    <div style={{ fontSize: '14px', color: '#6B7280' }}>Record today's sales data to power AI forecasting</div>
                </div>

                {/* Form Card */}
                <CardShell style={{ marginBottom: '24px', padding: '32px' }}>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                        {/* Product Name */}
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>{labels.productLabel}</label>
                            <input type="text" value={form.productName} onChange={e => setForm(f => ({ ...f, productName: e.target.value }))}
                                placeholder={`e.g. ${businessType === 'food' ? 'Masala Chai' : businessType === 'medical' ? 'Paracetamol 500mg' : 'Basmati Rice'}`}
                                style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box' }}
                                onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                        </div>

                        {/* Units row */}
                        <div style={{ display: 'grid', gridTemplateColumns: businessType === 'food' ? '1fr 1fr' : '1fr', gap: '12px' }}>
                            {businessType === 'food' && (
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>{labels.unitsPrepared}</label>
                                    <input type="number" min="0" value={form.unitsPrepared} onChange={e => setForm(f => ({ ...f, unitsPrepared: e.target.value }))}
                                        placeholder="0"
                                        style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box' }}
                                        onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                                </div>
                            )}
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>{labels.unitsSold}</label>
                                <input type="number" min="0" value={form.unitsSold} onChange={e => setForm(f => ({ ...f, unitsSold: e.target.value }))}
                                    placeholder="0"
                                    style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                            </div>
                        </div>

                        {/* Waste display for food */}
                        {businessType === 'food' && waste !== null && (
                            <div style={{ background: waste > 10 ? '#FEE2E2' : '#DCFCE7', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', fontWeight: 500, color: waste > 10 ? '#EF4444' : '#16A34A' }}>
                                {waste > 0 ? `Wasted: ${waste} units` : 'No waste — great!'}
                            </div>
                        )}

                        {/* Weather Pills */}
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Weather Today</label>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {WEATHER_OPTIONS.map(w => (
                                    <button key={w} type="button" onClick={() => setForm(f => ({ ...f, weather: w }))}
                                        style={{
                                            padding: '8px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 500,
                                            border: '1.5px solid', cursor: 'pointer', transition: 'all 0.2s ease',
                                            background: form.weather === w ? color : 'white',
                                            borderColor: form.weather === w ? color : '#E5E7EB',
                                            color: form.weather === w ? 'white' : '#6B7280'
                                        }}>
                                        {w}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Festival Toggle */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: '#374151' }}>Festival Day</label>
                            <button type="button" onClick={() => setForm(f => ({ ...f, isFestival: !f.isFestival }))}
                                style={{
                                    width: '44px', height: '24px', borderRadius: '999px', border: 'none', cursor: 'pointer',
                                    background: form.isFestival ? color : '#E5E7EB', position: 'relative', transition: 'background 0.2s'
                                }}>
                                <div style={{
                                    width: '18px', height: '18px', borderRadius: '50%', background: 'white',
                                    position: 'absolute', top: '3px', transition: 'left 0.2s',
                                    left: form.isFestival ? 'calc(100% - 21px)' : '3px',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                                }} />
                            </button>
                        </div>

                        {/* Selling Price */}
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Selling Price per Unit (INR) — optional</label>
                            <input type="number" min="0" step="0.01" value={form.sellingPrice} onChange={e => setForm(f => ({ ...f, sellingPrice: e.target.value }))}
                                placeholder="0.00"
                                style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box' }}
                                onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                        </div>

                        {/* Notes */}
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Notes — optional</label>
                            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                                placeholder="Any observations about today..."
                                rows={3}
                                style={{ width: '100%', padding: '11px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                                onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                        </div>

                        <button type="submit" disabled={loading} style={{
                            width: '100%', height: '48px', background: color, color: 'white',
                            border: 'none', borderRadius: '10px', fontFamily: 'Sora', fontSize: '15px', fontWeight: 600,
                            cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'all 0.2s ease'
                        }}>
                            {loading ? 'Saving...' : 'Log Sales Entry'}
                        </button>
                    </form>
                </CardShell>

                {/* Recent Logs */}
                {recentLogs.length > 0 && (
                    <CardShell>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>Recent Entries</div>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                    <tr>
                                        {['Date', 'Product', 'Sold', businessType === 'food' ? 'Wasted' : 'Revenue', 'Weather'].map(h => (
                                            <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: '#9CA3AF', fontWeight: 600, borderBottom: '1px solid #F3F4F6', whiteSpace: 'nowrap' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentLogs.map(log => (
                                        <tr key={log.id}>
                                            <td style={{ padding: '10px 12px', color: '#6B7280', borderBottom: '1px solid #F9FAFB' }}>{log.date}</td>
                                            <td style={{ padding: '10px 12px', color: '#0F0F10', fontWeight: 500, borderBottom: '1px solid #F9FAFB' }}>{log.productName}</td>
                                            <td style={{ padding: '10px 12px', color: '#0F0F10', borderBottom: '1px solid #F9FAFB' }}>{log.unitsSold}</td>
                                            <td style={{ padding: '10px 12px', borderBottom: '1px solid #F9FAFB', color: businessType === 'food' && log.unitsWasted > 5 ? '#EF4444' : '#6B7280' }}>
                                                {businessType === 'food' ? (log.unitsWasted || 0) : `₹${(log.unitsSold * (log.sellingPrice || 0)).toFixed(0)}`}
                                            </td>
                                            <td style={{ padding: '10px 12px', color: '#6B7280', borderBottom: '1px solid #F9FAFB' }}>{log.weather}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardShell>
                )}
            </div>
        </div>
    )
}
