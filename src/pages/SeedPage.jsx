import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase.js'
import { useAuth } from '../hooks/useAuth.js'
import { seedDemoData } from '../services/vendors.js'

function SeedPage() {
  const { user } = useAuth()
  const [checking, setChecking] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true

    async function checkAdmin() {
      try {
        const profile = await getDoc(doc(db, 'users', user.uid))
        if (active) {
          setIsAdmin(profile.exists() && profile.data().role === 'admin')
        }
      } catch (error) {
        if (active) {
          setMessage(`Could not check your role: ${error.message}`)
        }
      } finally {
        if (active) setChecking(false)
      }
    }

    checkAdmin()
    return () => {
      active = false
    }
  }, [user.uid])

  async function handleSeed() {
    setMessage('')
    setSeeding(true)

    try {
      const response = await fetch('/api/vendors.json')
      if (!response.ok) {
        throw new Error(`Could not load vendor data (HTTP ${response.status}).`)
      }

      const vendors = await response.json()
      await seedDemoData(vendors)
      setMessage(`Done: ${vendors.length} shop(s) written to Firestore.`)
    } catch (error) {
      setMessage(`Seeding failed: ${error.message}`)
    } finally {
      setSeeding(false)
    }
  }

  if (checking) return <p role="status">Checking your account…</p>

  if (!isAdmin) {
    return (
      <section className="card">
        <h2 className="section-title">Seed Firestore</h2>
        <p role="alert">{message || 'Only an admin can seed shop data.'}</p>
      </section>
    )
  }

  return (
    <section className="card">
      <h2 className="section-title">Seed Firestore</h2>
      <p>
        This writes shop and menu fields from the local vendor data.
        Existing ownership is preserved.
      </p>
      <button
        type="button"
        className="btn"
        onClick={handleSeed}
        disabled={seeding}
      >
        {seeding ? 'Seeding…' : 'Load shop data'}
      </button>
      {message && <p role="status">{message}</p>}
    </section>
  )
}

export default SeedPage