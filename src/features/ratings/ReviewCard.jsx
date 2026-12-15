// Feature: Ratings and Reviews
// Owner: 2412663
// One review: stars, comment and date.
import StarRating from "./StarRating.jsx";

// createdAt is a Firestore Timestamp once the server has saved it.
// It is null for a moment right after submitting; anything else is invalid.
function formatDate(createdAt) {
  if (createdAt == null) return "just now";
  if (typeof createdAt.toDate !== "function") return "Date unknown";
  return createdAt.toDate().toLocaleDateString("en-MY");
}

function ReviewCard({ review, heading }) {
  const date = formatDate(review.createdAt);

  return (
    <div className="review-card">
      {heading && <p className="cart-name">{heading}</p>}
      <p className="review-meta">
        <StarRating value={review.rating} />
        <span className="muted">{date}</span>
      </p>
      {review.comment ? (
        <p className="review-comment">{review.comment}</p>
      ) : (
        <p className="muted">No comment.</p>
      )}
    </div>
  );
}

export default ReviewCard;
