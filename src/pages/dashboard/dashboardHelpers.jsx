// Shared dashboard helpers: stat cards, count-up animation, skeleton loaders
import { useState, useEffect, useRef } from 'react'

export function useCountUp(target, duration = 1200) {
    const [count, setCount] = useState(0)
    useEffect(() => {
        if (!target) return
        let startTime = null
        const step = (ts) => {
            if (!startTime) startTime = ts
            const progress = Math.min((ts - startTime) / duration, 1)
            const ease = 1 - Math.pow(1 - progress, 3) // ease-out cubic
            setCount(Math.floor(ease * target))
            if (progress < 1) requestAnimationFrame(step)
            else setCount(target)
        }
        requestAnimationFrame(step)
    }, [target])
    return count
}

export function StatCard({ label, value, sub, accentColor, danger = false, isPercent = false }) {
    const num = typeof value === 'number' ? value : parseFloat(value) || 0
    const display = useCountUp(num)
    return (
        <div style={{
            background: 'white', border: '1px solid #EBEBEF',
            borderLeft: `3px solid ${danger && num > 0 ? '#EF4444' : accentColor}`,
            borderRadius: '16px', padding: '20px 24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)', transition: 'all 0.25s ease'
        }}>
            <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: '#9CA3AF', marginBottom: '8px' }}>{label}</div>
            <div style={{ fontFamily: 'Sora', fontSize: '36px', fontWeight: 800, color: '#0F0F10', lineHeight: 1 }}>
                {display}{isPercent ? '%' : ''}
            </div>
            <div style={{ fontSize: '13px', color: '#6B7280', marginTop: '6px' }}>{sub}</div>
        </div>
    )
}

export function Shimmer({ height = 100 }) {
    return (
        <div style={{
            height, borderRadius: '16px',
            background: 'linear-gradient(90deg,#F3F4F6 25%,#E5E7EB 50%,#F3F4F6 75%)',
            backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite linear'
        }} />
    )
}

export function CardShell({ children, style = {}, accent }) {
    return (
        <div style={{
            background: 'white', border: '1px solid #EBEBEF',
            borderRadius: '16px', padding: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            transition: 'all 0.25s ease', ...style
        }}>
            {children}
        </div>
    )
}

export function SectionLabel({ text }) {
    return <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: '#9CA3AF', marginBottom: '4px' }}>{text}</div>
}

export function QuickActions({ links, accent, bg, border }) {
    return (
        <CardShell>
            <div style={{ fontFamily: 'Sora', fontSize: '15px', fontWeight: 700, color: '#0F0F10', marginBottom: '12px' }}>Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {links.map(l => (
                    <a key={l.label} href={l.href} style={{
                        display: 'block', background: bg, color: accent, border: `1px solid ${border}`,
                        borderRadius: '10px', padding: '11px 14px', fontSize: '13px', fontWeight: 500,
                        textDecoration: 'none', transition: 'all 0.2s ease'
                    }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                        {l.label} →
                    </a>
                ))}
            </div>
        </CardShell>
    )
}
