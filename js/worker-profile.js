let workers = JSON.parse(localStorage.getItem("workers")) || [];
let workEntries = JSON.parse(localStorage.getItem("workEntries")) || [];
let payments = JSON.parse(localStorage.getItem("payments")) || [];

let workerProfile = document.getElementById("workerProfile");
let profileWorkHistory = document.getElementById("profileWorkHistory");
let profilePaymentHistory = document.getElementById("profilePaymentHistory");

let params = new URLSearchParams(window.location.search);
let workerId = Number(params.get("id"));

let worker = workers.find(function(item) {
  return item.id === workerId;
});

if (!worker) {
  workerProfile.innerHTML = "<p>Worker not found.</p>";
} else {
  showWorkerProfile();
  showProfileWorkHistory();
  showProfilePaymentHistory();
}

function showWorkerProfile() {
  let workerWorks = workEntries.filter(function(entry) {
    return entry.workerId === worker.id;
  });

  let workerPayments = payments.filter(function(payment) {
    return payment.workerId === worker.id;
  });

  let totalWorkAmount = workerWorks.reduce(function(sum, entry) {
    return sum + entry.totalAmount;
  }, 0);

  let totalPieces = workerWorks.reduce(function(sum, entry) {
    return sum + entry.quantity;
  }, 0);

  let totalPaid = workerPayments.reduce(function(sum, payment) {
    return sum + payment.amount;
  }, 0);

  let pendingBalance = totalWorkAmount - totalPaid;

  workerProfile.innerHTML = `
    <div class="list-item">
      <div>
        <h3>${worker.name}</h3>
        <p><strong>Role:</strong> ${worker.role}</p>
        <p><strong>Phone:</strong> ${worker.phone}</p>
        <p><strong>Total Pieces:</strong> ${totalPieces}</p>
        <p><strong>Total Work Amount:</strong> ₹${totalWorkAmount}</p>
        <p><strong>Total Paid:</strong> ₹${totalPaid}</p>
        <p><strong>Pending Balance:</strong> ₹${pendingBalance}</p>
      </div>
    </div>
  `;
}

function showProfileWorkHistory() {
  let workerWorks = workEntries.filter(function(entry) {
    return entry.workerId === worker.id;
  });

  if (workerWorks.length === 0) {
    profileWorkHistory.innerHTML = "<p>No work history found.</p>";
    return;
  }

  workerWorks.forEach(function(entry) {
    let div = document.createElement("div");
    div.className = "list-item";

    div.innerHTML = `
      <div>
        <h3>${entry.workType}</h3>
        <p>Quantity: ${entry.quantity}</p>
        <p>Rate: ₹${entry.rate}</p>
        <p>Total: ₹${entry.totalAmount}</p>
        <p>Date: ${entry.date}</p>
      </div>
    `;

    profileWorkHistory.appendChild(div);
  });
}

function showProfilePaymentHistory() {
  let workerPayments = payments.filter(function(payment) {
    return payment.workerId === worker.id;
  });

  if (workerPayments.length === 0) {
    profilePaymentHistory.innerHTML = "<p>No payment history found.</p>";
    return;
  }

  workerPayments.forEach(function(payment) {
    let div = document.createElement("div");
    div.className = "list-item";

    div.innerHTML = `
      <div>
        <h3>₹${payment.amount}</h3>
        <p>Mode: ${payment.mode}</p>
        <p>Date: ${payment.date}</p>
      </div>
    `;

    profilePaymentHistory.appendChild(div);
  });
}

