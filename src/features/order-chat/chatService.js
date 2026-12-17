// Feature: Order Chat
// Owner: 2414357
// Firestore helpers for orders/{orderId}/messages.

import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

export const MAX_MESSAGE_LENGTH = 500

// Returns an error message, or '' when the text is valid.
export function validateMessage(text) {
  const trimmed = text.trim()
  if (!trimmed) return 'Type a message first.'
  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return `Messages can be at most ${MAX_MESSAGE_LENGTH} characters.`
  }
  return ''
}

// Live parent order. Security rules deny this for anyone who is not
// the order's student or the owning vendor.
export function subscribeToOrder(orderId, onData, onError) {
  return onSnapshot(
    doc(db, 'orders', orderId),
    (snapshot) => {
      onData(snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null)
    },
    onError,
  )
}

// Live messages, oldest first.
export function subscribeToMessages(orderId, onData, onError) {
  const messagesQuery = query(
    collection(db, 'orders', orderId, 'messages'),
    orderBy('createdAt', 'asc'),
  )

  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      onData(snapshot.docs.map((messageDoc) => ({
        // 'estimate' shows a time for messages still waiting for the server.
        ...messageDoc.data({ serverTimestamps: 'estimate' }),
        id: messageDoc.id,
      })))
    },
    onError,
  )
}

// shopId always comes from the parent order's vendorId, never from the URL.
export function sendMessage({ order, senderUid, senderRole, text }) {
  const error = validateMessage(text)
  if (error) return Promise.reject(new Error(error))

  return addDoc(collection(db, 'orders', order.id, 'messages'), {
    shopId: order.vendorId,
    senderUid,
    senderRole,
    message: text.trim(),
    createdAt: serverTimestamp(),
  })
}

// Works out whether the signed-in user is the student or the vendor
// for this order. Returns null if they are neither.
export function getParticipantRole(order, uid, role) {
  if (!order || !uid) return null
  if (order.studentUid === uid) return 'student'
  if (role === 'vendor') return 'vendor'
  return null
}
