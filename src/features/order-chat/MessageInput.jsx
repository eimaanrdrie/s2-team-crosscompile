// Feature: Order Chat
// Owner: 2414357
// Message box with length check and send button.

import { useState } from 'react'
import { MAX_MESSAGE_LENGTH, validateMessage } from './chatService.js'

function MessageInput({ onSend, disabled }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const problem = validateMessage(text)
    if (problem) {
      setError(problem)
      return
    }

    setError('')
    setBusy(true)
    try {
      await onSend(text)
      setText('')
    } catch (err) {
      setError(`Could not send: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  const remaining = MAX_MESSAGE_LENGTH - text.trim().length

  return (
    <form className="form chat-form" onSubmit={handleSubmit}>
      <label htmlFor="chat-message">Message</label>
      <textarea
        id="chat-message"
        rows={3}
        value={text}
        onChange={(event) => setText(event.target.value)}
        disabled={disabled || busy}
        placeholder="e.g. Is my order ready?"
      />
      <p className={`chat-count ${remaining < 0 ? 'field-error' : 'muted'}`}>
        {remaining} characters left
      </p>
      {error && <p className="field-error" role="alert">{error}</p>}
      <button type="submit" className="btn" disabled={disabled || busy}>
        {busy ? 'Sending…' : 'Send'}
      </button>
    </form>
  )
}

export default MessageInput
