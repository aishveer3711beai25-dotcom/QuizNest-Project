
import { QUIZZES, CATEGORY_LABELS } from "../data/quiz-data";
import QuizCard from "./QuizCard";

const normalizeText = (text) =>
  String(text)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter(word => word && word !== "and")
    .join(" ");

const findMatchingCategories = (query) => {
  const q = normalizeText(query);

  if (!q) return [];

  return Object.entries(CATEGORY_LABELS)
    .filter(([slug, label]) => {
      const name = normalizeText(label);

      return (
        name === q ||
        name.startsWith(q) ||
        name.includes(" " + q) ||
        normalizeText(slug) === q
      );
    })
    .map(([slug]) => slug);
};

function QuizGrid({
  selectedFilter,
  favouritesOnly,
  sortBy,
  favouriteIds,
  onFavouriteChange,
  searchQuery,
  onSearchClear
}) {
  let list = QUIZZES.filter(
    quiz =>
      quiz.section === "recent" ||
      quiz.section === "popular"
  );

  const query = searchQuery.trim();
  const normalizedQuery = normalizeText(query);

  const matchedCategories = query
    ? findMatchingCategories(query)
    : [];

  list = list.filter(quiz => {
    if (
      selectedFilter !== "all" &&
      quiz.category !== selectedFilter
    ) {
      return false;
    }

    if (!query) return true;

    if (matchedCategories.length > 0) {
      return matchedCategories.includes(quiz.category);
    }

    const searchableText = normalizeText(
      [
        quiz.title,
        quiz.author,
        quiz.difficulty || ""
      ].join(" ")
    );

    return (
      normalizedQuery !== "" &&
      searchableText.includes(normalizedQuery)
    );
  });

  if (favouritesOnly) {
    list = list.filter(
      quiz => favouriteIds.includes(quiz.id)
    );
  }

  if (sortBy === "rating-desc") {
    list.sort(
      (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
    );
  } else if (sortBy === "rating-asc") {
    list.sort(
      (a, b) => Number(a.rating || 0) - Number(b.rating || 0)
    );
  } else if (sortBy === "title-asc") {
    list.sort(
      (a, b) => a.title.localeCompare(b.title)
    );
  } else if (sortBy === "newest") {
    list.sort(
      (a, b) =>
        new Date(b.publishedAt || 0) -
        new Date(a.publishedAt || 0)
    );
  }

  const recentQuizzes = list.filter(
    quiz => quiz.section === "recent"
  );

  const popularQuizzes = list.filter(
    quiz => quiz.section === "popular"
  );

  const searching = query !== "";

  return (
    <>
      {searching && (
  <div className="search-status">
    <div className="search-status-inner">
      <span>
        {list.length === 0
          ? `No quizzes found for "${query}"`
          : `Showing ${list.length} ${
              list.length === 1 ? "quiz" : "quizzes"
            } for "${query}"`}
      </span>

      <button
        type="button"
        className="clear-btn"
        id="search-status-clear"
        onClick={onSearchClear}
      >
        Clear Search
      </button>
    </div>
  </div>
)}

      {recentQuizzes.length > 0 && (
        <section className="recent" id="recent-section">
          <h2>Recently Published</h2>

          <div className="quiz-grid recent-grid" id="recent-grid">
            {recentQuizzes.map((quiz, index) => (
              <QuizCard
                key={quiz.id}
                quiz={quiz}
                featured={index === 0}
                onFavouriteChange={onFavouriteChange}
              />
            ))}
          </div>
        </section>
      )}

      {popularQuizzes.length > 0 && (
        <section className="recent" id="popular-section">
          <h2>Popular Quizzes</h2>

          <div className="quiz-grid popular-grid" id="popular-grid">
            {popularQuizzes.map(quiz => (
              <QuizCard
                key={quiz.id}
                quiz={quiz}
                onFavouriteChange={onFavouriteChange}
              />
            ))}
          </div>
        </section>
      )}

      {list.length === 0 && (
        <div className="no-results">
          <h3>
            {searching
              ? "No quizzes found"
              : favouritesOnly
                ? "No favourites yet"
                : "No quizzes found"}
          </h3>

          <p>
            {searching
              ? "No quizzes found. Try another search."
              : favouritesOnly
                ? "Tap the heart on any quiz card to save it here."
                : "No quizzes match these filters."}
          </p>
        </div>
      )}
    </>
  );
}

export default QuizGrid;
