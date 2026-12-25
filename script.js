// ===================================
// KRISHI MITRA - VERSION 2.0
// ===================================

// Load previously saved records
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let waters = JSON.parse(localStorage.getItem("waters")) || [];
let income = Number(localStorage.getItem("income")) || 0;

// Format currency
function money(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Safely display user input
function escapeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Save all records
function saveData() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  localStorage.setItem("expenses", JSON.stringify(expenses));
  localStorage.setItem("waters", JSON.stringify(waters));
  localStorage.setItem("income", income);

  updateDashboard();
}

// ===================================
// NAVIGATION
// ===================================

function showPage(page, button) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  document.getElementById(page).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  } else {
    document.querySelectorAll(".nav-btn").forEach(btn => {
      if (btn.getAttribute("onclick").includes("'" + page + "'")) {
        btn.classList.add("active");
      }
    });
  }

  const titles = {
    home: "Dashboard",
    scheduler: "Crop Scheduler",
    expenses: "Expense Tracker",
    irrigation: "Irrigation Planner",
    guide: "Crop Care Guide"
  };

  document.getElementById("pageTitle").textContent = titles[page];
}

// ===================================
// CROP SCHEDULER
// ===================================

function addTask(event) {
  event.preventDefault();

  const crop = document.getElementById("crop").value.trim();
  const task = document.getElementById("task").value.trim();
  const date = document.getElementById("taskDate").value;

  if (!crop || !task || !date) {
    alert("Please enter all task details.");
    return;
  }

  tasks.push({
    crop,
    task,
    date,
    done: false
  });

  saveData();
  renderTasks();
  event.target.reset();

  alert("Farm task added successfully!");
}

function renderTasks() {
  const list = document.getElementById("taskList");

  if (!tasks.length) {
    list.innerHTML = '<p class="empty">No tasks added yet.</p>';
    return;
  }

  list.innerHTML = tasks.map((item, index) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(item.date + "T00:00:00");

    let status = "Pending";
    let statusClass = "";

    if (item.done) {
      status = "Completed";
      statusClass = "done";
    } else if (due < today) {
      status = "Overdue";
      statusClass = "overdue";
    }

    return `
      <div class="record">
        <div>
          <strong>${escapeText(item.crop)}</strong>
          <p>${escapeText(item.task)}</p>
          <p>Due date: ${escapeText(item.date)}</p>
          <span class="status ${statusClass}">${status}</span>
        </div>

        <div class="record-actions">
          <button class="small-btn"
            onclick="completeTask(${index})">
            ${item.done ? "Undo" : "Complete"}
          </button>

          <button class="small-btn delete-btn"
            onclick="deleteTask(${index})">
            Delete
          </button>
        </div>
      </div>
    `;
  }).join("");
}

function completeTask(index) {
  tasks[index].done = !tasks[index].done;

  saveData();
  renderTasks();
  renderRecentTasks();
}

function deleteTask(index) {
  if (!confirm("Delete this task?")) return;

  tasks.splice(index, 1);

  saveData();
  renderTasks();
  renderRecentTasks();
}

// ===================================
// EXPENSE TRACKER
// ===================================

function addExpense(event) {
  event.preventDefault();

  const name = document.getElementById("expenseName").value.trim();
  const amount = Number(document.getElementById("expenseAmount").value);

  if (!name || !Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid expense.");
    return;
  }

  expenses.push({ name, amount });

  saveData();
  renderExpenses();

  event.target.reset();
  alert("Expense added successfully!");
}

function renderExpenses() {
  const list = document.getElementById("expenseList");

  if (!expenses.length) {
    list.innerHTML = '<p class="empty">No expenses recorded yet.</p>';
  } else {
    list.innerHTML = expenses.map((item, index) => `
      <div class="record">
        <div>
          <strong>${escapeText(item.name)}</strong>
          <p>${money(item.amount)}</p>
        </div>

        <button class="small-btn delete-btn"
          onclick="deleteExpense(${index})">
          Delete
        </button>
      </div>
    `).join("");
  }

  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  );

  document.getElementById("totalDisplay").textContent =
    "Total Expenses: " + money(total);

  updateProfit();
  renderExpenseChart();
}

