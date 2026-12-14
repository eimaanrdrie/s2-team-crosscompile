// Feature: Surplus Food Share
// Owner: 2413081
import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { subscribeToVendors } from '../../services/vendors.js'
import { subscribeOffers, available } from './surplusService.js'
import SurplusCard from './SurplusCard.jsx'
import './surplus.css'
export default function SurplusPage() {
  const { user, role, loading: authLoading } = useAuth()
  const [offers, setOffers] = useState([])
  const [shops, setShops] = useState([])
  const [ready, setReady] = useState({ offers: false, shops: false })
  const [errors, setErrors] = useState({})
  const [shopId, setShopId] = useState('')
  const [, tick] = useState(0)
  useEffect(() => { const timer = setInterval(() => tick(n => n + 1), 30000); return () => clearInterval(timer) }, [])
  useEffect(() => {
    const success = (key, setter) => data => { setter(data); setReady(r => ({ ...r, [key]: true })) }
    const fail = key => e => { setErrors(r => ({ ...r, [key]: e.message })); setReady(r => ({ ...r, [key]: true })) }
    const a = subscribeOffers(null, success('offers', setOffers), fail('offers'))
    const b = subscribeToVendors(success('shops', setShops), fail('shops'))
    return () => { a(); b() }
  }, [])
  if (authLoading) return <p role="status">Loading profile…</p>
  const lookup = new Map(shops.map(s => [s.id, s]))
  const visible = offers.filter(o => lookup.has(o.shopId) && (!shopId || o.shopId === shopId))
  return <section><h2 className="section-title">Surplus Food Share</h2><p>Save money and reduce campus food waste. Request a reservation and wait for vendor confirmation.</p>
    <label className="surplus-filter">Shop <select value={shopId} onChange={e => setShopId(e.target.value)}><option value="">All shops</option>{shops.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
    {Object.values(errors).map((e,i) => <p key={i} role="alert" className="field-error">{e}</p>)}
    {(!ready.offers || !ready.shops) ? <p role="status">Loading offers…</p> : <>{!visible.some(available) && <p className="muted">No available offers for this selection. Previous reservations may appear below.</p>}<div className="grid">{visible.map(o => <SurplusCard key={`${user.uid}-${o.id}`} offer={o} shop={lookup.get(o.shopId)} user={user} role={role} />)}</div></>}
  </section>
}
