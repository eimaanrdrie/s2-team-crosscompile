import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

export function subscribeToVendors(onData, onError) {
  const vendorsQuery = query(
    collection(db, 'vendors'),
    where('approved', '==', true),
  )

  return onSnapshot(
    vendorsQuery,
    (snapshot) => {
      onData(snapshot.docs.map((vendorDoc) => ({
        ...vendorDoc.data(),
        id: vendorDoc.id,
      })))
    },
    onError,
  )
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snapshot) => {
      onData(snapshot.exists()
        ? { ...snapshot.data(), id: snapshot.id }
        : null)
    },
    onError,
  )
}

export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    (snapshot) => {
      onData(snapshot.docs.map((itemDoc) => ({
        ...itemDoc.data(),
        id: itemDoc.id,
        vendorId,
      })))
    },
    onError,
  )
}

export function subscribeToMyVendors(uid, onData, onError) {
  const vendorsQuery = query(
    collection(db, 'vendors'),
    where('ownerUid', '==', uid),
  )

  return onSnapshot(
    vendorsQuery,
    (snapshot) => {
      onData(snapshot.docs.map((vendorDoc) => ({
        ...vendorDoc.data(),
        id: vendorDoc.id,
      })))
    },
    onError,
  )
}

export function subscribeToPendingVendors(onData, onError) {
  const vendorsQuery = query(
    collection(db, 'vendors'),
    where('approved', '==', false),
  )

  return onSnapshot(
    vendorsQuery,
    (snapshot) => {
      onData(snapshot.docs.map((vendorDoc) => ({
        ...vendorDoc.data(),
        id: vendorDoc.id,
      })))
    },
    onError,
  )
}

export function applyAsVendor(user, details) {
  return addDoc(collection(db, 'vendors'), {
    name: details.name.trim(),
    location: details.location.trim(),
    openHours: details.openHours.trim(),
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  })
}

export async function approveVendor(vendor) {
  const batch = writeBatch(db)

  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })

  await batch.commit()
}

export async function seedDemoData(vendors) {
  if (!Array.isArray(vendors) || vendors.length === 0) {
    throw new Error('The vendor data is empty or invalid.')
  }

  const batch = writeBatch(db)

  for (const vendor of vendors) {
    const { id, menu, ...vendorData } = vendor

    if (typeof id !== 'string' || !id || !Array.isArray(menu)) {
      throw new Error('Every vendor must have an ID and a menu.')
    }

    batch.set(
      doc(db, 'vendors', id),
      { ...vendorData, approved: true },
      { merge: true },
    )

    for (const item of menu) {
      const { id: itemId, ...itemData } = item

      if (typeof itemId !== 'string' || !itemId) {
        throw new Error(`A menu item for ${id} is missing its ID.`)
      }

      batch.set(
        doc(db, 'vendors', id, 'menu', itemId),
        itemData,
        { merge: true },
      )
    }
  }

  await batch.commit()
}