const BASE = "https://dragonball-api.com/api";

const cards = document.getElementById("cards");
const search = document.getElementById("search");
const filter = document.getElementById("raceFilter");
const themeToggle = document.getElementById("themeToggle");
const tabs = document.querySelectorAll(".tab");

const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const transBox = document.getElementById("transformationsBox");

let characters = [];
let transformations = [];
let planets = [];
let currentType = "characters";

/* ---------- FETCH HELPERS ---------- */
async function fetchPaginated(endpoint) {
  let page = 1, all = [];
  while (true) {
    const res = await fetch(`${BASE}/${endpoint}?page=${page}`);
    const json = await res.json();
    if (!json.items || !json.items.length) break;
    all.push(...json.items);
    page++;
  }
  return all;
}

/* ---------- PRELOAD DATA ---------- */
async function preloadData() {
  characters = await fetchPaginated("characters");
  planets = await fetchPaginated("planets");

  const tRes = await fetch(`${BASE}/transformations`);
  const tJson = await tRes.json();
  transformations = tJson.items || tJson;

  renderCharacters();
}

/* ---------- UI CONTROL ---------- */
function updateControls() {
  filter.classList.toggle("hidden", currentType !== "characters");
  search.value = "";
}

/* ---------- RENDER ---------- */
function renderCharacters(list = characters) {
  currentType = "characters";
  updateControls();
  cards.innerHTML = "";

  list.forEach(c => {
    cards.innerHTML += `
      <div class="card" onclick='openCharacter(${JSON.stringify(c).replace(/'/g,"&#39;")})'>
        <img src="${c.image}">
        <h3>${c.name}</h3>
        <p>${c.race || "Unknown"}</p>
      </div>`;
  });
}

function renderTransformations(list = transformations) {
  currentType = "transformations";
  updateControls();
  cards.innerHTML = "";

  list.forEach(t => {
    cards.innerHTML += `
      <div class="card">
        <img src="${t.image}">
        <h3>${t.name}</h3>
        <p>${t.character?.name || ""}</p>
      </div>`;
  });
}

function renderPlanets(list = planets) {
  currentType = "planets";
  updateControls();
  cards.innerHTML = "";

  list.forEach(p => {
    cards.innerHTML += `
      <div class="card">
        <img src="${p.image}">
        <h3>${p.name}</h3>
        <p>${p.isDestroyed ? "Destroyed" : "Alive"}</p>
      </div>`;
  });
}

/* ---------- SEARCH ---------- */
search.oninput = () => {
  const term = search.value.toLowerCase();

  if (currentType === "characters") {
    let filtered = characters.filter(c => c.name.toLowerCase().includes(term));
    if (filter.value !== "all") {
      filtered = filtered.filter(c => c.race === filter.value);
    }
    renderCharacters(filtered);
  }

  if (currentType === "transformations") {
    renderTransformations(
      transformations.filter(t =>
        t.name.toLowerCase().includes(term) ||
        t.character?.name?.toLowerCase().includes(term)
      )
    );
  }

  if (currentType === "planets") {
    renderPlanets(planets.filter(p => p.name.toLowerCase().includes(term)));
  }
};

/* ---------- MODAL ---------- */
window.openCharacter = function (c) {
  modal.classList.remove("hidden");

  modalImg.src = c.image;
  modalName.textContent = c.name;
  modalRace.textContent = "Race: " + (c.race || "Unknown");
  modalKi.textContent = "Power: " + (c.ki || "N/A");
  modalDesc.textContent = c.description || "";

  transBox.innerHTML = "<h3>Transformations</h3>";

  const related = transformations.filter(t => t.character?.id === c.id);
  if (!related.length) transBox.innerHTML += "<p>None</p>";
  else related.forEach(t =>
    transBox.innerHTML += `<div class="transformation">${t.name}</div>`
  );
};

closeModal.onclick = () => modal.classList.add("hidden");
modal.onclick = e => e.target === modal && modal.classList.add("hidden");

/* ---------- THEME ---------- */
themeToggle.onclick = () => {
  document.body.classList.toggle("light");
  themeToggle.querySelector(".icon").textContent =
    document.body.classList.contains("light") ? "🌞" : "🌙";
};

/* ---------- TABS ---------- */
tabs.forEach(tab => {
  tab.onclick = () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");

    if (tab.dataset.type === "characters") renderCharacters();
    if (tab.dataset.type === "transformations") renderTransformations();
    if (tab.dataset.type === "planets") renderPlanets();
  };
});

/* ---------- START ---------- */
preloadData();
