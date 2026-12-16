
import { Link } from "react-router-dom";

function OutfitCard({ outfit }) {
  return (
    <Link
      to={`/outfit/${outfit.id}`}
      className="outfit-card-link"
    >
      <div className="outfit-card">
        {outfit.image && (
          <img
            src={outfit.image}
            alt={`${outfit.movie} poster`}
          />
        )}

        <div className="outfit-info">
          <span className="style-tag">{outfit.style}</span>
          <h3>{outfit.character}</h3>
          <p>{outfit.movie} ({outfit.year})</p>
          <p>{outfit.description}</p>
        </div>
      </div>
    </Link>
  );
}

export default OutfitCard;

