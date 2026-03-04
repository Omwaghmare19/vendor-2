import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getInventory, addInventoryItem, updateInventoryStock, deleteInventoryItem, getLowStockItems } from '../../lib/db'
import { toast } from 'react-hot-toast'
import { CardShell, Shimmer } from './dashboardHelpers'

const TYPE_ACCENT = {
    food: { color: '#F97316', light: '#FFF4ED', mid: '#FDBA74' },
    medical: { color: '#0EA5E9', light: '#F0F9FF', mid: '#7DD3FC' },
    kirana: { color: '#16A34A', light: '#F0FDF4', mid: '#86EFAC' },
    retail: { color: '#8B5CF6', light: '#F5F3FF', mid: '#C4B5FD' }
}

const UNIT_TYPES = {
    food: ['pieces', 'kg', 'litres', 'dozens'],
    medical: ['strips', 'bottles', 'vials', 'tubes'],
    kirana: ['kg', 'packets', 'bottles', 'pieces'],
    retail: ['pieces', 'pairs', 'sets', 'boxes']
}

const PAGE_TITLE = {
    food: 'Ingredients & Stock', medical: 'Medicine Inventory',
    kirana: 'Product Inventory', retail: 'Stock Inventory'
}

const ITEM_TYPE = {
    food: 'Ingredient', medical: 'Medicine', kirana: 'Product', retail: 'Item'
}

