"use strict";
const rows = JSON.parse(document.getElementById("bi-data").textContent);
const asOf = "2026-11-30";
const area = document.getElementById("bi-area");
const type = document.getElementById("bi-type");
const table = document.getElementById("bi-table");
const tableWrap = document.getElementById("bi-table-wrap");
const result = document.getElementById("bi-result");
const breakdown = document.getElementById("bi-breakdown");
const bars = document.getElementById("bi-bars");
const areas = [...new Set(rows.map(r => r.Omrade))].sort((a,b) => a.localeCompare(b,"sv"));
function renderBreakdown(overdue) {
  const groups = (area.value ? [area.value] : areas).map(name => ({
    name, count: overdue.filter(r => r.Omrade === name).length,
  })).sort((a,b) => b.count - a.count || a.name.localeCompare(b.name,"sv"));
  const max = Math.max(1,...groups.map(g => g.count));
  const fragment = document.createDocumentFragment();
  for (const {name,count} of groups) {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = name;
    const track = document.createElement("span");
    track.className = "bi-bar-track";
    track.setAttribute("aria-hidden","true");
    const fill = document.createElement("span");
    fill.style.width = (100 * count / max) + "%";
    track.append(fill);
    const value = document.createElement("strong");
    value.textContent = count;
    item.append(label,track,value);
    fragment.append(item);
  }
  bars.replaceChildren(fragment);
  breakdown.hidden = false;
}
const body = table.querySelector("tbody");
const scrollHint = document.getElementById("bi-scroll-hint");
function updateScrollHint() {
  const overflow = !tableWrap.hidden && tableWrap.scrollWidth > tableWrap.clientWidth;
  scrollHint.hidden = !overflow;
  if (overflow) {
    tableWrap.setAttribute("aria-describedby", scrollHint.id);
  } else {
    tableWrap.removeAttribute("aria-describedby");
  }
}
const resizeObserver = new ResizeObserver(updateScrollHint);
resizeObserver.observe(tableWrap);
resizeObserver.observe(table);

function render() {
  const open = rows.filter(r => !r.Avslutat && (!area.value || r.Omrade === area.value) && (!type.value || r.Typ === type.value));
  const overdue = open.filter(r => r.Malfrist < asOf).sort((a,b) => a.Malfrist.localeCompare(b.Malfrist) || a.Arende.localeCompare(b.Arende));
  document.getElementById("bi-open").textContent = open.length;
  document.getElementById("bi-late").textContent = overdue.length;
  document.getElementById("bi-rate").textContent = open.length ? Math.round(overdue.length * 100 / open.length) + "%" : "–";
  document.getElementById("bi-filter-summary").textContent = "Ditt urval: " + open.length + " öppna, " + overdue.length + " försenade.";
  result.textContent = overdue.length ? overdue.length + " försenade av " + open.length + " öppna ärenden i urvalet." : "Inga försenade öppna ärenden i det här urvalet.";
  tableWrap.hidden = overdue.length === 0;
  renderBreakdown(overdue);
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
  updateScrollHint();
}
area.addEventListener("change", render);
type.addEventListener("change", render);
document.getElementById("bi-reset").addEventListener("click", () => {
  area.value = "";
  type.value = "";
  render();
});
render();
