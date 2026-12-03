import { useState } from 'react'
import { cancelOrder, changePickupTime } from '../services/orders.js'

function OrderActions({ order }) {
  const [time, setTime] = useState(order.pickupTime)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSaveTime() {
    setError('')

    if (!time || time < '07:00' || time > '22:00') {
      setError('Pickup must be between 7:00 am and 10:00 pm.')
      return
    }

    setBusy(true)
    try {
      await changePickupTime(order.id, time)
    } catch (err) {
      setError(`Could not change the time: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleCancel() {
    if (!window.confirm(`Cancel your order from ${order.vendorName}?`)) return

    setError('')
    setBusy(true)
    try {
      await cancelOrder(order.id)
    } catch (err) {
      setError(`Could not cancel the order: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <label htmlFor={`time-${order.id}`}>Pickup time</label>
      <input
        id={`time-${order.id}`}
        type="time"
        value={time}
        onChange={(event) => setTime(event.target.value)}
      />
      <button
        type="button"
        className="btn"
        onClick={handleSaveTime}
        disabled={busy || time === order.pickupTime}
      >
        Save time
      </button>
      <button type="button" className="link danger" onClick={handleCancel} disabled={busy}>
        Cancel order
      </button>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  )
}

export default OrderActions