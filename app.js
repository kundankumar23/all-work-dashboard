
// ==========================================
// ALL WORK DASHBOARD
// Dynamic data, filters, themes and navigation
// ==========================================

const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done"
};

const PRIORITY_ORDER = {
  urgent: 0,
  high: 1,
  normal: 2,
  low: 3
};

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

let originalItems = [];
let people = [];
let clients = [];
let today = "";
let currentItems = [];
let selectedClient = "";

// DOM HELPER
const $ = (id) => document.getElementById(id);


// ==========================================
// HELPER FUNCTIONS
// ==========================================

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function formatDue(date) {
  if (!date) return "No deadline";

  const [, month, day] = date.split("-").map(Number);

  return `${MONTHS[month - 1]} ${day}`;
}

function getPerson(initials) {
  return people.find(person => person.initials === initials);
}

function getOwnerNames(owners = []) {
  return owners.map(initials => {
    return getPerson(initials)?.name || initials;
  });
}

function isOverdue(item) {
  return item.status !== "done" && item.due < today;
}

function getAttentionScore(item) {
  let score = PRIORITY_ORDER[item.priority] ?? 3;

  if (isOverdue(item)) score -= 10;
  if (item.status === "blocked") score -= 8;

  return score;
}


// ==========================================
// SIDEBAR ACTIVE NAVIGATION
// ==========================================

function setActiveNav(activeLink) {
  document.querySelectorAll(".navigation .nav-link").forEach(link => {
    link.classList.remove("is-active");
    link.removeAttribute("aria-current");
  });

  if (activeLink) {
    activeLink.classList.add("is-active");
    activeLink.setAttribute("aria-current", "page");
  }
}

function activateAllWork() {
  const allWorkLink = document.querySelector(
    '.main-nav-link[data-view="all"]'
  );

  setActiveNav(allWorkLink);
}

function activateClientNav(clientName) {
  const clientLink = [...document.querySelectorAll(".client-nav-link")]
    .find(link => link.dataset.client === clientName);

  if (clientLink) {
    setActiveNav(clientLink);
  }
}


// ==========================================
// LOAD REAL DATA
// ==========================================

async function loadData() {
  try {
    const [workResponse, peopleResponse] = await Promise.all([
      fetch("./data/work-items.json"),
      fetch("./data/people-and-clients.json")
    ]);

    if (!workResponse.ok || !peopleResponse.ok) {
      throw new Error("Unable to load project data.");
    }

    const workData = await workResponse.json();
    const peopleData = await peopleResponse.json();

    today = workData.today;
    originalItems = workData.items;

    people = peopleData.people;
    clients = peopleData.clients;

    currentItems = [...originalItems];

    $("today-label").textContent = `Data date: ${formatDue(today)}`;

    initializeFilters();
    renderAll();

  } catch (error) {
    console.error("Dashboard loading error:", error);

    $("subtitle").textContent =
      "Unable to load dashboard data. Please check your data files.";

    $("rows").innerHTML = `
      <tr>
        <td colspan="6">
          Could not load the work data. Please refresh the page.
        </td>
      </tr>
    `;
  }
}


// ==========================================
// INITIALIZE FILTERS AND CLIENT NAVIGATION
// ==========================================

function initializeFilters() {
  const clientFilter = $("client-filter");
  const ownerFilter = $("owner-filter");

  clients.forEach(client => {
    const option = document.createElement("option");

    option.value = client.name;
    option.textContent = client.name;

    clientFilter.appendChild(option);
  });

  people.forEach(person => {
    const option = document.createElement("option");

    option.value = person.initials;
    option.textContent = person.name;

    ownerFilter.appendChild(option);
  });

  $("client-links").innerHTML = clients.map(client => `
    <a
      href="#work-section"
      class="nav-link client-nav-link"
      data-client="${escapeHtml(client.name)}"
    >
      <span>◦</span>
      ${escapeHtml(client.name)}
    </a>
  `).join("");
}


// ==========================================
// RENDER EVERYTHING
// ==========================================

