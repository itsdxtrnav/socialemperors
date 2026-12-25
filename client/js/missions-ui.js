const rail = document.getElementById("goals-rail");
const panel = document.getElementById("goals-window");
const body = document.getElementById("goals-window-body");
const title = document.getElementById("goals-window-title");
const close = document.getElementById("goals-window-close");

const missions = [
  ["Welcome to your Empire", "Meet King Arthur and begin building your empire."],
  ["Select your Town Hall", "Select the Town Hall to see its available actions."],
  ["Train a villager", "Use the Town Hall to train your first villager."],
  ["Select the villager", "Select the villager after training is complete."],
  ["Move the villager", "Choose a destination on the map to move your villager."],
  ["Collect a tree", "Assign a villager to gather resources from a tree."],
  ["Collect the wood", "Wait for the villager to finish and collect the wood."]
];

const views = {
  missions: {
    title: "King Arthur's Missions",
    render() {
      body.innerHTML = '<p class="goals-intro">King Arthur will guide you through the basics of managing your empire.</p>' +
        missions.map((mission, index) => '<article class="mission-entry"><b>' + (index + 1) + '. ' + mission[0] +
        '</b><p>' + mission[1] + '</p><span>Mission guidance</span></article>').join("");
    }
  },
  achievements: {
    title: "Achievements",
    render() {
      body.innerHTML = '<div class="goals-empty"><b>Achievements</b><p>The achievements panel is not connected to the player achievement data yet. Your progress is not being simulated or reset here.</p></div>';
    }
  },
  collections: {
    title: "Collections",
    render() {
      body.innerHTML = '<div class="goals-empty"><b>Collections</b><p>The collections panel is not connected to collection inventory data yet. This panel will not show fabricated items or rewards.</p></div>';
    }
  }
};

let currentView = "missions";
function show(view) {
  if (!views[view]) return;
  currentView = view;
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
