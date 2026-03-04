import { auth, db } from './firebase'
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut, updateProfile
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'

export async function loginUser(email, password) {
    try {
        const result = await signInWithEmailAndPassword(auth, email, password)
        return { data: result.user, error: null }
    } catch (error) {
        return { data: null, error }
    }
}

export async function signupUser(name, email, password, businessType) {
    try {
        const result = await createUserWithEmailAndPassword(auth, email, password)
        await updateProfile(result.user, { displayName: name })
        await setDoc(doc(db, 'users', result.user.uid), {
            id: result.user.uid,
            name, email, role: 'vendor',
            businessType,
            createdAt: serverTimestamp()
        })
        return { data: result.user, error: null }
    } catch (error) {
        return { data: null, error }
    }
}

export async function logoutUser() {
    await signOut(auth)
}
