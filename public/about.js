document.addEventListener("DOMContentLoaded", function () {
  const aboutLink = document.getElementById("about-link");

  if (aboutLink) {
    aboutLink.addEventListener("click", function (e) {
      e.preventDefault();

      // Check if prompt is already open
      if (document.getElementById("xp-prompt-container")) return;

      const promptBox = `
        <div class="xp-prompt-backdrop" id="xp-prompt-container">
          <div class="xp-prompt">
            <div class="xp-titlebar">
              <span class="xp-icon">🔐</span>
              <span class="xp-title">Windows XP Security</span>
            </div>
            <div class="xp-content">
              <p>Enter access code to view the About page:</p>
              <input type="password" id="xp-code-input" class="xp-input" placeholder="••••••">
              <div class="xp-buttons">
                <button onclick="submitCode()">OK</button>
                <button onclick="cancelCode()">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      `;

      document.body.insertAdjacentHTML('beforeend', promptBox);
      setTimeout(() => {
        document.getElementById('xp-code-input').focus();
      }, 100);
    });
  }
});

window.submitCode = function () {
  const code = document.getElementById("xp-code-input").value;
  const container = document.getElementById("xp-prompt-container");

  if (code === "2003") {
    container.remove();
    window.location.href = "/about?code=2003";
  } else {
    alert("Access Denied.\nIncorrect security code.");
    container.remove();
  }
};

window.cancelCode = function () {
  const container = document.getElementById("xp-prompt-container");
  if (container) container.remove();
};
