// Feature: Order Chat
// Owner: 2414357
// /orders/:orderId/chat — live chat between the order's student and vendor.

import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { Loading } from '../../components/Status.jsx'
import ChatMessage from './ChatMessage.jsx'
import MessageInput from './MessageInput.jsx'
import {
  getParticipantRole,
  sendMessage,
  subscribeToMessages,
  subscribeToOrder,
} from './chatService.js'
import './chat.css'

function friendlyError(err) {
  if (err?.code === 'permission-denied') {
    return 'You do not have access to this chat.'
  }
  return err?.message ?? 'Something went wrong.'
}

function OrderChatPage() {
  const { orderId } = useParams()
  const { user, role } = useAuth()

  const [order, setOrder] = useState(null)
  const [orderLoading, setOrderLoading] = useState(true)
  const [orderError, setOrderError] = useState('')

  const [messages, setMessages] = useState([])
  const [messagesLoading, setMessagesLoading] = useState(true)
  const [messagesError, setMessagesError] = useState('')

  const bottomRef = useRef(null)

  // Parent order. Re-subscribes when the orderId in the URL changes.
  useEffect(() => {
    setOrder(null)
    setOrderLoading(true)
    setOrderError('')

    const unsubscribe = subscribeToOrder(
      orderId,
      (data) => {
        setOrder(data)
        setOrderLoading(false)
      },
      (err) => {
        setOrderError(friendlyError(err))
        setOrderLoading(false)
      },
    )
    return unsubscribe
  }, [orderId])

  // Messages. Only subscribe once the order has loaded, and stop
  // listening when leaving the page or switching to another order.
  const orderReady = Boolean(order)
  useEffect(() => {
    if (!orderReady) return undefined

    setMessages([])
    setMessagesLoading(true)
    setMessagesError('')

    const unsubscribe = subscribeToMessages(
      orderId,
      (data) => {
        setMessages(data)
        setMessagesLoading(false)
      },
      (err) => {
        setMessagesError(friendlyError(err))
        setMessagesLoading(false)
      },
    )
    return unsubscribe
  }, [orderId, orderReady])

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: 'smooth' })
  }, [messages.length])

  const backLink = role === 'vendor' ? '/dashboard' : '/orders'

  if (orderLoading) return <Loading />

  if (orderError || !order) {
    return (
      <section>
        <h2 className="section-title">Order chat</h2>
        <p className="field-error" role="alert">
          {orderError || 'This order does not exist.'}
        </p>
        <Link to={backLink}>Back</Link>
      </section>
    )
  }

  const participantRole = getParticipantRole(order, user?.uid, role)
  const isCollected = order.status === 'Collected'

  async function handleSend(text) {
    await sendMessage({
      order,
      senderUid: user.uid,
      senderRole: participantRole,
      text,
    })
  }

  return (
    <section className="chat-page">
      <Link to={backLink}>← Back</Link>
      <h2 className="section-title">
        {participantRole === 'vendor'
          ? `Chat with ${order.studentName ?? 'student'}`
          : `Chat with ${order.vendorName ?? 'vendor'}`}
      </h2>
      <p className="muted">
        Order: {order.items?.map((item) => `${item.qty}× ${item.name}`).join(', ')}
        {' '}· pickup {order.pickupTime} · Status: {order.status}
      </p>

      <div className="card chat-box">
        {messagesLoading && <p role="status">Loading messages…</p>}
        {messagesError && (
          <p className="field-error" role="alert">{messagesError}</p>
        )}
        {!messagesLoading && !messagesError && messages.length === 0 && (
          <p className="muted">No messages yet. Say hello!</p>
        )}

        <ul className="chat-list" aria-live="polite">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isMine={message.senderUid === user?.uid}
            />
          ))}
        </ul>
        <div ref={bottomRef} />
      </div>

      {!participantRole ? (
        <p className="field-error" role="alert">
          You do not have access to this chat.
        </p>
      ) : isCollected ? (
        <p className="muted">This order has been collected. Chat is closed.</p>
      ) : (
        <MessageInput onSend={handleSend} disabled={Boolean(messagesError)} />
      )}
    </section>
  )
}

export default OrderChatPage
