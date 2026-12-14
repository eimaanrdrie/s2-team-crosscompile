import { useState } from 'react'
import FavouriteButton from '../features/favourites/FavouriteButton.jsx'

function MenuItemCard({ item, onAdd }) {
  const [failedUrl, setFailedUrl] = useState("");
  const showPhoto = item.photoUrl && failedUrl !== item.photoUrl;

  return (
    <article className="card menu-card">
      {showPhoto ? (
        <img
          className="thumb"
          src={item.photoUrl}
          alt={item.name}
          onError={() => setFailedUrl(item.photoUrl)}
        />
      ) : (
        <div className="thumb" aria-hidden="true">
          {item.name.charAt(0)}
        </div>
      )}
      <FavouriteButton
        type="item"
        shopId={item.vendorId}
        vendorName={item.vendorName}
        item={item}
      />
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      <button
        className="btn"
        disabled={!item.available}
        onClick={() => onAdd(item)}
      >
        {item.available ? "Add to cart" : "Sold out"}
      </button>
    </article>
  );
}

export default MenuItemCard;
