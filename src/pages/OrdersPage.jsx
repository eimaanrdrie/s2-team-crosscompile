import { Link } from 'react-router'
import { useMyOrders } from '../hooks/useMyOrders.js'
import { Loading } from '../components/Status.jsx'
import OrderActions from '../components/OrderActions.jsx'
import OrderStatus from '../components/OrderStatus.jsx'
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { db } from "../firebase"; // Kalau nak check latest menu

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()
  const { addToCart } = useCart(); 
  const handleReorder = (order) => {
    if (order.items && order.items.length > 0) {
      order.items.forEach(item => {
          addToCart(item, item.qty); 
      });
      alert("All available items added back to your cart!");
      }
  };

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
                        {order.status === 'Collected' && (
              <button 
                type="button"
                onClick={() => handleReorder(order)}
                className="btn btn-primary" // Guna class yang sama macam butang kawan awak
                style={{ marginTop: '10px' }}
              >
                🔄 One-Tap Reorder
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default OrdersPage