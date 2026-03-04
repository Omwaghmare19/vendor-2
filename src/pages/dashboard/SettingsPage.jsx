import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { toast } from 'react-hot-toast'
import { CardShell } from './dashboardHelpers'

const TYPE_ACCENT = {
    food: { color: '#F97316', light: '#FFF4ED' },
    medical: { color: '#0EA5E9', light: '#F0F9FF' },
    kirana: { color: '#16A34A', light: '#F0FDF4' },
    retail: { color: '#8B5CF6', light: '#F5F3FF' }
}

function Toggle({ value, onChange, color }) {
    return (
        <button type="button" onClick={() => onChange(!value)} style={{
            width: '44px', height: '24px', borderRadius: '999px', border: 'none',
            cursor: 'pointer', background: value ? color : '#E5E7EB', position: 'relative', transition: 'background 0.2s'
        }}>
            <div style={{
                width: '18px', height: '18px', borderRadius: '50%', background: 'white',
                position: 'absolute', top: '3px', transition: 'left 0.2s',
                left: value ? 'calc(100% - 21px)' : '3px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
            }} />
        </button>
    )
}

export default function SettingsPage() {
    const { user, userProfile, businessType } = useAuth()
    const { color } = TYPE_ACCENT[businessType] || TYPE_ACCENT.food

    const [name, setName] = useState(userProfile?.name || '')
    const [city, setCity] = useState(userProfile?.city || '')
    const [businessName, setBusinessName] = useState(userProfile?.businessName || '')
    const [address, setAddress] = useState(userProfile?.address || '')

    const [prefs, setPrefs] = useState({
        lowStockAlerts: true,
        dailyForecast: true,
        weatherAlerts: true
    })

    const [oldPass, setOldPass] = useState('')
    const [newPass, setNewPass] = useState('')
    const [confirmPass, setConfirmPass] = useState('')
    const [saving, setSaving] = useState(false)
    const [savingPass, setSavingPass] = useState(false)

    const inputStyle = {
        width: '100%', padding: '11px 14px', border: '1.5px solid #E5E7EB',
        borderRadius: '10px', fontSize: '14px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s'
    }

    const handleSaveProfile = async () => {
        if (!user) return
        setSaving(true)
        try {
            await updateDoc(doc(db, 'users', user.uid), { name, city, businessName, address })
            toast.success('Profile updated!')
        } catch (e) {
            toast.error('Failed to save profile')
        }
        setSaving(false)
    }

    const handleChangePassword = async () => {
        if (!newPass || !confirmPass) return toast.error('Please fill in all password fields')
        if (newPass !== confirmPass) return toast.error('Passwords do not match')
        if (newPass.length < 6) return toast.error('Password must be at least 6 characters')
        setSavingPass(true)
        try {
            const credential = EmailAuthProvider.credential(user.email, oldPass)
            await reauthenticateWithCredential(auth.currentUser, credential)
            await updatePassword(auth.currentUser, newPass)
            toast.success('Password updated!')
            setOldPass(''); setNewPass(''); setConfirmPass('')
        } catch (e) {
            toast.error(e.code === 'auth/wrong-password' ? 'Incorrect current password' : 'Failed to update password')
        }
        setSavingPass(false)
    }

    const btName = { food: 'Food Vendor', medical: 'Medical Store', kirana: 'Kirana Store', retail: 'Retail Shop' }[businessType]

    return (
        <div style={{ padding: '32px', maxWidth: '680px' }}>
            <div style={{ marginBottom: '24px' }}>
                <h2 style={{ fontFamily: 'Sora', fontSize: '22px', fontWeight: 700, color: '#0F0F10', margin: '0 0 4px' }}>Settings</h2>
                <div style={{ fontSize: '14px', color: '#6B7280' }}>Manage your account and preferences</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Profile Card */}
                <CardShell style={{ padding: '28px' }}>
                    <div style={{ fontFamily: 'Sora', fontSize: '16px', fontWeight: 700, color: '#0F0F10', marginBottom: '20px' }}>Profile</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' }}>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Full Name</label>
                            <input value={name} onChange={e => setName(e.target.value)} style={inputStyle}
                                onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Email</label>
                            <input value={user?.email || ''} readOnly style={{ ...inputStyle, background: '#F9FAFB', color: '#9CA3AF', cursor: 'not-allowed' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>City</label>
                            <input value={city} onChange={e => setCity(e.target.value)} style={inputStyle}
                                onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} placeholder="Your city" />
                        </div>
                    </div>
                    <button onClick={handleSaveProfile} disabled={saving} style={{ background: color, color: 'white', border: 'none', borderRadius: '10px', padding: '10px 24px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Sora' }}>
                        {saving ? 'Saving...' : 'Save Profile'}
                    </button>
                </CardShell>

                {/* Business Info */}
                <CardShell style={{ padding: '28px' }}>
                    <div style={{ fontFamily: 'Sora', fontSize: '16px', fontWeight: 700, color: '#0F0F10', marginBottom: '20px' }}>Business Info</div>
                    <div style={{ background: '#F9FAFB', border: '1px solid #EBEBEF', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color }} />
                        <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>{btName}</span>
                        <span style={{ fontSize: '12px', color: '#9CA3AF' }}>Cannot be changed after signup</span>
                    </div>
                    <div style={{ display: 'grid', gap: '14px', marginBottom: '16px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Business Name</label>
                            <input value={businessName} onChange={e => setBusinessName(e.target.value)} style={inputStyle} placeholder="Your shop's name"
                                onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>Shop Address</label>
                            <input value={address} onChange={e => setAddress(e.target.value)} style={inputStyle} placeholder="Your shop address"
                                onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                        </div>
                    </div>
                    <button onClick={handleSaveProfile} disabled={saving} style={{ background: color, color: 'white', border: 'none', borderRadius: '10px', padding: '10px 24px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Sora' }}>
                        {saving ? 'Saving...' : 'Save Business Info'}
                    </button>
                </CardShell>

                {/* Preferences */}
                <CardShell style={{ padding: '28px' }}>
                    <div style={{ fontFamily: 'Sora', fontSize: '16px', fontWeight: 700, color: '#0F0F10', marginBottom: '20px' }}>Preferences</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {[
                            { key: 'lowStockAlerts', label: 'Low Stock Alerts', desc: 'Get notified when items need restocking' },
                            { key: 'dailyForecast', label: 'Daily Forecast Reminder', desc: 'Receive AI forecast suggestions each morning' },
                            { key: 'weatherAlerts', label: 'Weather Alerts', desc: 'Alerts when weather may affect your sales' }
                        ].map(pref => (
                            <div key={pref.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#0F0F10' }}>{pref.label}</div>
                                    <div style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '2px' }}>{pref.desc}</div>
                                </div>
                                <Toggle value={prefs[pref.key]} onChange={v => setPrefs(p => ({ ...p, [pref.key]: v }))} color={color} />
                            </div>
                        ))}
                    </div>
                </CardShell>

                {/* Security */}
                <CardShell style={{ padding: '28px' }}>
                    <div style={{ fontFamily: 'Sora', fontSize: '16px', fontWeight: 700, color: '#0F0F10', marginBottom: '20px' }}>Security</div>
                    <div style={{ display: 'grid', gap: '14px', marginBottom: '16px' }}>
                        {[
                            { label: 'Current Password', value: oldPass, onChange: setOldPass },
                            { label: 'New Password', value: newPass, onChange: setNewPass },
                            { label: 'Confirm New Password', value: confirmPass, onChange: setConfirmPass }
                        ].map(f => (
                            <div key={f.label}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>{f.label}</label>
                                <input type="password" value={f.value} onChange={e => f.onChange(e.target.value)} style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                            </div>
                        ))}
                    </div>
                    <button onClick={handleChangePassword} disabled={savingPass} style={{ background: '#0F0F10', color: 'white', border: 'none', borderRadius: '10px', padding: '10px 24px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Sora' }}>
                        {savingPass ? 'Updating...' : 'Change Password'}
                    </button>
                </CardShell>
            </div>
        </div>
    )
}
