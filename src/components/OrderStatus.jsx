const STEPS = ['Received', 'Preparing', 'Ready', 'Collected']

function OrderStatus({ status }) {
  const currentIndex = STEPS.indexOf(status)

  return (
    <ol aria-label={`Status: ${status}`}>
      {STEPS.map((step, index) => (
        <li key={step}>
          {index <= currentIndex ? '✓ ' : ''}{step}
        </li>
      ))}
    </ol>
  )
}

export default OrderStatus