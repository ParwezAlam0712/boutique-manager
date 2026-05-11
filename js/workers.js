let workers = JSON.parse(localStorage.getItem("workers")) || [];

let workerForm = document.getElementById("workerForm");
let workerName = document.getElementById("workerName");
let workerRole = document.getElementById("workerRole");
let workerPhone = document.getElementById("workerPhone");
let workerList = document.getElementById("workerList");

function saveWorkers() {
  localStorage.setItem("workers", JSON.stringify(workers));
}

function showWorkers() {
  workerList.innerHTML = "";

  if (workers.length === 0) {
    workerList.innerHTML = "<p>No workers added yet.</p>";
    return;
  }

  workers.forEach(function (worker, index) {
    let div = document.createElement("div");
    div.className = "list-item";

    div.innerHTML = `
      <div>
        <h3>${worker.name}</h3>
        <p>Role: ${worker.role}</p>
        <p>Phone: ${worker.phone}</p>
      </div>

      <div>
  <button onclick="viewWorker(${worker.id})" class="edit-btn">View</button>
  <button onclick="deleteWorker(${index})" class="delete-btn">Delete</button>
</div>
    `;

    workerList.appendChild(div);
  });
}

workerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  let newWorker = {
    id: Date.now(),
    name: workerName.value,
    role: workerRole.value,
    phone: workerPhone.value
  };

  workers.push(newWorker);

  saveWorkers();
  showWorkers();

  workerForm.reset();
});

function viewWorker(id) {
  window.location.href =
    "worker-profile.html?id=" + id;
}

function deleteWorker(index) {
  workers.splice(index, 1);

  saveWorkers();
  showWorkers();
}

showWorkers();