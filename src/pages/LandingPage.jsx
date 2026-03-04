import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

function useCountUp(target, duration = 2000, start = false) {
    const [count, setCount] = useState(0)
    useEffect(() => {
        if (!start || !target) return
        let startTime = null
        const step = (ts) => {
            if (!startTime) startTime = ts
            const progress = Math.min((ts - startTime) / duration, 1)
            const ease = 1 - Math.pow(1 - progress, 3)
            setCount(Math.floor(ease * target))
            if (progress < 1) requestAnimationFrame(step)
            else setCount(target)
        }
        requestAnimationFrame(step)
    }, [target, start])
    return count
}

function Navbar({ navigate }) {
    const [scrolled, setScrolled] = useState(false)
    useEffect(() => {
        const h = () => setScrolled(window.scrollY > 10)
        window.addEventListener('scroll', h)
        return () => window.removeEventListener('scroll', h)
    }, [])
    return (
        <nav style={{
            position: 'fixed', top: 0, left: 0, right: 0, zIndex: 999,
            height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 48px',
            background: scrolled ? 'rgba(255,255,255,0.85)' : 'transparent',
            backdropFilter: scrolled ? 'blur(20px)' : 'none',
            borderBottom: scrolled ? '1px solid rgba(15,23,42,0.05)' : '1px solid transparent',
            transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
            <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '22px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px' }}>
                Vendor<span style={{ color: '#FF6B1A' }}>IQ</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '36px' }}>
                {['Features', 'Impact', 'Contact'].map(l => (
                    <a key={l} href={`#${l.toLowerCase()}`} style={{ color: '#64748B', fontSize: '14px', textDecoration: 'none', fontFamily: 'Inter, sans-serif', transition: 'color 0.2s', fontWeight: 500 }}
                        onMouseEnter={e => e.target.style.color = '#0F172A'}
                        onMouseLeave={e => e.target.style.color = '#64748B'}>{l}</a>
                ))}
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
                <button onClick={() => navigate('/login')} style={{ padding: '9px 24px', background: 'white', border: '1px solid #E8EDF5', borderRadius: '40px', color: '#0F172A', fontSize: '14px', fontWeight: 500, fontFamily: 'Inter, sans-serif', cursor: 'pointer', transition: 'all 0.3s ease', boxShadow: '0 2px 4px rgba(15,23,42,0.02)' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.boxShadow = '0 4px 6px rgba(15,23,42,0.04)' }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#E8EDF5'; e.currentTarget.style.boxShadow = '0 2px 4px rgba(15,23,42,0.02)' }}>
                    Log in
                </button>
                <button onClick={() => navigate('/login')} style={{ padding: '9px 24px', background: '#FF6B1A', border: 'none', borderRadius: '40px', color: 'white', fontSize: '14px', fontWeight: 600, fontFamily: 'Inter, sans-serif', cursor: 'pointer', transition: 'all 0.3s ease', boxShadow: '0 4px 12px rgba(255,107,26,0.25)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#E85A0A'; e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 16px rgba(255,107,26,0.35)' }}
                    onMouseLeave={e => { e.currentTarget.style.background = '#FF6B1A'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(255,107,26,0.25)' }}>
                    Get Started Free
                </button>
            </div>
        </nav>
    )
}

function HeroSection({ navigate }) {
    return (
        <section style={{
            minHeight: '100vh', background: '#FFFFFF', display: 'flex', alignItems: 'center',
            justifyContent: 'center', position: 'relative', overflow: 'hidden', padding: '0 24px'
        }}>
            {/* Minimalist Grid Pattern */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(15,23,42,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.02) 1px, transparent 1px)', backgroundSize: '48px 48px', pointerEvents: 'none' }} />

            {/* Floating Geometric Elements - Minimalist & Aesthetic */}
            {/* Outline Circle */}
            <div style={{ position: 'absolute', top: '20%', right: '15%', width: '120px', height: '120px', borderRadius: '50%', border: '1.5px solid rgba(255,107,26,0.2)', animation: 'float 7s ease-in-out infinite', pointerEvents: 'none' }} />

            {/* Soft Square */}
            <div style={{ position: 'absolute', bottom: '25%', left: '12%', width: '90px', height: '90px', border: '1.5px solid rgba(14,165,233,0.2)', borderRadius: '16px', transform: 'rotate(15deg)', animation: 'float 9s ease-in-out infinite reverse', pointerEvents: 'none' }} />

            {/* Solid small shapes */}
            <div style={{ position: 'absolute', top: '65%', right: '25%', width: '12px', height: '12px', borderRadius: '50%', background: 'rgba(34,197,94,0.3)', animation: 'fadeUp 12s ease-in-out infinite alternate', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', top: '30%', left: '20%', width: '16px', height: '16px', background: 'rgba(168,85,247,0.2)', borderRadius: '4px', transform: 'rotate(45deg)', animation: 'float 6s ease-in-out infinite', pointerEvents: 'none' }} />

            {/* Background Blur Orbs / Glassmorphism */}
            <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,26,0.05) 0%, transparent 70%)', filter: 'blur(40px)', animation: 'pulse 14s ease-in-out infinite', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '-10%', left: '-10%', width: '700px', height: '700px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.04) 0%, transparent 70%)', filter: 'blur(60px)', animation: 'pulse 18s ease-in-out infinite reverse', pointerEvents: 'none' }} />

            <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '840px', animation: 'fadeUp 1s cubic-bezier(0.16, 1, 0.3, 1) both' }}>
                {/* Badge */}
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: '#FFFFFF', border: '1px solid #E8EDF5', borderRadius: '40px', padding: '8px 20px', marginBottom: '32px', boxShadow: '0 4px 12px rgba(15,23,42,0.03)' }}>
                    <div style={{ flexShrink: 0, padding: '4px', borderRadius: '50%', background: 'rgba(255,107,26,0.1)' }}>
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FF6B1A', animation: 'pulse 2s infinite' }} />
                    </div>
                    <span style={{ fontSize: '12px', color: '#0F172A', fontWeight: 600, fontFamily: 'Inter, sans-serif', letterSpacing: '0.5px' }}>Now powered by Google Gemini 1.5 Pro</span>
                </div>

                {/* Headline - High Contrast, clean */}
                <h1 style={{ fontFamily: 'Sora, sans-serif', fontSize: '72px', fontWeight: 800, lineHeight: 1.1, color: '#0F172A', marginBottom: '24px', letterSpacing: '-2.5px' }}>
                    The <span style={{ color: '#FF6B1A' }}>minimalist AI</span><br />
                    for smart local vendors
                </h1>

                <p style={{ fontSize: '19px', color: '#64748B', maxWidth: '600px', margin: '0 auto 48px', lineHeight: 1.6, fontFamily: 'Inter, sans-serif', fontWeight: 400 }}>
                    Demand forecasting, smart inventory tracking, and beautiful real-time analytics designed specifically for Indian retail and food businesses.
                </p>

                {/* CTAs */}
                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '64px', flexWrap: 'wrap' }}>
                    <button onClick={() => navigate('/login')} style={{
                        padding: '16px 36px', background: '#0F172A', border: 'none', borderRadius: '40px',
                        color: 'white', fontSize: '16px', fontWeight: 600, fontFamily: 'Inter, sans-serif',
                        cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        boxShadow: '0 10px 30px rgba(15,23,42,0.15)'
                    }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 15px 35px rgba(15,23,42,0.25)' }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 10px 30px rgba(15,23,42,0.15)' }}>
                        Start Building For Free
                    </button>
                    <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} style={{
                        padding: '16px 36px', background: 'rgba(255,255,255,0.8)', border: '1px solid #E8EDF5',
                        backdropFilter: 'blur(10px)',
                        borderRadius: '40px', color: '#0F172A', fontSize: '16px', fontFamily: 'Inter, sans-serif', fontWeight: 600,
                        cursor: 'pointer', transition: 'all 0.3s ease',
                        boxShadow: '0 4px 12px rgba(15,23,42,0.02)'
                    }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#FFFFFF'; e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.transform = 'translateY(-1px)' }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.8)'; e.currentTarget.style.borderColor = '#E8EDF5'; e.currentTarget.style.transform = 'translateY(0)' }}>
                        Explore Features
                    </button>
                </div>

                {/* Aesthetic Social proof */}
                <div style={{ display: 'flex', gap: '32px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
                    {[['500+', 'Vendors'], ['40%', 'Less Waste'], ['12', 'Cities']].map((item, i) => (
                        <div key={item[0]} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                            <span style={{ fontSize: '24px', color: '#0F172A', fontWeight: 800, fontFamily: 'Sora, sans-serif' }}>{item[0]}</span>
                            <span style={{ fontSize: '13px', color: '#64748B', fontWeight: 500, fontFamily: 'Inter, sans-serif', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item[1]}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

function BusinessCards() {
    const types = [
        { id: 'food', color: '#FF6B1A', label: 'Food Vendors', desc: 'Daily prep tracking & dynamic waste reduction', icon: '🍳' },
        { id: 'medical', color: '#0EA5E9', label: 'Medical Stores', desc: 'Seasonal demand curves & smart expiry alerts', icon: '💊' },
        { id: 'kirana', color: '#22C55E', label: 'Kirana Shops', desc: 'Festival stocking plans & reorder automation', icon: '🛒' },
        { id: 'retail', color: '#A855F7', label: 'Retail Shops', desc: 'Trending intelligence & dead stock analysis', icon: '👗' },
    ]
    return (
        <section style={{ background: '#FFFFFF', padding: '0 48px 100px', display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {types.map((t, i) => (
                <div key={t.id} style={{
                    width: '260px', padding: '32px 24px', borderRadius: '24px',
                    border: '1px solid #E8EDF5', background: '#FFFFFF',
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)', cursor: 'default',
                    boxShadow: '0 4px 20px rgba(15,23,42,0.02)', position: 'relative', overflow: 'hidden'
                }}
                    onMouseEnter={e => { e.currentTarget.style.border = `1px solid ${t.color}`; e.currentTarget.style.transform = 'translateY(-8px)'; e.currentTarget.style.boxShadow = `0 20px 40px ${t.color}15` }}
                    onMouseLeave={e => { e.currentTarget.style.border = '1px solid #E8EDF5'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(15,23,42,0.02)' }}>

                    {/* Minimalist corner accent */}
                    <div style={{ position: 'absolute', top: 0, right: 0, width: '40px', height: '40px', background: `radial-gradient(circle at top right, ${t.color}20, transparent)`, borderBottomLeftRadius: '100%' }} />

                    <div style={{ fontSize: '32px', marginBottom: '20px', background: `${t.color}10`, width: '56px', height: '56px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t.icon}</div>
                    <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 700, color: '#0F172A', marginBottom: '8px' }}>{t.label}</div>
                    <div style={{ fontSize: '14px', color: '#64748B', fontFamily: 'Inter, sans-serif', lineHeight: 1.5 }}>{t.desc}</div>
                </div>
            ))}
        </section>
    )
}

function FeaturesBento() {
    const features = [
        { title: 'AI Demand Forecasting', desc: 'Anticipate exactly how much to prepare tomorrow using deep learning based on local weather, day-of-week trends, and approaching Indian festivals.', color: '#FF6B1A', size: 'large' },
        { title: 'Smart Inventory Health', desc: 'Never run out of critical stock. Keep your operation smooth with granular real-time low-stock and upcoming expiry notifications.', color: '#0EA5E9', size: 'large' },
        { title: 'Gemini Chat', desc: 'Ask complex business questions, get instant tailored answers.', color: '#A855F7', size: 'small' },
        { title: 'Sales Analytics', desc: 'Visualize your best products and high-margin days.', color: '#22C55E', size: 'small' },
        { title: 'Seasonal Data', desc: 'Hyper-local forecasting aware of Indian holidays.', color: '#F59E0B', size: 'small' },
    ]
    return (
        <section id="features" style={{ background: '#F8FAFC', padding: '120px 48px', position: 'relative' }}>
            {/* Background geometric pattern */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(45deg, #E2E8F0 25%, transparent 25%, transparent 75%, #E2E8F0 75%, #E2E8F0), linear-gradient(45deg, #E2E8F0 25%, transparent 25%, transparent 75%, #E2E8F0 75%, #E2E8F0)', backgroundSize: '100px 100px', backgroundPosition: '0 0, 50px 50px', opacity: 0.15, pointerEvents: 'none' }} />

            <div style={{ maxWidth: '1100px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
                <div style={{ textAlign: 'center', marginBottom: '80px' }}>
                    <div style={{ fontSize: '12px', color: '#64748B', fontWeight: 700, letterSpacing: '2px', marginBottom: '16px', fontFamily: 'Inter, sans-serif', textTransform: 'uppercase' }}>Built carefully for quality</div>
                    <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '48px', fontWeight: 800, color: '#0F172A', lineHeight: 1.15, letterSpacing: '-1.5px' }}>Beautifully powerful features</h2>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '20px' }}>
                    {features.map((f, i) => (
                        <div key={f.title} style={{
                            gridColumn: f.size === 'large' ? 'span 3' : 'span 2',
                            background: '#FFFFFF', border: '1px solid #E8EDF5',
                            borderRadius: '24px', padding: '36px',
                            transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                            animation: `fadeUp 0.6s ${i * 0.1}s cubic-bezier(0.16, 1, 0.3, 1) both`,
                            boxShadow: '0 4px 6px rgba(15,23,42,0.01)',
                            position: 'relative', overflow: 'hidden'
                        }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 20px 40px rgba(15,23,42,0.04)'; e.currentTarget.style.borderColor = f.color }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px rgba(15,23,42,0.01)'; e.currentTarget.style.borderColor = '#E8EDF5' }}>
                            <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '100px', height: '100px', borderRadius: '50%', background: `radial-gradient(circle, ${f.color}15 0%, transparent 70%)` }} />

                            <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: `${f.color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                                <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: f.color }} />
                            </div>
                            <div style={{ fontFamily: 'Sora, sans-serif', fontSize: f.size === 'large' ? '22px' : '18px', fontWeight: 700, color: '#0F172A', marginBottom: '12px' }}>{f.title}</div>
                            <div style={{ fontSize: '15px', color: '#64748B', lineHeight: 1.6, fontFamily: 'Inter, sans-serif' }}>{f.desc}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

function ImpactSection() {
    const [started, setStarted] = useState(false)
    const ref = useRef(null)
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true) }, { threshold: 0.3 })
        if (ref.current) obs.observe(ref.current)
        return () => obs.disconnect()
    }, [])
    const v1 = useCountUp(500, 1800, started)
    const v2 = useCountUp(50, 1800, started)
    const v3 = useCountUp(40, 1800, started)
    const v4 = useCountUp(12, 1800, started)

    return (
        <section id="impact" ref={ref} style={{ background: '#FFFFFF', padding: '120px 48px', borderBottom: '1px solid #E8EDF5', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '800px', height: '800px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,26,0.03) 0%, transparent 70%)', pointerEvents: 'none' }} />

            <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '56px', fontWeight: 800, color: '#0F172A', marginBottom: '80px', letterSpacing: '-1.5px' }}>Making a measurable difference</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '40px' }}>
                    {[
                        { val: v1, suffix: '+', label: 'Vendors', sub: 'using VendorIQ globally' },
                        { val: v2, suffix: '%', label: 'Less Waste', sub: 'in the first 30 days' },
                        { val: v3, suffix: '%', label: 'More Profit', sub: 'avg margin increase' },
                        { val: v4, suffix: '', label: 'Cities', sub: 'currently active' },
                    ].map((s, i) => (
                        <div key={s.label} style={{ animation: `fadeUp 0.8s ${i * 0.15}s cubic-bezier(0.16, 1, 0.3, 1) both` }}>
                            <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '64px', fontWeight: 800, color: '#0F172A', lineHeight: 1, letterSpacing: '-2px' }}>{s.val}<span style={{ color: '#FF6B1A' }}>{s.suffix}</span></div>
                            <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '18px', fontWeight: 700, color: '#0F172A', marginTop: '16px' }}>{s.label}</div>
                            <div style={{ fontSize: '14px', color: '#64748B', marginTop: '6px', fontFamily: 'Inter, sans-serif' }}>{s.sub}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

function Footer() {
    return (
        <footer id="contact" style={{ background: '#FFFFFF', padding: '60px 48px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'Sora, sans-serif', fontSize: '24px', fontWeight: 800, color: '#0F172A', marginBottom: '12px', letterSpacing: '-0.5px' }}>Vendor<span style={{ color: '#FF6B1A' }}>IQ</span></div>
            <p style={{ color: '#64748B', fontSize: '15px', fontFamily: 'Inter, sans-serif', maxWidth: '400px', margin: '0 auto 32px' }}>An obsessively minimal AI platform for local vendors. Bringing world-class intelligence to every shop.</p>
            <div style={{ width: '40px', height: '1px', background: '#E8EDF5', margin: '0 auto 32px' }} />
            <p style={{ color: '#9CA3AF', fontSize: '13px', fontFamily: 'Inter, sans-serif' }}>© 2025 VendorIQ Inc. All rights reserved.</p>
        </footer>
    )
}

export default function LandingPage() {
    const navigate = useNavigate()
    return (
        <div style={{ fontFamily: 'Inter, sans-serif', background: '#FFFFFF' }}>
            <Navbar navigate={navigate} />
            <HeroSection navigate={navigate} />
            <BusinessCards />
            <FeaturesBento />
            <ImpactSection />
            <section style={{ background: '#0F172A', padding: '120px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '24px 24px', pointerEvents: 'none' }} />
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: '56px', fontWeight: 800, color: 'white', marginBottom: '24px', letterSpacing: '-1.5px' }}>
                        Ready strictly for growth?
                    </h2>
                    <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.6)', marginBottom: '48px', fontFamily: 'Inter, sans-serif', maxWidth: '500px', margin: '0 auto 48px' }}>Join the ecosystem of local vendors stepping into the modern AI-driven landscape with zero friction.</p>
                    <button onClick={() => navigate('/login')} style={{ padding: '18px 48px', background: '#FF6B1A', border: 'none', borderRadius: '40px', color: 'white', fontSize: '18px', fontWeight: 700, fontFamily: 'Sora, sans-serif', cursor: 'pointer', boxShadow: '0 8px 32px rgba(255,107,26,0.3)', transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 48px rgba(255,107,26,0.4)'; e.currentTarget.style.background = '#E85A0A' }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(255,107,26,0.3)'; e.currentTarget.style.background = '#FF6B1A' }}>
                        Create Free Account
                    </button>
                </div>
            </section>
            <Footer />
        </div>
    )
}
