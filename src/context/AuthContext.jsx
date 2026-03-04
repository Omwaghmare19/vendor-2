import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [userProfile, setUserProfile] = useState(null)
    const [businessType, setBusinessType] = useState(null)
    const [authReady, setAuthReady] = useState(false)

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser)
                try {
                    const snap = await getDoc(doc(db, 'users', firebaseUser.uid))
                    if (snap.exists()) {
                        const data = snap.data()
                        setUserProfile(data)
                        setBusinessType(data.businessType || 'food')
                    } else {
                        setBusinessType('food')
                    }
                } catch (e) {
                    console.error('Firestore error:', e)
                    setBusinessType('food')
                }
            } else {
                setUser(null)
                setUserProfile(null)
                setBusinessType(null)
            }
            // Only set ready AFTER businessType is resolved
            setAuthReady(true)
        })
        return () => unsub()
    }, [])

    return (
        <AuthContext.Provider value={{
            user, userProfile, businessType, authReady,
            loading: !authReady
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
