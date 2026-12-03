import { useEffect, useState } from 'react'
import { approveVendor, subscribeToPendingVendors } from '../services/vendors.js'
import { Loading } from '../components/Status.jsx'

function AdminPage() {
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [approvingId, setApprovingId] = useState(null)

  useEffect(() => {
    return subscribeToPendingVendors(
      (data) => {
        setPending(data)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )
  }, [])

  async function handleApprove(vendor) {
    setError('')
    setMessage('')
    setApprovingId(vendor.id)

    try {
      await approveVendor(vendor)
      setMessage(`${vendor.name} approved.`)
    } catch (err) {
      setError(`Could not approve the shop: ${err.message}`)
    } finally {
      setApprovingId(null)
    }
  }

  if (loading) return <Loading />

  return (
    <section>
      <h2 className="section-title">Shop applications</h2>

      {message && <p role="status">{message}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}

      {!error && pending.length === 0 && (
        <p className="muted">No applications waiting.</p>
      )}

      <ul className="order-list">
        {pending.map((vendor) => (
          <li key={vendor.id} className="card">
            <p className="cart-name">{vendor.name} · {vendor.location}</p>
            <p className="muted">{vendor.openHours}</p>
            <button
              type="button"
              className="btn"
              onClick={() => handleApprove(vendor)}
              disabled={approvingId !== null}
            >
              {approvingId === vendor.id ? 'Approving…' : 'Approve'}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default AdminPage