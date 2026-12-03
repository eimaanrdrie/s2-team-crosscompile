import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase.js'

export async function ensureUserProfile(user, name) {
  const profileRef = doc(db, 'users', user.uid)

  await runTransaction(db, async (transaction) => {
    const profile = await transaction.get(profileRef)

    if (!profile.exists()) {
      transaction.set(profileRef, {
        name: name ?? user.displayName ?? '',
        email: user.email,
        role: 'student',
        createdAt: serverTimestamp(),
      })
    } else if (name && !profile.data().name) {
      transaction.update(profileRef, { name })
    }
  })
}

export function subscribeToProfile(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'users', uid),
    (snapshot) => onData(snapshot.exists() ? snapshot.data() : null),
    onError,
  )
}