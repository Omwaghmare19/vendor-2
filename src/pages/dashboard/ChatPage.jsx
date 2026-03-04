import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getGeminiResponse, SYSTEM_PROMPTS } from '../../lib/gemini'
import { saveChatHistory, loadChatHistory, getDashboardStats } from '../../lib/db'

const SUGGESTED_PROMPTS = {
    food: [
        "How many units should I prepare tomorrow?",
        "It's going to rain heavily today. Should I prepare less?",
        "Diwali is in 3 days. How should I adjust quantities?",
        "I wasted 80 units yesterday. How do I fix this?",
        "What should I price my special thali this weekend?"
    ],
    medical: [
        "What medicines should I stock up for monsoon season?",
        "Which items are likely to expire in the next 30 days?",
        "It's peak summer — what should I reorder today?",
        "How do I reduce dead stock in my pharmacy?",
        "What OTC items have highest demand in my area?"
    ],
    kirana: [
        "Temperature is 42°C today. What should I stock?",
        "Salary day is tomorrow. What sells more?",
        "Holi is next week. How should I plan inventory?",
        "I have too much cooking oil — how to clear it?",
        "What cold drinks should I reorder right now?"
    ],
    retail: [
        "What fashion trends are popular this season?",
        "I have dead stock from last winter. How to clear it?",
        "Festive season is coming. What should I buy?",
        "Which categories have the best margins right now?",
        "How can I improve my inventory turnover rate?"
    ]
}

const GREETINGS = {
    food: "Hi! I'm your VendorIQ food intelligence assistant. Ask me anything about prep quantities, weather impact, festival demand, or waste reduction.",
    medical: "Hi! I'm your VendorIQ pharmacy assistant. Ask me about seasonal demand, expiry management, reorder planning, or temperature-based stocking.",
    kirana: "Hi! I'm your VendorIQ kirana assistant. Ask me about temperature-driven demand, festival stocking, salary-cycle patterns, or bulk ordering.",
    retail: "Hi! I'm your VendorIQ retail assistant. Ask me about fashion trends, festival collections, dead stock clearance, or seasonal buying."
}

const BT_ACCENT = {
    food: '#FF6B1A', medical: '#0EA5E9', kirana: '#22C55E', retail: '#A855F7'
}

