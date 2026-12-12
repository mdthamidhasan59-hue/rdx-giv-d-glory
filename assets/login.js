import { auth, googleProvider, signInWithPopup } from "/assets/firebase-auth.js";

const form = document.getElementById("auth-form");
const identifier = document.getElementById("identifier");
const password = document.getElementById("password");
const firstName = document.getElementById("first-name");
const lastName = document.getElementById("last-name");
const confirmPassword = document.getElementById("confirm");
const nameRow = document.getElementById("name-row");
const confirmField = document.getElementById("confirm-field");
const submitButton = document.getElementById("submit-btn");
const googleButton = document.getElementById("google-btn");
const googleLabel = document.getElementById("google-label");
const message = document.getElementById("auth-message");
const tabs = Array.from(document.querySelectorAll("[data-mode]"));

let mode = "login";

function showMessage(text) {
  message.textContent = text;
}

function setMode(nextMode) {
  mode = nextMode;
  const registering = mode === "register";
  document.querySelector(".auth-card").classList.toggle("registering", registering);
  tabs.forEach((tab) => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  nameRow.hidden = !registering;
  confirmField.hidden = !registering;
  [firstName, lastName, confirmPassword].forEach((input) => {
    input.disabled = !registering;
    input.required = registering;
  });
  identifier.type = registering ? "email" : "text";
  identifier.placeholder = registering ? "Email address" : "Email or username";
  identifier.setAttribute("aria-label", identifier.placeholder);
  identifier.autocomplete = registering ? "email" : "username";
  password.autocomplete = registering ? "new-password" : "current-password";
  password.minLength = registering ? 8 : 0;
  password.placeholder = registering ? "Create password" : "Password";
  submitButton.innerHTML = registering
    ? '<i class="fa-solid fa-user-plus"></i> Create account'
    : '<i class="fa-solid fa-right-to-bracket"></i> Sign in';
  googleLabel.textContent = registering ? "Create account with Google" : "Continue with Google";
  showMessage("");
}

async function submitForm(event) {
  event.preventDefault();
  showMessage("");

  const emailOrUsername = identifier.value.trim().toLowerCase();
  const passwordValue = password.value;
  if (!emailOrUsername || !passwordValue) {
    showMessage("Enter your email or username and password.");
    return;
  }
  if (mode === "register") {
    if (!firstName.value.trim() || !lastName.value.trim()) {
      showMessage("Enter both your first name and last name.");
      return;
    }
    if (!identifier.checkValidity()) {
      showMessage("Enter a valid email address.");
      return;
    }
    if (passwordValue.length < 8) {
      showMessage("Use a password with at least 8 characters.");
      return;
    }
    if (passwordValue !== confirmPassword.value) {
      showMessage("Your passwords do not match.");
      return;
    }
  }

  submitButton.disabled = true;
  const originalLabel = submitButton.innerHTML;
  submitButton.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Please wait';
  try {
    const registration = mode === "register";
    const payload = registration
      ? {
          username: emailOrUsername,
          email: emailOrUsername,
          first_name: firstName.value.trim(),
          last_name: lastName.value.trim(),
          password: passwordValue
        }
      : { username: emailOrUsername, password: passwordValue };
    const response = await fetch(registration ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      showMessage(result.error || "Could not complete sign-in.");
      return;
    }

    if (registration) {
      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: emailOrUsername, password: passwordValue })
      });
      const loginResult = await loginResponse.json();
      if (!loginResponse.ok || !loginResult.ok) {
        showMessage(loginResult.error || "Account created. Please sign in.");
        setMode("login");
        return;
      }
    }
    window.location.assign("/dashboard");
  } catch {
    showMessage("Unable to reach the server. Please try again.");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalLabel;
  }
}

function firebaseErrorMessage(error) {
  if (error.code === "auth/unauthorized-domain") {
    return "Add this site to Firebase Authentication's authorized domains.";
  }
  if (error.code === "auth/operation-not-allowed") {
    return "Enable Google sign-in in Firebase Authentication settings.";
  }
  if (error.code === "auth/popup-blocked") {
    return "Allow pop-ups to continue with Google.";
  }
  if (error.code === "auth/popup-closed-by-user") {
    return "Google sign-in was cancelled.";
  }
  return error.message || "Google sign-in failed.";
}

async function googleSignIn() {
  showMessage("");
  googleButton.disabled = true;
  const originalLabel = googleLabel.textContent;
  googleLabel.textContent = "Connecting to Google…";
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    const idToken = await credential.user.getIdToken();
    const response = await fetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      showMessage(result.error || "Google sign-in failed.");
      return;
    }
    window.location.assign("/dashboard");
  } catch (error) {
    showMessage(firebaseErrorMessage(error));
  } finally {
    googleButton.disabled = false;
    googleLabel.textContent = originalLabel;
  }
}

tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode)));
form.addEventListener("submit", submitForm);
googleButton.addEventListener("click", googleSignIn);

document.querySelectorAll(".field input").forEach((input) => {
  input.addEventListener("input", (event) => {
    if (event.inputType && !event.inputType.startsWith("insert")) {
      return;
    }
    const particle = document.createElement("span");
    const field = input.parentElement;
    const caret = typeof input.selectionStart === "number" ? input.selectionStart : input.value.length;
    const horizontalPosition = Math.min(input.clientWidth - 24, 42 + caret * 7);
    particle.className = "typing-drop";
    particle.setAttribute("aria-hidden", "true");
    particle.textContent = String(Math.floor(Math.random() * 10));
    particle.style.left = `${Math.max(30, horizontalPosition)}px`;
    field.appendChild(particle);
    particle.addEventListener("animationend", () => particle.remove(), { once: true });
  });
});
