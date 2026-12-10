import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QUIZZES, CATEGORY_LABELS } from "../data/quiz-data";

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getCurrentUser() {
  const session = readJSON("quiznest_session", null);
  if (!session?.userId) return null;

  const users = readJSON("quiznest_users", []);
  return users.find((user) => user.id === session.userId) || null;
}

function getProgress(userId) {
  const saved = readJSON(`quiznest_progress_${userId}`, {});
  return {
    attempts: Array.isArray(saved.attempts) ? saved.attempts : [],
    favourites: Array.isArray(saved.favourites) ? saved.favourites : [],
    inProgress: saved.inProgress || {},
  };
}

function QuizPlayer() {
  const quizId = window.location.hash.split("/").pop();
  const customQuizzes = readJSON("quiznest_custom_quizzes", []);

const quiz =
  QUIZZES.find((item) => String(item.id) === String(quizId)) ||
  customQuizzes.find((item) => String(item.id) === String(quizId));
  const isCustomQuiz = String(quizId).startsWith("custom-");

  const user = getCurrentUser();

  const [loading, setLoading] = useState(true);
  const [screen, setScreen] = useState("start");
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [bank, setBank] = useState([]);
  const [questionCount, setQuestionCount] = useState(5);
  const [seconds, setSeconds] = useState(10);

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [locked, setLocked] = useState(false);

  const [rating, setRating] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (quiz && Array.isArray(quiz.questions)) {
        setBank(quiz.questions);
      }
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [quizId]);

  useEffect(() => {
    if (!quiz) return;

    const allRatings = readJSON("quiznest_ratings", {});
    const quizRatings = allRatings[quiz.id] || {};
    const values = Object.values(quizRatings).filter(
      (value) => Number.isInteger(value) && value >= 1 && value <= 5
    );

    const ratingKey = user ? user.id : "guest";
    setRating(quizRatings[ratingKey] || 0);
    setRatingCount(values.length);
    setAverageRating(
      values.length
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : Number(quiz.rating) || 0
    );
  }, [quiz, user?.id]);

  useEffect(() => {
    if (screen !== "question" || locked) return;

    if (timeLeft <= 0) {
      setLocked(true);

      const timer = setTimeout(() => {
        moveNext();
      }, 900);

      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [screen, timeLeft, locked]);

  function moveNext(finalAnswers = answers) {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((previous) => previous + 1);
      setTimeLeft(seconds);
      setLocked(false);
    } else {
      finishQuiz(finalAnswers);
    }
  }

  function startQuiz() {
    const shuffled = [...bank];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const selected = shuffled.slice(0, Math.min(questionCount, bank.length));

    setQuestions(selected);
    setAnswers(new Array(selected.length).fill(null));
    setCurrentIndex(0);
    setTimeLeft(seconds);
    setLocked(false);
    setScreen("question");
  }

  function selectAnswer(optionIndex) {
    if (locked) return;

    setLocked(true);

    const updated = [...answers];
    updated[currentIndex] = optionIndex;
    setAnswers(updated);

    setTimeout(() => {
      moveNext(updated);
    }, 600);
  }

  function finishQuiz(finalAnswers = answers) {
    setScreen("results");

    const correct = questions.reduce(
      (sum, question, index) =>
        sum + (finalAnswers[index] === question.answer ? 1 : 0),
      0
    );

    const total = questions.length;
    const incorrect = total - correct;
    const percent = Math.round((correct / total) * 100);

    if (user) {
      const progress = getProgress(user.id);

      progress.attempts.push({
        quizId: quiz.id,
        correct,
        incorrect,
        total,
        percent,
        date: new Date().toISOString(),
      });

      delete progress.inProgress[quiz.id];

      localStorage.setItem(
        `quiznest_progress_${user.id}`,
        JSON.stringify(progress)
      );
    }
  }

  function saveRating(stars) {
    const allRatings = readJSON("quiznest_ratings", {});
    const ratingKey = user ? user.id : "guest";

    if (!allRatings[quiz.id]) {
      allRatings[quiz.id] = {};
    }

    allRatings[quiz.id][ratingKey] = stars;

    localStorage.setItem("quiznest_ratings", JSON.stringify(allRatings));

    const values = Object.values(allRatings[quiz.id]);
    setRating(stars);
    setRatingCount(values.length);
    setAverageRating(
      values.reduce((sum, value) => sum + value, 0) / values.length
    );
  }

  if (loading) {
    return (
      <main data-view="quiz">
        <section className="quiz-section">
          <div className="quiz-shell quiz-loading">
            <div className="spinner"></div>
            <p>Loading quiz...</p>
          </div>
        </section>
      </main>
    );
  }

  if (!quiz || !bank.length) {
    return (
      <main data-view="quiz">
        <section className="quiz-section">
          <div className="panel empty-panel">
            <h2>Quiz not found</h2>
            <p>We couldn't find that quiz.</p>
            <a href="#/" className="green-btn">Back to quizzes</a>
          </div>
        </section>
      </main>
    );
  }

  const correct = questions.reduce(
    (sum, question, index) =>
      sum + (answers[index] === question.answer ? 1 : 0),
    0
  );

  const total = questions.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;

  return (
    <main data-view="quiz">
      <section className="quiz-section">
        <div className="quiz-app" id="quiz-app">

          {screen === "start" && (
            <div className="quiz-shell">
              {quiz.image ? (
  <img className="quiz-cover" src={`/${quiz.image}`} alt="" />
) : (
  <div className="quiz-cover"></div>
)}

              <h2>{quiz.title}</h2>

              <p className="quiz-meta">
                ⭐ {averageRating.toFixed(1)} ({ratingCount})
                &nbsp; • &nbsp; By {quiz.author || "Community"}
                &nbsp; • &nbsp; {bank.length} questions available
              </p>

              {!user && (
                <p className="quiz-note">
                  You are not signed in, so your result will not be saved.
                  <a href="#/signin"> Sign in</a> to save your progress.
                </p>
              )}

              <button
                className={`details-toggle ${detailsOpen ? "is-open" : ""}`}
                onClick={() => setDetailsOpen(!detailsOpen)}
              >
                <i className="fa-solid fa-chevron-down"></i>
                <span>
                  {detailsOpen ? "Hide quiz details" : "Show quiz details"}
                </span>
              </button>

              <div className={`quiz-details ${detailsOpen ? "is-open" : ""}`}>
                <h3>About this quiz</h3>

                {quiz.description && <p>{quiz.description}</p>}

                <p className="card-meta">
                  <span className="tag">
                    {CATEGORY_LABELS[quiz.category] || quiz.category}
                  </span>
                  {quiz.difficulty && (
                    <span className="tag">{quiz.difficulty}</span>
                  )}
                  <span className="tag">
                    {bank.length} questions available
                  </span>
                </p>

                <h3>How it works</h3>
                <ul>
                  <li>Choose how many questions you want.</li>
                  <li>Choose the time allowed for each question.</li>
                  <li>Each question has one correct answer.</li>
                  <li>At the end, you see your score and answer review.</li>
                  <li>
                    {user
                      ? "Your result is saved to your dashboard."
                      : "Sign in first if you want your result saved."}
                  </li>
                </ul>
              </div>

              <div className="setup-group">
                <h3>Number of questions</h3>
                <div className="btn-row">
                  {(bank.length < 5
                    ? [bank.length]
                    : [5, 10, 15]
                  ).map((count) => (
                    <button
                      key={count}
                      className={`ghost-btn ${
                        questionCount === count ? "is-selected" : ""
                      }`}
                      onClick={() => setQuestionCount(count)}
                    >
                      {count} Questions
                    </button>
                  ))}
                </div>
              </div>

              <div className="setup-group">
                <h3>Time per question</h3>
                <div className="btn-row">
                  {[5, 10].map((value) => (
                    <button
                      key={value}
                      className={`ghost-btn ${
                        seconds === value ? "is-selected" : ""
                      }`}
                      onClick={() => setSeconds(value)}
                    >
                      {value} Seconds per Question
                    </button>
                  ))}
                </div>
              </div>

              <div className="btn-row">
                <button className="green-btn" onClick={startQuiz}>
                  Start Quiz
                </button>
                <a href="#/" className="ghost-btn">Back to quizzes</a>
              </div>

              <div className="rating-box">
                <p className="quiz-meta">
                  ⭐ Average {averageRating.toFixed(1)} • {ratingCount} ratings
                </p>

                <div className="star-row">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className={`star-btn ${star <= rating ? "is-on" : ""}`}
                      onClick={() => saveRating(star)}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <p className="quiz-note">
                  {rating
                    ? `Your rating: ${rating}/5`
                    : "Click a star to rate this quiz."}
                </p>
              </div>
            </div>
          )}

          {screen === "question" && (
            <div className="quiz-shell">
              <div className="quiz-top">
                <span className="q-counter">
                  Question {currentIndex + 1} of {total}
                </span>

                <span className="q-timer" role="timer">
                  ⏱ <b>{timeLeft}</b>s
                </span>
              </div>

              <div
                className="progress"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={Math.round((currentIndex / total) * 100)}
              >
                <div
                  className="progress-fill"
                  style={{ width: `${(currentIndex / total) * 100}%` }}
                ></div>
              </div>

              <div className="progress time-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${(timeLeft / seconds) * 100}%` }}
                ></div>
              </div>

              <h2 className="q-text">
                {questions[currentIndex].q}
              </h2>

              <div className="options">
                {questions[currentIndex].options.map((option, index) => (
                  <button
                    key={index}
                    className={`option ${
                      answers[currentIndex] === index ? "selected" : ""
                    }`}
                    disabled={locked}
                    onClick={() => selectAnswer(index)}
                  >
                    <span className="option-letter">
                      {["A", "B", "C", "D", "E", "F"][index]}
                    </span>
                    <span className="option-text">{option}</span>
                  </button>
                ))}
              </div>

              <p className="quiz-note" role="status">
                {timeLeft === 0 ? "Time's up! Moving on..." : ""}
              </p>
            </div>
          )}

          {screen === "results" && (
            <div className="quiz-shell">
              <h2>Results: {quiz.title}</h2>

              <p className="result-percent">{percent}%</p>

              <p className="quiz-meta">
                {percent === 100
                  ? "Perfect score!"
                  : percent >= 70
                  ? "Great job!"
                  : percent >= 40
                  ? "Not bad, keep practising!"
                  : "Keep trying, you'll get there!"}
              </p>

              <div className="stat-grid result-stats">
                <div className="stat-card">
                  <div className="stat-value">{correct}/{total}</div>
                  <div className="stat-label">Final score</div>
                </div>

                <div className="stat-card">
                  <div className="stat-value">{correct}</div>
                  <div className="stat-label">Correct</div>
                </div>

                <div className="stat-card">
                  <div className="stat-value">{total - correct}</div>
                  <div className="stat-label">Incorrect / unanswered</div>
                </div>

                <div className="stat-card">
                  <div className="stat-value">{percent}%</div>
                  <div className="stat-label">Accuracy</div>
                </div>
              </div>

              <p className="quiz-note">
                {user
                  ? "Your result was saved to your progress."
                  : "This result was not saved because you are not signed in."}
              </p>

              <div className="rating-box">
                <p className="quiz-meta">
                  ⭐ Average {averageRating.toFixed(1)} • {ratingCount} ratings
                </p>

                <div className="star-row">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className={`star-btn ${star <= rating ? "is-on" : ""}`}
                      onClick={() => saveRating(star)}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <h3 className="review-title">Review your answers</h3>

              <ol className="review-list">
                {questions.map((question, index) => {
                  const isCorrect = answers[index] === question.answer;

                  return (
                    <li
                      key={index}
                      className={`review-item ${
                        isCorrect ? "correct" : "incorrect"
                      }`}
                    >
                      <p className="review-q">{question.q}</p>

                      <p>
                        Your answer:{" "}
                        <strong>
                          {answers[index] === null
                            ? "No answer (time ran out)"
                            : question.options[answers[index]]}
                        </strong>
                      </p>

                      {!isCorrect && (
                        <p>
                          Correct answer:{" "}
                          <strong>
                            {question.options[question.answer]}
                          </strong>
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>

              <div className="btn-row">
                <button
                  className="green-btn"
                  onClick={() => setScreen("start")}
                >
                  Retry Quiz
                </button>

                <a href="#/" className="ghost-btn">Back to quizzes</a>

                {user && (
                  <a href="#/dashboard" className="ghost-btn">
                    My Dashboard
                  </a>
                )}
              </div>
            </div>
          )}

        </div>
      </section>
    </main>
  );
}

export default QuizPlayer;
