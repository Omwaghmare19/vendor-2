import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginUser, signupUser } from '../lib/auth'
import { toast } from 'react-hot-toast'

const BUSINESS_TYPES = [
    { id: 'food', color: '#FF6B1A', light: 'rgba(255,107,26,0.1)', label: 'Food Vendor', desc: 'Daily prep + waste reduction' },
    { id: 'medical', color: '#0EA5E9', light: 'rgba(14,165,233,0.1)', label: 'Medical Store', desc: 'Seasonal demand + expiry alerts' },
    { id: 'kirana', color: '#22C55E', light: 'rgba(34,197,94,0.1)', label: 'Kirana Store', desc: 'Festival stocking + inventory' },
    { id: 'retail', color: '#A855F7', light: 'rgba(168,85,247,0.1)', label: 'Retail Shop', desc: 'Trends + dead stock alerts' },
]

function PasswordStrength({ password }) {
    if (!password) return null
    const score = Math.min(4, (password.length >= 8 ? 1 : 0) + (password.match(/[A-Z]/) ? 1 : 0) + (password.match(/[0-9]/) ? 1 : 0) + (password.match(/[^a-zA-Z0-9]/) ? 1 : 0))
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
    const colors = ['', '#EF4444', '#F59E0B', '#0EA5E9', '#22C55E']
    return (
        <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                {[1, 2, 3, 4].map(i => <div key={i} style={{ flex: 1, height: '3px', borderRadius: '2px', background: i <= score ? colors[score] : '#E8EDF5', transition: 'background 0.3s' }} />)}
            </div>
            <div style={{ fontSize: '11px', color: colors[score], fontWeight: 600 }}>{labels[score]}</div>
        </div>
    )
}

function FormInput({ label, type = 'text', value, onChange, id, autoComplete }) {
    const [focused, setFocused] = useState(false)
    return (
        <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px', letterSpacing: '0.5px', fontFamily: 'Inter, sans-serif' }}>{label.toUpperCase()}</label>
            <input
                id={id} type={type} value={value} onChange={onChange}
                autoComplete={autoComplete}
                onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                style={{
                    width: '100%', padding: '12px 14px',
                    border: `1.5px solid ${focused ? '#FF6B1A' : '#E8EDF5'}`,
                    borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter, sans-serif',
                    outline: 'none', boxSizing: 'border-box', color: '#0F172A',
                    background: 'white', transition: 'border-color 0.2s'
                }}
            />
        </div>
    )
}

