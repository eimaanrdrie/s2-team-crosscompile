// Feature: Favourites
// Owner: 2415805
// Firestore reads/writes for the favourites/{favouriteId} collection.
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export const SHOP_MARKER = "shop";

// Deterministic ID: one document per student + shop + item (or shop marker).
// Saving the same thing twice writes to the same ID, so there are no duplicates.
export function favouriteIdFor(uid, shopId, itemId = null) {
  return `${uid}__${shopId}__${itemId ?? SHOP_MARKER}`;
}

// Live list of the current student's favourites (shops and items).
export function subscribeToMyFavourites(uid, onData, onError) {
  const favouritesQuery = query(
    collection(db, "favourites"),
    where("studentUid", "==", uid),
  );

  return onSnapshot(
    favouritesQuery,
    (snapshot) => {
      const favourites = snapshot.docs.map((favDoc) => ({
        ...favDoc.data(),
        id: favDoc.id,
      }));

      favourites.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      );

      onData(favourites);
    },
    onError,
  );
}

export function saveShopFavourite(uid, shop) {
  return setDoc(doc(db, "favourites", favouriteIdFor(uid, shop.id)), {
    studentUid: uid,
    type: "shop",
    shopId: shop.id,
    vendorName: shop.name,
    itemId: null,
    itemName: null,
    originalPrice: null,
    quantity: 1,
    createdAt: serverTimestamp(),
  });
}

export function saveItemFavourite(uid, shopId, vendorName, item) {
  return setDoc(doc(db, "favourites", favouriteIdFor(uid, shopId, item.id)), {
    studentUid: uid,
    type: "item",
    shopId,
    vendorName: vendorName ?? "",
    itemId: item.id,
    itemName: item.name,
    originalPrice: item.price,
    quantity: 1,
    createdAt: serverTimestamp(),
  });
}

export function removeFavourite(favouriteId) {
  return deleteDoc(doc(db, "favourites", favouriteId));
}

// Reads the CURRENT shop and menu item before adding to the cart, so the cart
// never uses a stale saved price or an item that has been removed/sold out.
// Returns a cart-ready item in the same shape VendorPage passes to addToCart.
export async function getCurrentMenuItem(favourite) {
  const [shopSnap, itemSnap] = await Promise.all([
    getDoc(doc(db, "vendors", favourite.shopId)),
    getDoc(doc(db, "vendors", favourite.shopId, "menu", favourite.itemId)),
  ]);

  if (!shopSnap.exists() || shopSnap.data().approved !== true) {
    return { ok: false, reason: "This shop is no longer available." };
  }

  if (!itemSnap.exists()) {
    return { ok: false, reason: "This item is no longer on the menu." };
  }

  const data = itemSnap.data();

  if (!data.available) {
    return { ok: false, reason: `${data.name} is sold out right now.` };
  }

  return {
    ok: true,
    priceChanged: data.price !== favourite.originalPrice,
    item: {
      ...data,
      id: itemSnap.id,
      vendorId: favourite.shopId,
      vendorName: shopSnap.data().name,
    },
  };
}