export default function ChatPage() {
    const { user, businessType } = useAuth()
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [stats, setStats] = useState(null)
    const [initDone, setInitDone] = useState(false)
    const messagesEndRef = useRef(null)
    const inputRef = useRef(null)

    const accent = BT_ACCENT[businessType] || '#FF6B1A'
    const hasApiKey = !!import.meta.env.VITE_GEMINI_API_KEY

    // Initialize chat
    useEffect(() => {
        if (!businessType || initDone) return

        const greeting = {
            role: 'assistant',
            content: GREETINGS[businessType] || GREETINGS.food,
            timestamp: new Date().toISOString()
        }

        async function init() {
            if (user?.uid) {
                try {
                    const history = await loadChatHistory(user.uid)
                    if (history && history.length > 0) {
                        setMessages([greeting, ...history.slice(-20)])
                    } else {
                        setMessages([greeting])
                    }
                } catch {
                    setMessages([greeting])
                }

                try {
                    const s = await getDashboardStats(user.uid)
                    setStats(s.data)
                } catch { /* non-critical */ }
            } else {
                setMessages([greeting])
            }
            setInitDone(true)
        }

        init()
    }, [user, businessType, initDone])

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isLoading])

    async function sendMessage(text) {
        const trimmed = (text || input).trim()
        if (!trimmed || isLoading) return

        const userMsg = {
            role: 'user',
            content: trimmed,
            timestamp: new Date().toISOString()
        }

        const newMessages = [...messages, userMsg]
        setMessages(newMessages)
        setInput('')
        setIsLoading(true)
        inputRef.current?.focus()

        try {
            const systemPrompt = SYSTEM_PROMPTS[businessType] || SYSTEM_PROMPTS.food
            const contextStr = stats
                ? `Business context: Total items: ${stats.totalProducts || 0}, Low stock items: ${stats.lowStockCount || 0}, Today's revenue: ₹${stats.todayRevenue || 0}`
                : 'No recent data available.'

            // Pass last 10 messages as history (excluding greeting and current)
            const chatHistory = newMessages
                .slice(1) // skip greeting
                .slice(-10, -1) // last 10 except current

            const prompt = `${contextStr}\n\nUser question: ${trimmed}`

            const { data, error } = await getGeminiResponse(
                systemPrompt,
                prompt,
                chatHistory
            )

            const assistantMsg = {
                role: 'assistant',
                content: error
                    ? `I'm having trouble connecting. Error: ${error}`
                    : data,
                timestamp: new Date().toISOString(),
                isError: !!error
            }

            const finalMessages = [...newMessages, assistantMsg]
            setMessages(finalMessages)

            // Save to Firestore (last 20, skip greeting)
            if (user?.uid && !error) {
                try {
                    await saveChatHistory(user.uid, finalMessages.slice(1).slice(-20))
                } catch { /* non-critical */ }
            }
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Connection failed. Make sure VITE_GEMINI_API_KEY is configured in your .env file.',
                timestamp: new Date().toISOString(),
                isError: true
            }])
        } finally {
            setIsLoading(false)
        }
    }

    function handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    return (
        <div style={{
            display: 'flex', gap: '20px', height: 'calc(100vh - 64px)',
            overflow: 'hidden', padding: '24px', fontFamily: 'Inter, sans-serif'
        }}>
            {/* API Key warning banner */}
            {!hasApiKey && (
                <div style={{
                    position: 'absolute', top: '76px', left: '252px', right: '24px',
                    background: '#FFFBEB', border: '1px solid #FDE68A', borderLeft: '4px solid #F59E0B',
                    borderRadius: '8px', padding: '12px 16px', fontSize: '13px', color: '#92400E',
                    fontWeight: 500, zIndex: 10
                }}>
                    ⚠️ Gemini API key not configured. Add VITE_GEMINI_API_KEY to your .env file.
                </div>
            )}

            {/* LEFT: Suggestions */}
            <div style={{ width: '260px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Context card */}
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #E8EDF5', padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                    <p style={{ fontSize: '11px', color: accent, fontWeight: 700, letterSpacing: '1.5px', marginBottom: '10px' }}>AI CONTEXT</p>
                    {stats ? (
                        <div style={{ fontSize: '13px', color: '#64748B', lineHeight: 2 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Total items</span><span style={{ fontWeight: 600, color: '#0F172A' }}>{stats.totalProducts || 0}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Low stock</span><span style={{ fontWeight: 600, color: stats.lowStockCount > 0 ? '#EF4444' : '#16A34A' }}>{stats.lowStockCount || 0}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Today's sales</span><span style={{ fontWeight: 600, color: '#0F172A' }}>₹{stats.todayRevenue || 0}</span>
                            </div>
                        </div>
                    ) : (
                        <p style={{ fontSize: '13px', color: '#9CA3AF' }}>Loading context...</p>
                    )}
                </div>

                {/* Suggested prompts */}
                <div style={{ background: '#fff', borderRadius: '16px', border: '1px solid #E8EDF5', padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', flex: 1, overflow: 'auto' }}>
                    <p style={{ fontSize: '11px', color: accent, fontWeight: 700, letterSpacing: '1.5px', marginBottom: '12px' }}>TRY ASKING</p>
                    {(SUGGESTED_PROMPTS[businessType] || SUGGESTED_PROMPTS.food).map((prompt, i) => (
                        <button
                            key={i}
                            onClick={() => sendMessage(prompt)}
                            disabled={isLoading}
                            style={{
                                display: 'block', width: '100%', textAlign: 'left',
                                padding: '10px 12px', background: '#F7F9FC',
                                border: '1px solid #E8EDF5', borderRadius: '10px',
                                cursor: 'pointer', fontSize: '13px', color: '#374151',
                                lineHeight: 1.5, marginBottom: '8px', fontFamily: 'Inter, sans-serif',
                                transition: 'all 0.15s', opacity: isLoading ? 0.5 : 1
                            }}
                            onMouseEnter={e => { if (!isLoading) { e.currentTarget.style.borderColor = accent; e.currentTarget.style.background = '#fff' } }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = '#E8EDF5'; e.currentTarget.style.background = '#F7F9FC' }}
                        >
                            {prompt}
                        </button>
                    ))}
                </div>
            </div>

            {/* RIGHT: Chat */}
            <div style={{
                flex: 1, display: 'flex', flexDirection: 'column',
                background: '#fff', borderRadius: '16px',
                border: '1px solid #E8EDF5',
                boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                overflow: 'hidden'
            }}>
                {/* Header */}
                <div style={{ padding: '16px 24px', borderBottom: '1px solid #E8EDF5', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#22C55E', boxShadow: '0 0 0 3px rgba(34,197,94,0.2)' }} />
                    <div>
                        <p style={{ fontWeight: 700, fontSize: '15px', color: '#0F172A', margin: 0, fontFamily: 'Sora, sans-serif' }}>VendorIQ AI Assistant</p>
                        <p style={{ fontSize: '12px', color: '#9CA3AF', margin: 0 }}>Powered by Google Gemini · {businessType} specialist</p>
                    </div>
                </div>

                {/* Messages */}
                <div style={{ flex: 1, overflow: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', background: '#F7F9FC' }}>
                    {messages.map((msg, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', animation: 'fadeIn 0.25s ease' }}>
                            {msg.role === 'assistant' && (
                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: accent, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 800, color: '#fff', marginRight: '10px', marginTop: '2px', fontFamily: 'Sora, sans-serif' }}>V</div>
                            )}
                            <div style={{
                                maxWidth: '70%', padding: '12px 16px',
                                borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                background: msg.role === 'user' ? accent : msg.isError ? '#FEF2F2' : '#fff',
                                color: msg.role === 'user' ? '#fff' : msg.isError ? '#EF4444' : '#1F2937',
                                fontSize: '14px', lineHeight: 1.7,
                                border: msg.role === 'user' ? 'none' : `1px solid ${msg.isError ? '#FEE2E2' : '#E8EDF5'}`,
                                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                                whiteSpace: 'pre-wrap', wordBreak: 'break-word'
                            }}>
                                {msg.content}
                            </div>
                        </div>
                    ))}

                    {isLoading && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', animation: 'fadeIn 0.25s ease' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: accent, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 800, color: '#fff', fontFamily: 'Sora, sans-serif' }}>V</div>
                            <div style={{ padding: '14px 20px', background: '#fff', borderRadius: '18px 18px 18px 4px', border: '1px solid #E8EDF5', display: 'flex', gap: '6px', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                                {[0, 1, 2].map(j => (
                                    <div key={j} style={{ width: '7px', height: '7px', borderRadius: '50%', background: accent, animation: `bounce 1s infinite ${j * 0.15}s` }} />
                                ))}
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input bar */}
                <div style={{ padding: '16px 24px', borderTop: '1px solid #E8EDF5', display: 'flex', gap: '12px', alignItems: 'flex-end', background: '#fff' }}>
                    <textarea
                        ref={inputRef}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask anything about your business... (Enter to send)"
                        rows={1}
                        style={{
                            flex: 1, padding: '12px 16px',
                            background: '#F7F9FC',
                            border: `1.5px solid ${input ? accent : '#E8EDF5'}`,
                            borderRadius: '12px', fontSize: '14px', color: '#1F2937',
                            resize: 'none', outline: 'none', lineHeight: 1.6,
                            transition: 'border-color 0.2s', maxHeight: '120px',
                            overflow: 'auto', fontFamily: 'Inter, sans-serif'
                        }}
                    />
                    <button
                        onClick={() => sendMessage()}
                        disabled={!input.trim() || isLoading}
                        style={{
                            width: '44px', height: '44px', borderRadius: '12px',
                            background: !input.trim() || isLoading ? '#E8EDF5' : accent,
                            border: 'none', cursor: !input.trim() || isLoading ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            transition: 'all 0.2s', flexShrink: 0
                        }}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                            <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z"
                                stroke={!input.trim() || isLoading ? '#9CA3AF' : '#fff'}
                                strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    )
}
