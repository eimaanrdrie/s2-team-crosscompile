// Feature: Favourites
// Owner: 2415805
// Hook: live favourites for the signed-in student, plus helpers.
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { subscribeToMyFavourites } from "./favouritesService.js";

export function useFavourites() {
  const { user, role } = useAuth();
  const uid = role === "student" ? user?.uid : null;
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(Boolean(uid));
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setFavourites([]);
    setError(null);

    if (!uid) {
      setLoading(false);
      return undefined;
    }

    setLoading(true);

    return subscribeToMyFavourites(
      uid,
      (data) => {
        setFavourites(data);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );
  }, [uid, reloadKey]);

  return {
    uid,
    favourites,
    shops: favourites.filter((fav) => fav.type === "shop"),
    items: favourites.filter((fav) => fav.type === "item"),
    isSaved: (favouriteId) => favourites.some((fav) => fav.id === favouriteId),
    loading,
    error,
    reload: () => setReloadKey((key) => key + 1),
  };
}
