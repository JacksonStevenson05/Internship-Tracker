// Job Tracker - main page logic
// Talks to the Flask REST API with fetch(), then updates the DOM.

const API = "/api/applications";
const STATUSES = ["Applied", "Online Assessment", "Interview", "Offer", "Rejected"];

const tbody = document.querySelector("#apps-table tbody");
const countBadge = document.getElementById("count");
const emptyMsg = document.getElementById("empty-msg");
const form = document.getElementById("add-form");

// Default the date picker to today
document.getElementById("date_applied").valueAsDate = new Date();

async function loadApplications() {
  const res = await fetch(API);
  const apps = await res.json();

  countBadge.textContent = apps.length;
  emptyMsg.hidden = apps.length > 0;
  tbody.innerHTML = "";

  for (const a of apps) {
    const tr = document.createElement("tr");
    tr.className = `status-${a.status.replaceAll(" ", ".")}`;

    // Company (linked if a posting URL was given)
    const companyCell = a.link
      ? `<a href="${a.link}" target="_blank" rel="noopener">${escapeHtml(a.company)}</a>`
      : escapeHtml(a.company);

    // Status dropdown lets you update the pipeline stage inline
    const options = STATUSES.map(
      (s) => `<option ${s === a.status ? "selected" : ""}>${s}</option>`
    ).join("");

    tr.innerHTML = `
      <td>${companyCell}</td>
      <td>${escapeHtml(a.role)}</td>
      <td><select class="status-select" data-id="${a.id}">${options}</select></td>
      <td>${a.date_applied}</td>
      <td class="muted">${escapeHtml(a.notes || "")}</td>
      <td><button class="delete-btn" data-id="${a.id}" title="Delete">✕</button></td>
    `;
    tbody.appendChild(tr);
  }
}

// Add a new application
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = {
    company: document.getElementById("company").value,
    role: document.getElementById("role").value,
    status: document.getElementById("status").value,
    date_applied: document.getElementById("date_applied").value,
    link: document.getElementById("link").value || null,
    notes: document.getElementById("notes").value || null,
  };
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) {
    form.reset();
    document.getElementById("date_applied").valueAsDate = new Date();
    loadApplications();
  } else {
    alert((await res.json()).error || "Something went wrong");
  }
});

// Handle status changes + deletes with one listener (event delegation)
tbody.addEventListener("change", async (e) => {
  if (e.target.matches(".status-select")) {
    await fetch(`${API}/${e.target.dataset.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: e.target.value }),
    });
    loadApplications();
  }
});

tbody.addEventListener("click", async (e) => {
  if (e.target.matches(".delete-btn")) {
    if (!confirm("Delete this application?")) return;
    await fetch(`${API}/${e.target.dataset.id}`, { method: "DELETE" });
    loadApplications();
  }
});

// Prevent HTML injection when rendering user input
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

loadApplications();
