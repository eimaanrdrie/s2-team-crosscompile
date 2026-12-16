// Feature: Order Chat
// Owner: 2414357
// One message bubble: text, sender and timestamp.

function formatTime(createdAt) {
  if (!createdAt?.toDate) return 'Sending…'
  return createdAt.toDate().toLocaleString('en-MY', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function ChatMessage({ message, isMine }) {
  const sender = isMine
    ? 'You'
    : message.senderRole === 'vendor' ? 'Vendor' : 'Student'

  return (
    <li className={`chat-message ${isMine ? 'chat-mine' : 'chat-theirs'}`}>
      <p className="chat-meta">
        <strong>{sender}</strong> · <time>{formatTime(message.createdAt)}</time>
      </p>
      <p className="chat-text">{message.message}</p>
    </li>
  )
}

export default ChatMessage
