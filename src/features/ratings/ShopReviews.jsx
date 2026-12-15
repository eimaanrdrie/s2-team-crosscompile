// Feature: Ratings and Reviews
// Owner: 2412663

import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import StarRating from "./StarRating.jsx";
import ReviewCard from "./ReviewCard.jsx";
import { subscribeToShopReviews, summariseReviews } from "./ratingsService.js";

function ShopReviews({ shopId, title = "Ratings and reviews" }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Reviews can only be read when signed in (see firestore.rules).
    if (!user) {
      setReviews([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    return subscribeToShopReviews(
      shopId,
      (data) => {
        setReviews(data);
        setLoading(false);
      },
      (err) => {
        setError(`Could not load reviews: ${err.message}`);
        setLoading(false);
      },
    );
  }, [shopId, user]);

  const { average, count } = summariseReviews(reviews);

  return (
    <section className="card shop-reviews">
      <h3>{title}</h3>

      {!user && (
        <p className="muted">
          <Link to="/login">Log in</Link> to see ratings and reviews.
        </p>
      )}

      {user && loading && (
        <p className="muted" role="status">
          Loading reviews…
        </p>
      )}
      {user && error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {user && !loading && !error && count === 0 && (
        <p className="muted">No reviews yet.</p>
      )}

      {user && !loading && !error && count > 0 && (
        <>
          <p className="review-summary">
            <span className="review-average">{average.toFixed(1)}</span>
            <StarRating value={average} />
            <span className="muted">
              ({count} review{count > 1 ? "s" : ""})
            </span>
          </p>

          <ul className="review-list">
            {reviews.map((review) => (
              <li key={review.id}>
                <ReviewCard review={review} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default ShopReviews;
