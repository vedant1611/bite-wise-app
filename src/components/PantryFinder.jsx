import React, { useState, useMemo } from "react";
import { 
  Flame, Beef, Wheat, Droplet, ChevronLeft, Check, 
  Search, Trash2, Clock, Sparkles 
} from "lucide-react";
import { INGREDIENTS, CATEGORIES, RECIPES } from "../data/foodData";

export default function PantryFinder() {
  const [selected, setSelected] = useState(new Set(["egg", "spinach", "garlic", "onion", "cheese"]));
  const [searchQuery, setSearchQuery] = useState("");
  const [openRecipeId, setOpenRecipeId] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState(new Set());

  // Toggle ingredient selection
  const toggleIngredient = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Clear all selected ingredients
  const clearAllIngredients = () => {
    setSelected(new Set());
  };

  // Helper to find ingredient name by id
  const getIngredientName = (id) => {
    return INGREDIENTS.find((i) => i.id === id)?.name ?? id;
  };

  // Filter ingredients based on search query
  const filteredIngredients = useMemo(() => {
    if (!searchQuery.trim()) return INGREDIENTS;
    return INGREDIENTS.filter((i) =>
      i.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Check if a category has any search match
  const categoryHasMatches = (cat) => {
    return filteredIngredients.some((i) => i.cat === cat);
  };

  // Rank recipes based on selected ingredients
  const rankedRecipes = useMemo(() => {
    return RECIPES.map((r) => {
      const have = r.need.filter((n) => selected.has(n));
      const missing = r.need.filter((n) => !selected.has(n));
      const matchScore = r.need.length > 0 ? have.length / r.need.length : 0;
      return { ...r, haveCount: have.length, missing, matchScore };
    }).sort((a, b) => {
      // Sort by match percentage desc, then by missing count asc
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      return a.missing.length - b.missing.length;
    });
  }, [selected]);

  const openRecipe = useMemo(() => {
    return RECIPES.find((r) => r.id === openRecipeId);
  }, [openRecipeId]);

  // Toggle cooking steps check list
  const toggleStep = (index) => {
    setCheckedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const handleOpenRecipe = (id) => {
    setOpenRecipeId(id);
    setCheckedSteps(new Set()); // Reset steps check list for new recipe
  };

  return (
    <div className="finder-grid">
      {/* Sidebar: Pantry Checklist */}
      <aside className="sidebar">
        <div>
          <div className="sidebar-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>Pantry Stock</span>
            {selected.size > 0 && (
              <button 
                onClick={clearAllIngredients}
                className="clear-all-btn"
                title="Clear all selected ingredients"
              >
                <Trash2 size={11} style={{ marginRight: '4px' }} /> Clear
              </button>
            )}
          </div>
          
          {/* Ingredient search bar */}
          <div className="search-container" style={{ marginBottom: "1.5rem" }}>
            <Search className="search-icon" size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search pantry items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Render Categories */}
          {CATEGORIES.map((cat) => {
            if (!categoryHasMatches(cat)) return null;

            return (
              <div key={cat} className="pantry-category" style={{ marginBottom: "1.5rem" }}>
                <div className="category-header">
                  <span>{cat}</span>
                  <span style={{ fontSize: "0.7rem", opacity: 0.7 }}>
                    {INGREDIENTS.filter((i) => i.cat === cat && selected.has(i.id)).length} selected
                  </span>
                </div>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {filteredIngredients
                    .filter((i) => i.cat === cat)
                    .map((ing) => {
                      const isSelected = selected.has(ing.id);
                      return (
                        <button
                          key={ing.id}
                          className={`ingredient-btn ${isSelected ? "selected" : ""}`}
                          onClick={() => toggleIngredient(ing.id)}
                        >
                          <span className="checkbox-custom">
                            {isSelected && <Check size={12} strokeWidth={3} />}
                          </span>
                          <span style={{ fontSize: "0.9rem" }}>{ing.name}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Display Pane */}
      <main className="main-content">
        {!openRecipe ? (
          <>
            <div className="section-info">
              <div>
                <h2>Suggested Recipes</h2>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                  Ranked by matching ingredients in your pantry ({selected.size} items active)
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--color-basil)', fontWeight: '600' }}>
                <Sparkles size={16} /> Best Matches First
              </div>
            </div>

            <div className="cards-grid">
              {rankedRecipes.map((recipe) => {
                const isReady = recipe.haveCount === recipe.need.length;
                return (
                  <div
                    key={recipe.id}
                    className="recipe-card"
                    onClick={() => handleOpenRecipe(recipe.id)}
                  >
                    <div className="card-header">
                      <h3 className="recipe-title">{recipe.title}</h3>
                      <span className={`badge ${isReady ? "badge-ready" : "badge-partial"}`}>
                        {isReady ? "Ready" : `${recipe.haveCount}/${recipe.need.length} Have`}
                      </span>
                    </div>

                    <p className="recipe-tagline">{recipe.tagline}</p>

                    <div className="recipe-macros">
                      <div className="macro-item">
                        <Flame size={14} color="var(--color-chili)" />
                        <span>{recipe.cal} Cal</span>
                      </div>
                      <div className="macro-item">
                        <Beef size={14} color="var(--color-basil)" />
                        <span>{recipe.protein}g Protein</span>
                      </div>
                      <div className="macro-item">
                        <Wheat size={14} color="var(--color-mustard)" />
                        <span>{recipe.carbs}g Carbs</span>
                      </div>
                    </div>

                    {!isReady && (
                      <div className="missing-ingredients">
                        <span>Missing: </span>
                        {recipe.missing.map(getIngredientName).join(", ")}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* Detailed Recipe View */
          <div className="detail-view">
            <button className="back-btn" onClick={() => setOpenRecipeId(null)}>
              <ChevronLeft size={16} /> Back to Recipes
            </button>

            <div className="detail-layout">
              {/* Recipe Info and Steps */}
              <div className="detail-info">
                <div>
                  <h2 className="detail-title">{openRecipe.title}</h2>
                  <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginTop: "0.3rem" }}>
                    {openRecipe.tagline}
                  </p>
                </div>

                {/* Ingredients status list */}
                <div>
                  <h4 style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: "0.5rem", fontWeight: "700" }}>
                    Ingredient Checklist
                  </h4>
                  <div className="ingredients-need-wrap">
                    {openRecipe.need.map((ingId) => {
                      const has = selected.has(ingId);
                      return (
                        <span
                          key={ingId}
                          className={`ingredient-need-tag ${has ? "has" : "missing"}`}
                        >
                          {has ? <Check size={12} strokeWidth={3} /> : <span style={{ fontWeight: 800 }}>+</span>}
                          {getIngredientName(ingId)}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Step by Step Cooking Instructions */}
                <div>
                  <h4 style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", marginBottom: "0.8rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <Clock size={14} /> Cooking Steps (Check off as you cook)
                  </h4>
                  <div className="steps-list">
                    {openRecipe.steps.map((step, idx) => {
                      const isChecked = checkedSteps.has(idx);
                      return (
                        <div
                          key={idx}
                          className={`step-item ${isChecked ? "checked" : ""}`}
                          onClick={() => toggleStep(idx)}
                        >
                          <div className="step-number" style={{ backgroundColor: isChecked ? "var(--color-basil)" : "var(--text-primary)" }}>
                            {isChecked ? <Check size={12} color="#ffffff" strokeWidth={3} /> : idx + 1}
                          </div>
                          <span className="step-text">{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* FDA Style Nutrition Facts Panel */}
              <div>
                <div className="nutrition-facts-label">
                  <div className="nutrition-header">
                    <h3 className="nutrition-title">Nutrition Facts</h3>
                    <div className="nutrition-serving">
                      Serving size: {openRecipe.servingSize}
                    </div>
                  </div>
                  
                  <div className="nutrition-calories-row">
                    <span className="nutrition-calories-title">Calories</span>
                    <span className="nutrition-calories-value">{openRecipe.cal}</span>
                  </div>

                  <div className="nutrition-dv-header">
                    % Daily Value*
                  </div>

                  <div className="nutrition-row bold-label">
                    <span className="label">Total Fat <span style={{ fontWeight: "normal" }}>{openRecipe.fat}g</span></span>
                    <span className="dv">{Math.round((openRecipe.fat / 78) * 100)}%</span>
                  </div>

                  <div className="nutrition-row indent">
                    <span className="label">Saturated Fat <span style={{ fontWeight: "normal" }}>{openRecipe.satFat}g</span></span>
                    <span className="dv">{Math.round((openRecipe.satFat / 20) * 100)}%</span>
                  </div>

                  <div className="nutrition-row bold-label">
                    <span className="label">Sodium <span style={{ fontWeight: "normal" }}>{openRecipe.sodium}mg</span></span>
                    <span className="dv">{Math.round((openRecipe.sodium / 2300) * 100)}%</span>
                  </div>

                  <div className="nutrition-row bold-label">
                    <span className="label">Total Carbohydrate <span style={{ fontWeight: "normal" }}>{openRecipe.carbs}g</span></span>
                    <span className="dv">{Math.round((openRecipe.carbs / 275) * 100)}%</span>
                  </div>

                  <div className="nutrition-row indent">
                    <span className="label">Dietary Fiber <span style={{ fontWeight: "normal" }}>{openRecipe.fiber}g</span></span>
                    <span className="dv">{Math.round((openRecipe.fiber / 28) * 100)}%</span>
                  </div>

                  <div className="nutrition-row indent">
                    <span className="label">Total Sugars <span style={{ fontWeight: "normal" }}>{openRecipe.sugar}g</span></span>
                    <span className="dv" style={{ fontWeight: "normal" }}>—</span>
                  </div>

                  <div className="nutrition-row protein-row">
                    <span className="label">Protein <span style={{ fontWeight: "bold" }}>{openRecipe.protein}g</span></span>
                    <span>{Math.round((openRecipe.protein / 50) * 100)}%</span>
                  </div>

                  <p className="nutrition-footer">
                    * The % Daily Value (DV) tells you how much a nutrient in a serving of food contributes to a daily diet. 2,000 calories a day is used for general nutrition advice.
                  </p>
                </div>

                {/* Highlight badges for macros */}
                <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {openRecipe.protein >= 25 && (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--color-basil)", fontWeight: "600", padding: "0.4rem 0.6rem", backgroundColor: "var(--color-basil-light)", borderRadius: "var(--radius-sm)" }}>
                      <Beef size={14} /> High Protein Meal (≥ 25g)
                    </div>
                  )}
                  {openRecipe.carbs <= 15 && (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--color-ocean)", fontWeight: "600", padding: "0.4rem 0.6rem", backgroundColor: "var(--color-ocean-light)", borderRadius: "var(--radius-sm)" }}>
                      <Wheat size={14} /> Low Carbohydrate (≤ 15g)
                    </div>
                  )}
                  {openRecipe.cal <= 350 && (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8rem", color: "var(--color-mustard)", fontWeight: "600", padding: "0.4rem 0.6rem", backgroundColor: "var(--color-mustard-light)", borderRadius: "var(--radius-sm)" }}>
                      <Flame size={14} /> Calorie Conscious (≤ 350 kcal)
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
