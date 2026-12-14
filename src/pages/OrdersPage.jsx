import { Link } from 'react-router'
import { useMyOrders } from '../hooks/useMyOrders.js'
import { Loading } from '../components/Status.jsx'
import OrderActions from '../components/OrderActions.jsx'
import OrderStatus from '../components/OrderStatus.jsx'
import ChatButton from '../features/order-chat/ChatButton.jsx' // Order Chat · 2414357

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()

  if (loading) return <Loading />

  if (error) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="field-error" role="alert">Could not load orders: {error}</p>
      </section>
    )
  }

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">No orders yet. <Link to="/">Browse vendors</Link></p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">My orders</h2>
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              {order.vendorName} · pickup {order.pickupTime} · Mahallah {order.mahallah}
            </p>
            <p className="muted">
              {order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}
            </p>
            <p className="muted">
              Placed {order.createdAt
                ? order.createdAt.toDate().toLocaleString('en-MY')
                : 'just now'}
            </p>
            <p className="price">RM {order.total.toFixed(2)}</p>
            <OrderStatus status={order.status} />
            {order.status === 'Received' && <OrderActions order={order} />}
            {order.status !== 'Collected' && (
              <ChatButton orderId={order.id} label="Chat with Vendor" />
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default OrdersPage