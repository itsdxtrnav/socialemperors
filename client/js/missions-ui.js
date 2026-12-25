const rail = document.getElementById("goals-rail");
const panel = document.getElementById("goals-window");
const body = document.getElementById("goals-window-body");
const title = document.getElementById("goals-window-title");
const close = document.getElementById("goals-window-close");

// The old list was invented tutorial copy, not verified original-game data.
// Keep the panel honest until the original goals and their completion rules
// can be recovered from the Flash client/config.
const views = {
  missions: {
    title: "King Arthur's Missions",
    render() {
      body.innerHTML =
        '<div class="goals-empty">' +
          '<b>Original goals are being restored</b>' +
          '<p>The placeholder tutorial missions have been removed. Verified goals will appear here once their original text, order, and completion conditions are connected.</p>' +
        '</div>';
    }
  },
  achievements: {
    title: "Achievements",
    render() {
      body.innerHTML =
        '<div class="goals-empty"><b>Achievements</b>' +
        '<p>Achievement data is not connected yet. No sample achievements or progress are being fabricated.</p></div>';
    }
  },
  collections: {
    title: "Collections",
    render() {
      body.innerHTML =
        '<div class="goals-empty"><b>Collections</b>' +
        '<p>Collection data is not connected yet. No sample items or rewards are being fabricated.</p></div>';
    }
  }
};

function show(view) {
  if (!views[view]) return;
  title.textContent = views[view].title;
  panel.hidden = false;
  rail.querySelectorAll("[data-goal-view]").forEach(button => {
    button.classList.toggle("active", button.dataset.goalView === view);
  });
  panel.querySelectorAll("[data-goal-tab]").forEach(button => {
    button.classList.toggle("active", button.dataset.goalTab === view);
  });
  views[view].render();
}

rail.addEventListener("click", event => {
  const button = event.target.closest("[data-goal-view]");
  if (button) show(button.dataset.goalView);
});
panel.querySelectorAll("[data-goal-tab]").forEach(button => {
  button.addEventListener("click", () => show(button.dataset.goalTab));
});
close.addEventListener("click", () => { panel.hidden = true; });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !panel.hidden) panel.hidden = true;
});
