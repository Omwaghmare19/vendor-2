import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getRecentSales, getInventory, saveForecast, getForecastHistory } from '../../lib/db'
import { getGeminiJSON } from '../../lib/gemini'
import { getSeason, getUpcomingFestivals, formatINR } from '../../lib/utils'
import { toast } from 'react-hot-toast'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { CardShell, Shimmer } from './dashboardHelpers'

const TYPE_ACCENT = {
    food: { color: '#F97316', light: '#FFF4ED', mid: '#FDBA74' },
    medical: { color: '#0EA5E9', light: '#F0F9FF', mid: '#7DD3FC' },
    kirana: { color: '#16A34A', light: '#F0FDF4', mid: '#86EFAC' },
    retail: { color: '#8B5CF6', light: '#F5F3FF', mid: '#C4B5FD' }
}

const PAGE_TITLE = {
    food: 'Demand Forecast', medical: 'Stock Demand Forecast',
    kirana: 'Inventory Forecast', retail: 'Sales & Trend Forecast'
}

const WEATHER_OPTIONS = ['Clear', 'Cloudy', 'Rainy', 'Hot']
const FESTIVALS = ['None', 'Holi', 'Eid', 'Diwali', 'Navratri', 'Ganesh Chaturthi', 'Independence Day']
const SEASONS = ['Summer', 'Monsoon', 'Post-Monsoon', 'Winter']

