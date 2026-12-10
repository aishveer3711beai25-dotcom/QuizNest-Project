import React from "react";
import Toolbar from "./Toolbar";
import QuizGrid from "./QuizGrid";
import { CATEGORY_LABELS } from "../data/quiz-data";

function Explore({
  selectedFilter,
  onFilterChange,
  favouritesOnly,
  onFavouriteToggle,
  sortBy,
  onSortChange,
  favouriteIds,
  onFavouriteChange,
  searchQuery,
  onSearchClear
}) {
  return (
    <main className="explore-page">
      <section
        className="recent explore-intro"
        aria-label="Explore Quizzes"
      >
        <a href="#/" className="explore-back-btn">
          <i className="fa-solid fa-arrow-left"></i> Back to Home
        </a>

        <h2>Explore Quizzes</h2>

        <p>
          Browse every quiz, filter by category and play your favourites.
        </p>
      </section>

      <Toolbar
        selectedFilter={selectedFilter}
        onFilterChange={onFilterChange}
        favouritesOnly={favouritesOnly}
        onFavouriteToggle={onFavouriteToggle}
        sortBy={sortBy}
        onSortChange={onSortChange}
        categories={CATEGORY_LABELS}
      />

      <QuizGrid
        selectedFilter={selectedFilter}
        favouritesOnly={favouritesOnly}
        sortBy={sortBy}
        favouriteIds={favouriteIds}
        onFavouriteChange={onFavouriteChange}
        searchQuery={searchQuery}
        onSearchClear={onSearchClear}
      />
    </main>
  );
}

export default Explore;