function renderAll() {
  $("subtitle").textContent =
    `${currentItems.length} jobs across ${clients.length} clients`;

  renderStats();
  renderClientOverview();
  renderPriorityJobs();
  renderJobs();
}


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function renderStats() {
  const overdue = currentItems.filter(isOverdue).length;

  const blocked = currentItems.filter(
    item => item.status === "blocked"
  ).length;

  const dueToday = currentItems.filter(
    item => item.status !== "done" && item.due === today
  ).length;

  const completed = currentItems.filter(
    item => item.status === "done"
  ).length;

  $("overdue-count").textContent = overdue;
  $("blocked-count").textContent = blocked;
  $("today-count").textContent = dueToday;
  $("completed-count").textContent = completed;
}


// ==========================================
// CLIENT WORKLOAD
// ==========================================

function renderClientOverview() {
  const container = $("client-overview");

  const maxJobs = Math.max(
    1,
    ...clients.map(client =>
      currentItems.filter(item => item.client === client.name).length
    )
  );

  container.innerHTML = clients.map(client => {
    const jobs = currentItems.filter(
      item => item.client === client.name
    );

    const completed = jobs.filter(
      item => item.status === "done"
    ).length;

    const progress = jobs.length
      ? Math.round((completed / jobs.length) * 100)
      : 0;

    const width = (jobs.length / maxJobs) * 100;

    return `
      <article
        class="client-card ${selectedClient === client.name ? "is-selected" : ""}"
        data-client="${escapeHtml(client.name)}"
        tabindex="0"
        role="button"
        aria-label="Filter jobs for ${escapeHtml(client.name)}"
      >
        <h3>${escapeHtml(client.name)}</h3>

        <div class="client-meta">
          <strong class="client-total">${jobs.length}</strong>
          <span>${jobs.length === 1 ? "job" : "jobs"}</span>
        </div>

        <div class="client-progress">
          <div
            class="client-progress-bar"
            style="width:${width}%"
          ></div>
        </div>

        <div class="client-brand">
          ${progress}% completed · ${completed}/${jobs.length} jobs
        </div>
      </article>
    `;
  }).join("");
}


// ==========================================
// PRIORITY JOBS
// ==========================================

function renderPriorityJobs() {
  const container = $("priority-list");

  const importantJobs = [...currentItems]
    .filter(item =>
      item.status !== "done" &&
      (
        isOverdue(item) ||
        item.status === "blocked" ||
        item.priority === "urgent" ||
        item.priority === "high"
      )
    )
    .sort((a, b) => {
      const scoreDifference =
        getAttentionScore(a) - getAttentionScore(b);

      if (scoreDifference !== 0) return scoreDifference;

      return a.due.localeCompare(b.due);
    })
    .slice(0, 5);

  if (importantJobs.length === 0) {
    container.innerHTML = `
      <div class="priority-item">
        <div class="priority-item-main">
          <h3>Nothing needs immediate attention</h3>
          <p>
            There are no overdue, blocked or high-priority unfinished jobs.
          </p>
        </div>

        <span class="status done">All clear</span>
      </div>
    `;

    return;
  }

  container.innerHTML = importantJobs.map(item => {
    const overdue = isOverdue(item);
    const owners = getOwnerNames(item.owners).join(", ");

    return `
      <article
        class="priority-item ${overdue ? "is-overdue" : ""}"
        data-job-id="${escapeHtml(item.id)}"
      >
        <div class="priority-item-main">
          <h3>${escapeHtml(item.title)}</h3>

          <p>
            ${escapeHtml(item.client)} ·
            ${escapeHtml(item.id)} ·
            ${escapeHtml(owners)}
          </p>
        </div>

        <div class="priority-item-meta">
          <span class="status ${escapeHtml(item.status)}">
            ${STATUS_LABELS[item.status]}
          </span>

          <span class="priority ${escapeHtml(item.priority)}">
            ${escapeHtml(item.priority)}
          </span>

          <span class="due ${overdue ? "is-overdue" : ""}">
            ${overdue ? "Overdue · " : ""}${formatDue(item.due)}
          </span>
        </div>
      </article>
    `;
  }).join("");
}


// ==========================================
// FILTER AND SORT JOBS
// ==========================================

