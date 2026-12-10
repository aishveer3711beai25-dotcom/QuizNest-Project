import React, { useState } from "react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const getUsers = () => {
  try {
    const users = JSON.parse(localStorage.getItem("quiznest_users")) || [];
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
};

const toHex = (bytes) =>
  Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

const makeSalt = () => {
  const bytes = new Uint8Array(16);

  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  return toHex(bytes);
};

const hashPassword = async (password, salt) => {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(salt + password);
    const digest = await window.crypto.subtle.digest("SHA-256", data);
    return "sha256:" + toHex(new Uint8Array(digest));
  }

  let hash = 5381;

  for (const ch of salt + password) {
    hash = ((hash << 5) + hash + ch.charCodeAt(0)) >>> 0;
  }

  return "weak:" + hash.toString(16);
};

const passwordProblems = (password) => {
  const problems = [];

  if (password.length < 8) problems.push("at least 8 characters");
  if (!/[A-Za-z]/.test(password)) problems.push("a letter");
  if (!/\d/.test(password)) problems.push("a number");

  return problems;
};

const createCaptchaCode = () => {
  const characters =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

  let code = "";

  const values = new Uint32Array(6);

  if (window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(values);

    for (const value of values) {
      code += characters[value % characters.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      code += characters[Math.floor(Math.random() * characters.length)];
    }
  }

  return code;
};

function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");

  const [captcha, setCaptcha] = useState(createCaptchaCode);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const refreshCaptcha = () => {
    setCaptcha(createCaptchaCode());
    setCaptchaInput("");
    setErrors((prev) => ({ ...prev, captcha: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage(null);

    const newErrors = {};

    if (name.trim().length < 2) {
      newErrors.name = "Please enter your name (at least 2 characters).";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      newErrors.email =
        "Please enter a valid email, like name@example.com.";
    }

    const problems = passwordProblems(password);

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (problems.length) {
      newErrors.password = `Password needs ${problems.join(", ")}.`;
    }

    if (!confirm) {
      newErrors.confirm = "Please confirm your password.";
    } else if (confirm !== password) {
      newErrors.confirm = "Passwords do not match.";
    }

    if (!captchaInput.trim()) {
      newErrors.captcha = "Please enter the CAPTCHA code.";
    } else if (captchaInput !== captcha) {
      newErrors.captcha = "The CAPTCHA code is incorrect. Please try again.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      if (newErrors.captcha) refreshCaptcha();
      return;
    }

    setLoading(true);

    try {
      const users = getUsers();
      const cleanEmail = email.trim().toLowerCase();

      if (users.some((user) => user.email === cleanEmail)) {
        setErrors({
          email:
            "An account with this email already exists. Try signing in instead.",
        });
        setLoading(false);
        return;
      }

      const salt = makeSalt();
      const passwordHash = await hashPassword(password, salt);

      users.push({
        id: `u_${Date.now()}_${salt.slice(0, 6)}`,
        name: name.trim(),
        email: cleanEmail,
        salt,
        passwordHash,
        createdAt: new Date().toISOString(),
      });

      localStorage.setItem("quiznest_users", JSON.stringify(users));

      setName("");
      setEmail("");
      setPassword("");
      setConfirm("");
      refreshCaptcha();
      setErrors({});

      setMessage({
        type: "success",
        text: "Your account has been created successfully! You can now sign in.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: "Something went wrong while creating your account. Please try again.",
      });
    }

    setLoading(false);
  };

  return (
    <main>
      <section className="auth-section">
        <div className="auth-card">
          <h2>Create Account</h2>

          <p className="auth-subtext">
            Join QuizNest and track your quiz progress.
          </p>

          {message && (
            <div className={`form-message ${message.type}`}>
              {message.text}
              {message.type === "success" && (
                <p>
                  <a href="#/signin">Go to Sign In →</a>
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="su-name">Name</label>
              <input
                id="su-name"
                type="text"
                placeholder="Your name"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: "" }));
                }}
                className={errors.name ? "is-invalid" : ""}
              />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>

            <div className="auth-field">
              <label htmlFor="su-email">Email</label>
              <input
                id="su-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: "" }));
                }}
                className={errors.email ? "is-invalid" : ""}
              />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>

            <div className="auth-field">
              <label htmlFor="su-password">Password</label>
              <input
                id="su-password"
                type="password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: "" }));
                }}
                className={errors.password ? "is-invalid" : ""}
              />
              <p className="field-hint">
                Use 8+ characters with at least one letter and one number.
              </p>
              {errors.password && (
                <p className="field-error">{errors.password}</p>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="su-confirm">Confirm Password</label>
              <input
                id="su-confirm"
                type="password"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  setErrors((prev) => ({ ...prev, confirm: "" }));
                }}
                className={errors.confirm ? "is-invalid" : ""}
              />
              {errors.confirm && (
                <p className="field-error">{errors.confirm}</p>
              )}
            </div>

            <div className="auth-field captcha-field">
              <label htmlFor="su-captcha">Enter the code shown below</label>

              <div className="captcha-box" aria-label="CAPTCHA code">
                <span className="captcha-text">{captcha}</span>
              </div>

              <button
                type="button"
                className="captcha-refresh"
                onClick={refreshCaptcha}
              >
                Generate new code
              </button>

              <p className="captcha-hint">
                Type all 6 characters exactly as shown; the code is
                case-sensitive.
              </p>

              <input
                id="su-captcha"
                type="text"
                placeholder="Enter code"
                autoComplete="off"
                value={captchaInput}
                onChange={(e) => {
                  setCaptchaInput(e.target.value);
                  setErrors((prev) => ({ ...prev, captcha: "" }));
                }}
                className={errors.captcha ? "is-invalid" : ""}
              />

              {errors.captcha && (
                <p className="field-error">{errors.captcha}</p>
              )}
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating account…" : "Create Account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <a href="#/signin">Sign In</a>
          </p>

          <p className="demo-note">
            <strong>Demo only:</strong> accounts are saved in this browser's
            localStorage, not on a server. This is not secure authentication,
            so please don't use a real password. No verification email is sent.
          </p>
        </div>
      </section>
    </main>
  );
}

export default SignUp;
