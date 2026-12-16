
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        ReelWear.
      </Link>

      <div className="nav-links">
        <a href="/#discover">Discover</a>
        <a href="/#movies">Movies</a>
        <a href="/#characters">Characters</a>
        <Link to="/saved">Saved</Link>
        <Link to="/login">Log in</Link>
      </div>
    </nav>
  );
}

export default Navbar;
