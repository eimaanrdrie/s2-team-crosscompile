import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../firebase.js'
import { AuthContext } from './auth-context.js'
import { ensureUserProfile, subscribeToProfile } from '../services/users.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileError, setProfileError] = useState('')

  useEffect(() => {
    let stopProfile = () => {}
    let active = true
    let generation = 0

    const stopAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      const currentGeneration = ++generation
      stopProfile()
      stopProfile = () => {}
      setUser(firebaseUser)
      setProfile(null)
      setProfileError('')

      if (!firebaseUser) {
        setLoading(false)
        return
      }

      setLoading(true)

      try {
        await ensureUserProfile(firebaseUser)

        if (!active || currentGeneration !== generation) return

        stopProfile = subscribeToProfile(
          firebaseUser.uid,
          (data) => {
            if (!active || currentGeneration !== generation) return
            setProfile(data)
            setLoading(false)
          },
          (error) => {
            if (!active || currentGeneration !== generation) return
            setProfileError(error.message)
            setLoading(false)
          },
        )
      } catch (error) {
        if (!active || currentGeneration !== generation) return
        setProfileError(error.message)
        setLoading(false)
      }
    })

    return () => {
      active = false
      generation += 1
      stopAuth()
      stopProfile()
    }
  }, [])

  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(credential.user, { displayName: name })
    await ensureUserProfile(credential.user, name)
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider())
  }

  function logout() {
    return signOut(auth)
  }

  const role = profile?.role ?? null

  const value = {
    user,
    profile,
    role,
    loading,
    profileError,
    register,
    login,
    loginWithGoogle,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}