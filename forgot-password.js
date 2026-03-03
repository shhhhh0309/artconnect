document.getElementById("forgotPasswordForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const errorEl = document.getElementById("error-message");
  const infoEl = document.getElementById("info-message");

  errorEl.style.display = "none";
  infoEl.style.display = "none";
  errorEl.textContent = "";
  infoEl.textContent = "";

  if (!username) {
    errorEl.style.display = "block";
    errorEl.textContent = "Please enter your username.";
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || {};

  if (!users[username]) {
    errorEl.style.display = "block";
    errorEl.textContent = "Username not found.";
    return;
  }

  // For demo: reset password to "password123" (in real apps, you'd email or use secure methods)
  users[username].password = "password123";
  localStorage.setItem("users", JSON.stringify(users));

  infoEl.style.display = "block";
  infoEl.textContent = "Password reset to 'password123'. Please log in and change it.";

  // Optionally redirect to login after a delay:
  // setTimeout(() => { window.location.href = "login.html"; }, 4000);
});
