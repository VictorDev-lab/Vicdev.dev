document.addEventListener("DOMContentLoaded", function () {
  const aboutLink = document.getElementById("about-link");

  if (aboutLink) {
    aboutLink.addEventListener("click", function (e) {
      e.preventDefault();
      if (document.getElementById("prompt-container")) return;

      const modal = `
        <div id="prompt-container" style="position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000;">
          <div style="background:#fff;padding:20px;border-radius:8px;max-width:300px;text-align:center;">
            <h3>🔐 Enter Access Code</h3>
            <input type="password" id="access-input" style="margin:10px 0;padding:5px;width:90%;" placeholder="2003" />
            <div>
              <button onclick="submitAccessCode()" style="margin-right:10px;">OK</button>
              <button onclick="cancelAccessCode()">Cancel</button>
            </div>
          </div>
        </div>
      `;

      document.body.insertAdjacentHTML("beforeend", modal);
      document.getElementById("access-input").focus();
    });
  }
});

window.submitAccessCode = function () {
  const code = document.getElementById("access-input").value;
  document.getElementById("prompt-container").remove();
  if (code === "2003") {
    window.location.href = "/about?code=2003";
  } else {
    alert("❌ Access Denied.");
  }
};

window.cancelAccessCode = function () {
  const container = document.getElementById("prompt-container");
  if (container) container.remove();
};
