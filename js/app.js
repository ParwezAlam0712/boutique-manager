let workers = JSON.parse(localStorage.getItem("workers")) || [];
let workEntries = JSON.parse(localStorage.getItem("workEntries")) || [];
let payments = JSON.parse(localStorage.getItem("payments")) || [];

let totalWorkers = document.getElementById("totalWorkers");
let totalWorkAmount = document.getElementById("totalWorkAmount");
let totalPaid = document.getElementById("totalPaid");
let pendingBalance = document.getElementById("pendingBalance");
let totalPieces = document.getElementById("totalPieces");
let todayWorkAmount = document.getElementById("todayWorkAmount");
let recentActivity = document.getElementById("recentActivity");

function updateDashboard() {
  let workersCount = workers.length;

  let totalWork = workEntries.reduce(function (sum, entry) {
    return sum + entry.totalAmount;
  }, 0);

  let paidAmount = payments.reduce(function (sum, payment) {
    return sum + payment.amount;
  }, 0);

  let balance = totalWork - paidAmount;

  let pieces = workEntries.reduce(function (sum, entry) {
    return sum + entry.quantity;
  }, 0);

  let today = new Date().toISOString().split("T")[0];

  let todayTotal = workEntries.reduce(function (sum, entry) {
    if (entry.date === today) {
      return sum + entry.totalAmount;
    }

    return sum;
  }, 0);

  if (totalWorkers) totalWorkers.textContent = workersCount;
  if (totalWorkAmount) totalWorkAmount.textContent = "₹" + totalWork;
  if (totalPaid) totalPaid.textContent = "₹" + paidAmount;
  if (pendingBalance) pendingBalance.textContent = "₹" + balance;
  if (totalPieces)
    totalPieces.textContent = pieces;
  if (todayWorkAmount)
    todayWorkAmount.textContent = "₹" + todayTotal;
  if (recentActivity) {
    recentActivity.innerHTML = "";

    let recentWorks = workEntries.slice(-5).reverse();

    if (recentWorks.length === 0) {
      recentActivity.innerHTML = "<p>No recent activity yet.</p>";
    } else {
      recentWorks.forEach(function (entry) {
        let div = document.createElement("div");
        div.className = "list-item";

        div.innerHTML = `
        <div>
          <h3>${entry.workerName}</h3>
          <p>${entry.workType} - ${entry.quantity} piece</p>
          <p>Total: ₹${entry.totalAmount}</p>
          <p>Date: ${entry.date}</p>
        </div>
      `;

        recentActivity.appendChild(div);
      });
    }
  }
}

updateDashboard();