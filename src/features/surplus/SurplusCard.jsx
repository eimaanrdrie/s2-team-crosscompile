// Feature: Surplus Food Share
// Owner: 2413081
import { useEffect, useState } from 'react'
import { available, deadlineText, money, requestReservation, subscribeReservation } from './surplusService.js'
export default function SurplusCard({ offer, shop, user, role }) {
  const [reservation, setReservation] = useState(null)
  const [loading, setLoading] = useState(role === 'student')
  const [quantity, setQuantity] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (role !== 'student') return undefined
    return subscribeReservation(offer.id, user.uid, data => { setReservation(data); setLoading(false) }, e => { setError(e.message); setLoading(false) })
  }, [offer.id, user.uid, role])
  async function reserve(e) { e.preventDefault(); setBusy(true); setError(''); try { await requestReservation(offer.id, user.uid, Number(quantity)) } catch (err) { setError(err.message) } finally { setBusy(false) } }
  if (!available(offer) && !reservation && !loading && !error) return null
  return <article className="card surplus-panel"><p className="muted">{shop.name}</p><h3>{offer.itemName}</h3>
    <p><s>{money(offer.originalPrice)}</s> <strong className="surplus-price">{money(offer.discountedPrice)}</strong></p>
    <p>{offer.quantity} remaining · Pickup {deadlineText(offer)}</p>
    {error && <p role="alert" className="field-error">{error}</p>}
    {role === 'student' && (loading ? <p role="status">Checking reservation…</p> : reservation ? <div role="status"><strong>Reservation: {reservation.status}</strong><p>{reservation.quantity} portion(s) · {money(reservation.unitPrice * reservation.quantity)}</p>{reservation.status === 'confirmed' && <p>Show your reservation reference when collecting: {user.uid}</p>}</div> : available(offer) && <form className="form" onSubmit={reserve}><label>Portions <input type="number" required min="1" max={Math.min(offer.quantity,10)} value={quantity} onChange={e => setQuantity(e.target.value)} /></label><button className="btn" disabled={busy}>{busy ? 'Requesting…' : 'Reserve'}</button></form>)}
    {!available(offer) && <p className="muted">Offer unavailable or expired.</p>}
  </article>
}
