document.getElementById("createAccountForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const confirmPassword = document.getElementById("confirmPassword").value.trim();
  const errorEl = document.getElementById("error-message");

  errorEl.style.display = "none";
  errorEl.textContent = "";

  if (!username || !password || !confirmPassword) {
    errorEl.style.display = "block";
    errorEl.textContent = "Please fill in all fields.";
    return;
  }

  if (password.length < 6) {
    errorEl.style.display = "block";
    errorEl.textContent = "Password must be at least 6 characters.";
    return;
  }

  if (password !== confirmPassword) {
    errorEl.style.display = "block";
    errorEl.textContent = "Passwords do not match.";
    return;
  }

  // load users
  const users = JSON.parse(localStorage.getItem("users")) || {};

  if (users[username]) {
    errorEl.style.display = "block";
    errorEl.textContent = "Username already exists.";
    return;
  }

  // create new user
  users[username] = {
    password,
    profile: {
      username,
      bio: "✨ New artist on ArtConnect!",
      avatar: "default-avatar.png",
    },
    followers: [],
    following: [],
    likedArtworks: [],
  };

  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("currentUser", username);

  // redirect to homepage
  window.location.href = "homepage.html";
});