function getFilteredItems() {
  const search = $("search-input").value
    .trim()
    .toLowerCase();

  const client = $("client-filter").value;
  const status = $("status-filter").value;
  const priority = $("priority-filter").value;
  const owner = $("owner-filter").value;

  return [...currentItems]
    .filter(item => {
      const matchesSearch =
        !search ||
        [
          item.id,
          item.title,
          item.client,
          item.brand,
          item.type,
          ...getOwnerNames(item.owners)
        ].some(value =>
          String(value).toLowerCase().includes(search)
        );

      const matchesClient =
        !client || item.client === client;

      const matchesStatus =
        !status || item.status === status;

      const matchesPriority =
        !priority || item.priority === priority;

      const matchesOwner =
        !owner || item.owners.includes(owner);

      return (
        matchesSearch &&
        matchesClient &&
        matchesStatus &&
        matchesPriority &&
        matchesOwner
      );
    })
    .sort((a, b) => {
      const scoreDifference =
        getAttentionScore(a) - getAttentionScore(b);

      if (scoreDifference !== 0) return scoreDifference;

      return a.due.localeCompare(b.due);
    });
}


// ==========================================
// RENDER JOB TABLE
// ==========================================

function renderJobs() {
  const items = getFilteredItems();

  $("results-count").textContent =
    `Showing ${items.length} of ${currentItems.length} jobs`;

  $("rows").innerHTML = items.map(item => {
    const overdue = isOverdue(item);

    const ownerAvatars = item.owners.map(initials => {
      const person = getPerson(initials);
      const name = person?.name || initials;

      return `
        <span
          class="owner-avatar"
          title="${escapeHtml(name)}"
          aria-label="${escapeHtml(name)}"
        >
          ${escapeHtml(initials)}
        </span>
      `;
    }).join("");

    return `
      <tr
        class="${item.status === "done" ? "is-done" : ""}"
        data-job-id="${escapeHtml(item.id)}"
      >
        <td class="title">
          <div>${escapeHtml(item.title)}</div>
          <small class="id">${escapeHtml(item.id)}</small>
        </td>

        <td class="client">
          <strong>${escapeHtml(item.client)}</strong>
          <br>
          <small>${escapeHtml(item.brand)}</small>
        </td>

        <td>
          <span class="status ${escapeHtml(item.status)}">
            ${STATUS_LABELS[item.status]}
          </span>
        </td>

        <td>
          <span class="priority ${escapeHtml(item.priority)}">
            ${escapeHtml(item.priority)}
          </span>
        </td>

        <td>
          <div class="owner-list">
            ${ownerAvatars}
          </div>
        </td>

        <td class="due ${overdue ? "is-overdue" : ""}">
          ${overdue ? "⚠ " : ""}${formatDue(item.due)}
        </td>
      </tr>
    `;
  }).join("");

  const hasResults = items.length > 0;

  $("table-container").hidden = !hasResults;
  $("empty-state").hidden = hasResults;
}


// ==========================================
// CLEAR FILTERS
// ==========================================

function clearFilters() {
  $("search-input").value = "";
  $("client-filter").value = "";
  $("status-filter").value = "";
  $("priority-filter").value = "";
  $("owner-filter").value = "";

  selectedClient = "";

  // Reset sidebar highlight to All work
  activateAllWork();

  renderClientOverview();
  renderJobs();
}


// ==========================================
// DEMO MODES
// ==========================================

function setDemoMode(mode) {
  selectedClient = "";

  if (mode === "empty") {
    currentItems = [];

  } else if (mode === "overloaded") {
    currentItems = Array.from(
      { length: 5 },
      (_, copyIndex) =>
        originalItems.map(item => ({
          ...item,
          id: `${item.id}-COPY-${copyIndex + 1}`,
          owners: [...item.owners]
        }))
    ).flat();

  } else {
    currentItems = [...originalItems];
  }

  clearFilters();
  renderAll();
}


// ==========================================
// LIGHT / DARK THEME
// ==========================================

function initializeTheme() {
  const savedTheme = localStorage.getItem("all-work-theme");

  const prefersDark = window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const theme = savedTheme || (prefersDark ? "dark" : "light");

  applyTheme(theme);
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  document.body.classList.toggle("dark", theme === "dark");

  $("theme-toggle").innerHTML =
    theme === "dark"
      ? "☀ <span>Light</span>"
      : "☾ <span>Dark</span>";

  $("theme-toggle").setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
  );

  localStorage.setItem("all-work-theme", theme);
}


