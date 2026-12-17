import SurplusManager from '../features/surplus/SurplusManager.jsx'
import { useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase.js'
import { useAuth } from '../hooks/useAuth.js'
import { subscribeToMyVendors } from '../services/vendors.js'
import { Loading } from '../components/Status.jsx'
import ShopReviews from '../features/ratings/ShopReviews.jsx'
import ChatButton from '../features/order-chat/ChatButton.jsx' // Order Chat · 2414357

const STATUSES = ['Received', 'Preparing', 'Ready', 'Collected']

const EMPTY_ITEM = {
  name: '',
  description: '',
  price: '',
  category: '',
  photoUrl: '',
}

function ShopOrders({ vendorId }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError('')

    const ordersQuery = query(
      collection(db, 'orders'),
      where('vendorId', '==', vendorId),
    )

    return onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(snapshot.docs.map((orderDoc) => ({
          ...orderDoc.data(),
          id: orderDoc.id,
        })))
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )
  }, [vendorId])

  async function handleAdvance(order) {
    const nextStatus = STATUSES[STATUSES.indexOf(order.status) + 1]
    if (!nextStatus) return

    setError('')
    setBusyId(order.id)

    try {
      await updateDoc(doc(db, 'orders', order.id), { status: nextStatus })
    } catch (err) {
      setError(`Could not update the order: ${err.message}`)
    } finally {
      setBusyId(null)
    }
  }

  const activeOrders = orders.filter((order) => order.status !== 'Collected')

  return (
    <div className="card">
      <h4>Incoming orders</h4>
      {loading && <p role="status">Loading orders…</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      {!loading && !error && activeOrders.length === 0 && (
        <p className="muted">No active orders.</p>
      )}

      <ul className="cart-list">
        {activeOrders.map((order) => {
          const nextStatus = STATUSES[STATUSES.indexOf(order.status) + 1]

          return (
            <li key={order.id} className="cart-line">
              <div>
                <p className="cart-name">
                  {order.studentName} · pickup {order.pickupTime}
                </p>
                <p className="muted">
                  {order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}
                </p>
                <p>Status: {order.status}</p>
                <ChatButton orderId={order.id} label="Chat with Student" />
              </div>
              {nextStatus && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => handleAdvance(order)}
                  disabled={busyId !== null}
                >
                  {busyId === order.id ? 'Updating…' : `Mark ${nextStatus}`}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function MenuManager({ vendorId }) {
  const [menu, setMenu] = useState([])
  const [values, setValues] = useState(EMPTY_ITEM)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError('')

    return onSnapshot(
      collection(db, 'vendors', vendorId, 'menu'),
      (snapshot) => {
        setMenu(snapshot.docs.map((itemDoc) => ({
          ...itemDoc.data(),
          id: itemDoc.id,
        })))
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )
  }, [vendorId])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
  }

  async function handleAdd(event) {
    event.preventDefault()
    setError('')

    const price = Number(values.price)
    const photoUrl = values.photoUrl.trim()

    if (!values.name.trim() || !Number.isFinite(price) || price <= 0) {
      setError('Enter an item name and a price above zero.')
      return
    }

    if (photoUrl) {
      try {
        const parsed = new URL(photoUrl)
        if (parsed.protocol !== 'https:') throw new Error('HTTPS required')
      } catch {
        setError('Enter a valid HTTPS photo link, or leave it blank.')
        return
      }
    }

    setBusy(true)

    try {
      await addDoc(collection(db, 'vendors', vendorId, 'menu'), {
        name: values.name.trim(),
        description: values.description.trim(),
        price,
        category: values.category.trim(),
        available: true,
        photoUrl,
      })
      setValues(EMPTY_ITEM)
    } catch (err) {
      setError(`Could not add the item: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleAvailability(item, available) {
    setError('')

    try {
      await updateDoc(
        doc(db, 'vendors', vendorId, 'menu', item.id),
        { available },
      )
    } catch (err) {
      setError(`Could not update availability: ${err.message}`)
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete ${item.name} from this menu?`)) return

    setError('')

    try {
      await deleteDoc(doc(db, 'vendors', vendorId, 'menu', item.id))
    } catch (err) {
      setError(`Could not delete the item: ${err.message}`)
    }
  }

  return (
    <div className="card">
      <h4>Menu</h4>
      {loading && <p role="status">Loading menu…</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      {!loading && menu.length === 0 && <p className="muted">No menu items yet.</p>}

      <ul className="cart-list">
        {menu.map((item) => (
          <li key={item.id} className="cart-line">
            <div>
              <p className="cart-name">
                {item.name} · RM {Number(item.price).toFixed(2)}
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(item.available)}
                  onChange={(event) => handleAvailability(item, event.target.checked)}
                />
                {' '}Available
              </label>
            </div>
            <button
              type="button"
              className="link danger"
              onClick={() => handleDelete(item)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <form className="form" onSubmit={handleAdd}>
        <h4>Add a menu item</h4>

        <label htmlFor={`name-${vendorId}`}>Name</label>
        <input
          id={`name-${vendorId}`}
          name="name"
          value={values.name}
          onChange={handleChange}
        />

        <label htmlFor={`description-${vendorId}`}>Description</label>
        <input
          id={`description-${vendorId}`}
          name="description"
          value={values.description}
          onChange={handleChange}
        />

        <label htmlFor={`price-${vendorId}`}>Price (RM)</label>
        <input
          id={`price-${vendorId}`}
          name="price"
          type="number"
          min="0.01"
          step="0.01"
          value={values.price}
          onChange={handleChange}
        />

        <label htmlFor={`category-${vendorId}`}>Category</label>
        <input
          id={`category-${vendorId}`}
          name="category"
          value={values.category}
          onChange={handleChange}
        />

        <label htmlFor={`photoUrl-${vendorId}`}>Photo link (optional)</label>
        <input
          id={`photoUrl-${vendorId}`}
          name="photoUrl"
          type="url"
          placeholder="https://example.com/photo.jpg"
          value={values.photoUrl}
          onChange={handleChange}
        />

        <button type="submit" className="btn" disabled={busy}>
          {busy ? 'Adding…' : 'Add item'}
        </button>
      </form>
    </div>
  )
}

function ShopDashboard({ vendor }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleOpenChange(event) {
    const isOpen = event.target.checked
    setError('')
    setBusy(true)

    try {
      await updateDoc(doc(db, 'vendors', vendor.id), { isOpen })
    } catch (err) {
      setError(`Could not update the shop: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card">
      <h3>{vendor.name}</h3>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>

      {!vendor.approved ? (
        <p>Waiting for approval.</p>
      ) : (
        <>
          <label>
            <input
              type="checkbox"
              checked={Boolean(vendor.isOpen)}
              onChange={handleOpenChange}
              disabled={busy}
            />
            {' '}Open now
          </label>
          {error && <p className="field-error" role="alert">{error}</p>}
          <ShopOrders vendorId={vendor.id} />
          <MenuManager vendorId={vendor.id} />
          <ShopReviews shopId={vendor.id} title="Customer feedback" />
          <SurplusManager vendor={vendor} />
        </>
      )}
    </section>
  )
}

function DashboardPage() {
  const { user } = useAuth()
  const [vendors, setVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')

    return subscribeToMyVendors(
      user.uid,
      (data) => {
        setVendors(data)
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )
  }, [user.uid])

  if (loading) return <Loading />

  if (error) {
    return (
      <section>
        <h2 className="section-title">Vendor dashboard</h2>
        <p className="field-error" role="alert">
          Could not load your shops: {error}
        </p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Vendor dashboard</h2>

      {vendors.length === 0 ? (
        <p className="muted">No shops are assigned to your account yet.</p>
      ) : (
        vendors.map((vendor) => (
          <ShopDashboard key={vendor.id} vendor={vendor} />
        ))
      )}
    </section>
  )
}

export default DashboardPage
