// Feature: Surplus Food Share
// Owner: 2413081
import { addDoc, collection, doc, onSnapshot, query, where, serverTimestamp, Timestamp, runTransaction, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'

const offers = collection(db, 'surplusOffers')
const offerRef = (id) => doc(offers, id)
const reservationRef = (id, uid) => doc(db, 'surplusOffers', id, 'reservations', uid)
const rows = (snapshot) => snapshot.docs.map(d => ({ ...d.data(), id: d.id }))
export const deadlineMillis = (offer) => offer.pickupDeadline?.toMillis?.() ?? 0
export const available = (offer) => offer.active && offer.quantity > 0 && deadlineMillis(offer) > Date.now()
export const money = (value) => `RM ${Number(value).toFixed(2)}`
export const deadlineText = (offer) => new Date(deadlineMillis(offer)).toLocaleString('en-MY')
export function subscribeOffers(shopId, onData, onError) {
  return onSnapshot(shopId ? query(offers, where('shopId', '==', shopId)) : offers, s => onData(rows(s)), onError)
}
export function subscribeReservation(id, uid, onData, onError) {
  return onSnapshot(reservationRef(id, uid), s => onData(s.exists() ? s.data() : null), onError)
}
export function subscribeRequests(id, onData, onError) {
  return onSnapshot(collection(db, 'surplusOffers', id, 'reservations'), s => onData(rows(s)), onError)
}
export function offerValues(values) {
  const itemName = values.itemName.trim()
  const originalPrice = Number(values.originalPrice)
  const discountedPrice = Number(values.discountedPrice)
  const quantity = Number(values.quantity)
  const deadline = new Date(values.pickupDeadline)
  if (!itemName || itemName.length > 100 || !Number.isFinite(originalPrice) || !Number.isFinite(discountedPrice) || discountedPrice <= 0 || originalPrice <= discountedPrice || originalPrice > 10000) throw new Error('Enter a name and a valid discount below the original price.')
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) throw new Error('Enter a quantity from 1 to 1000.')
  if (!Number.isFinite(deadline.getTime()) || deadline.getTime() <= Date.now()) throw new Error('Choose a future pickup deadline.')
  return { itemName, originalPrice, discountedPrice, quantity, pickupDeadline: Timestamp.fromDate(deadline) }
}
export function createOffer(shopId, values) {
  return addDoc(offers, { ...offerValues(values), shopId, active: true, lastConfirmedUid: '', createdAt: serverTimestamp() })
}
export function editOffer(id, values) { return updateDoc(offerRef(id), offerValues(values)) }
export function closeOffer(id) { return updateDoc(offerRef(id), { active: false }) }
export async function requestReservation(id, uid, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) throw new Error('Choose 1 to 10 portions.')
  await runTransaction(db, async tx => {
    const o = await tx.get(offerRef(id))
    const r = await tx.get(reservationRef(id, uid))
    if (!o.exists() || !available(o.data()) || quantity > o.data().quantity) throw new Error('This offer is no longer available in that quantity.')
    if (r.exists()) throw new Error('You already requested this offer.')
    tx.set(reservationRef(id, uid), { shopId: o.data().shopId, studentUid: uid, quantity, unitPrice: o.data().discountedPrice, status: 'pending', createdAt: serverTimestamp() })
  })
}
export async function decideReservation(id, uid, confirm) {
  await runTransaction(db, async tx => {
    const o = await tx.get(offerRef(id))
    const r = await tx.get(reservationRef(id, uid))
    if (!o.exists() || !r.exists() || r.data().status !== 'pending') throw new Error('This request is no longer pending.')
    if (confirm) {
      if (!available(o.data()) || o.data().quantity < r.data().quantity) throw new Error('Offer closed, expired or insufficient stock.')
      tx.update(offerRef(id), { quantity: o.data().quantity - r.data().quantity, lastConfirmedUid: uid })
    }
    tx.update(reservationRef(id, uid), { status: confirm ? 'confirmed' : 'rejected' })
  })
}
