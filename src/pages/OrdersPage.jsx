
 // Feature: Easy Ordering (OKU)
 // Owner: 2411065

import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useMyOrders } from '../hooks/useMyOrders.js'
import { Loading } from '../components/Status.jsx'
import OrderActions from '../components/OrderActions.jsx'
import OrderStatus from '../components/OrderStatus.jsx'
import RatingForm from '../features/ratings/RatingForm.jsx'
import ChatButton from '../features/order-chat/ChatButton.jsx' // Order Chat · 2414357
import { useCart } from '../hooks/useCart.js'
import { db } from '../firebase.js'
import { collection, getDocs } from 'firebase/firestore'

function OrdersPage() {
  const { orders, loading, error } = useMyOrders()
  const { addToCart } = useCart()
  const navigate = useNavigate()

  const [reordering, setReordering] = useState(false)

  const handleReorder = async (order) => {
    if (reordering) return

    setReordering(true)

    try {
      if (!order.vendorId || !order.vendorName) {
        throw new Error('Missing vendor information.')
      }

      // 1. Retrieve the current menu from Firestore
      const menuRef = collection(
        db,
        'vendors',
        order.vendorId,
        'menu'
      )

      const querySnapshot = await getDocs(menuRef)

      const currentMenu = querySnapshot.docs.map((docSnap) => ({
        ...docSnap.data(),
        id: docSnap.id,
      }))

      let addedCount = 0
      const unavailableItems = []

      // 2. Match previous order items using itemId
      for (const item of order.items) {
        const menuItem = currentMenu.find(
          (m) => m.id === item.itemId
        )

        if (menuItem && menuItem.available !== false) {
          // Include vendor information required by checkout
          const cartItem = {
            ...menuItem,
            vendorId: order.vendorId,
            vendorName: order.vendorName,
          }

          const qty = item.qty || 1

          for (let i = 0; i < qty; i++) {
            addToCart(cartItem)
          }

          addedCount += qty
        } else {
          unavailableItems.push(item.name)
        }
      }

      // 3. Inform the user about unavailable items
      if (unavailableItems.length > 0) {
        alert(
          `Unavailable items skipped: ${unavailableItems.join(', ')}`
        )
      }

      // 4. Navigate to cart after successful reorder
      if (addedCount > 0) {
        alert(`${addedCount} item(s) added back to your cart!`)
        navigate('/cart')
      } else {
        alert('No items from this order are currently available.')
      }

    } catch (err) {
      console.error('Reorder error:', err)
      alert(`Failed to reorder: ${err.message}`)
    } finally {
      setReordering(false)
    }
  }

  if (loading) return <Loading />

  if (error) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="field-error" role="alert">
          Could not load orders: {error}
        </p>
      </section>
    )
  }

  if (orders.length === 0) {
    return (
      <section>
        <h2 className="section-title">My orders</h2>
        <p className="muted">
          No orders yet. <Link to="/">Browse vendors</Link>
        </p>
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
              {order.vendorName} · pickup {order.pickupTime}
              {' · '}Mahallah {order.mahallah}
            </p>

            <p className="muted">
              {order.items
                .map((item) => `${item.qty}× ${item.name}`)
                .join(', ')}
            </p>

            <p className="muted">
              Placed{' '}
              {order.createdAt
                ? order.createdAt.toDate().toLocaleString('en-MY')
                : 'just now'}
            </p>

            <p className="price">
              RM {order.total.toFixed(2)}
            </p>

            <OrderStatus status={order.status} />

            {order.status === 'Received' && (
              <OrderActions order={order} />
            )}

            {order.status !== 'Collected' && (
              <ChatButton orderId={order.id} label="Chat with Vendor" />
            )}

            {order.status === 'Collected' && <RatingForm order={order} />}

            {order.status === 'Collected' && (
              <button
                type="button"
                onClick={() => handleReorder(order)}
                disabled={reordering}
                aria-label={`Reorder items from ${order.vendorName}`}
                className="btn btn-primary"
                style={{
                  marginTop: '10px',
                  width: '100%',
                  minHeight: '44px',
                }}
              >
                {reordering
                  ? 'Adding items...'
                  : '🔄 One-Tap Reorder'}
              </button>
            )}

          </li>
        ))}
      </ul>
    </section>
  )
}

export default OrdersPage
