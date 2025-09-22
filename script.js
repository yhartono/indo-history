// Very small timeline renderer for beginners
const state = {
  raw: [],
  periods: new Set(),
  themes: new Set(),
  activePeriods: new Set(),
  activeThemes: new Set(),
  query: ""
};

function fmtDate(ev) {
  if (ev.date) return ev.date;
  if (ev.start_date && ev.end_date) return `${ev.start_date} – ${ev.end_date}`;
  return ev.start_date || "—";
}

function normalize(str) { return (str || "").toLowerCase(); }

function passesFilters(ev) {
  // Period filter
  if (state.activePeriods.size) {
    if (!ev.periods || !ev.periods.some(p => state.activePeriods.has(p))) return false;
  }
  // Theme filter
  if (state.activeThemes.size) {
    if (!ev.themes || !ev.themes.some(t => state.activeThemes.has(t))) return false;
  }
  // Search
  if (state.query) {
    const hay = normalize([ev.title_en, ev.title_id, ev.summary_en, ev.summary_id, (ev.actors||[]).join(" ")].join(" "));
    if (!hay.includes(state.query)) return false;
  }
  return true;
}

function sortByDate(a, b) {
  const ad = new Date(a.date || a.start_date || "0001-01-01").getTime();
  const bd = new Date(b.date || b.start_date || "0001-01-01").getTime();
  return ad - bd;
}

function renderChips() {
  const periodWrap = document.getElementById("periodFilters");
  const themeWrap = document.getElementById("themeFilters");
  periodWrap.innerHTML = "";
  themeWrap.innerHTML = "";

  [...state.periods].sort().forEach(p => {
    const el = document.createElement("div");
    el.className = "chip" + (state.activePeriods.has(p) ? " active" : "");
    el.textContent = p;
    el.onclick = () => { 
      state.activePeriods.has(p) ? state.activePeriods.delete(p) : state.activePeriods.add(p);
      render();
    };
    periodWrap.appendChild(el);
  });

  [...state.themes].sort().forEach(t => {
    const el = document.createElement("div");
    el.className = "chip" + (state.activeThemes.has(t) ? " active" : "");
    el.textContent = t;
    el.onclick = () => { 
      state.activeThemes.has(t) ? state.activeThemes.delete(t) : state.activeThemes.add(t);
      render();
    };
    themeWrap.appendChild(el);
  });
}

function openDialog(ev) {
  const dialog = document.getElementById("eventDialog");
  const body = document.getElementById("dialogBody");
  const title = ev.title_en || ev.title_id;
  const sum = ev.summary_en || ev.summary_id || "";
  const locs = (ev.locations || []).map(l => l.name).join(", ");
  const cites = (ev.citations || []).map(c => {
    const t = c.title || c.url || "source";
    const u = c.url ? ` — <a href="${c.url}" target="_blank" rel="noopener">${c.url}</a>` : "";
    return `<li>${t}${u}</li>`;
  }).join("");

  body.innerHTML = `
    <h3>${title}</h3>
    <p><strong>Date:</strong> ${fmtDate(ev)}</p>
    ${locs ? `<p><strong>Location:</strong> ${locs}</p>` : ""}
    <p>${sum}</p>
    <h4>Citations</h4>
    <ul>${cites || "<li>(add citations)</li>"}</ul>
    ${ev.media && ev.media.length ? `<h4>Media</h4>` : ""}
    ${(ev.media || []).map(m => `<figure><img src="${m.url}" alt=""><figcaption>${m.caption||""}</figcaption></figure>`).join("")}
  `;
  dialog.showModal();
}

function render() {
  const container = document.getElementById("timeline");
  container.innerHTML = "";
  const items = state.raw.filter(passesFilters).sort(sortByDate);

  // Group by year
  let currentYear = null;
  for (const ev of items) {
    const d = new Date(ev.date || ev.start_date || "0001-01-01");
    const year = d.getFullYear();
    if (year !== currentYear) {
      currentYear = year;
      const sep = document.createElement("div");
      sep.className = "year-sep";
      sep.textContent = isNaN(year) || year <= 1 ? "Unknown / Prehistory" : String(year);
      container.appendChild(sep);
    }
    const card = document.createElement("article");
    card.className = "event";
    card.innerHTML = `
      <div class="event-title">${ev.title_en || ev.title_id}</div>
      <div class="event-meta">${fmtDate(ev)} • ${(ev.locations && ev.locations[0] && ev.locations[0].name) || ""}</div>
      <div class="event-summary">${ev.summary_en || ev.summary_id || ""}</div>
      <div class="badges">
        ${(ev.periods||[]).map(p => `<span class="badge">${p}</span>`).join("")}
        ${(ev.themes||[]).map(t => `<span class="badge">${t}</span>`).join("")}
      </div>
    `;
    card.onclick = () => openDialog(ev);
    container.appendChild(card);
  }
}

async function boot() {
  const res = await fetch("content/events.json");
  const data = await res.json();
  state.raw = data.events || data; // allow array or {events:[]}
  // Collect facets
  state.raw.forEach(ev => {
    (ev.periods || []).forEach(p => state.periods.add(p));
    (ev.themes || []).forEach(t => state.themes.add(t));
  });
  renderChips();
  render();

  // search
  const input = document.getElementById("searchInput");
  input.addEventListener("input", () => { state.query = input.value.toLowerCase().trim(); render(); });

  document.getElementById("clearBtn").onclick = () => {
    state.activePeriods.clear();
    state.activeThemes.clear();
    state.query = "";
    document.getElementById("searchInput").value = "";
    renderChips();
    render();
  };

  document.getElementById("dialogClose").onclick = () => document.getElementById("eventDialog").close();
}

boot().catch(err => {
  const container = document.getElementById("timeline");
  container.innerHTML = "<p>Failed to load events. Make sure <code>content/events.json</code> exists.</p>";
  console.error(err);
});
