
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

  useEffect(() => {
    async function loadMovies() {
      const results = await Promise.all(
        outfits.map(async (outfit) => {
          try {
            const movie = await getMovie(outfit.movieId);

            return {
              ...outfit,
              image: movie.poster_path
                ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                : null,
              year: movie.release_date?.slice(0, 4)
            };
          } catch (error) {
            console.error(error);
            return outfit;
          }
        })
      );

      setMovieOutfits(results);
      setLoading(false);
    }

    loadMovies();
  }, []);

  const filteredOutfits = movieOutfits.filter((outfit) =>
    `${outfit.character} ${outfit.movie} ${outfit.style}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <Navbar />
      <Hero />

      <section id="discover" className="discover">
        <h2>Explore iconic looks</h2>
        <SearchBar search={search} setSearch={setSearch} />

        {loading ? (
          <p>Loading movies...</p>
        ) : (
          <OutfitGrid outfits={filteredOutfits} />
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
