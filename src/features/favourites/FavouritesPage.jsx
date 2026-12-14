// Feature: Favourites
// Owner: 2415805
// Student page at /favourites with "Shops" and "Food" tabs.
import { useState } from "react";
import { Link } from "react-router";
import { useFavourites } from "./useFavourites.js";
import FavouriteCard from "./FavouriteCard.jsx";
import { Loading } from "../../components/Status.jsx";
import "./favourites.css";

function FavouritesPage() {
  const { shops, items, loading, error, reload } = useFavourites();
  const [tab, setTab] = useState("shops");

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="card error" role="alert">
        <p>Could not load your favourites: {error}</p>
        <button className="btn" onClick={reload}>
          Try again
        </button>
      </div>
    );
  }

  const list = tab === "shops" ? shops : items;

  return (
    <section>
      <h2 className="section-title">My favourites</h2>

      <div className="fav-tabs" role="tablist" aria-label="Favourite type">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "shops"}
          className={tab === "shops" ? "fav-tab active" : "fav-tab"}
          onClick={() => setTab("shops")}
        >
          Shops ({shops.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "food"}
          className={tab === "food" ? "fav-tab active" : "fav-tab"}
          onClick={() => setTab("food")}
        >
          Food ({items.length})
        </button>
      </div>

      {list.length === 0 ? (
        <p className="muted">
          No saved {tab === "shops" ? "shops" : "food"} yet. Tap the ♡ on a{" "}
          {tab === "shops" ? "shop" : "menu item"} to save it.{" "}
          <Link to="/">Browse vendors</Link>
        </p>
      ) : (
        <div className="grid">
          {list.map((fav) => (
            <FavouriteCard key={fav.id} favourite={fav} />
          ))}
        </div>
      )}
    </section>
  );
}

export default FavouritesPage;
