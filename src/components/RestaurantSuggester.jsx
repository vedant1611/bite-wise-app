import React, { useState, useMemo } from "react";
import { 
  Search, Star, MapPin, X, Plus, AlertCircle, 
  Check, DollarSign, Dumbbell, Activity 
} from "lucide-react";
import { RESTAURANT_DISHES, ALLERGIES } from "../data/foodData";

export default function RestaurantSuggester() {
  // Preferences State
  const [likes, setLikes] = useState(["chicken", "salmon", "salad"]);
  const [likeInput, setLikeInput] = useState("");
  const [selectedAllergies, setSelectedAllergies] = useState(new Set(["gluten"]));
  const [proteinTarget, setProteinTarget] = useState(30); // minimum protein in grams
  const [carbLimit, setCarbLimit] = useState(50); // maximum carbs in grams
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("best-match"); // best-match, rating, protein, price, distance

  // Add like keyword
  const addLike = (e) => {
    e.preventDefault();
    const val = likeInput.trim().toLowerCase();
    if (val && !likes.includes(val)) {
      setLikes([...likes, val]);
      setLikeInput("");
    }
  };

  // Remove like keyword
  const removeLike = (index) => {
    setLikes(likes.filter((_, idx) => idx !== index));
  };

  // Toggle allergy
  const toggleAllergy = (id) => {
    setSelectedAllergies((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Clear all preferences
  const clearAllPrefs = () => {
    setLikes([]);
    setSelectedAllergies(new Set());
    setProteinTarget(10);
    setCarbLimit(100);
  };

  // Filter and process dishes
  const processedDishes = useMemo(() => {
    return RESTAURANT_DISHES.map((dish) => {
      // 1. Check allergy conflicts
      const conflicts = dish.allergens.filter(a => selectedAllergies.has(a));
      const isSafe = conflicts.length === 0;

      // 2. Check macro compliance
      const meetsProtein = dish.protein >= proteinTarget;
      const withinCarbs = dish.carbs <= carbLimit;
      const macroPass = meetsProtein && withinCarbs;

      // 3. Count matching liked keywords (in title, description, or keywords)
      const matchedLikes = likes.filter(like => 
        dish.title.toLowerCase().includes(like) || 
        dish.description.toLowerCase().includes(like) ||
        dish.keywords.some(k => k.toLowerCase().includes(like))
      );

      // Calculate score for sorting
      // Score = (safe ? 100 : 0) + (macroPass ? 50 : 0) + (matchedLikes.length * 15) + (dish.rating * 5) - (dish.distance * 2)
      let score = 0;
      if (isSafe) score += 100;
      if (macroPass) score += 50;
      else {
        if (meetsProtein) score += 15;
        if (withinCarbs) score += 15;
      }
      score += matchedLikes.length * 20;
      score += dish.rating * 10;
      score -= dish.distance * 5;

      return {
        ...dish,
        isSafe,
        conflicts,
        meetsProtein,
        withinCarbs,
        macroPass,
        matchedLikes,
        matchScore: score
      };
    })
    // Filter out dishes that are NOT safe by default to protect the user (as is standard practice for allergy limits)
    // We will show safe ones, but have a banner showing how many unsafe items were filtered.
    .filter((dish) => dish.isSafe)
    // Filter by search query
    .filter((dish) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        dish.title.toLowerCase().includes(q) ||
        dish.restaurant.toLowerCase().includes(q) ||
        dish.description.toLowerCase().includes(q)
      );
    });
  }, [likes, selectedAllergies, proteinTarget, carbLimit, searchQuery]);

  // Sort processed dishes
  const sortedDishes = useMemo(() => {
    return [...processedDishes].sort((a, b) => {
      if (sortBy === "best-match") return b.matchScore - a.matchScore;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "protein") return b.protein - a.protein;
      if (sortBy === "price") return a.price - b.price;
      if (sortBy === "distance") return a.distance - b.distance;
      return 0;
    });
  }, [processedDishes, sortBy]);

  // Count total dishes containing allergens to show warning indicator
  const excludedCount = useMemo(() => {
    return RESTAURANT_DISHES.filter((dish) => {
      const conflicts = dish.allergens.filter(a => selectedAllergies.has(a));
      return conflicts.length > 0;
    }).length;
  }, [selectedAllergies]);

  return (
    <div className="finder-grid">
      {/* Sidebar: Preferences Form */}
      <aside className="sidebar">
        <div>
          <div className="sidebar-title" style={{ display: "flex", justifyBetween: "space-between", alignItems: "center" }}>
            <span>Preferences</span>
            {(likes.length > 0 || selectedAllergies.size > 0) && (
              <button 
                onClick={clearAllPrefs}
                className="clear-all-btn"
              >
                Reset
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {/* Foods you like */}
            <div className="preference-group">
              <label className="pref-label">Favorite Foods / Keywords</label>
              <form onSubmit={addLike} className="tag-input-container">
                {likes.map((like, index) => (
                  <span key={index} className="tag-badge">
                    {like}
                    <button type="button" onClick={() => removeLike(index)}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  placeholder={likes.length === 0 ? "Add food likes (e.g. taco, steak)..." : "+ add"}
                  value={likeInput}
                  onChange={(e) => setLikeInput(e.target.value)}
                />
              </form>
            </div>

            {/* Allergies checkboxes */}
            <div className="preference-group">
              <label className="pref-label">Allergies & Restrictions</label>
              <div className="dietary-checkboxes">
                {ALLERGIES.map((allergy) => {
                  const isChecked = selectedAllergies.has(allergy.id);
                  return (
                    <label key={allergy.id} className="dietary-checkbox-label">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleAllergy(allergy.id)}
                      />
                      <span className="box">
                        {isChecked && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span>{allergy.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Protein target slider */}
            <div className="preference-group slider-container">
              <div className="sidebar-title" style={{ borderBottom: "none", paddingBottom: 0, margin: 0, fontSize: "0.9rem" }}>
                Macro Goals
              </div>
              
              <div className="slider-header">
                <span>Min Protein</span>
                <span><strong>{proteinTarget}g</strong></span>
              </div>
              <input
                type="range"
                min="10"
                max="80"
                step="5"
                value={proteinTarget}
                onChange={(e) => setProteinTarget(Number(e.target.value))}
                className="custom-slider"
              />
            </div>

            {/* Carbs limit slider */}
            <div className="preference-group slider-container">
              <div className="slider-header">
                <span>Max Carbs</span>
                <span><strong>{carbLimit}g</strong></span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={carbLimit}
                onChange={(e) => setCarbLimit(Number(e.target.value))}
                className="custom-slider"
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Display Pane */}
      <main className="main-content">
        {/* Controls and header */}
        <div className="restaurant-controls">
          <div style={{ flex: 1, minWidth: "250px" }}>
            <div className="search-container">
              <Search className="search-icon" size={16} />
              <input
                type="text"
                className="search-input"
                placeholder="Search nearby dishes or restaurants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="best-match">Best Match</option>
              <option value="rating">Highest Rating</option>
              <option value="protein">Highest Protein</option>
              <option value="price">Lowest Price</option>
              <option value="distance">Closest First</option>
            </select>
          </div>
        </div>

        {/* Allergy warning banner */}
        {excludedCount > 0 && (
          <div style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "0.75rem", 
            backgroundColor: "var(--color-chili-light)", 
            color: "var(--color-chili)", 
            border: "1px solid var(--color-chili)",
            borderRadius: "var(--radius-md)", 
            padding: "0.75rem 1rem", 
            marginBottom: "1.5rem", 
            fontSize: "0.85rem",
            fontWeight: "500"
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>
              Safety Filter active: Hidden <strong>{excludedCount}</strong> dish{excludedCount === 1 ? "" : "es"} containing your selected allergens ({Array.from(selectedAllergies).map(a => ALLERGIES.find(all => all.id === a)?.name).join(", ")}).
            </span>
          </div>
        )}

        {/* Dishes list */}
        {sortedDishes.length === 0 ? (
          <div className="empty-state">
            <Search className="empty-state-icon" size={48} />
            <h3 className="empty-state-title">No Dishes Found</h3>
            <p style={{ fontSize: "0.9rem" }}>
              Try adjusting your preference filters, search keywords, or relaxing your protein and carb goals.
            </p>
          </div>
        ) : (
          <div className="cards-grid">
            {sortedDishes.map((dish) => {
              return (
                <div key={dish.id} className="dish-card">
                  {/* Restaurant Meta */}
                  <div className="dish-restaurant-info">
                    <span className="restaurant-name">{dish.restaurant}</span>
                    <div className="restaurant-meta">
                      <span className="rating-badge">
                        <Star size={12} fill="currentColor" stroke="none" />
                        {dish.rating}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                        <MapPin size={12} />
                        {dish.distance} mi
                      </span>
                    </div>
                  </div>

                  {/* Title & Price */}
                  <div className="dish-title-row">
                    <h3 className="dish-title">{dish.title}</h3>
                    <span className="dish-price">${dish.price.toFixed(2)}</span>
                  </div>

                  {/* Description */}
                  <p className="dish-description">{dish.description}</p>

                  {/* Likes Matches */}
                  {dish.matchedLikes.length > 0 && (
                    <div className="dish-pref-matches">
                      {dish.matchedLikes.map((match) => (
                        <span key={match} className="match-badge like">
                          Matches like: "{match}"
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Macro Verdict */}
                  {dish.macroPass ? (
                    <div className="dish-macro-verdict pass">
                      <Check size={14} strokeWidth={3} />
                      <span>Fits your macro goals!</span>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                      {!dish.meetsProtein && (
                        <div className="dish-macro-verdict fail-protein">
                          <Dumbbell size={12} />
                          <span>Needs {proteinTarget - dish.protein}g more protein</span>
                        </div>
                      )}
                      {!dish.withinCarbs && (
                        <div className="dish-macro-verdict fail-carb">
                          <Activity size={12} />
                          <span>Exceeds carbs by {dish.carbs - carbLimit}g</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Details panel (mini nutrition facts inline for premium design) */}
                  <div style={{ 
                    marginTop: "0.5rem", 
                    padding: "0.6rem 0.8rem", 
                    backgroundColor: "var(--bg-card-dim)", 
                    borderRadius: "var(--radius-sm)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.75rem",
                    display: "flex",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: "0.5rem"
                  }}>
                    <span style={{ fontWeight: 600 }}>{dish.cal} kcal</span>
                    <span>P: <strong>{dish.protein}g</strong></span>
                    <span>C: <strong>{dish.carbs}g</strong></span>
                    <span>F: <strong>{dish.fat}g</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
