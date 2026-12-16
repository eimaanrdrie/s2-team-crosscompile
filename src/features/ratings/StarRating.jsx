// Feature: Ratings and Reviews
// Owner: 2412663
// Shows 1–5 stars. With onChange it is a star picker; without it, it only displays.

const STARS = [1, 2, 3, 4, 5];

function StarRating({ value, onChange, name, disabled = false }) {
  // Display only (shop page, review cards)
  if (!onChange) {
    return (
      <span className="stars" aria-label={`${value} out of 5 stars`}>
        {STARS.map((star) => (
          <span
            key={star}
            className={star <= Math.round(value) ? "star filled" : "star"}
            aria-hidden="true"
          >
            ★
          </span>
        ))}
      </span>
    );
  }

  // Star picker (rating form). Radio buttons keep it keyboard accessible.
  return (
    <fieldset className="star-picker" disabled={disabled}>
      <legend>Your rating</legend>
      {STARS.map((star) => (
        <label
          key={star}
          className={star <= value ? "star filled" : "star"}
          title={`${star} star${star > 1 ? "s" : ""}`}
        >
          <input
            type="radio"
            name={name}
            value={star}
            checked={value === star}
            onChange={() => onChange(star)}
          />
          <span aria-hidden="true">★</span>
          <span className="visually-hidden">
            {star} star{star > 1 ? "s" : ""}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export default StarRating;