function downloadSalarySlip() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");

  const workerWorks = workEntries.filter(entry => entry.workerId === worker.id);
  const workerPayments = payments.filter(payment => payment.workerId === worker.id);

  const groupedByDate = {};
  workerWorks.forEach(entry => {
    if (!groupedByDate[entry.date]) {
      groupedByDate[entry.date] = [];
    }
    groupedByDate[entry.date].push(entry);
  });

  const totalPaid = workerPayments.reduce((sum, payment) => sum + payment.amount, 0);

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 15;
  const tableWidth = pageWidth - margin * 2;

  let y = 18;
  let grandTotal = 0;

  function checkPageSpace(heightNeeded) {
    if (y + heightNeeded > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }
  }

  function drawHeader() {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("BOUTIQUE MANAGER", pageWidth / 2, y, { align: "center" });

    y += 8;
    doc.setLineWidth(0.5);
    doc.line(margin, y, pageWidth - margin, y);

    y += 12;
    doc.setFontSize(16);
    doc.text("DATE WISE SALARY BILL", pageWidth / 2, y, { align: "center" });

    y += 15;
  }

  function drawWorkerBox() {
    doc.setDrawColor(20, 30, 70);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin, y, tableWidth, 28, 2, 2);

    doc.setFontSize(11);

    doc.setFont("helvetica", "bold");
    doc.text("Worker Name :", margin + 5, y + 8);
    doc.text("Role :", margin + 5, y + 17);
    doc.text("Phone :", margin + 5, y + 26);

    doc.text("Bill Date :", pageWidth / 2 + 10, y + 8);
    doc.text("Bill ID :", pageWidth / 2 + 10, y + 17);

    doc.setFont("helvetica", "normal");
    doc.text(worker.name, margin + 42, y + 8);
    doc.text(worker.role, margin + 42, y + 17);
    doc.text(worker.phone, margin + 42, y + 26);

    doc.text(new Date().toISOString().split("T")[0], pageWidth / 2 + 42, y + 8);
    doc.text("BM-" + Date.now().toString().slice(-6), pageWidth / 2 + 42, y + 17);

    y += 40;
  }

  function drawTableHeader() {
    doc.setFillColor(20, 30, 70);
    doc.rect(margin, y, tableWidth, 10, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);

    doc.text("No.", margin + 8, y + 7);
    doc.text("Work Details", margin + 40, y + 7);
    doc.text("Qty", margin + 98, y + 7);
    doc.text("Rate", margin + 122, y + 7);
    doc.text("Amount", margin + 150, y + 7);

    doc.setTextColor(0, 0, 0);
    y += 10;
  }

  drawHeader();
  drawWorkerBox();
  drawTableHeader();

  const dates = Object.keys(groupedByDate).sort();

  dates.forEach(date => {
    checkPageSpace(25);

    let dayTotal = 0;

    doc.setFont("helvetica", "bold");
    doc.setFillColor(245, 245, 245);
    doc.rect(margin, y, tableWidth, 9, "F");
    doc.rect(margin, y, tableWidth, 9);

    doc.text("Date: " + date, pageWidth / 2, y + 6, { align: "center" });
    y += 9;

    groupedByDate[date].forEach((entry, index) => {
      checkPageSpace(12);

      doc.setFont("helvetica", "normal");
      doc.rect(margin, y, tableWidth, 9);

      doc.text(String(index + 1) + ".", margin + 8, y + 6);
      doc.text(entry.workType, margin + 25, y + 6);
      doc.text(String(entry.quantity), margin + 100, y + 6);
      doc.text(String(entry.rate), margin + 123, y + 6);
      doc.text(String(entry.totalAmount), margin + 152, y + 6);

      dayTotal += Number(entry.totalAmount);
      y += 9;
    });

    doc.setFont("helvetica", "bold");
    doc.rect(margin, y, tableWidth, 9);
    doc.text("Day Total:", margin + 125, y + 6);
    doc.text("Rs. " + dayTotal, margin + 152, y + 6);

    grandTotal += dayTotal;
    y += 14;
  });

  const pendingBalance = grandTotal - totalPaid;

  checkPageSpace(40);

  doc.setLineWidth(0.6);
  doc.line(margin, y, pageWidth - margin, y);

  y += 10;

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");

  doc.text("GRAND TOTAL", margin + 100, y);
  doc.text(": Rs. " + grandTotal, margin + 145, y);

  y += 9;
  doc.text("TOTAL PAID", margin + 100, y);
  doc.text(": Rs. " + totalPaid, margin + 145, y);

  y += 9;
  doc.text("PENDING BALANCE", margin + 100, y);
  doc.text(": Rs. " + pendingBalance, margin + 145, y);

  y += 18;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Thank you for your hard work.", pageWidth / 2, y, { align: "center" });

  y += 6;
  doc.setFont("helvetica", "italic");
  doc.text("- Boutique Manager", pageWidth / 2, y, { align: "center" });

  doc.save(worker.name + "-date-wise-salary-bill.pdf");
}