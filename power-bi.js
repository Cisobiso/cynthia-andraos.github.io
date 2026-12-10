"use strict";
const rows = JSON.parse(document.getElementById("bi-data").textContent);
const asOf = "2026-11-30";
const area = document.getElementById("bi-area");
const type = document.getElementById("bi-type");
const table = document.getElementById("bi-table");
const body = table.querySelector("tbody");
function render() {
  const open = rows.filter(r => !r.Avslutat && (!area.value || r.Omrade === area.value) && (!type.value || r.Typ === type.value));
  const overdue = open.filter(r => r.Malfrist < asOf).sort((a,b) => a.Malfrist.localeCompare(b.Malfrist) || a.Arende.localeCompare(b.Arende));
  document.getElementById("bi-open").textContent = open.length;
  document.getElementById("bi-late").textContent = overdue.length;
  document.getElementById("bi-rate").textContent = open.length ? Math.round(overdue.length * 100 / open.length) + "%" : "–";
  document.getElementById("bi-empty").hidden = overdue.length > 0;
  table.hidden = overdue.length === 0;
  const output = document.createDocumentFragment();
  for (const r of overdue) {
    const row = document.createElement("tr");
    const days = Math.round((Date.parse(asOf) - Date.parse(r.Malfrist)) / 86400000);
    for (const v of [r.Arende, r.Omrade, r.Typ, r.Malfrist, days]) {
      const cell = document.createElement("td");
      cell.textContent = v;
      row.append(cell);
    }
    output.append(row);
  }
  body.replaceChildren(output);
}
area.addEventListener("change", render);
type.addEventListener("change", render);
render();
