// Feature: Ratings and Reviews
// Owner: 2412663

import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export const MAX_COMMENT_LENGTH = 300;

const reviewsCollection = collection(db, "reviews");

// Listen to the review for one order. Sends null when there is no review yet.
export function subscribeToOrderReview(orderId, onData, onError) {
  return onSnapshot(
    doc(db, "reviews", orderId),
    (snapshot) => {
      onData(
        snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null,
      );
    },
    onError,
  );
}

// Listen to every review for one shop, newest first.
export function subscribeToShopReviews(shopId, onData, onError) {
  const shopQuery = query(reviewsCollection, where("shopId", "==", shopId));

  return onSnapshot(
    shopQuery,
    (snapshot) => {
      const reviews = snapshot.docs.map((reviewDoc) => ({
        ...reviewDoc.data(),
        id: reviewDoc.id,
      }));

      // Sorted here instead of with orderBy, so no composite index is needed.
      reviews.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      );

      onData(reviews);
    },
    onError,
  );
}

// Create the review for a collected order.
// The security rules check the same things again on the server.
export function submitReview(order, studentUid, rating, comment) {
  const cleanComment = comment.trim();

  if (order.status !== "Collected") {
    throw new Error("You can only review an order after it is collected.");
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Choose a rating from 1 to 5 stars.");
  }

  if (cleanComment.length > MAX_COMMENT_LENGTH) {
    throw new Error(
      `Keep your comment under ${MAX_COMMENT_LENGTH} characters.`,
    );
  }

  return setDoc(doc(db, "reviews", order.id), {
    orderId: order.id,
    shopId: order.vendorId,
    studentUid,
    rating,
    comment: cleanComment,
    createdAt: serverTimestamp(),
  });
}

// Average rating (one decimal place) and number of reviews.
export function summariseReviews(reviews) {
  if (reviews.length === 0) return { average: 0, count: 0 };

  const total = reviews.reduce((sum, review) => sum + review.rating, 0);

  return {
    average: Math.round((total / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}
