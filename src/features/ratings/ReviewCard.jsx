// Feature: Ratings and Reviews
// Owner: 2412663
// One review: stars, comment and date.
import StarRating from "./StarRating.jsx";

function ReviewCard({ review, heading }) {
  const date = review.createdAt
    ? review.createdAt.toDate().toLocaleDateString("en-MY")
    : "just now";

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
