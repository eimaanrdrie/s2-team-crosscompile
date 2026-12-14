import { Link } from 'react-router'
import FavouriteButton from '../features/favourites/FavouriteButton.jsx'

// VendorCard is now a link to /vendor/:id instead of a button that sets state.
function VendorCard({ vendor }) {
  return (
    <div className="fav-wrap">
      <FavouriteButton type="shop" shop={vendor} />
      <Link to={`/vendor/${vendor.id}`} className="card vendor-card">
        <div className="thumb" aria-hidden="true">
          {vendor.name.charAt(0)}
        </div>
        <div>
          <h3>{vendor.name}</h3>
          <p className="muted">{vendor.location}</p>
          <p className="muted">Open: {vendor.openHours}</p>
          <span className={vendor.isOpen ? 'status open' : 'status closed'}>
            {vendor.isOpen ? 'Open now' : 'Closed'}
          </span>
        </div>
      </Link>
    </div>
  )
}

export default VendorCard
