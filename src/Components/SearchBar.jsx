function SearchBar({ search, setSearch }) {
  return (
    <input
      className="search-bar"
      type="search"
      aria-label="Search outfits"
      placeholder="Search characters, movies or styles..."
      value={search}
      onChange={(event) => setSearch(event.target.value)}
    />
  );
}

export default SearchBar;