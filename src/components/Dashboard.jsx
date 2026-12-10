
import React, { useEffect, useState } from "react";
import { QUIZZES } from "../data/quiz-data";
import QuizCard from "./QuizCard";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState({
    attempts: [],
    favourites: [],
    inProgress: {}
  });

  useEffect(() => {
    const loadDashboard = () => {
      const session = JSON.parse(
        localStorage.getItem("quiznest_session") || "null"
      );

      const users = JSON.parse(
        localStorage.getItem("quiznest_users") || "[]"
      );

      const currentUser = session
        ? users.find((u) => u.id === session.userId)
        : null;

      setUser(currentUser || null);

      if (currentUser) {
        const saved = JSON.parse(
          localStorage.getItem(`quiznest_progress_${currentUser.id}`) ||
          "null"
        ) || {};

        setProgress({
          attempts: Array.isArray(saved.attempts) ? saved.attempts : [],
          favourites: Array.isArray(saved.favourites)
            ? saved.favourites
            : [],
          inProgress: saved.inProgress || {}
        });
      }
    };

    loadDashboard();

    window.addEventListener("quiznest-auth-change", loadDashboard);
    window.addEventListener("storage", loadDashboard);

    return () => {
      window.removeEventListener("quiznest-auth-change", loadDashboard);
      window.removeEventListener("storage", loadDashboard);
    };
  }, []);

  if (!user) {
    return (
      <main className="dashboard-main">
        <section className="recent">
          <div className="panel empty-panel">
            <i className="fa-solid fa-lock"></i>
            <h2>Sign in to see your dashboard</h2>
            <p>
              Your scores, favourites and saved quizzes appear here once
              you are signed in.
            </p>
            <div className="btn-row">
              <a className="green-btn" href="#/signin">Sign In</a>
              <a className="ghost-btn" href="#/signup">Create Account</a>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const completed = progress.attempts.length;

  const attemptedIds = new Set([
    ...progress.attempts.map((a) => a.quizId),
    ...Object.keys(progress.inProgress)
  ]);

  const totalCorrect = progress.attempts.reduce(
    (sum, a) => sum + (Number(a.correct) || 0), 0
  );

  const totalIncorrect = progress.attempts.reduce(
    (sum, a) => sum + (Number(a.incorrect) || 0), 0
  );

  const average = completed
    ? Math.round(
        progress.attempts.reduce(
          (sum, a) => sum + (Number(a.percent) || 0), 0
        ) / completed
      )
    : 0;

  const best = completed
    ? Math.max(...progress.attempts.map((a) => Number(a.percent) || 0))
    : 0;

  const recentAttempts = [...progress.attempts]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  // Load normal and custom quizzes
  const customQuizzes = JSON.parse(
    localStorage.getItem("quiznest_custom_quizzes") || "[]"
  ).map((quiz) => ({
    ...quiz,
    custom: true,
    author: "You",
    image: "images/logo.png"
  }));

  const allQuizzes = [...QUIZZES, ...customQuizzes];

  const recentQuizzes = [];
  const seen = new Set();

  recentAttempts.forEach((attempt) => {
    if (seen.has(String(attempt.quizId))) return;

    seen.add(String(attempt.quizId));

    const quiz = allQuizzes.find(
      (q) => String(q.id) === String(attempt.quizId)
    );

    if (quiz) {
      recentQuizzes.push({
        ...quiz,
        lastScore: attempt.percent
      });
    }
  });

  const favouriteQuizzes = progress.favourites
    .map((id) =>
      allQuizzes.find((q) => String(q.id) === String(id))
    )
    .filter(Boolean);

  const stats = [
    ["Quizzes attempted", attemptedIds.size],
    ["Quizzes completed", completed],
    ["Average score", `${average}%`],
    ["Best score", `${best}%`],
    ["Correct answers", totalCorrect],
    ["Incorrect answers", totalIncorrect]
  ];

  return (
    <main className="dashboard-main">

      <section className="recent dash-welcome">
        <h2>Welcome back, {user.name}!</h2>
        <p className="dash-sub">
          Here is your progress, calculated from your saved quiz results.
        </p>
      </section>

      <section className="recent" aria-label="Your statistics">
        <div className="stat-grid">
          {stats.map(([label, value]) => (
            <div className="stat-card" key={label}>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {completed === 0 && attemptedIds.size === 0 ? (
        <section className="recent">
          <div className="panel empty-panel">
            <i className="fa-regular fa-compass"></i>
            <h2>You haven't played any quizzes yet</h2>
            <p>Pick a quiz and your results will show up here.</p>
            <div className="btn-row">
              <a className="green-btn" href="#/">Start Exploring</a>
            </div>
          </div>
        </section>
      ) : (
        <section className="recent">
          <h2>Recently Played</h2>

          <div className="quiz-grid dash-grid">
            {recentQuizzes.map((quiz) => (
              <QuizCard
                key={quiz.id}
                quiz={quiz}
                lastScore={quiz.lastScore}
              />
            ))}
          </div>
        </section>
      )}

      <section className="recent">
        <h2>Favourites</h2>

        {favouriteQuizzes.length > 0 ? (
          <div className="quiz-grid dash-grid">
            {favouriteQuizzes.map((quiz) => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>
        ) : (
          <div className="panel empty-panel">
            <i className="fa-regular fa-heart"></i>
            <p>No favourites yet. Tap the heart on any quiz to save it.</p>
          </div>
        )}
      </section>

    </main>
  );
}

export default Dashboard;
