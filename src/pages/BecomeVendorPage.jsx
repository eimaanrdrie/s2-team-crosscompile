import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { applyAsVendor, subscribeToMyVendors } from '../services/vendors.js'
import { Loading } from '../components/Status.jsx'

function BecomeVendorPage() {
  const { user } = useAuth()
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [values, setValues] = useState({
    name: '',
    location: '',
    openHours: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    return subscribeToMyVendors(
      user.uid,
      (data) => {
        setVendors(data)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )
  }, [user.uid])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (Object.values(values).some((value) => !value.trim())) {
      setError('Fill in all three fields.')
      return
    }

    setBusy(true)

    try {
      await applyAsVendor(user, values)
    } catch (err) {
      setError(`Could not submit the application: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loading />

  if (error && vendors.length === 0) {
    return <p className="field-error" role="alert">{error}</p>
  }

  if (vendors.length > 0) {
    return (
      <section>
        <h2 className="section-title">Your shop applications</h2>
        <ul>
          {vendors.map((vendor) => (
            <li key={vendor.id}>
              {vendor.name}: {vendor.approved ? 'Approved' : 'Waiting for approval'}
            </li>
          ))}
        </ul>
      </section>
    )
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Apply to open a shop</h2>

      <label htmlFor="shopName">Shop name</label>
      <input
        id="shopName"
        name="name"
        value={values.name}
        onChange={handleChange}
      />

      <label htmlFor="location">Location</label>
      <input
        id="location"
        name="location"
        value={values.location}
        onChange={handleChange}
      />

      <label htmlFor="openHours">Opening hours</label>
      <input
        id="openHours"
        name="openHours"
        value={values.openHours}
        onChange={handleChange}
      />

      {error && <p className="field-error" role="alert">{error}</p>}

      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Submitting…' : 'Submit application'}
      </button>
    </form>
  )
}

export default BecomeVendorPage