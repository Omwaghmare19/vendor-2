import { db } from './firebase'
import {
    collection, doc, addDoc, setDoc, getDoc,
    getDocs, updateDoc, deleteDoc, query,
    where, orderBy, limit, serverTimestamp,
    getCountFromServer
} from 'firebase/firestore'

export async function addInventoryItem(userId, item) {
    try {
        const ref = await addDoc(collection(db, 'inventory'), {
            userId,
            productName: item.productName,
            currentStock: parseFloat(item.currentStock),
            unitType: item.unitType,
            reorderLevel: parseFloat(item.reorderLevel),
            reorderQuantity: parseFloat(item.reorderQuantity),
            costPrice: parseFloat(item.costPrice || 0),
            sellingPrice: parseFloat(item.sellingPrice || 0),
            expiryDate: item.expiryDate || null,
            businessType: item.businessType,
            lastUpdated: serverTimestamp(),
            createdAt: serverTimestamp()
        })
        return { id: ref.id, error: null }
    } catch (e) { return { id: null, error: e } }
}

export async function getInventory(userId) {
    try {
        const snap = await getDocs(query(
            collection(db, 'inventory'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc')
        ))
        return {
            data: snap.docs.map(d => ({ id: d.id, ...d.data() })),
            error: null
        }
    } catch (e) { return { data: [], error: e } }
}

export async function updateInventoryStock(itemId, stock) {
    try {
        await updateDoc(doc(db, 'inventory', itemId), {
            currentStock: parseFloat(stock),
            lastUpdated: serverTimestamp()
        })
        return { error: null }
    } catch (e) { return { error: e } }
}

export async function deleteInventoryItem(itemId) {
    try {
        await deleteDoc(doc(db, 'inventory', itemId))
        return { error: null }
    } catch (e) { return { error: e } }
}

export async function getLowStockItems(userId) {
    try {
        const { data } = await getInventory(userId)
        return {
            data: data.filter(i =>
                i.currentStock <= i.reorderLevel
            ).sort((a, b) => a.currentStock - b.currentStock),
            error: null
        }
    } catch (e) { return { data: [], error: e } }
}

export async function getExpiringItems(userId, days = 30) {
    try {
        const { data } = await getInventory(userId)
        const today = new Date()
        return {
            data: data.filter(item => {
                if (!item.expiryDate) return false
                const daysLeft = Math.floor(
                    (new Date(item.expiryDate) - today)
                    / (1000 * 60 * 60 * 24))
                return daysLeft <= days
            }),
            error: null
        }
    } catch (e) { return { data: [], error: e } }
}

export async function addSalesLog(userId, log) {
    try {
        const prepared = parseFloat(log.unitsPrepared || 0)
        const sold = parseFloat(log.unitsSold)
        await addDoc(collection(db, 'salesLogs'), {
            userId,
            date: new Date().toISOString().split('T')[0],
            productName: log.productName,
            unitsPrepared: prepared,
            unitsSold: sold,
            unitsWasted: Math.max(0, prepared - sold),
            weather: log.weather || 'Clear',
            isFestival: log.isFestival || false,
            notes: log.notes || '',
            businessType: log.businessType,
            createdAt: serverTimestamp()
        })
        await reduceStock(userId, log.productName, sold)
        return { error: null }
    } catch (e) { return { error: e } }
}

async function reduceStock(userId, productName, sold) {
    try {
        const snap = await getDocs(query(
            collection(db, 'inventory'),
            where('userId', '==', userId),
            where('productName', '==', productName)
        ))
        if (snap.empty) return
        const d = snap.docs[0]
        const newStock = Math.max(0, d.data().currentStock - sold)
        await updateDoc(doc(db, 'inventory', d.id), {
            currentStock: newStock,
            lastUpdated: serverTimestamp()
        })
    } catch (e) { console.error(e) }
}

export async function getRecentSales(userId, count = 30) {
    try {
        const snap = await getDocs(query(
            collection(db, 'salesLogs'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(count)
        ))
        return {
            data: snap.docs.map(d => ({ id: d.id, ...d.data() })),
            error: null
        }
    } catch (e) { return { data: [], error: e } }
}

export async function getTodayStats(userId) {
    try {
        const today = new Date().toISOString().split('T')[0]
        const snap = await getDocs(query(
            collection(db, 'salesLogs'),
            where('userId', '==', userId),
            where('date', '==', today)
        ))
        const logs = snap.docs.map(d => d.data())
        return {
            data: {
                totalSold: logs.reduce((s, l) => s + l.unitsSold, 0),
                totalWasted: logs.reduce((s, l) => s + l.unitsWasted, 0),
                totalRevenue: logs.reduce(
                    (s, l) => s + (l.unitsSold * (l.sellingPrice || 0)), 0),
                logs
            },
            error: null
        }
    } catch (e) { return { data: null, error: e } }
}

export async function saveForecast(userId, data) {
    try {
        await addDoc(collection(db, 'forecasts'), {
            userId,
            forecastDate: new Date().toISOString().split('T')[0],
            businessType: data.businessType,
            forecastData: data.result,
            inputContext: data.context,
            createdAt: serverTimestamp()
        })
        return { error: null }
    } catch (e) { return { error: e } }
}

export async function getForecastHistory(userId, n = 10) {
    try {
        const snap = await getDocs(query(
            collection(db, 'forecasts'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(n)
        ))
        return {
            data: snap.docs.map(d => ({ id: d.id, ...d.data() })),
            error: null
        }
    } catch (e) { return { data: [], error: e } }
}

export async function saveChatHistory(userId, messages) {
    try {
        await setDoc(doc(db, 'chatHistory', userId), {
            messages,
            updatedAt: serverTimestamp()
        }, { merge: true })
        return { error: null }
    } catch (e) { return { error: e } }
}

export async function loadChatHistory(userId) {
    try {
        const snap = await getDoc(doc(db, 'chatHistory', userId))
        if (!snap.exists()) return []
        return snap.data().messages || []
    } catch (e) { return [] }
}

export async function getDashboardStats(userId) {
    try {
        const [inv, todayRes, lowRes] = await Promise.all([
            getInventory(userId),
            getTodayStats(userId),
            getLowStockItems(userId)
        ])
        const total = inv.data.length
        const adequate = inv.data.filter(
            i => i.currentStock > i.reorderLevel).length
        return {
            data: {
                stockHealth: total > 0 ?
                    Math.round((adequate / total) * 100) : 100,
                totalProducts: total,
                lowStockCount: lowRes.data.length,
                lowStockItems: lowRes.data,
                todaySold: todayRes.data?.totalSold || 0,
                todayWasted: todayRes.data?.totalWasted || 0,
                todayRevenue: todayRes.data?.totalRevenue || 0
            },
            error: null
        }
    } catch (e) { return { data: null, error: e } }
}
