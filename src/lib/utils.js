export function getSeason() {
    const m = new Date().getMonth()
    if (m >= 2 && m <= 4) return 'Summer'
    if (m >= 5 && m <= 8) return 'Monsoon'
    if (m >= 9 && m <= 10) return 'Post-Monsoon'
    return 'Winter'
}

export function getGreeting() {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
}

export function formatINR(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency', currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount)
}

export function getDaysUntilExpiry(dateStr) {
    return Math.floor(
        (new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24))
}

export function getUpcomingFestivals() {
    const all = [
        { name: 'Holi', date: '2026-03-18' },
        { name: 'Eid', date: '2026-03-31' },
        { name: 'Ram Navami', date: '2026-04-06' },
        { name: 'Independence Day', date: '2026-08-15' },
        { name: 'Ganesh Chaturthi', date: '2026-08-23' },
        { name: 'Navratri', date: '2026-10-10' },
        { name: 'Diwali', date: '2026-10-19' },
    ]
    return all
        .filter(f => new Date(f.date) >= new Date())
        .slice(0, 3)
}
