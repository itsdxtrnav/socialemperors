const rail = document.getElementById("goals-rail");
const panel = document.getElementById("goals-window");
const body = document.getElementById("goals-window-body");
const title = document.getElementById("goals-window-title");
const close = document.getElementById("goals-window-close");

// Missions live in missions.js; this text only shows if that has not loaded (quest islands).
// Achievements and collections stay empty until their original data is connected.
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
  // missions.js shows the original objectives window and cancels this event.
  if ((view === "missions" || view === "collections") && !document.dispatchEvent(new CustomEvent("se:" + view, { cancelable: true }))) {
    panel.hidden = true;
    return;
  }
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
