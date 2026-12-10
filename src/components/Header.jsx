
import { useState, useEffect } from "react";

function getCurrentUser() {
  try {
    const session = JSON.parse(
      localStorage.getItem("quiznest_session")
    );

    if (!session || !session.userId) return null;

    const users = JSON.parse(
      localStorage.getItem("quiznest_users")
    ) || [];

    const user = Array.isArray(users)
      ? users.find((u) => u.id === session.userId)
      : null;

    if (!user) {
      localStorage.removeItem("quiznest_session");
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

function Header({ onSearchSubmit, onSearchClear }) {
  const [user, setUser] = useState(getCurrentUser);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const updateUser = () => {
      setUser(getCurrentUser());
    };

    window.addEventListener("storage", updateUser);
    window.addEventListener("hashchange", updateUser);
    window.addEventListener("pageshow", updateUser);

    return () => {
      window.removeEventListener("storage", updateUser);
      window.removeEventListener("hashchange", updateUser);
      window.removeEventListener("pageshow", updateUser);
    };
  }, []);

  const handleLogout = (event) => {
    event.preventDefault();

    localStorage.removeItem("quiznest_session");
    setUser(null);
    window.location.hash = "/";
  };

  const handleSearch = (event) => {
    event.preventDefault();
    onSearchSubmit(searchTerm.trim());
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    onSearchClear();
  };

  const authLinks = (
    <>
      {user ? (
        <>
          <a href="#/dashboard">
            <i className="fa-solid fa-gauge"></i>
            <span>Hi, {user.name.split(" ")[0]}</span>
          </a>

          <a href="#/" onClick={handleLogout}>
            <i className="fa-solid fa-right-from-bracket"></i>
            <span>Log Out</span>
          </a>
        </>
      ) : (
        <>
          <a href="#/signup">
            <i className="fa-solid fa-user-plus"></i>
            <span>Sign Up</span>
          </a>

          <a href="#/signin">
            <i className="fa-solid fa-right-to-bracket"></i>
            <span>Sign In</span>
          </a>
        </>
      )}
    </>
  );

  return (
    <header className="site-header">

      <div className="logo">
        <a href="#/" aria-label="QuizNest home">
          <h1>Quiz<span>NEST</span></h1>
        </a>
      </div>

      <div className="header-actions">

        <div className="search-toggle-wrap">

          <input
            type="checkbox"
            id="search-toggle"
            aria-hidden="true"
          />

          <label
            htmlFor="search-toggle"
            className="search-icon-btn"
            aria-label="Toggle search bar"
          >
            <i className="fa-solid fa-magnifying-glass"></i>
          </label>

          <form
            className="search-bar"
            role="search"
            onSubmit={handleSearch}
          >

            <label htmlFor="search-input" className="visually-hidden">
              Search quizzes
            </label>

            <input
              type="search"
              id="search-input"
              name="q"
              placeholder="Search quizzes..."
              autoComplete="off"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <button
              type="button"
              id="search-clear"
              className="search-clear"
              aria-label="Clear search"
              hidden={!searchTerm}
              onClick={handleClearSearch}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <button type="submit" aria-label="Submit search">
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>

          </form>
        </div>

        <nav className="desktop-menu" aria-label="Primary navigation">

          <a href="#/">
            <i className="fa-solid fa-house"></i>
            <span>Home</span>
          </a>

          {authLinks}

        </nav>

        <div className="mobile-menu">

          <input
            type="checkbox"
            id="menu-toggle"
            aria-hidden="true"
          />

          <label
            htmlFor="menu-toggle"
            className="menu-btn"
            aria-label="Toggle navigation menu"
          >
            <i className="fa-solid fa-bars"></i>
          </label>

          <nav className="dropdown-menu" aria-label="Mobile navigation">

            <a href="#/">
              <i className="fa-solid fa-house"></i>
              <span>Home</span>
            </a>

            {authLinks}

          </nav>
        </div>

      </div>
    </header>
  );
}

export default Header;
