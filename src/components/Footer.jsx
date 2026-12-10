
function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">

          <div>
            <div className="footer-brand">
              Quiz<span className="accent">Nest</span>
            </div>

            <p>
              Timed quizzes across categories, built as a
              second-year front-end project.
            </p>
          </div>

          <nav className="footer-col" aria-label="Site links">
            <h4>Site</h4>
            <ul>
              <li><a href="#/">Home</a></li>
              <li><a href="/files/About.html">About Us</a></li>
              <li><a href="/files/contact.html">Contact Us</a></li>
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Account links">
            <h4>Account</h4>
            <ul>
              <li><a href="#/signup">Sign Up</a></li>
              <li><a href="#/signin">Sign In</a></li>
              <li><a href="#/dashboard">Dashboard</a></li>
            </ul>
          </nav>

        </div>

        <div className="footer-bottom">
          <p>© 2026 QuizNest — a student project.</p>
          <p>Built with HTML, CSS &amp; JavaScript.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
