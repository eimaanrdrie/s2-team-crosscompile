import { Link } from 'react-router'
import { useMyOrders } from '../hooks/useMyOrders.js'
import { Loading } from '../components/Status.jsx'
import OrderActions from '../components/OrderActions.jsx'
import OrderStatus from '../components/OrderStatus.jsx'
import { useCart } from "../hooks/useCart";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";

// Feature: Easy Ordering (OKU)
// Owner: 2411065

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()
  const { addToCart } = useCart(); 

  const handleReorder = async (order) => {
    try {
      // 1. Ambil menu terkini dari subcollection vendors/{vendorId}/menu
      const menuRef = collection(db, "vendors", order.vendorId, "menu");
      const querySnapshot = await getDocs(menuRef);
      
      const currentMenu = [];
      querySnapshot.forEach((docSnap) => {
        currentMenu.push({ id: docSnap.id, ...docSnap.data() });
      });

      let addedCount = 0;
      let unavailableItems = [];

      // 2. Semak setiap item dalam order lama
      order.items.forEach((item) => {
        const menuItem = currentMenu.find(
          (m) => m.id === item.id || m.name === item.name
        );

        // Pastikan item masih ada dan available
        if (menuItem && menuItem.available !== false) {
          // addToCart hanya terima 1 parameter, jadi kita loop ikut qty
          const qty = item.qty || 1;
          for (let i = 0; i < qty; i++) {
            addToCart(menuItem);
          }
          addedCount++;
        } else {
          unavailableItems.push(item.name);
        }
      });

      // 3. Beri maklum balas kepada user
      if (addedCount > 0) {
        alert("Available items added back to your cart!");
      }
      if (unavailableItems.length > 0) {
        alert(`Unavailable items skipped: ${unavailableItems.join(", ")}`);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to reorder. Please try again.");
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
                className="btn btn-primary"
                style={{ marginTop: '10px', width: '100%' }}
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