// Feature: Favourites
// Owner: 2415805
// One saved shop or saved food item on the /favourites page.
import { useState } from "react";
import { Link } from "react-router";
import { useCart } from "../../hooks/useCart.js";
import { getCurrentMenuItem, removeFavourite } from "./favouritesService.js";

function FavouriteCard({ favourite }) {
  const { addToCart, changeQty } = useCart();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null); // { kind: 'ok' | 'error', text }

  const isShop = favourite.type === "shop";
  const title = isShop ? favourite.vendorName : favourite.itemName;

  async function handleRemove() {
    setBusy(true);
    setMessage(null);
    try {
      await removeFavourite(favourite.id);
      // The card disappears when the live list updates.
    } catch (err) {
      setMessage({ kind: "error", text: `Could not remove: ${err.message}` });
      setBusy(false);
    }
  }

  async function handleAddToCart() {
    setBusy(true);
    setMessage(null);
    try {
      const result = await getCurrentMenuItem(favourite);

      if (!result.ok) {
        setMessage({ kind: "error", text: result.reason });
        return;
      }

      addToCart(result.item);
      const qty = favourite.quantity ?? 1;
      if (qty > 1) changeQty(result.item.id, qty - 1);

      setMessage({
        kind: "ok",
        text: result.priceChanged
          ? `Added at the current price RM ${result.item.price.toFixed(2)} (was RM ${favourite.originalPrice.toFixed(2)}).`
          : "Added to cart.",
      });
    } catch (err) {
      setMessage({
        kind: "error",
        text: `Could not check the menu: ${err.message}`,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="card fav-card">
      <div className="thumb" aria-hidden="true">
        {title?.charAt(0) ?? "?"}
      </div>
      <div className="fav-body">
        <h3>{title}</h3>
        {isShop ? (
          <p className="muted">Saved shop</p>
        ) : (
          <>
            <p className="muted">{favourite.vendorName}</p>
            <p className="muted">
              Saved price: RM {Number(favourite.originalPrice).toFixed(2)}
            </p>
          </>
        )}

        <div className="fav-actions">
          {isShop ? (
            <Link className="btn" to={`/vendor/${favourite.shopId}`}>
              Open shop
            </Link>
          ) : (
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={handleAddToCart}
            >
              {busy ? "Checking…" : "Add to cart"}
            </button>
          )}
          <button
            type="button"
            className="link danger"
            disabled={busy}
            onClick={handleRemove}
          >
            Remove
          </button>
        </div>

        {message && (
          <p
            className={message.kind === "error" ? "field-error" : "fav-ok"}
            role={message.kind === "error" ? "alert" : "status"}
          >
            {message.text}
          </p>
        )}
      </div>
    </article>
  );
}

export default FavouriteCard;
