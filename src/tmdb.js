const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

console.log("API key loaded:", Boolean(API_KEY));

export async function getMovie(movieId) {
  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}?api_key=${API_KEY}`
  );

  if (!response.ok) {
    throw new Error(`TMDB error: ${response.status}`);
  }

  const data = await response.json();

  console.log(data.title, data.poster_path);

  return data;
}