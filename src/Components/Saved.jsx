
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query
} from "firebase/firestore";

import { auth, db } from "../firebase";

function Saved() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [shoppingList, setShoppingList] = useState([]);
  const [error, setError] = useState("");

  // Check whether the user is logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Get the user's saved items from Firestore
  useEffect(() => {
    if (!user) return;

    const shoppingListRef = collection(
      db,
      "users",
      user.uid,
      "shoppingList"
    );

    const q = query(
      shoppingListRef,
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setShoppingList(items);
      },
      (error) => {
        console.error("Saved items error:", error);
        setError("Could not load your saved items.");
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Remove a saved item
  async function removeItem(itemId) {
    try {
      await deleteDoc(
        doc(db, "users", user.uid, "shoppingList", itemId)
      );
    } catch (error) {
      console.error("Remove item error:", error);
      setError("Could not remove this item.");
    }
  }

  if (authLoading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return (
      <div className="saved-page">
        <h1>My Saved Items</h1>
        <p>Please log in to view your shopping list.</p>
        <Link to="/login">Log in</Link>
      </div>
    );
  }

  return (
    <div className="saved-page">
      <Link to="/">← Back to Discover</Link>

      <h1>My Saved Items</h1>
      <p>Your collection of looks and pieces to shop.</p>

      {error && <p className="error-message">{error}</p>}

      {shoppingList.length === 0 ? (
        <p>You haven't saved any items yet.</p>
      ) : (
        <div className="saved-grid">
          {shoppingList.map((item) => (
            <div className="saved-card" key={item.id}>
              <h3>{item.name}</h3>

              {item.category && <p>{item.category}</p>}

              {item.description && <p>{item.description}</p>}

              <p className="saved-source">
                Inspired by {item.character} in {item.movie}
              </p>

              {item.outfitId && (
                <Link to={`/outfit/${item.outfitId}`}>
                  View outfit
                </Link>
              )}

              <button onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Saved;