export default function InventoryPage() {
    const { user, businessType } = useAuth()
    const { color, light, mid } = TYPE_ACCENT[businessType] || TYPE_ACCENT.food
    const units = UNIT_TYPES[businessType] || UNIT_TYPES.food

    const [inventory, setInventory] = useState([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [filter, setFilter] = useState('all')
    const [editingStock, setEditingStock] = useState({})
    const [form, setForm] = useState({
        productName: '', currentStock: '', unitType: units[0],
        reorderLevel: '', reorderQuantity: '', costPrice: '', sellingPrice: '',
        expiryDate: '', storageCondition: 'Room Temperature'
    })
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (user) loadInventory()
    }, [user])

    const loadInventory = async () => {
        setLoading(true)
        const { data } = await getInventory(user.uid)
        setInventory(data)
        setLoading(false)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!form.productName || !form.currentStock) return toast.error('Product name and stock are required')
        setSubmitting(true)
        const { error } = await addInventoryItem(user.uid, { ...form, businessType })
        setSubmitting(false)
        if (error) { toast.error('Failed to add item'); return }
        toast.success(`${ITEM_TYPE[businessType]} added!`)
        setForm({ productName: '', currentStock: '', unitType: units[0], reorderLevel: '', reorderQuantity: '', costPrice: '', sellingPrice: '', expiryDate: '', storageCondition: 'Room Temperature' })
        setShowAddForm(false)
        loadInventory()
    }

    const handleUpdateStock = async (itemId, stock) => {
        const { error } = await updateInventoryStock(itemId, stock)
        if (error) { toast.error('Failed to update'); return }
        toast.success('Stock updated')
        setEditingStock(s => ({ ...s, [itemId]: undefined }))
        loadInventory()
    }

    const handleDelete = async (itemId) => {
        if (!confirm('Delete this item?')) return
        const { error } = await deleteInventoryItem(itemId)
        if (error) { toast.error('Failed to delete'); return }
        toast.success('Item removed')
        loadInventory()
    }

    const getStatus = (item) => {
        if (item.currentStock <= 0) return { label: 'Out of Stock', bg: '#FEE2E2', color: '#EF4444' }
        if (item.currentStock <= item.reorderLevel) return { label: 'Low Stock', bg: '#FEF3C7', color: '#D97706' }
        if (item.expiryDate) {
            const days = Math.floor((new Date(item.expiryDate) - new Date()) / (1000 * 60 * 60 * 24))
            if (days <= 30) return { label: 'Expiring Soon', bg: '#FEE2E2', color: '#EF4444' }
        }
        return { label: 'In Stock', bg: '#DCFCE7', color: '#16A34A' }
    }

    const filtered = inventory.filter(i => {
        if (filter === 'all') return true
        if (filter === 'low') return i.currentStock <= i.reorderLevel && i.currentStock > 0
        if (filter === 'out') return i.currentStock <= 0
        if (filter === 'expiring') return i.expiryDate && Math.floor((new Date(i.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)) <= 30
        return true
    })

    const lowCount = inventory.filter(i => i.currentStock <= i.reorderLevel).length
    const outCount = inventory.filter(i => i.currentStock <= 0).length

    const inputStyle = { width: '100%', padding: '10px 12px', border: '1.5px solid #E5E7EB', borderRadius: '8px', fontSize: '13px', fontFamily: 'Inter', outline: 'none', boxSizing: 'border-box' }

    return (
        <div style={{ padding: '32px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h2 style={{ fontFamily: 'Sora', fontSize: '22px', fontWeight: 700, color: '#0F0F10', margin: '0 0 4px' }}>{PAGE_TITLE[businessType]}</h2>
                    <div style={{ fontSize: '14px', color: '#6B7280' }}>{inventory.length} items total</div>
                </div>
                <button onClick={() => setShowAddForm(f => !f)} style={{
                    background: color, color: 'white', border: 'none', borderRadius: '10px',
                    padding: '10px 20px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter'
                }}>
                    {showAddForm ? '— Close' : `+ Add ${ITEM_TYPE[businessType]}`}
                </button>
            </div>

            {/* Low stock banner */}
            {lowCount > 0 && (
                <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderLeft: '4px solid #F59E0B', borderRadius: '12px', padding: '14px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '14px', fontWeight: 500, color: '#92400E' }}>{lowCount} item{lowCount !== 1 ? 's' : ''} need restocking</span>
                    <button onClick={() => setFilter('low')} style={{ background: 'none', border: 'none', color: '#D97706', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>View all →</button>
                </div>
            )}

            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
                {[
                    { label: 'Total Items', value: inventory.length, c: color },
                    { label: 'Low Stock', value: lowCount, c: lowCount > 0 ? '#D97706' : '#16A34A' },
                    { label: 'Out of Stock', value: outCount, c: outCount > 0 ? '#EF4444' : '#16A34A' }
                ].map(s => (
                    <div key={s.label} style={{ background: 'white', border: '1px solid #EBEBEF', borderRadius: '12px', padding: '16px 20px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: '#9CA3AF', marginBottom: '6px' }}>{s.label}</div>
                        <div style={{ fontFamily: 'Sora', fontSize: '28px', fontWeight: 800, color: s.c }}>{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Add Form */}
            {showAddForm && (
                <CardShell style={{ marginBottom: '20px', padding: '28px' }}>
                    <div style={{ fontFamily: 'Sora', fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: '#0F0F10' }}>Add New {ITEM_TYPE[businessType]}</div>
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                            {[
                                { label: businessType === 'food' ? 'Item Name' : businessType === 'medical' ? 'Medicine Name' : 'Product Name', key: 'productName', type: 'text', full: true },
                                { label: 'Current Stock', key: 'currentStock', type: 'number' },
                                { label: 'Reorder Level', key: 'reorderLevel', type: 'number' },
                                { label: 'Reorder Quantity', key: 'reorderQuantity', type: 'number' },
                                { label: 'Cost Price (INR)', key: 'costPrice', type: 'number' },
                                { label: 'Selling Price (INR)', key: 'sellingPrice', type: 'number' },
                            ].map(f => (
                                <div key={f.key} style={{ gridColumn: f.full ? '1 / -1' : undefined }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>{f.label}</label>
                                    <input type={f.type} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                        style={inputStyle} onFocus={e => e.target.style.borderColor = color} onBlur={e => e.target.style.borderColor = '#E5E7EB'} />
                                </div>
                            ))}
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>Unit Type</label>
                                <select value={form.unitType} onChange={e => setForm(p => ({ ...p, unitType: e.target.value }))} style={{ ...inputStyle }}>
                                    {units.map(u => <option key={u}>{u}</option>)}
                                </select>
                            </div>
                            {businessType === 'medical' && (
                                <>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>Expiry Date</label>
                                        <input type="date" value={form.expiryDate} onChange={e => setForm(p => ({ ...p, expiryDate: e.target.value }))} style={inputStyle} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '5px' }}>Storage Condition</label>
                                        <select value={form.storageCondition} onChange={e => setForm(p => ({ ...p, storageCondition: e.target.value }))} style={{ ...inputStyle }}>
                                            {['Room Temperature', 'Refrigerated', 'Frozen'].map(c => <option key={c}>{c}</option>)}
                                        </select>
                                    </div>
                                </>
                            )}
                        </div>
                        <button type="submit" disabled={submitting} style={{ background: color, color: 'white', border: 'none', borderRadius: '10px', padding: '11px 28px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Sora' }}>
                            {submitting ? 'Saving...' : `Add ${ITEM_TYPE[businessType]}`}
                        </button>
                    </form>
                </CardShell>
            )}

            {/* Filter Pills */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                {[
                    ['all', 'All'],
                    ['low', `Low Stock (${lowCount})`],
                    ['out', `Out of Stock (${outCount})`],
                    ...(businessType === 'medical' ? [['expiring', 'Expiring Soon']] : [])
                ].map(([val, label]) => (
                    <button key={val} onClick={() => setFilter(val)} style={{
                        padding: '7px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 500,
                        border: '1.5px solid', cursor: 'pointer', transition: 'all 0.2s',
                        background: filter === val ? color : 'white',
                        borderColor: filter === val ? color : '#E5E7EB',
                        color: filter === val ? 'white' : '#6B7280'
                    }}>{label}</button>
                ))}
            </div>

            {/* Table */}
            {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {[1, 2, 3].map(i => <Shimmer key={i} height={52} />)}
                </div>
            ) : filtered.length === 0 ? (
                <CardShell>
                    <div style={{ textAlign: 'center', padding: '40px', color: '#9CA3AF', fontSize: '14px' }}>
                        {inventory.length === 0 ? `No ${ITEM_TYPE[businessType].toLowerCase()}s yet. Add your first item above!` : 'No items match this filter.'}
                    </div>
                </CardShell>
            ) : (
                <CardShell style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', fontFamily: 'Inter' }}>
                            <thead>
                                <tr style={{ background: '#FAFAFA' }}>
                                    {['Product', 'Stock', 'Unit', 'Reorder Level', 'Status', ...(businessType === 'medical' ? ['Expiry'] : []), 'Actions'].map(h => (
                                        <th key={h} style={{ textAlign: 'left', padding: '12px 16px', color: '#9CA3AF', fontWeight: 600, borderBottom: '1px solid #EBEBEF', whiteSpace: 'nowrap' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(item => {
                                    const status = getStatus(item)
                                    const editing = editingStock[item.id] !== undefined
                                    return (
                                        <tr key={item.id} style={{ borderBottom: '1px solid #F9FAFB' }}
                                            onMouseEnter={e => e.currentTarget.style.background = '#FAFAFA'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'white'}>
                                            <td style={{ padding: '12px 16px', color: '#0F0F10', fontWeight: 500 }}>{item.productName}</td>
                                            <td style={{ padding: '12px 16px', color: item.currentStock <= item.reorderLevel ? '#EF4444' : '#0F0F10', fontWeight: 600 }}>
                                                {editing ? (
                                                    <input type="number" defaultValue={item.currentStock} id={`stock-${item.id}`}
                                                        style={{ width: '70px', padding: '4px 8px', border: `1.5px solid ${color}`, borderRadius: '6px', fontSize: '13px', outline: 'none' }} />
                                                ) : item.currentStock}
                                            </td>
                                            <td style={{ padding: '12px 16px', color: '#6B7280' }}>{item.unitType}</td>
                                            <td style={{ padding: '12px 16px', color: '#6B7280' }}>{item.reorderLevel}</td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <span style={{ background: status.bg, color: status.color, borderRadius: '999px', padding: '3px 10px', fontSize: '11px', fontWeight: 600 }}>{status.label}</span>
                                            </td>
                                            {businessType === 'medical' && (
                                                <td style={{ padding: '12px 16px', color: '#6B7280' }}>
                                                    {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString('en-IN') : '—'}
                                                </td>
                                            )}
                                            <td style={{ padding: '12px 16px' }}>
                                                <div style={{ display: 'flex', gap: '6px' }}>
                                                    {editing ? (
                                                        <>
                                                            <button onClick={() => handleUpdateStock(item.id, document.getElementById(`stock-${item.id}`).value)}
                                                                style={{ background: color, color: 'white', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Save</button>
                                                            <button onClick={() => setEditingStock(s => ({ ...s, [item.id]: undefined }))}
                                                                style={{ background: '#F3F4F6', color: '#6B7280', border: 'none', borderRadius: '6px', padding: '5px 10px', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button onClick={() => setEditingStock(s => ({ ...s, [item.id]: true }))}
                                                                style={{ background: light, color: color, border: `1px solid ${mid}`, borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Update</button>
                                                            <button onClick={() => handleDelete(item.id)}
                                                                style={{ background: '#FEE2E2', color: '#EF4444', border: '1px solid #FECACA', borderRadius: '6px', padding: '5px 10px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Delete</button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </CardShell>
            )}
        </div>
    )
}
