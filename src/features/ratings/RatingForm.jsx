// Feature: Ratings and Reviews
// Owner: 2412663

import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import StarRating from "./StarRating.jsx";
import ReviewCard from "./ReviewCard.jsx";
import {
  MAX_COMMENT_LENGTH,
  submitReview,
  subscribeToOrderReview,
} from "./ratingsService.js";

function RatingForm({ order }) {
  const { user } = useAuth();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  // Live check: does this order already have a review?
  useEffect(() => {
    setLoading(true);
    setError("");

    return subscribeToOrderReview(
      order.id,
      (data) => {
        setReview(data);
        setLoading(false);
      },
      (err) => {
        setError(`Could not load your review: ${err.message}`);
        setLoading(false);
      },
    );
  }, [order.id]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (rating === 0) {
      setError("Choose a star rating first.");
      return;
    }

    setBusy(true);

    try {
      await submitReview(order, user.uid, rating, comment);
      setOpen(false);
      setSuccess(true);
    } catch (err) {
      // permission-denied means the Firestore rules blocked the write
      console.error("Review not saved:", err);
      setError(
        err.code === "permission-denied"
          ? "Could not submit your review: permission denied by the Firestore security rules."
          : `Could not submit your review: ${err.message}`,
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <p className="muted" role="status">
        Checking review…
      </p>
    );
  }

  if (review) {
    return (
      <div className="rating-box">
        {success && (
          <p className="review-success" role="status">
            Thank you for your review!
          </p>
        )}
        <ReviewCard review={review} heading="Your review" />
      </div>
    );
  }

  if (!open) {
    return (
      <div className="rating-box">
        <button type="button" className="btn" onClick={() => setOpen(true)}>
          Rate order
        </button>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="form rating-box" onSubmit={handleSubmit}>
      <StarRating
        value={rating}
        onChange={setRating}
        name={`rating-${order.id}`}
        disabled={busy}
      />

      <label htmlFor={`comment-${order.id}`}>Comment (optional)</label>
      <textarea
        id={`comment-${order.id}`}
        rows="3"
        maxLength={MAX_COMMENT_LENGTH}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        disabled={busy}
      />
      <p className="muted">
        {comment.length}/{MAX_COMMENT_LENGTH}
      </p>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      <div className="rating-actions">
        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Submitting…" : "Submit review"}
        </button>
        <button
          type="button"
          className="link danger"
          onClick={() => setOpen(false)}
          disabled={busy}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default RatingForm;