function deleteExpense(index) {
  if (!confirm("Delete this expense?")) return;

  expenses.splice(index, 1);

  saveData();
  renderExpenses();
}

function saveIncome(event) {
  event.preventDefault();

  const value = document.getElementById("income").value;
  const amount = Number(value);

  if (value === "" || !Number.isFinite(amount) || amount < 0) {
    alert("Please enter valid income.");
    return;
  }

  income = amount;

  saveData();
  updateProfit();

  event.target.reset();
  alert("Income saved successfully!");
}

function updateProfit() {
  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  );

  const balance = income - total;

  document.getElementById("profitDisplay").textContent =
    "Farm Balance: " + money(balance);
}

// Expense chart based on entered categories
function renderExpenseChart() {
  const chart = document.getElementById("expenseChart");

  if (!expenses.length) {
    chart.innerHTML = '<p class="empty">Add expenses to view analysis.</p>';
    return;
  }

  const categories = {};

  expenses.forEach(item => {
    categories[item.name] =
      (categories[item.name] || 0) + Number(item.amount);
  });

  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  );

  chart.innerHTML = Object.entries(categories).map(([name, amount]) => {
    const percent = total > 0 ? (amount / total) * 100 : 0;

    return `
      <div class="chart-row">
        <div class="chart-info">
          <span>${escapeText(name)}</span>
          <strong>${money(amount)}</strong>
        </div>

        <div class="chart-track">
          <div class="chart-fill"
            style="width:${percent}%"></div>
        </div>
      </div>
    `;
  }).join("");
}

// ===================================
// IRRIGATION PLANNER
// ===================================

function addWater(event) {
  event.preventDefault();

  const crop = document.getElementById("waterCrop").value.trim();
  const date = document.getElementById("waterDate").value;
  const moisture = document.getElementById("moisture").value;

  if (!crop || !date || !moisture) {
    alert("Please complete all irrigation details.");
    return;
  }

  waters.push({
    crop,
    date,
    moisture
  });

  saveData();
  renderWater();

  event.target.reset();

  alert("Irrigation record saved!");
}

function renderWater() {
  const list = document.getElementById("waterList");

  if (!waters.length) {
    list.innerHTML =
      '<p class="empty">No irrigation records yet.</p>';
    return;
  }

  list.innerHTML = waters.map((item, index) => `
    <div class="record">
      <div>
        <strong>${escapeText(item.crop)}</strong>
        <p>Date: ${escapeText(item.date)}</p>
        <p>Soil observation: ${escapeText(item.moisture)}</p>
      </div>

      <button class="small-btn delete-btn"
        onclick="deleteWater(${index})">
        Delete
      </button>
    </div>
  `).join("");
}

function deleteWater(index) {
  if (!confirm("Delete this irrigation record?")) return;

  waters.splice(index, 1);

  saveData();
  renderWater();
}

// ===================================
// DASHBOARD
// ===================================

function updateDashboard() {
  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount), 0
  );

  document.getElementById("taskCount").textContent = tasks.length;

  document.getElementById("expenseTotal").textContent =
    money(total);

  document.getElementById("waterCount").textContent = waters.length;

  document.getElementById("balance").textContent =
    money(income - total);

  renderRecentTasks();
}

function renderRecentTasks() {
  const container = document.getElementById("recentTasks");

  if (!tasks.length) {
    container.innerHTML =
      '<p class="empty">No tasks added yet. Start by adding a farm task.</p>';
    return;
  }

  const sorted = [...tasks].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  container.innerHTML = sorted.slice(0, 5).map(item => `
    <div class="record">
      <div>
        <strong>${escapeText(item.crop)}</strong>
        <p>${escapeText(item.task)} · ${escapeText(item.date)}</p>
      </div>
      <span class="status ${item.done ? "done" : ""}">
        ${item.done ? "Completed" : "Pending"}
      </span>
    </div>
  `).join("");
}

// ===================================
// INITIALIZE WEBSITE
// ===================================

renderTasks();
renderExpenses();
renderWater();
updateDashboard();