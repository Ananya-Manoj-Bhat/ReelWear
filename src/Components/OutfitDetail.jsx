
import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
} from "firebase/firestore";

import outfits from "../data/outfits";
import { getMovie } from "../tmdb";
import { auth, db } from "../firebase";

function OutfitDetail() {
  const { id } = useParams();

  const outfit = outfits.find(
    (item) => item.id === Number(id)
  );

  const movieId = outfit?.movieId;

  const [movie, setMovie] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);

  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Listen for Firebase authentication changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Fetch movie information from TMDB
  useEffect(() => {
    if (!movieId) return;

    let cancelled = false;

    async function loadMovie() {
      try {
        const data = await getMovie(movieId);

        if (!cancelled) {
          setMovie(data);
        }
      } catch (error) {
        console.error("Movie loading error:", error);
      }
    }

    loadMovie();

    return () => {
      cancelled = true;
    };
  }, [movieId]);

  // Listen for shopping-list updates in Firestore
  useEffect(() => {
    if (!user) return;

    const shoppingListRef = collection(
      db,
      "users",
      user.uid,
      "shoppingList"
    );

    const shoppingListQuery = query(
      shoppingListRef,
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      shoppingListQuery,
      (snapshot) => {
        const items = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data()
        }));

        setShoppingList(items);
      },
      (error) => {
        console.error("Shopping list error:", error);
        setError("Could not load your shopping list.");
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Generate shopping suggestions using Gemini
  async function generateShoppingList() {
    setLoading(true);
    setError("");
    setSuggestions([]);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:5001"}/api/shopping-list`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            character: outfit.character,
            movie: outfit.movie,
            style: outfit.style,
            description: outfit.description
          })
        }
      );

      if (!response.ok) {
        throw new Error("Could not generate shopping suggestions.");
      }

      const data = await response.json();

      const generatedItems = Array.isArray(data)
        ? data
        : data.suggestions || data.items || [];

      setSuggestions(generatedItems);
    } catch (error) {
      console.error("Gemini error:", error);
      setError("Something went wrong while generating suggestions.");
    } finally {
      setLoading(false);
    }
  }

  // Save a suggested item to the user's Firestore shopping list
  async function addToShoppingList(item) {
    if (!user) {
      setError("Please log in to save items to your shopping list.");
      return;
    }

    try {
      await addDoc(
        collection(db, "users", user.uid, "shoppingList"),
        {
          name: typeof item === "string" ? item : item.name || item.item,
          category: item.category || "",
          description: item.description || "",
          character: outfit.character,
          movie: outfit.movie,
          outfitId: outfit.id,
          createdAt: serverTimestamp()
        }
      );
    } catch (error) {
      console.error("Save error:", error);
      setError("Could not save this item. Please try again.");
    }
  }

  // Remove an item from Firestore
  async function removeFromShoppingList(itemId) {
    if (!user) return;

    try {
      await deleteDoc(
        doc(db, "users", user.uid, "shoppingList", itemId)
      );
    } catch (error) {
      console.error("Delete error:", error);
      setError("Could not remove this item.");
    }
  }

  if (!outfit) {
    return (
      <div className="outfit-detail">
        <h2>Outfit not found</h2>
        <Link to="/">Back to Discover</Link>
      </div>
    );
  }

  const visibleShoppingList = user ? shoppingList : [];

  return (
    <div className="outfit-detail">
      <Link to="/">← Back to Discover</Link>

      <div className="outfit-detail-content">
        <div className="outfit-detail-info">
          <h1>{outfit.character}</h1>

          <h2>{outfit.movie}</h2>

          {movie?.release_date && (
            <p>{movie.release_date.slice(0, 4)}</p>
          )}

          <p>{outfit.style}</p>
          <p>{outfit.description}</p>
        </div>

        {movie?.poster_path && (
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={`${outfit.movie} poster`}
          />
        )}
      </div>

      <section className="shopping-section">
        <h2>Shop this look</h2>

        <p>
          Get AI-generated shopping suggestions inspired by this
          character's outfit.
        </p>

        <button
          onClick={generateShoppingList}
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate shopping suggestions"}
        </button>

        {error && <p className="error-message">{error}</p>}

        {suggestions.length > 0 && (
          <div className="suggestions">
            <h3>Shopping suggestions</h3>

            {suggestions.map((item, index) => (
              <div className="suggestion-item" key={index}>
                <div>
                  <h4>
                    {typeof item === "string"
                      ? item
                      : item.name || item.item}
                  </h4>

                  {item.description && (
                    <p>{item.description}</p>
                  )}

                  {item.category && (
                    <p>{item.category}</p>
                  )}
                </div>

                <button onClick={() => addToShoppingList(item)}>
                  Add to list
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="saved-shopping-list">
        <h2>My shopping list</h2>

        {authLoading ? (
          <p>Checking your account...</p>
        ) : !user ? (
          <p>
            <Link to="/login">Log in</Link> to save and view your
            shopping list.
          </p>
        ) : visibleShoppingList.length === 0 ? (
          <p>Your shopping list is empty.</p>
        ) : (
          visibleShoppingList.map((item) => (
            <div className="shopping-list-item" key={item.id}>
              <div>
                <h4>{item.name}</h4>
                {item.category && <p>{item.category}</p>}
              </div>

              <button
                onClick={() => removeFromShoppingList(item.id)}
              >
                Remove
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default OutfitDetail;
