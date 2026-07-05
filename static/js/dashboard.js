// Dashboard - fetches /api/stats and renders Chart.js charts

async function loadDashboard() {
  const res = await fetch("/api/stats");
  const stats = await res.json();

  // Top stat cards
  document.getElementById("stat-total").textContent = stats.total;
  document.getElementById("stat-response").textContent = stats.response_rate + "%";
  document.getElementById("stat-interviews").textContent = stats.by_status["Interview"] || 0;
  document.getElementById("stat-offers").textContent = stats.by_status["Offer"] || 0;

  // Doughnut: applications by status
  new Chart(document.getElementById("status-chart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(stats.by_status),
      datasets: [{
        data: Object.values(stats.by_status),
        backgroundColor: ["#94a3b8", "#f59e0b", "#3b82f6", "#22c55e", "#ef4444"],
      }],
    },
    options: { plugins: { legend: { position: "bottom" } } },
  });

  // Bar: applications per week
  new Chart(document.getElementById("week-chart"), {
    type: "bar",
    data: {
      labels: Object.keys(stats.by_week),
      datasets: [{
        label: "Applications",
        data: Object.values(stats.by_week),
        backgroundColor: "#bb0000",
      }],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
    },
  });
}

loadDashboard();
