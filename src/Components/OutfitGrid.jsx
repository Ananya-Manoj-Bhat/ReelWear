import OutfitCard from "./OutfitCard";

function OutfitGrid({ outfits }) {
  return (
    <div className="outfit-grid">
      {outfits.map((outfit) => (
        <OutfitCard
          key={outfit.id}
          outfit={outfit}
        />
      ))}
    </div>
  );
}

export default OutfitGrid;