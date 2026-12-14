// Feature: Surplus Food Share
// Owner: 2413081
import { useState } from 'react'
import { createOffer, editOffer } from './surplusService.js'

function localDate(timestamp) {
  if (!timestamp) return ''
  const d = timestamp.toDate()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}
export default function SurplusForm({ shopId, offer, onDone }) {
  const [values, setValues] = useState(() => offer ? { ...offer, pickupDeadline: localDate(offer.pickupDeadline) } : { itemName: '', originalPrice: '', discountedPrice: '', quantity: '', pickupDeadline: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const fields = [ ['itemName','Food name','text'], ['originalPrice','Original price (RM)','number','0.01','0.01'], ['discountedPrice','Discounted price (RM)','number','0.01','0.01'], ['quantity','Available portions','number','1','1'], ['pickupDeadline','Pickup deadline','datetime-local'] ]
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(''); setMessage('')
    try {
      if (offer) await editOffer(offer.id, values)
      else { await createOffer(shopId, values); setValues({ itemName: '', originalPrice: '', discountedPrice: '', quantity: '', pickupDeadline: '' }) }
      setMessage('Offer saved.'); onDone?.()
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <form className="form surplus-form" onSubmit={submit}>
    <h4>{offer ? 'Edit offer' : 'Publish surplus food'}</h4>
    {fields.map(([name, label, type, min, step]) => <label key={name}>{label}<input required name={name} type={type} min={min} step={step} value={values[name]} onChange={e => setValues(v => ({ ...v, [name]: e.target.value }))} /></label>)}
    {error && <p role="alert" className="field-error">{error}</p>}
    {message && <p role="status">{message}</p>}
    <button className="btn" disabled={busy}>{busy ? 'Saving…' : offer ? 'Save changes' : 'Publish offer'}</button>
    {offer && <button type="button" className="btn btn-outline" onClick={onDone} disabled={busy}>Cancel edit</button>}
  </form>
}
