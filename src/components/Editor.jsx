import React, { useEffect, useState } from "react";

const STORAGE_KEY = "quiznest_custom_quizzes";
const MAX_OPTIONS = 6;

const CATEGORIES = {
  "art-literature": "Art & Literature",
  entertainment: "Entertainment",
  geography: "Geography",
  history: "History",
  languages: "Languages",
  "science-nature": "Science & Nature",
  sports: "Sports",
  trivia: "Trivia",
};

const blankQuestion = () => ({
  q: "",
  options: ["", ""],
  answer: null,
});

const newDraft = () => ({
  id: null,
  title: "",
  description: "",
  category: "",
  questions: [blankQuestion()],
});

function getSavedQuizzes() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function Editor() {
  const [draft, setDraft] = useState(newDraft);
  const [myQuizzes, setMyQuizzes] = useState(getSavedQuizzes);
  const [preview, setPreview] = useState(false);
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadEditor = () => {
      const hash = window.location.hash;
      const id = hash.startsWith("#/editor/")
        ? decodeURIComponent(hash.replace("#/editor/", ""))
        : null;

      const quizzes = getSavedQuizzes();
      setMyQuizzes(quizzes);

      const found = id ? quizzes.find((quiz) => quiz.id === id) : null;

      setDraft(
        found ? JSON.parse(JSON.stringify(found)) : newDraft()
      );
      setPreview(false);
      setErrors([]);

      if (id && !found) {
        setMessage("That quiz could not be found.");
      } else {
        setMessage("");
      }
    };

    loadEditor();
    window.addEventListener("hashchange", loadEditor);

    return () => {
      window.removeEventListener("hashchange", loadEditor);
    };
  }, []);

  const updateDraft = (field, value) => {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateQuestion = (questionIndex, field, value) => {
    setDraft((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex
          ? { ...question, [field]: value }
          : question
      ),
    }));
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    setDraft((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: question.options.map((option, i) =>
                i === optionIndex ? value : option
              ),
            }
          : question
      ),
    }));
  };

  const addQuestion = () => {
    setDraft((previous) => ({
      ...previous,
      questions: [...previous.questions, blankQuestion()],
    }));
  };

  const deleteQuestion = (questionIndex) => {
    if (draft.questions.length === 1) {
      setMessage("A quiz needs at least one question.");
      return;
    }

    setDraft((previous) => ({
      ...previous,
      questions: previous.questions.filter(
        (_, index) => index !== questionIndex
      ),
    }));
  };

  const addOption = (questionIndex) => {
    setDraft((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: [...question.options, ""],
            }
          : question
      ),
    }));
  };

  const deleteOption = (questionIndex, optionIndex) => {
    setDraft((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) => {
        if (index !== questionIndex) return question;

        let answer = question.answer;

        if (answer === optionIndex) {
          answer = null;
        } else if (answer !== null && answer > optionIndex) {
          answer -= 1;
        }

        return {
          ...question,
          options: question.options.filter(
            (_, i) => i !== optionIndex
          ),
          answer,
        };
      }),
    }));
  };

  const getCleanedDraft = () => ({
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    questions: draft.questions.map((question) => {
      const options = question.options.map((option) =>
        option.trim()
      );

      const keep = options
        .map((_, index) => index)
        .filter((index) => options[index]);

      return {
        q: question.q.trim(),
        options: keep.map((index) => options[index]),
        answer:
          question.answer !== null &&
          keep.includes(question.answer)
            ? keep.indexOf(question.answer)
            : null,
      };
    }),
  });

  const validate = (data) => {
    const problems = [];

    if (!data.title) {
      problems.push("Enter a quiz title.");
    }

    if (!data.category) {
      problems.push("Choose a category.");
    }

    if (!data.questions.length) {
      problems.push("Add at least one question.");
    }

    data.questions.forEach((question, index) => {
      const number = `Question ${index + 1}`;

      if (!question.q) {
        problems.push(`${number}: enter the question text.`);
      }

      if (question.options.length < 2) {
        problems.push(
          `${number}: add at least two answer options.`
        );
      } else if (question.answer === null) {
        problems.push(
          `${number}: select the correct answer.`
        );
      }
    });

    return problems;
  };

  const handlePreview = () => {
    const cleaned = getCleanedDraft();
    const problems = validate(cleaned);

    setErrors(problems);
    setMessage("");

    if (problems.length === 0) {
      setPreview(true);
      window.scrollTo(0, 0);
    }
  };

  const handleSave = () => {
    const cleaned = getCleanedDraft();
    const problems = validate(cleaned);

    setErrors(problems);
    setMessage("");

    if (problems.length > 0) {
      setPreview(false);
      window.scrollTo(0, 0);
      return;
    }

    const quizzes = getSavedQuizzes();

    const record = {
      id:
        cleaned.id ||
        `custom-${Date.now().toString(36)}${Math.random()
          .toString(36)
          .slice(2, 6)}`,
      title: cleaned.title,
      description: cleaned.description,
      category: cleaned.category,
      questions: cleaned.questions,
      publishedAt: new Date().toISOString().slice(0, 10),
    };

    const existingIndex = quizzes.findIndex(
      (quiz) => quiz.id === record.id
    );

    if (existingIndex >= 0) {
      record.publishedAt =
        quizzes[existingIndex].publishedAt || record.publishedAt;
      quizzes[existingIndex] = record;
    } else {
      quizzes.push(record);
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quizzes));
    } catch {
      setMessage("Unable to save quiz. Browser storage may be full.");
      return;
    }

    setMyQuizzes(quizzes);
    setDraft(record);
    setPreview(false);
    setErrors([]);
    setMessage(`"${record.title}" was saved successfully!`);

    window.scrollTo(0, 0);
  };

  const handleDelete = (id) => {
    const quiz = myQuizzes.find((item) => item.id === id);

    if (!quiz) return;

    if (
      !window.confirm(
        `Delete "${quiz.title}"? This cannot be undone.`
      )
    ) {
      return;
    }

    const updated = myQuizzes.filter((item) => item.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setMyQuizzes(updated);

    if (draft.id === id) {
      setDraft(newDraft());
      setPreview(false);
    }

    setMessage(`"${quiz.title}" was deleted.`);
  };

  const startNewQuiz = () => {
    setDraft(newDraft());
    setPreview(false);
    setErrors([]);
    setMessage("");
    window.location.hash = "#/editor";
  };

  return (
    <main className="editor-section">
      <a className="ghost-btn" href="#/">
        &larr; Back to Home
      </a>

      <h2>{draft.id ? "Edit Quiz" : "Quiz Editor"}</h2>

      <p className="ed-note">
        Quizzes are saved in this browser only (localStorage).
        They are not shared with other devices or users.
      </p>

      {message && (
        <div className="form-message" role="status">
          {message}
        </div>
      )}

      {errors.length > 0 && (
        <div className="form-message error" role="alert">
          {errors.map((error, index) => (
            <p key={index}>{error}</p>
          ))}
        </div>
      )}

      {!preview ? (
        <>
          <div className="ed-field">
            <label htmlFor="ed-title">Quiz title</label>
            <input
              className="ed-input"
              id="ed-title"
              maxLength="80"
              value={draft.title}
              onChange={(e) =>
                updateDraft("title", e.target.value)
              }
              placeholder="e.g. Famous Painters"
            />
          </div>

          <div className="ed-field">
            <label htmlFor="ed-desc">Description</label>
            <textarea
              className="ed-input"
              id="ed-desc"
              maxLength="200"
              value={draft.description}
              onChange={(e) =>
                updateDraft("description", e.target.value)
              }
              placeholder="What is this quiz about?"
            />
          </div>

          <div className="ed-field">
            <label htmlFor="ed-cat">Category</label>
            <select
              className="ed-input"
              id="ed-cat"
              value={draft.category}
              onChange={(e) =>
                updateDraft("category", e.target.value)
              }
            >
              <option value="">Choose a category...</option>

              {Object.entries(CATEGORIES).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          {draft.questions.map((question, qi) => (
            <div className="panel ed-q" key={qi}>
              <div className="ed-q-head">
                <h3>Question {qi + 1}</h3>

                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => deleteQuestion(qi)}
                >
                  Delete question
                </button>
              </div>

              <div className="ed-field">
                <input
                  className="ed-input"
                  maxLength="200"
                  value={question.q}
                  onChange={(e) =>
                    updateQuestion(qi, "q", e.target.value)
                  }
                  placeholder="Question text"
                  aria-label={`Question ${qi + 1} text`}
                />
              </div>

              {question.options.map((option, oi) => (
                <div className="ed-opt" key={oi}>
                  <input
                    className="ed-input"
                    maxLength="120"
                    value={option}
                    onChange={(e) =>
                      updateOption(qi, oi, e.target.value)
                    }
                    placeholder={`Answer option ${oi + 1}`}
                    aria-label={`Question ${qi + 1} option ${oi + 1}`}
                  />

                  <label className="ed-correct">
                    <input
                      type="radio"
                      name={`correct-${qi}`}
                      checked={question.answer === oi}
                      onChange={() =>
                        updateQuestion(qi, "answer", oi)
                      }
                    />
                    <span>Correct</span>
                  </label>

                  <button
                    type="button"
                    className="ghost-btn"
                    disabled={question.options.length <= 2}
                    onClick={() => deleteOption(qi, oi)}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="ghost-btn"
                disabled={question.options.length >= MAX_OPTIONS}
                onClick={() => addOption(qi)}
              >
                + Add option
              </button>
            </div>
          ))}

          <div className="btn-row">
            <button
              type="button"
              className="ghost-btn"
              onClick={addQuestion}
            >
              + Add question
            </button>

            <button
              type="button"
              className="ghost-btn"
              onClick={handlePreview}
            >
              Preview
            </button>

            <button
              type="button"
              className="green-btn"
              onClick={handleSave}
            >
              Save quiz
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="panel ed-preview">
            <h3>Preview: {draft.title.trim()}</h3>

            <p>
              <span className="tag">
                {CATEGORIES[draft.category]}
              </span>{" "}
              <span className="tag">Custom</span>
            </p>

            {draft.description.trim() && (
              <p>{draft.description.trim()}</p>
            )}

            <ol>
              {getCleanedDraft().questions.map((question, qi) => (
                <li key={qi}>
                  <strong>{question.q}</strong>

                  <ul>
                    {question.options.map((option, oi) => (
                      <li
                        key={oi}
                        className={
                          oi === question.answer ? "is-correct" : ""
                        }
                      >
                        {option}
                        {oi === question.answer &&
                          " ✓ correct answer"}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>

          <div className="btn-row">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setPreview(false)}
            >
              Back to editing
            </button>

            <button
              type="button"
              className="green-btn"
              onClick={handleSave}
            >
              Save quiz
            </button>
          </div>
        </>
      )}

      <h2 className="ed-mine-title">My Quizzes</h2>

      {myQuizzes.length > 0 ? (
        myQuizzes.map((quiz) => (
          <div className="panel ed-mine-row" key={quiz.id}>
            <div>
              <h3>{quiz.title}</h3>
              <p>
                {CATEGORIES[quiz.category]} •{" "}
                {quiz.questions.length} question
                {quiz.questions.length === 1 ? "" : "s"}
              </p>
            </div>

            <div className="btn-row">
              <a
                className="ghost-btn"
                href={`#/editor/${encodeURIComponent(quiz.id)}`}
              >
                Edit
              </a>

              <a
                className="ghost-btn"
                href={`#/quiz/${encodeURIComponent(quiz.id)}`}
              >
                Play
              </a>

              <button
                type="button"
                className="ghost-btn"
                onClick={() => handleDelete(quiz.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="panel empty-panel">
          <p>
            You haven't saved any quizzes yet. Create one above.
          </p>
        </div>
      )}

      <button
        type="button"
        className="ghost-btn"
        onClick={startNewQuiz}
      >
        + Create another quiz
      </button>
    </main>
  );
}

export default Editor;
