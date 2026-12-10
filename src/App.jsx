
import React, { useState, useEffect } from "react";
import "./App.css";

import { CATEGORY_LABELS } from "./data/quiz-data";

import Header from "./components/Header";
import CategoryNav from "./components/CategoryNav";
import HomeHero from "./components/HomeHero";
import Toolbar from "./components/Toolbar";
import QuizGrid from "./components/QuizGrid";

import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";
import Dashboard from "./components/Dashboard";
import Explore from "./components/Explore";
import Editor from "./components/Editor";
import QuizPlayer from "./components/QuizPlayer";
import CategoryPage from "./components/CategoryPage";
import Footer from "./components/Footer";
import CtaBanner from "./components/CtaBanner";

function App() {
  const [currentRoute, setCurrentRoute] = useState(
    window.location.hash || "#/"
  );

  const [selectedFilter, setSelectedFilter] = useState("all");
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [favouriteIds, setFavouriteIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const getUserId = () => {
    try {
      const session = JSON.parse(
        localStorage.getItem("quiznest_session")
      );
      return session?.id || "guest";
    } catch {
      return "guest";
    }
  };

  const loadFavourites = () => {
    try {
      const progress = JSON.parse(
        localStorage.getItem(
          `quiznest_progress_${getUserId()}`
        )
      ) || {};

      setFavouriteIds(progress.favourites || []);
    } catch {
      setFavouriteIds([]);
    }
  };

  useEffect(() => {
    const handleRouteChange = () => {
      setCurrentRoute(window.location.hash || "#/");
    };

    window.addEventListener("hashchange", handleRouteChange);

    return () => {
      window.removeEventListener("hashchange", handleRouteChange);
    };
  }, []);

  useEffect(() => {
    loadFavourites();
  }, [currentRoute]);

  const handleFavouriteChange = () => {
    loadFavourites();
  };

  const handleSearchSubmit = (text) => {
  setSearchQuery(text);
  setSelectedFilter("all");
  setFavouritesOnly(false);

  if (currentRoute !== "#/") {
    window.location.hash = "/";
  }
};

  const clearSearch = () => {
    setSearchQuery("");
    setFavouritesOnly(false);
    setSelectedFilter("all");
  };

  const showHeader = currentRoute !== "#/explore";

  const showCategoryNav =
    currentRoute === "#/" ||
    currentRoute.startsWith("#/category/");

  return (
    <>
      {showHeader && (
        <Header
          onSearchSubmit={handleSearchSubmit}
          onSearchClear={clearSearch}
        />
      )}

      {showCategoryNav && !searchQuery && <CategoryNav />}

      {currentRoute === "#/signin" ? (
        <SignIn />
      ) : currentRoute === "#/signup" ? (
        <SignUp />
      ) : currentRoute === "#/dashboard" ? (
        <Dashboard />
      
) : currentRoute === "#/explore" ? (
  <Explore
    selectedFilter={selectedFilter}
    onFilterChange={setSelectedFilter}
    favouritesOnly={favouritesOnly}
    onFavouriteToggle={() =>
      setFavouritesOnly(prev => !prev)
    }
    sortBy={sortBy}
    onSortChange={setSortBy}
    favouriteIds={favouriteIds}
    onFavouriteChange={handleFavouriteChange}
    searchQuery={searchQuery}
    onSearchClear={clearSearch}
  />

      ) : currentRoute.startsWith("#/editor") ? (
        <Editor />
      ) : currentRoute.startsWith("#/quiz/") ? (
        <QuizPlayer />
      ) : currentRoute.startsWith("#/category/") ? (
        <CategoryPage />
      ) : (
        <main>
          {!searchQuery && <HomeHero />}

          <Toolbar
            selectedFilter={selectedFilter}
            onFilterChange={setSelectedFilter}
            favouritesOnly={favouritesOnly}
            onFavouriteToggle={() =>
              setFavouritesOnly(prev => !prev)
            }
            sortBy={sortBy}
            onSortChange={setSortBy}
            categories={CATEGORY_LABELS}
          />

          <QuizGrid
            selectedFilter={selectedFilter}
            favouritesOnly={favouritesOnly}
            sortBy={sortBy}
            favouriteIds={favouriteIds}
            onFavouriteChange={handleFavouriteChange}
            searchQuery={searchQuery}
            onSearchClear={clearSearch}
          />
        </main>
      )}

      {currentRoute === "#/" && (
  <CtaBanner />
)}

<Footer />
    </>
  );
}

export default App;
