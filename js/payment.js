let workers = JSON.parse(localStorage.getItem("workers")) || [];
let payments = JSON.parse(localStorage.getItem("payments")) || [];

let paymentForm = document.getElementById("paymentForm");
let paymentWorker = document.getElementById("paymentWorker");
let paymentAmount = document.getElementById("paymentAmount");
let paymentMode = document.getElementById("paymentMode");
let paymentDate = document.getElementById("paymentDate");
let paymentList = document.getElementById("paymentList");

function savePayments() {
  localStorage.setItem("payments", JSON.stringify(payments));
}

function loadWorkersInPaymentSelect() {
  paymentWorker.innerHTML = `<option value="">Select Worker</option>`;

  workers.forEach(function(worker) {
    let option = document.createElement("option");
    option.value = worker.id;
    option.textContent = worker.name + " - " + worker.role;
    paymentWorker.appendChild(option);
  });
}

function showPayments() {
  paymentList.innerHTML = "";

  if (payments.length === 0) {
    paymentList.innerHTML = "<p>No payments added yet.</p>";
    return;
  }

  payments.forEach(function(payment, index) {
    let div = document.createElement("div");
    div.className = "list-item";

    div.innerHTML = `
      <div>
        <h3>${payment.workerName}</h3>
        <p>Amount Paid: ₹${payment.amount}</p>
        <p>Mode: ${payment.mode}</p>
        <p>Date: ${payment.date}</p>
      </div>

      <button onclick="deletePayment(${index})" class="delete-btn">Delete</button>
    `;

    paymentList.appendChild(div);
  });
}

paymentForm.addEventListener("submit", function(event) {
  event.preventDefault();

  let selectedWorkerId = Number(paymentWorker.value);

  let selectedWorker = workers.find(function(worker) {
    return worker.id === selectedWorkerId;
  });

  if (!selectedWorker) {
    alert("Please select a worker");
    return;
  }

  let newPayment = {
    id: Date.now(),
    workerId: selectedWorker.id,
    workerName: selectedWorker.name,
    amount: Number(paymentAmount.value),
    mode: paymentMode.value,
    date: paymentDate.value
  };

  payments.push(newPayment);

  savePayments();
  showPayments();

  paymentForm.reset();
  paymentDate.valueAsDate = new Date();
});

function deletePayment(index) {
  payments.splice(index, 1);

  savePayments();
  showPayments();
}

loadWorkersInPaymentSelect();
showPayments();

paymentDate.valueAsDate = new Date();