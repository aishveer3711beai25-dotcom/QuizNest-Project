
function HomeHero() {
  const openEditor = () => {
    window.location.hash = "/editor";
  };

  const openExplore = () => {
    window.location.hash = "/explore";
  };

  return (
    <section className="hero">

      <div className="hero-card">

        <div className="hero-image">
          <img src="/images/logo.png" alt="QuizNest logo" />
        </div>

        <div className="hero-content">
          <h2>Create a Quiz</h2>

          <p>
            Play for free with
            <br />
            300 participants
          </p>

          <button className="green-btn" onClick={openEditor}>
            Quiz Editor
          </button>
        </div>

      </div>

      <div className="hero-card">

        <div className="hero-image">
          <img src="/images/light-bulb.png" alt="Take a Quiz" />
        </div>

        <div className="hero-content">
          <h2>
            Take a
            <br />
            Quiz
          </h2>

          <p>
            Test your knowledge
            <br />
            across different categories
          </p>

          <button className="blue-btn" onClick={openExplore}>
            Explore Quizzes
          </button>
        </div>

      </div>

    </section>
  );
}

export default HomeHero;
