
import SearchBar from "./Components/SearchBar";
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar";
import Hero from "./Components/Hero";
import OutfitGrid from "./Components/OutfitGrid";
import OutfitDetail from "./Components/OutfitDetail";
import outfits from "./data/outfits";
import Login from "./Components/Login";
import Saved from "./Components/Saved";
import { getMovie } from "./tmdb";

import "./App.css";

function Home() {
  const [movieOutfits, setMovieOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    "All",
    "Fashion & Rom-Coms",
    "James Bond",
    "Marvel",
    "DC",
    "Animation & Fantasy"
  ];

  useEffect(() => {
    async function loadMovies() {
      const movieIds = [...new Set(outfits.map((outfit) => outfit.movieId))];

      const moviesById = {};

      await Promise.all(
        movieIds.map(async (movieId) => {
          try {
            moviesById[movieId] = await getMovie(movieId);
          } catch (error) {
            console.error(`Could not load movie ${movieId}:`, error);
          }
        })
      );

      const results = outfits.map((outfit) => {
        const movie = moviesById[outfit.movieId];

        return {
          ...outfit,
          image: movie?.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : null,
          year: movie?.release_date?.slice(0, 4)
        };
      });

      setMovieOutfits(results);
      setLoading(false);
    }

    loadMovies();
  }, []);

  const filteredOutfits = movieOutfits.filter((outfit) => {
    const matchesSearch = `${outfit.character} ${outfit.movie} ${outfit.style}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      outfit.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">
      <Navbar />
      <Hero />

      <section id="discover" className="discover">
        <h2>Explore iconic looks</h2>

        <SearchBar search={search} setSearch={setSearch} />

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category
                  ? "category-button active"
                  : "category-button"
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Loading movies...</p>
        ) : filteredOutfits.length > 0 ? (
          <OutfitGrid outfits={filteredOutfits} />
        ) : (
          <p className="no-results">
            No outfits found. Try another search or category.
          </p>
        )}
      </section>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/outfit/:id" element={<OutfitDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/saved" element={<Saved />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
