
import { useEffect, useState } from "react";
import {
  CATEGORY_LABELS,
  CATEGORY_QUIZZES,
  QUIZZES
} from "../data/quiz-data";
import QuizCard from "./QuizCard";

function CategoryPage() {
  const [category, setCategory] = useState(
    window.location.hash.replace("#/category/", "")
  );

  useEffect(() => {
    const updateCategory = () => {
      setCategory(
        window.location.hash.replace("#/category/", "")
      );
    };

    window.addEventListener("hashchange", updateCategory);

    return () => {
      window.removeEventListener("hashchange", updateCategory);
    };
  }, []);

  // All playable/home quizzes belonging to this category
  const matchingQuizzes = QUIZZES.filter(
    (quiz) => quiz.category === category
  );

  // Add original category quizzes that are not already included
  const categoryQuizzes = CATEGORY_QUIZZES
    .filter((quiz) => quiz.category === category)
    .map((quiz) => {
      const playableQuiz = QUIZZES.find(
        (item) => item.id === quiz.id
      );

      return playableQuiz || {
        ...quiz,
        comingSoon: true
      };
    });

  // Combine both lists and remove duplicate quiz IDs
  const allQuizzes = [
    ...new Map(
      [...matchingQuizzes, ...categoryQuizzes].map(
        (quiz) => [quiz.id, quiz]
      )
    ).values()
  ];

  return (
    <main className="category-page">
      <section className="recent">
        <h2>
          {CATEGORY_LABELS[category] || "Category"} Quizzes
        </h2>

        <div className="quiz-grid">
          {allQuizzes.map((quiz) => (
            <QuizCard
              key={quiz.id}
              quiz={quiz}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

export default CategoryPage;
