// Feature: Order Chat
// Owner: 2414357
// Link from an order to its chat page.

import { Link } from 'react-router'

function ChatButton({ orderId, label = 'Chat' }) {
  return (
    <Link to={`/orders/${orderId}/chat`} className="btn chat-button">
      {label}
    </Link>
  )
}

export default ChatButton
