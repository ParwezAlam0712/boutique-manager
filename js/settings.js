function exportData() {

  let backupData = {

    workers:
      JSON.parse(localStorage.getItem("workers")) || [],

    workEntries:
      JSON.parse(localStorage.getItem("workEntries")) || [],

    payments:
      JSON.parse(localStorage.getItem("payments")) || []
  };

  let dataString =
    JSON.stringify(backupData, null, 2);

  let blob = new Blob(
    [dataString],
    { type: "application/json" }
  );

  let link = document.createElement("a");

  link.href =
    URL.createObjectURL(blob);

  link.download =
    "boutique-manager-backup.json";

  link.click();
}

function importData() {

  let fileInput =
    document.getElementById("importFile");

  let file = fileInput.files[0];

  if (!file) {

    alert("Please select a backup file first.");

    return;
  }

  let reader = new FileReader();

  reader.onload = function(event) {

    let importedData =
      JSON.parse(event.target.result);

    localStorage.setItem(
      "workers",
      JSON.stringify(importedData.workers || [])
    );

    localStorage.setItem(
      "workEntries",
      JSON.stringify(importedData.workEntries || [])
    );

    localStorage.setItem(
      "payments",
      JSON.stringify(importedData.payments || [])
    );

    alert("Data imported successfully!");

    window.location.href = "index.html";
  };

  reader.readAsText(file);
}