export default function LoginPage() {
    const navigate = useNavigate()
    const [isSignup, setIsSignup] = useState(false)
    const [loading, setLoading] = useState(false)
    const [showPass, setShowPass] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [confirmPass, setConfirmPass] = useState('')
    const [businessType, setBusinessType] = useState('')

    const handleLogin = async (e) => {
        e.preventDefault()
        if (!email || !password) return toast.error('Please fill in all fields')
        setLoading(true)
        const { error } = await loginUser(email, password)
        setLoading(false)
        if (error) { toast.error(error.message || 'Login failed'); return }
        toast.success('Welcome back!')
        navigate('/dashboard')
    }

    const handleSignup = async (e) => {
        e.preventDefault()
        if (!name || !email || !password) return toast.error('Please fill in all fields')
        if (!businessType) return toast.error('Please select your business type')
        if (password !== confirmPass) return toast.error('Passwords do not match')
        if (password.length < 6) return toast.error('Password must be at least 6 characters')
        setLoading(true)
        const { error } = await signupUser(name, email, password, businessType)
        setLoading(false)
        if (error) { toast.error(error.message || 'Signup failed'); return }
        toast.success('Welcome to VendorIQ!')
        navigate('/dashboard')
    }

    const reset = (signup) => { setIsSignup(signup); setEmail(''); setPassword(''); setName(''); setConfirmPass(''); setBusinessType('') }

    return (
        <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, sans-serif' }}>
            {/* LEFT VIBRANT PANEL */}
            <div style={{
                width: '45%', background: 'linear-gradient(135deg, #FF6B1A 0%, #E85A0A 100%)', display: 'flex', flexDirection: 'column',
                justifyContent: 'center', padding: '60px', position: 'relative', overflow: 'hidden'
            }}>
                {/* Background orbs */}
                <div style={{ position: 'absolute', top: '15%', right: '-10%', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', bottom: '10%', left: '-5%', width: '280px', height: '280px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '28px', fontWeight: 800, color: 'white', marginBottom: '40px' }}>
                        Vendor<span style={{ color: '#FFDBC7' }}>IQ</span>
                    </div>

                    <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '36px', fontWeight: 800, color: 'white', lineHeight: 1.2, marginBottom: '16px', letterSpacing: '-1px' }}>
                        AI-powered intelligence for every local vendor
                    </h2>
                    <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.9)', lineHeight: 1.7, marginBottom: '40px' }}>
                        Join 500+ vendors using VendorIQ to forecast demand, reduce waste, and grow profits with Google Gemini AI.
                    </p>

                    {/* Feature pills */}
                    {[
                        { icon: '📈', text: 'AI demand forecasting' },
                        { icon: '📦', text: 'Smart inventory alerts' },
                        { icon: '💬', text: 'Gemini AI chat assistant' },
                    ].map((f, i) => (
                        <div key={f.text} style={{
                            display: 'flex', alignItems: 'center', gap: '12px',
                            marginBottom: '12px', padding: '14px 18px',
                            background: 'rgba(255,255,255,0.1)',
                            border: '1px solid rgba(255,255,255,0.2)',
                            borderRadius: '12px', animation: `slideRight 0.4s ${i * 0.1}s ease both`
                        }}>
                            <span style={{ fontSize: '20px' }}>{f.icon}</span>
                            <span style={{ fontSize: '14px', color: 'white', fontWeight: 500 }}>{f.text}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* RIGHT WHITE PANEL */}
            <div style={{ flex: 1, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px' }}>
                <div style={{ width: '100%', maxWidth: '460px', animation: 'fadeUp 0.5s ease both' }}>
                    {/* Toggle */}
                    <div style={{ display: 'flex', background: '#F7F9FC', borderRadius: '12px', border: '1px solid #E8EDF5', padding: '4px', marginBottom: '32px' }}>
                        {[false, true].map(s => (
                            <button key={String(s)} onClick={() => reset(s)} style={{
                                flex: 1, padding: '10px', borderRadius: '8px', border: 'none',
                                background: isSignup === s ? '#FFFFFF' : 'transparent',
                                color: isSignup === s ? '#0F172A' : '#64748B',
                                fontFamily: 'Sora, sans-serif', fontSize: '14px', fontWeight: 600,
                                cursor: 'pointer', transition: 'all 0.2s',
                                boxShadow: isSignup === s ? '0 2px 4px rgba(15,23,42,0.05)' : 'none'
                            }}>{s ? 'Create Account' : 'Sign In'}</button>
                        ))}
                    </div>

                    <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '26px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>
                        {isSignup ? 'Create your account' : 'Welcome back'}
                    </h1>
                    <p style={{ fontSize: '14px', color: '#64748B', marginBottom: '28px' }}>
                        {isSignup ? 'Set up your VendorIQ account in 2 minutes.' : 'Sign in to your VendorIQ dashboard.'}
                    </p>

                    <form onSubmit={isSignup ? handleSignup : handleLogin}>
                        {isSignup && <FormInput id="name" label="Full Name" value={name} onChange={e => setName(e.target.value)} autoComplete="name" />}
                        <FormInput id="email" label="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />

                        {/* Password with show/hide */}
                        <div style={{ marginBottom: isSignup ? '8px' : '20px', position: 'relative' }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '6px', letterSpacing: '0.5px' }}>PASSWORD</label>
                            <input
                                type={showPass ? 'text' : 'password'} value={password}
                                onChange={e => setPassword(e.target.value)} autoComplete={isSignup ? 'new-password' : 'current-password'}
                                style={{ width: '100%', padding: '12px 44px 12px 14px', border: '1.5px solid #E8EDF5', borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', boxSizing: 'border-box', color: '#0F172A', transition: 'border-color 0.2s' }}
                                onFocus={e => e.target.style.borderColor = '#FF6B1A'}
                                onBlur={e => e.target.style.borderColor = '#E8EDF5'}
                            />
                            <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: '12px', top: '34px', background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF' }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    {showPass ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></> : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>}
                                </svg>
                            </button>
                        </div>

                        {isSignup && <PasswordStrength password={password} />}

                        {isSignup && (
                            <>
                                <FormInput id="confirmPass" label="Confirm Password" type="password" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} autoComplete="new-password" />
                                {confirmPass && password !== confirmPass && (
                                    <div style={{ fontSize: '12px', color: '#EF4444', marginTop: '-10px', marginBottom: '14px' }}>Passwords do not match</div>
                                )}

                                {/* Business type selector */}
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748B', marginBottom: '10px', letterSpacing: '0.5px' }}>BUSINESS TYPE</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        {BUSINESS_TYPES.map(bt => (
                                            <div key={bt.id} onClick={() => setBusinessType(bt.id)} style={{
                                                padding: '14px', borderRadius: '12px', cursor: 'pointer',
                                                border: businessType === bt.id ? `2px solid ${bt.color}` : '1.5px solid #E8EDF5',
                                                background: businessType === bt.id ? bt.light : 'white',
                                                transition: 'all 0.2s'
                                            }}>
                                                <div style={{ fontSize: '13px', fontWeight: 700, color: '#0F172A', fontFamily: 'Sora, sans-serif', marginBottom: '3px' }}>{bt.label}</div>
                                                <div style={{ fontSize: '11px', color: '#64748B' }}>{bt.desc}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}

                        <button type="submit" disabled={loading} style={{
                            width: '100%', height: '48px', background: '#FF6B1A', color: 'white',
                            border: 'none', borderRadius: '10px', fontFamily: 'Sora, sans-serif',
                            fontSize: '15px', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.8 : 1, transition: 'all 0.2s',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            marginBottom: '20px', boxShadow: '0 4px 12px rgba(255,107,26,0.25)'
                        }}
                            onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#E85A0A'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(255,107,26,0.35)' } }}
                            onMouseLeave={e => { if (!loading) { e.currentTarget.style.background = '#FF6B1A'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(255,107,26,0.25)' } }}>
                            {loading ? (
                                <><div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />{isSignup ? 'Creating account...' : 'Signing in...'}</>
                            ) : (isSignup ? 'Create Account' : 'Sign In')}
                        </button>
                    </form>

                    {!isSignup && (
                        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                            <span style={{ fontSize: '13px', color: '#FF6B1A', cursor: 'pointer', fontWeight: 500 }}>Forgot password?</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
