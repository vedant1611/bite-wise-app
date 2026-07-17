import React, { useState, useEffect } from "react";
import { ChefHat, Utensils, Sun, Moon } from "lucide-react";
import PantryFinder from "./components/PantryFinder";
import RestaurantSuggester from "./components/RestaurantSuggester";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("pantry"); // "pantry" | "restaurant"
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });

  // Apply theme class to document element
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <div className="app-container">
      {/* Premium Header */}
      <header className="app-header">
        <div className="brand-section">
          <h1 className="brand-title">BiteWise</h1>
          <span className="brand-subtitle">Smart Food Suggestions</span>
        </div>

        <div className="header-controls">
          {/* Tabs switch */}
          <nav className="tabs-nav">
            <button
              className={`tab-btn ${activeTab === "pantry" ? "active" : ""}`}
              onClick={() => setActiveTab("pantry")}
              title="Find what to cook with ingredients on hand"
            >
              <ChefHat size={16} />
              <span>Pantry Finder</span>
            </button>
            <button
              className={`tab-btn ${activeTab === "restaurant" ? "active" : ""}`}
              onClick={() => setActiveTab("restaurant")}
              title="Search nearby dishes matching macros & allergies"
            >
              <Utensils size={16} />
              <span>Restaurant Suggester</span>
            </button>
          </nav>

          {/* Theme switcher */}
          <button
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </header>

      {/* Main app container */}
      <main className="app-main">
        {activeTab === "pantry" ? (
          <PantryFinder />
        ) : (
          <RestaurantSuggester />
        )}
      </main>
    </div>
  );
}

export default App;
