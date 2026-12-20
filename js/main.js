const STORAGE_KEY = "dnd_movil_state_v1";

const DEFAULT_STATS = [
  { key: "FUE", label: "Fuerza", value: 10 },
  { key: "DES", label: "Destreza", value: 14 },
  { key: "CON", label: "Constitución", value: 12 },
  { key: "INT", label: "Inteligencia", value: 16 },
  { key: "SAB", label: "Sabiduría", value: 10 },
  { key: "CAR", label: "Carisma", value: 8 }
];

const defaultState = {
  history: [],
  character: {
    name: "",
    charClass: "",
    hp: 20,
    hpMax: 20,
    ac: 12,
    init: 2,
    stats: DEFAULT_STATS
  },
  notes: ""
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      character: { ...structuredClone(defaultState.character), ...(parsed.character || {}) }
    };
  } catch {
    return structuredClone(defaultState);
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMod(score) {
  const mod = Math.floor((Number(score) - 10) / 2);
  return mod >= 0 ? "+" + mod : String(mod);
}

// Navegación por pestañas
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// Dados
const resultEl = document.getElementById("roll-result");
const historyEl = document.getElementById("roll-history");

function renderHistory() {
  historyEl.innerHTML = "";
  if (state.history.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Sin tiradas recientes.";
    historyEl.appendChild(li);
    return;
  }
  state.history.slice(0, 12).forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = entry;
    historyEl.appendChild(li);
  });
}

document.querySelectorAll(".die-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const sides = Number(btn.dataset.sides);
    const count = Math.max(1, Math.min(20, Number(document.getElementById("dice-count").value) || 1));
    const mod = Number(document.getElementById("dice-mod").value) || 0;
    const rolls = [];
    for (let i = 0; i < count; i++) {
      rolls.push(Math.floor(Math.random() * sides) + 1);
    }
    const subtotal = rolls.reduce((a, b) => a + b, 0);
    const total = subtotal + mod;
    const modText = mod === 0 ? "" : (mod > 0 ? " + " + mod : " - " + Math.abs(mod));
    const summary = count + "d" + sides + modText + " → [" + rolls.join(", ") + "] = " + total;
    resultEl.textContent = "Total: " + total + " (" + rolls.join(", ") + (mod ? modText : "") + ")";
    state.history.unshift(summary);
    state.history = state.history.slice(0, 20);
    saveState();
    renderHistory();
  });
});

document.getElementById("clear-history").addEventListener("click", () => {
  state.history = [];
  saveState();
  renderHistory();
});

// Personaje
const charFields = [
  ["char-name", "name"],
  ["char-class", "charClass"],
  ["char-hp", "hp"],
  ["char-hp-max", "hpMax"],
  ["char-ac", "ac"],
  ["char-init", "init"]
];

charFields.forEach(([id, key]) => {
  const el = document.getElementById(id);
  el.value = state.character[key];
  el.addEventListener("input", () => {
    state.character[key] = el.type === "number" ? Number(el.value) : el.value;
    saveState();
  });
});

function renderStats() {
  const grid = document.getElementById("stats-grid");
  grid.innerHTML = "";
  state.character.stats.forEach((stat, idx) => {
    const box = document.createElement("div");
    box.className = "stat-box";
    const label = document.createElement("label");
    label.textContent = stat.key;
    const input = document.createElement("input");
    input.type = "number";
    input.min = "1";
    input.max = "30";
    input.value = stat.value;
    const mod = document.createElement("div");
    mod.className = "stat-mod";
    mod.textContent = formatMod(stat.value);
    input.addEventListener("input", () => {
      const val = Number(input.value) || 10;
      state.character.stats[idx].value = val;
      mod.textContent = formatMod(val);
      saveState();
    });
    box.appendChild(label);
    box.appendChild(input);
    box.appendChild(mod);
    grid.appendChild(box);
  });
}

// Notas
const notesEl = document.getElementById("campaign-notes");
notesEl.value = state.notes;
notesEl.addEventListener("input", () => {
  state.notes = notesEl.value;
  saveState();
});

renderHistory();
renderStats();
