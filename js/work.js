let workers = JSON.parse(localStorage.getItem("workers")) || [];
let workEntries = JSON.parse(localStorage.getItem("workEntries")) || [];

let workForm = document.getElementById("workForm");
let workerSelect = document.getElementById("workerSelect");
let workType = document.getElementById("workType");
let quantity = document.getElementById("quantity");
let rate = document.getElementById("rate");
workType.addEventListener("change", function () {
  let selectedOption = workType.options[workType.selectedIndex];
  let selectedRate = selectedOption.getAttribute("data-rate");

  rate.value = selectedRate || "";
});
let workDate = document.getElementById("workDate");
let workList = document.getElementById("workList");
let workerSummary = document.getElementById("workerSummary");
let searchWorker = document.getElementById("searchWorker");

function saveWorkEntries() {
  localStorage.setItem("workEntries", JSON.stringify(workEntries));
}

function loadWorkersInSelect() {
  workerSelect.innerHTML = `<option value="">Select Worker</option>`;

  workers.forEach(function (worker) {
    let option = document.createElement("option");
    option.value = worker.id;
    option.textContent = worker.name + " - " + worker.role;
    workerSelect.appendChild(option);
  });
}

function showWorkerSummary() {
  workerSummary.innerHTML = "";

  if (workEntries.length === 0) {
    workerSummary.innerHTML = "<p>No worker account summary yet.</p>";
    return;
  }

  let payments = JSON.parse(localStorage.getItem("payments")) || [];

  workers.forEach(function (worker) {
    let searchValue = searchWorker.value.toLowerCase();

    if (
      !worker.name.toLowerCase().includes(searchValue)
    ) {
      return;
    }
    let workerWorks = workEntries.filter(function (entry) {
      return entry.workerId === worker.id;
    });

    if (workerWorks.length === 0) {
      return;
    }

    let totalAmount = workerWorks.reduce(function (sum, entry) {
      return sum + entry.totalAmount;
    }, 0);

    let totalPieces = workerWorks.reduce(function (sum, entry) {
      return sum + entry.quantity;
    }, 0);

    let workerPayments = payments.filter(function (payment) {
      return payment.workerId === worker.id;
    });

    let totalPaid = workerPayments.reduce(function (sum, payment) {
      return sum + payment.amount;
    }, 0);

    let pendingBalance = totalAmount - totalPaid;

    let workDetails = workerWorks.map(function (entry) {
      return `
        <p>
          ${entry.date} - ${entry.workType} -
          ${entry.quantity} piece × ₹${entry.rate}
          = ₹${entry.totalAmount}
        </p>
      `;
    }).join("");

    let div = document.createElement("div");
    div.className = "list-item";

    div.innerHTML = `
      <div>
        <h3>${worker.name}</h3>

        <p><strong>Total Pieces:</strong> ${totalPieces}</p>
        <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
        <p><strong>Total Paid:</strong> ₹${totalPaid}</p>
        <p><strong>Pending Balance:</strong> ₹${pendingBalance}</p>

        <hr>

        ${workDetails}
      </div>
    `;

    workerSummary.appendChild(div);
  });
}

function showWorkEntries() {
  workList.innerHTML = "";

  if (workEntries.length === 0) {
    workList.innerHTML = "<p>No work entries added yet.</p>";
    return;
  }

  workEntries.forEach(function (entry, index) {
    let div = document.createElement("div");
    div.className = "list-item";

    div.innerHTML = `
      <div>
        <h3>${entry.workerName}</h3>
        <p>Work: ${entry.workType}</p>
        <p>Quantity: ${entry.quantity}</p>
        <p>Rate: ₹${entry.rate}</p>
        <p>Total: ₹${entry.totalAmount}</p>
        <p>Date: ${entry.date}</p>
      </div>

      <div>
  <button onclick="editWorkEntry(${index})" class="edit-btn">
    Edit
  </button>

  <button onclick="deleteWorkEntry(${index})" class="delete-btn">
    Delete
  </button>
</div>
    `;

    workList.appendChild(div);
  });
}

workForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let selectedWorkerId = Number(workerSelect.value);

  let selectedWorker = workers.find(function (worker) {
    return worker.id === selectedWorkerId;
  });

  if (!selectedWorker) {
    alert("Please select a worker");
    return;
  }

  let qty = Number(quantity.value);
  let rateValue = Number(rate.value);
  let total = qty * rateValue;

  let newWorkEntry = {
    id: Date.now(),
    workerId: selectedWorker.id,
    workerName: selectedWorker.name,
    workType: workType.value,
    quantity: qty,
    rate: rateValue,
    totalAmount: total,
    date: workDate.value
  };

  workEntries.push(newWorkEntry);

  saveWorkEntries();
  showWorkerSummary();
  showWorkEntries();

  workForm.reset();
});

function editWorkEntry(index) {
  let entry = workEntries[index];

  workerSelect.value = entry.workerId;
  workType.value = entry.workType;
  quantity.value = entry.quantity;
  rate.value = entry.rate;
  workDate.value = entry.date;

  workEntries.splice(index, 1);

  saveWorkEntries();

  showWorkerSummary();
  showWorkEntries();
}

function deleteWorkEntry(index) {
  workEntries.splice(index, 1);

  saveWorkEntries();
  showWorkerSummary();
  showWorkEntries();
}

loadWorkersInSelect();
showWorkerSummary();
showWorkEntries();
workDate.valueAsDate = new Date();
searchWorker.addEventListener("input", function () {
  showWorkerSummary();
});