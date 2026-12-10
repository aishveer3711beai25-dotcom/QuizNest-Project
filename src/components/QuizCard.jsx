
import { useState } from "react";
import { CATEGORY_LABELS } from "../data/quiz-data.js";

function QuizCard({
  quiz,
  featured = false,
  lastScore,
  onFavouriteChange
}) {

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

  const getFavourite = () => {
    try {
      const progress = JSON.parse(
        localStorage.getItem(
          `quiznest_progress_${getUserId()}`
        )
      ) || {};

      return (progress.favourites || []).includes(quiz.id);
    } catch {
      return false;
    }
  };

  const [favourite, setFavourite] = useState(getFavourite);

  const toggleFavourite = () => {
    const key = `quiznest_progress_${getUserId()}`;

    let progress = {};

    try {
      progress = JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      progress = {};
    }

    const favourites = progress.favourites || [];

    const updated = favourites.includes(quiz.id)
      ? favourites.filter(id => id !== quiz.id)
      : [...favourites, quiz.id];

    progress.favourites = updated;

    localStorage.setItem(key, JSON.stringify(progress));

    setFavourite(updated.includes(quiz.id));

    if (onFavouriteChange) {
      onFavouriteChange();
    }
  };

  const getRating = () => {
    try {
      const ratings = JSON.parse(
        localStorage.getItem("quiznest_ratings")
      ) || {};

      const values = Object.values(ratings[quiz.id] || {})
        .filter(n => Number.isInteger(n) && n >= 1 && n <= 5);

      if (values.length === 0) {
        return { avg: Number(quiz.rating) || 0, count: 0 };
      }

      const avg = values.reduce((a, b) => a + b, 0) / values.length;

      return { avg, count: values.length };
    } catch {
      return { avg: Number(quiz.rating) || 0, count: 0 };
    }
  };

  const rating = getRating();

  const category =
    CATEGORY_LABELS[quiz.category] || quiz.category;

  const url = quiz.href || `#/quiz/${quiz.id}`;

  return (
    <div
      className={`quiz-card ${featured ? "featured" : ""}`}
      data-id={quiz.id}
    >

      <button
        type="button"
        className={`fav-btn ${favourite ? "is-active" : ""}`}
        onClick={toggleFavourite}
        aria-pressed={favourite}
        aria-label="Toggle favourite"
      >
        <i className={`${favourite ? "fa-solid" : "fa-regular"} fa-heart`}></i>
      </button>

      <img
        src={quiz.custom ? "/images/logo.png" : `/${quiz.image}`}
        alt={`${quiz.title} quiz thumbnail`}
      />

      <div className="card-content">

        <h3>
          {quiz.comingSoon ? (
            quiz.title
          ) : (
            <a href={url}>{quiz.title}</a>
          )}
        </h3>

        <p>
          ⭐ {rating.avg.toFixed(1)} ({rating.count})
          &nbsp;&nbsp; By {quiz.author || "QuizNest"}
        </p>

        {lastScore !== undefined && (
          <p className="card-extra">
            Last score: {lastScore}%
          </p>
        )}

        <p className="card-meta">
          <span className="tag">{category}</span>

          {quiz.difficulty && (
            <span className={`tag tag-${quiz.difficulty.toLowerCase()}`}>
              {quiz.difficulty}
            </span>
          )}

          {quiz.custom && (
            <span className="tag">Custom</span>
          )}

          {quiz.comingSoon && (
            <span className="tag tag-soon">Coming Soon</span>
          )}
        </p>

        {quiz.comingSoon ? (
          <span className="card-start card-soon">
            Coming Soon
          </span>
        ) : (
          <a className="green-btn card-start" href={url}>
            Start Quiz
          </a>
        )}

      </div>
    </div>
  );
}

export default QuizCard;
