// Feature: Surplus Food Share
// Owner: 2413081
import { useEffect, useState } from 'react'
import SurplusForm from './SurplusForm.jsx'
import { subscribeOffers, subscribeRequests, decideReservation, closeOffer, available, deadlineText, money } from './surplusService.js'
import './surplus.css'

function ManagedOffer({ offer }) {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  useEffect(() => subscribeRequests(offer.id, data => { setRequests(data); setLoading(false) }, e => { setError(e.message); setLoading(false) }), [offer.id])
  async function act(fn) { setBusy(true); setError(''); try { await fn() } catch(e) { setError(e.message) } finally { setBusy(false) } }
  return <article className="card surplus-panel">
    <h4>{offer.itemName}</h4><p>{money(offer.discountedPrice)} · {offer.quantity} remaining</p>
    <p className="muted">Pickup: {deadlineText(offer)} · {available(offer) ? 'Available' : 'Unavailable'}</p>
    {offer.active && <div className="surplus-actions"><button type="button" className="btn btn-outline" disabled={busy} onClick={() => setEditing(v => !v)}>Edit</button><button type="button" className="btn btn-outline" disabled={busy} onClick={() => { if (window.confirm('Close this offer? Pending requests must be rejected.')) { setEditing(false); act(() => closeOffer(offer.id)) } }}>Close offer</button></div>}
    {editing && offer.active && <SurplusForm shopId={offer.shopId} offer={offer} onDone={() => setEditing(false)} />}
    <h4>Reservations</h4>
    {error && <p role="alert" className="field-error">{error}</p>}
    {loading ? <p role="status">Loading requests…</p> : requests.length === 0 && <p className="muted">No requests yet.</p>}
    {requests.map(r => <div className="surplus-request" key={r.id}>
      <p>{r.quantity} portion(s) · {money(r.unitPrice * r.quantity)} · <strong>{r.status}</strong></p>
      <p className="muted">Reservation reference: {r.studentUid}</p>
      {r.status === 'pending' && <div className="surplus-actions"><button type="button" className="btn" disabled={busy || !available(offer) || r.quantity > offer.quantity} onClick={() => act(() => decideReservation(offer.id, r.id, true))}>Confirm</button><button type="button" className="btn btn-outline" disabled={busy} onClick={() => act(() => decideReservation(offer.id, r.id, false))}>Reject</button></div>}
    </div>)}
  </article>
}
export default function SurplusManager({ vendor }) {
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => subscribeOffers(vendor.id, data => { setOffers(data); setLoading(false) }, e => { setError(e.message); setLoading(false) }), [vendor.id])
  return <section className="card surplus-panel"><h3>Surplus Food Share</h3><p className="muted">Offer discounted food before pickup time.</p>
    <SurplusForm shopId={vendor.id} />
    <h4>Your surplus offers</h4>{error && <p role="alert" className="field-error">{error}</p>}
    {loading ? <p role="status">Loading offers…</p> : offers.length === 0 && <p>No surplus offers yet.</p>}
    {offers.map(offer => <ManagedOffer key={offer.id} offer={offer} />)}
  </section>
}