export default function ForecastPage() {
    const { user, businessType } = useAuth()
    const { color, light, mid } = TYPE_ACCENT[businessType] || TYPE_ACCENT.food

    const season = getSeason()
    const weekday = new Date().toLocaleDateString('en-IN', { weekday: 'long' })
    const month = new Date().toLocaleDateString('en-IN', { month: 'long' })

    const [city, setCity] = useState('Mumbai')
    const [weather, setWeather] = useState('Clear')
    const [festival, setFestival] = useState('None')
    const [productName, setProductName] = useState('')
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [history, setHistory] = useState([])

    useEffect(() => {
        if (user) getForecastHistory(user.uid).then(r => setHistory(r.data || []))
    }, [user])

    const buildPrompt = (sales, inventory) => {
        const salesSummary = sales.map(s => `${s.date}: sold ${s.unitsSold} ${s.productName}`).join(', ')
        const inv = inventory.map(i => `${i.productName}: ${i.currentStock} ${i.unitType}`).join(', ')
        const festivalContext = festival !== 'None' ? `Festival: ${festival}.` : ''

        if (businessType === 'food') {
            return `You are a demand forecasting AI for a street food vendor in India. ${festivalContext} City: ${city}, Weather: ${weather}, Day: ${weekday}, Season: ${season}. Recent sales: ${salesSummary || 'No data'}. Product: ${productName || 'main item'}. 
Respond only with valid JSON: {"predictedUnits":120,"confidence":"82%","reasoning":"Explanation here","weatherImpact":"+10%","dayImpact":"+5%","festivalImpact":"${festival !== 'None' ? '+20%' : '0%'}","baselineAvg":100}`
        }
        if (businessType === 'medical') {
            return `You are a pharmacy stock demand forecasting AI in India. Season: ${season}, Month: ${month}, City: ${city}. Inventory: ${inv || 'No data'}.
Respond only with valid JSON: {"highDemandItems":[{"medicine":"Paracetamol","currentStock":50,"suggestedOrder":100,"reason":"Fever season"}],"seasonalAlert":"Buy more ORS and Antifungal for monsoon","confidence":"High"}`
        }
        if (businessType === 'kirana') {
            return `You are a kirana store inventory forecasting AI in India. ${festivalContext} Season: ${season}, Month: ${month}, City: ${city}. Inventory: ${inv || 'No data'}.
Respond only with valid JSON: {"reorderList":[{"product":"Cold Drinks","urgency":"High","suggestOrder":50,"reason":"Summer demand"}],"festivalPrepAdvice":"Stock up on sweets and pooja items","deadStockAlert":["Old brand chips"]}`
        }
        return `You are a retail shop forecasting AI for India. Season: ${season}, Month: ${month}, City: ${city}. ${festivalContext}
Respond only with valid JSON: {"slowMovers":[{"category":"Formal Wear","advice":"Discount 15%"}],"trendingCategories":[{"category":"Ethnic Wear","reason":"Festival season"}],"seasonalOpportunity":"Stock summer casuals now"}`
    }

    const handleForecast = async () => {
        setLoading(true)
        const [salesRes, invRes] = await Promise.all([
            getRecentSales(user.uid, 14),
            getInventory(user.uid)
        ])
        const prompt = buildPrompt(salesRes.data, invRes.data)
        const { data, error } = await getGeminiJSON(prompt)
        setLoading(false)
        if (error || !data) { toast.error('Failed to generate forecast. Try again.'); return }
        setResult(data)
        await saveForecast(user.uid, { businessType, result: data, context: { city, weather, festival, season } })
        const histRes = await getForecastHistory(user.uid)
        setHistory(histRes.data || [])
        toast.success('Forecast generated!')
    }

    const chartData = Array.from({ length: 7 }, (_, i) => ({
        day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        demand: result ? Math.round((businessType === 'food' ? result.predictedUnits : 80) * (0.85 + Math.random() * 0.3)) : 0
    }))

    return (
        <div style={{ padding: '32px' }}>
            <div style={{ marginBottom: '24px' }}>
                <h2 style={{ fontFamily: 'Sora', fontSize: '22px', fontWeight: 700, color: '#0F0F10', margin: '0 0 4px' }}>{PAGE_TITLE[businessType]}</h2>
                <div style={{ fontSize: '14px', color: '#6B7280' }}>Powered by Google Gemini AI</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '60% 1fr', gap: '24px' }}>
                {/* LEFT - Generator */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <CardShell style={{ padding: '28px' }}>
                        <div style={{ fontFamily: 'Sora', fontSize: '16px', fontWeight: 700, color: '#0F0F10', marginBottom: '20px' }}>Forecast Parameters</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>City</label>
                                <input value={city} onChange={e => setCity(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} placeholder="e.g. Mumbai, Delhi, Ahmedabad" />
                            </div>

                            {businessType === 'food' && (
                                <div>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Product Name</label>
                                    <input value={productName} onChange={e => setProductName(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box' }}
                                        placeholder="e.g. Panipuri, Masala Chai" onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                                </div>
                            )}

                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Weather</label>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    {WEATHER_OPTIONS.map(w => (
                                        <button key={w} type="button" onClick={() => setWeather(w)} style={{
                                            padding: '7px 14px', borderRadius: '999px', fontSize: '13px', fontWeight: 500,
                                            border: '1.5px solid', cursor: 'pointer', background: weather === w ? color : 'white',
                                            borderColor: weather === w ? color : '#E5E7EB', color: weather === w ? 'white' : '#6B7280'
                                        }}>{w}</button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Upcoming Festival</label>
                                <select value={festival} onChange={e => setFestival(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #E5E7EB', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box' }}>
                                    {FESTIVALS.map(f => <option key={f}>{f}</option>)}
                                </select>
                            </div>

                            <button onClick={handleForecast} disabled={loading} style={{
                                width: '100%', height: '48px', background: color, color: 'white', border: 'none',
                                borderRadius: '12px', fontFamily: 'Sora', fontSize: '15px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                                opacity: loading ? 0.8 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                            }}>
                                {loading ? (
                                    <><div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spinGlow 0.7s linear infinite' }} />Analyzing with Gemini AI...</>
                                ) : 'Generate AI Forecast'}
                            </button>
                        </div>
                    </CardShell>

                    {/* Result Card */}
                    {result && (
                        <div style={{ background: color, borderRadius: '20px', padding: '36px', animation: 'fadeUp 0.4s ease', boxShadow: `0 12px 40px ${color}35` }}>
                            {businessType === 'food' && (
                                <>
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'rgba(255,255,255,0.8)', marginBottom: '8px' }}>Tomorrow's Recommendation</div>
                                    <div style={{ fontFamily: 'Sora', fontSize: '80px', fontWeight: 900, color: 'white', lineHeight: 1 }}>{result.predictedUnits}</div>
                                    <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', marginBottom: '20px' }}>units to prepare</div>
                                    <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: '999px', padding: '4px 14px', fontSize: '13px', marginBottom: '20px', fontWeight: 500 }}>Confidence: {result.confidence}</div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                                        {[['Weather Impact', result.weatherImpact], ['Day Impact', result.dayImpact], ['Festival', result.festivalImpact], ['Baseline Avg', result.baselineAvg + ' units']].map(([k, v]) => (
                                            <div key={k} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '10px', padding: '12px' }}>
                                                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.8)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>{k}</div>
                                                <div style={{ fontSize: '15px', fontWeight: 700, color: 'white' }}>{v}</div>
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '16px', fontSize: '13px', color: 'rgba(255,255,255,0.95)', lineHeight: 1.6 }}>{result.reasoning}</div>
                                </>
                            )}
                            {businessType === 'medical' && (
                                <>
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'rgba(255,255,255,0.8)', marginBottom: '16px' }}>High Demand Forecast</div>
                                    {result.highDemandItems?.map((item, i) => (
                                        <div key={i} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '16px', marginBottom: '10px' }}>
                                            <div style={{ fontWeight: 700, color: 'white', marginBottom: '4px' }}>{item.medicine}</div>
                                            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', marginBottom: '8px' }}>{item.reason}</div>
                                            <div style={{ fontSize: '13px', color: 'white', fontWeight: 600 }}>Order {item.suggestedOrder} units (current: {item.currentStock})</div>
                                        </div>
                                    ))}
                                    <div style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '12px', padding: '14px', fontSize: '13px', color: 'white', marginTop: '8px', fontWeight: 500 }}>{result.seasonalAlert}</div>
                                </>
                            )}
                            {businessType === 'kirana' && (
                                <>
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'rgba(255,255,255,0.8)', marginBottom: '16px' }}>Reorder Intelligence</div>
                                    {result.reorderList?.map((item, i) => (
                                        <div key={i} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '14px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <div style={{ fontWeight: 700, color: 'white' }}>{item.product}</div>
                                                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>{item.reason}</div>
                                            </div>
                                            <div style={{ fontSize: '12px', fontWeight: 600, padding: '4px 10px', borderRadius: '999px', background: 'white', color: item.urgency === 'High' ? '#16A34A' : '#D97706' }}>Order {item.suggestOrder}</div>
                                        </div>
                                    ))}
                                    {result.festivalPrepAdvice && <div style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '12px', padding: '14px', fontSize: '13px', color: 'white', marginTop: '8px', fontWeight: 500 }}>{result.festivalPrepAdvice}</div>}
                                </>
                            )}
                            {businessType === 'retail' && (
                                <>
                                    <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'rgba(255,255,255,0.8)', marginBottom: '16px' }}>Trend Intelligence</div>
                                    {result.trendingCategories?.map((t, i) => (
                                        <div key={i} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '14px', marginBottom: '8px' }}>
                                            <div style={{ fontWeight: 700, color: 'white' }}>{t.category}</div>
                                            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>{t.reason}</div>
                                        </div>
                                    ))}
                                    {result.seasonalOpportunity && <div style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '12px', padding: '14px', fontSize: '13px', color: 'white', marginTop: '8px', fontWeight: 500 }}>{result.seasonalOpportunity}</div>}
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* RIGHT */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* 7-day projection chart */}
                    <CardShell>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '16px' }}>7-Day Demand Outlook</div>
                        <ResponsiveContainer width="100%" height={160}>
                            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={color} stopOpacity={0.15} />
                                        <stop offset="95%" stopColor={color} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                                <Tooltip />
                                <Area dataKey="demand" stroke={color} fill="url(#forecastGrad)" strokeWidth={2} animationDuration={1000} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardShell>

                    {/* Forecast History */}
                    <CardShell>
                        <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '14px' }}>Forecast History</div>
                        {history.length === 0 ? (
                            <div style={{ fontSize: '13px', color: '#9CA3AF', padding: '16px 0' }}>No forecasts yet. Generate your first forecast!</div>
                        ) : history.map((h, i) => (
                            <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderTop: i > 0 ? '1px solid #F3F4F6' : 'none', fontSize: '13px' }}>
                                <span style={{ color: '#374151' }}>{h.forecastDate}</span>
                                <span style={{ background: light, color: color, borderRadius: '999px', padding: '2px 10px', fontSize: '11px', fontWeight: 600 }}>{h.businessType}</span>
                            </div>
                        ))}
                    </CardShell>
                </div>
            </div>
        </div>
    )
}