// ==========================================
// EVENT LISTENERS
// ==========================================

function setupEvents() {

  // ----------------------------------------
  // MAIN SIDEBAR NAVIGATION
  // ----------------------------------------

  document.querySelectorAll(".main-nav-link").forEach(link => {
    link.addEventListener("click", () => {
      const view = link.dataset.view;

      // Move active highlight
      setActiveNav(link);

      if (view === "all") {
        selectedClient = "";
        $("client-filter").value = "";

        renderClientOverview();
        renderJobs();

        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });

      } else if (view === "priority") {
        $("priority-section").scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      } else if (view === "jobs") {
        $("work-section").scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }

      // Close mobile sidebar after selection
      document.body.classList.remove("menu-open");
    });
  });


  // ----------------------------------------
  // SEARCH
  // ----------------------------------------

  $("search-input").addEventListener("input", renderJobs);


  // ----------------------------------------
  // FILTERS
  // ----------------------------------------

  [
    "client-filter",
    "status-filter",
    "priority-filter",
    "owner-filter"
  ].forEach(id => {

    $(id).addEventListener("change", () => {

      if (id === "client-filter") {
        selectedClient = $(id).value;

        if (selectedClient) {
          activateClientNav(selectedClient);
        } else {
          activateAllWork();
        }

        renderClientOverview();
      }

      renderJobs();
    });

  });


  // ----------------------------------------
  // CLEAR FILTERS
  // ----------------------------------------

  $("clear-filters").addEventListener("click", clearFilters);
  $("empty-clear").addEventListener("click", clearFilters);


  // ----------------------------------------
  // THEME
  // ----------------------------------------

  $("theme-toggle").addEventListener("click", () => {
    const currentTheme = document.body.dataset.theme;

    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });


  // ----------------------------------------
  // DEMO MODES
  // ----------------------------------------

  $("data-mode").addEventListener("change", event => {
    setDemoMode(event.target.value);
  });


  // ----------------------------------------
  // CLIENT CARDS AND SIDEBAR CLIENT LINKS
  // ----------------------------------------

  document.addEventListener("click", event => {

    const clientElement = event.target.closest("[data-client]");

    if (!clientElement) return;

    const clientName = clientElement.dataset.client;

    if (!clients.some(client => client.name === clientName)) {
      return;
    }

    selectedClient = clientName;
    $("client-filter").value = clientName;

    // Highlight selected client in sidebar
    activateClientNav(clientName);

    renderClientOverview();
    renderJobs();

    if (clientElement.classList.contains("client-nav-link")) {
      document.body.classList.remove("menu-open");
    }

    $("work-section").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });


  // ----------------------------------------
  // KEYBOARD SUPPORT FOR CLIENT CARDS
  // ----------------------------------------

  $("client-overview").addEventListener("keydown", event => {

    if (
      (event.key === "Enter" || event.key === " ") &&
      event.target.classList.contains("client-card")
    ) {
      event.preventDefault();
      event.target.click();
    }

  });


  // ----------------------------------------
  // MOBILE MENU
  // ----------------------------------------

  $("mobile-menu").addEventListener("click", () => {
    document.body.classList.toggle("menu-open");
  });


  // ----------------------------------------
  // CLOSE MOBILE MENU ON OUTSIDE CLICK
  // ----------------------------------------

  document.addEventListener("click", event => {

    if (
      document.body.classList.contains("menu-open") &&
      !event.target.closest("#sidebar") &&
      !event.target.closest("#mobile-menu")
    ) {
      document.body.classList.remove("menu-open");
    }

  });


  // ----------------------------------------
  // PRIORITY ITEM CLICK
  // ----------------------------------------

  $("priority-list").addEventListener("click", event => {

    const item = event.target.closest("[data-job-id]");

    if (!item) return;

    $("search-input").value = item.dataset.jobId;

    renderJobs();

    $("work-section").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  });

}


// ==========================================
// START APPLICATION
// ==========================================

async function main() {
  initializeTheme();
  setupEvents();
  await loadData();
}

main();
