import { useState, useRef } from "react";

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

const hashPassword = async (password, salt, forceAlgo) => {
  const canUseSha = Boolean(window.crypto && window.crypto.subtle);
  const useSha = forceAlgo
    ? forceAlgo === "sha256"
    : canUseSha;

  if (useSha) {
    if (!canUseSha) {
      throw new Error("SHA-256 is not available.");
    }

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

const loginUser = async (email, password) => {
  const failure = {
    ok: false,
    error: "Incorrect email or password. Please try again."
  };

  const cleanEmail = email.trim().toLowerCase();

  const user = getUsers().find(
    (u) => u.email === cleanEmail
  );

  if (!user) return failure;

  const algo = String(user.passwordHash).split(":")[0];

  let attemptHash;

  try {
    attemptHash = await hashPassword(
      password,
      user.salt,
      algo
    );
  } catch {
    return failure;
  }

  if (attemptHash !== user.passwordHash) {
    return failure;
  }

  try {
    localStorage.setItem(
      "quiznest_session",
      JSON.stringify({ userId: user.id })
    );
  } catch {
    return {
      ok: false,
      error: "Could not save your session. Please check your browser storage settings."
    };
  }

  return { ok: true, user };
};

const createCaptchaCode = () => {
  const characters =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

  let code = "";
  const values = new Uint32Array(6);

  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(values);

    for (const value of values) {
      code += characters[value % characters.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      code += characters[
        Math.floor(Math.random() * characters.length)
      ];
    }
  }

  return code;
};

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");

  const [captchaCode, setCaptchaCode] = useState(
    createCaptchaCode
  );

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const captchaRef = useRef(null);

  const refreshCaptcha = () => {
    setCaptchaCode(createCaptchaCode());
    setCaptchaInput("");

    setErrors((prev) => ({
      ...prev,
      captcha: ""
    }));
  };

  const clearError = (field) => {
    setErrors((prev) => ({
      ...prev,
      [field]: ""
    }));
  };

  const showToast = (text, type = "info") => {
    let container = document.getElementById("toast-container");

    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;

    const icons = {
      success: "fa-circle-check",
      error: "fa-circle-exclamation",
      info: "fa-circle-info"
    };

    toast.innerHTML = `
      <i class="fa-solid ${icons[type]}" aria-hidden="true"></i>
      <span class="toast-text"></span>
      <button type="button" class="toast-close" aria-label="Close notification">&times;</button>
    `;

    toast.querySelector(".toast-text").textContent = text;

    const removeToast = () => {
      toast.classList.add("is-leaving");
      setTimeout(() => toast.remove(), 250);
    };

    toast.querySelector(".toast-close").addEventListener(
      "click",
      removeToast
    );

    container.appendChild(toast);
    setTimeout(removeToast, 4500);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage(null);

    const newErrors = {};
    let firstInvalid = null;

    if (!email.trim()) {
      newErrors.email = "Email is required.";
      firstInvalid = "email";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
      firstInvalid = "email";
    }

    if (!password) {
      newErrors.password = "Password is required.";

      if (!firstInvalid) {
        firstInvalid = "password";
      }
    }

    if (!captchaInput.trim()) {
      newErrors.captcha = "Please enter the CAPTCHA code.";

      if (!firstInvalid) {
        firstInvalid = "captcha";
      }
    } else if (captchaInput !== captchaCode) {
      newErrors.captcha = "The CAPTCHA code is incorrect.";

      if (!firstInvalid) {
        firstInvalid = "captcha";
      }
    }

    if (firstInvalid) {
      if (firstInvalid === "captcha") {
        setCaptchaCode(createCaptchaCode());
        setCaptchaInput("");
        newErrors.captcha =
          "The CAPTCHA was missing or incorrect. Enter the new code shown.";
      }

      setErrors(newErrors);

      const refs = {
        email: emailRef,
        password: passwordRef,
        captcha: captchaRef
      };

      refs[firstInvalid].current?.focus();

      showToast("Please fix the highlighted fields.", "error");
      return;
    }

    setErrors({});
    setLoading(true);

    const result = await loginUser(email, password);

    setLoading(false);

    if (!result.ok) {
      refreshCaptcha();

      setMessage({
        type: "error",
        text: result.error
      });

      showToast(result.error, "error");
      return;
    }

    setEmail("");
    setPassword("");
    refreshCaptcha();

    // Notify the Header that the login state has changed.
    window.dispatchEvent(new Event("quiznest-auth-change"));

    setMessage({
      type: "success",
      text: "You have successfully logged in! Welcome back to QuizNest."
    });

    showToast(
      "You have successfully logged in! Welcome back to QuizNest.",
      "success"
    );
  };

  return (
    <main data-view="signin">
      <section className="auth-section">
        <div className="auth-card">

          <h2>Welcome Back</h2>

          <p className="auth-subtext">
            Sign in to continue your quizzes.
          </p>

          {message && (
            <div
              className={`form-message ${message.type}`}
              role={message.type === "error" ? "alert" : "status"}
            >
              <i
                className={`fa-solid ${
                  message.type === "success"
                    ? "fa-circle-check"
                    : "fa-circle-exclamation"
                }`}
                aria-hidden="true"
              />

              <div>
                <p>{message.text}</p>

                {message.type === "success" && (
                  <>
                    <a className="msg-link" href="#/dashboard">
                      Go to my Dashboard →
                    </a>

                    <a className="msg-link" href="#/">
                      Browse quizzes →
                    </a>
                  </>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>

            <div className="auth-field">
              <label htmlFor="si-email">Email</label>

              <input
                ref={emailRef}
                type="email"
                id="si-email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError("email");
                }}
                className={errors.email ? "is-invalid" : ""}
                aria-invalid={Boolean(errors.email)}
              />

              {errors.email && (
                <p className="field-error">{errors.email}</p>
              )}
            </div>

            <div className="auth-field">
              <label htmlFor="si-password">Password</label>

              <input
                ref={passwordRef}
                type="password"
                id="si-password"
                name="password"
                placeholder="Your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError("password");
                }}
                className={errors.password ? "is-invalid" : ""}
                aria-invalid={Boolean(errors.password)}
              />

              {errors.password && (
                <p className="field-error">{errors.password}</p>
              )}
            </div>

            <div className="auth-field captcha-field">
              <label htmlFor="si-captcha">
                Enter the code shown below
              </label>

              <div className="captcha-box" aria-label="CAPTCHA code">
                <span className="captcha-text" id="si-captcha-display">
                  {captchaCode}
                </span>
              </div>

              <button
                type="button"
                className="captcha-refresh"
                id="si-captcha-refresh"
                onClick={refreshCaptcha}
              >
                Generate new code
              </button>

              <p className="captcha-hint" id="si-captcha-hint">
                Type all 6 characters exactly as shown; the code is case-sensitive.
              </p>

              <input
                ref={captchaRef}
                type="text"
                id="si-captcha"
                name="captcha"
                placeholder="Enter code"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck="false"
                value={captchaInput}
                onChange={(e) => {
                  setCaptchaInput(e.target.value);
                  clearError("captcha");
                }}
                className={errors.captcha ? "is-invalid" : ""}
                aria-invalid={Boolean(errors.captcha)}
                aria-describedby="si-captcha-hint"
              />

              {errors.captcha && (
                <p className="field-error">{errors.captcha}</p>
              )}
            </div>

            <button
              type="submit"
              className="auth-submit"
              id="signin-submit"
              disabled={loading}
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>

          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <a href="#/signup">Sign Up</a>
          </p>

        </div>
      </section>
    </main>
  );
}

export default SignIn;
