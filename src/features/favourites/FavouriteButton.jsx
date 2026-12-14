// Feature: Favourites
// Owner: 2415805
// Heart control to save/remove a shop (type="shop") or a menu item (type="item").
import { useState } from "react";
import { useFavourites } from "./useFavourites.js";
import {
  favouriteIdFor,
  removeFavourite,
  saveItemFavourite,
  saveShopFavourite,
} from "./favouritesService.js";
import "./favourites.css";

function FavouriteButton({ type, shop, shopId, vendorName, item }) {
  const { uid, isSaved, loading } = useFavourites();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Only signed-in students see the heart.
  if (!uid) return null;

  const targetShopId = type === "shop" ? shop.id : shopId;
  const favouriteId = favouriteIdFor(
    uid,
    targetShopId,
    type === "item" ? item.id : null,
  );
  const saved = isSaved(favouriteId);
  const label = type === "shop" ? shop.name : item.name;

  async function handleClick(event) {
    // The shop heart sits next to a <Link>; never trigger navigation.
    event.preventDefault();
    event.stopPropagation();
    if (busy || loading) return;

    setBusy(true);
    setError("");

    try {
      if (saved) {
        await removeFavourite(favouriteId);
      } else if (type === "shop") {
        await saveShopFavourite(uid, shop);
      } else {
        await saveItemFavourite(uid, shopId, vendorName, item);
      }
    } catch (err) {
      setError(`Could not update favourites: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="fav-control">
      <button
        type="button"
        className={saved ? "fav-heart saved" : "fav-heart"}
        aria-pressed={saved}
        aria-label={
          saved
            ? `Remove ${label} from favourites`
            : `Save ${label} to favourites`
        }
        title={saved ? "Remove from favourites" : "Save to favourites"}
        disabled={busy || loading}
        onClick={handleClick}
      >
        {saved ? "♥" : "♡"}
      </button>
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}

export default FavouriteButton;
