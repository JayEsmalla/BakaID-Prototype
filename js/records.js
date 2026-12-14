import { db, find, study, save, today, person, types } from "./data.js";
import { canEdit } from "./scanner.js";
import {
  main,
  show,
  btn,
  back,
  modal,
  dialog,
  icon,
  esc,
  notify,
  commit,
  jpeg,
  fmt,
  symbols,
} from "./ui.js";
const badge = (c) =>
  `<span class="badge ${c.enrolled ? "" : "amber"}">${c.enrolled ? "Biometrically enrolled" : "Pending biometric enrollment"}</span>`;
const options = (values) => values.map((v) => `<option>${v}</option>`).join("");
let query = "",
  filter = "all",
  pending;
function directory() {
  show(`<div class="between"><h1>Cattle records</h1><a href="#register" class="primary">${icon("plus")}Register cattle</a></div>
<div class="filters"><input type="search" aria-label="Search cattle" placeholder="Study ID, owner code or location" value="${esc(query)}"><select aria-label="Enrollment status"><option value="all">All enrollment statuses</option><option value="yes">Biometrically enrolled</option><option value="no">Pending enrollment</option></select></div><div class="panel" id="list"></div>`);
  const input = main.querySelector("input"),
    select = main.querySelector("select");
  select.value = filter;
  function refresh() {
    query = input.value;
    filter = select.value;
    main.querySelector("#list").innerHTML =
      db.cattle
        .filter(
          (c) =>
            [c.id, c.owner, c.town, c.barangay, c.breed]
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase()) &&
            (filter === "all" || c.enrolled === (filter === "yes")),
        )
        .map(
          (c) =>
            `<a class="row directory" href="#profile/${c.id}"><span class="animal"><img src="${c.photo}" alt=""><span>${c.id}<small>${esc(c.breed)} · ${c.sex}</small></span></span><span>${esc(c.barangay)}, ${esc(c.town)}<small>${esc(c.owner)}</small></span>${badge(c)}${icon("chevron-right")}</a>`,
        )
        .join("") ||
      '<p class="empty">No cattle found. Try another location or enrollment status.</p>';
    symbols();
  }
  input.oninput = select.onchange = refresh;
  refresh();
}
const facts = (pairs) =>
  "<dl>" +
  pairs
    .map(([label, value]) => `<dt>${label}</dt><dd>${esc(value)}</dd>`)
    .join("") +
  "</dl>";
function profile(c) {
  show(`${back("records", "Cattle records")}<div class="between"><h1>${c.id}</h1>${badge(c)}</div>
<div class="columns ${canEdit(c.id) ? "verified" : ""}"><div class="stack"><section class="panel pad"><h2>Animal signalment</h2><div class="pair">${[c.photo, ...c.muzzles].map((src, i) => `<figure><img src="${src}" alt="">${i ? "Reference muzzle" : "Cattle photograph"}</figure>`).join("")}</div>
${facts([
  ["Breed", c.breed],
  ["Sex", c.sex],
  ["Age", c.age + " years"],
  ["Ear tag", c.tag || "Unavailable"],
  ["Markings", c.marks],
])}</section>
<section class="panel pad"><h2>Owner information</h2>${facts([
    ["Owner code", c.owner],
    ["Barangay", c.barangay],
    ["Municipality", c.town],
  ])}</section></div>
<section class="panel pad medical"><h2>Medical history</h2>
${canEdit(c.id) ? `<p class="notice">Identity verified by inspector</p><a class="primary" href="#update/${c.id}">${icon("plus")}Add intervention</a>` : c.enrolled ? "<p>Read-only. Verify identity through a scan to add an intervention.</p>" + btn("scan", "Scan Muzzle", "scan-line", "secondary") : "<p>Read-only pending biometric enrollment.</p>"}
${c.history.length ? c.history.map((h) => `<article><small>${fmt(h.date + "T12:00:00")}</small><h3>${h.type}</h3>${esc(h.details)}<p>${esc(h.notes)}</p><small>${icon("user-round")}${esc(h.staff)}</small></article>`).join("") : '<div class="empty">Medical history unavailable.</div>'}</section></div>`);
}
const field = (name, label, attr = "") =>
  `<label>${label}<input name="${name}" maxlength="100" ${attr} ${name === "tag" ? "" : "required"}></label>`;
function registration() {
  show(`${back("records", "Cattle records")}<form id="register" class="panel review stack"><h1>Register cattle</h1><p>New records remain pending biometric enrollment.</p><h2>Animal signalment</h2>
<div class="pair">${field("breed", "Breed")}<label>Sex<select name="sex">${options(["Female", "Male"])}</select></label>
${field("age", "Age in years", 'type="number" min="0" max="50" step="0.1"')}${field("tag", "Ear tag (optional)")}</div>
${field("marks", "Identifying markings")}
<h2>Owner information</h2>${field("owner", "Owner code")}<div class="pair">${field("barangay", "Barangay")}${field("town", "Municipality or city")}</div>
<h2>Reference photos</h2>${field("photo", "Cattle photograph", 'type="file" accept="image/*"')}${field("muzzles", "Muzzle photographs (1–3)", 'type="file" multiple accept="image/*"')}
<label class="check"><input type="checkbox" required>I verified the animal and owner information.</label>
<button class="primary">Register cattle</button></form>`);
}
function update(c) {
  show(`${back("profile/" + c.id, c.id)}<form id="update" data-id="${c.id}" class="panel review stack"><h1>Add intervention</h1><p>${c.id} · ${esc(c.breed)}</p>
<label>Intervention type<select required name="type"><option value="">Select intervention</option>${options(types)}</select></label>
${field("date", "Date", 'type="date" max="' + today() + '" value="' + today() + '"')}
${field("details", "Medication, treatment or intervention details")}
${field("staff", "Responsible personnel", 'value="' + person + '"')}
<label>Remarks and observations (optional)<textarea maxlength="500" name="notes"></textarea></label>
<button class="primary">Review entry</button></form>`);
}
export function render(page, id) {
  pending = null;
  const c = find(id);
  if (page === "records") directory();
  else if (page === "profile" && c) profile(c);
  else if (page === "register") registration();
  else if (page === "update" && c && canEdit(id)) update(c);
  else if (page === "update" || page === "profile")
    location.replace("#records");
  else return false;
  return true;
}
export async function submit(form) {
  const data = new FormData(form),
    values = Object.fromEntries(data);
  for (const [key, value] of data) {
    if (typeof value === "string") {
      values[key] = value.trim();
      if (!values[key] && form.elements.namedItem(key).required) {
        notify("Enter a value for each required field.");
        return;
      }
    }
  }
  if (form.id === "update" && canEdit(form.dataset.id)) {
    pending = { id: form.dataset.id, entry: values };
    modal(
      "Save intervention?",
      facts([
        ["Study ID", pending.id],
        ["Type", values.type],
        ["Date", values.date],
        ["Details", values.details],
        ["Personnel", values.staff],
        ["Remarks", values.notes || "—"],
      ]) + btn("save", "Confirm and save"),
    );
  } else if (form.id === "register") {
    const files = data.getAll("muzzles");
    if (files.length > 3)
      return notify("Select up to three muzzle photographs.");
    const button = form.querySelector("button");
    button.disabled = true;
    button.textContent = "Preparing photos…";
    try {
      const photo = await jpeg(values.photo, 640),
        muzzles = await Promise.all(files.map((f) => jpeg(f, 540)));
      if (!form.isConnected) return;
      pending = {
        ...values,
        id: study(db.cattle.length + 1),
        photo,
        muzzles,
        enrolled: false,
        history: [],
      };
      modal(
        "Confirm registration",
        facts([
          ["Study ID", pending.id],
          ["Breed", values.breed],
          ["Owner code", values.owner],
          ["Location", values.town],
        ]) +
          "<p>Pending biometric enrollment</p>" +
          btn("save", "Confirm registration"),
      );
    } catch {
      notify("Invalid photograph. Try a JPEG or PNG.");
    } finally {
      button.disabled = false;
      button.textContent = "Register cattle";
    }
  }
}
export function action(a) {
  if (a !== "save" || !pending) return;
  const { id, entry } = pending;
  if (entry && !canEdit(id)) return;
  if (
    !commit(() =>
      save((data) => {
        if (entry) {
          const history = data.cattle.find((c) => c.id === id).history;
          history.unshift(entry);
          history.sort((a, b) => b.date.localeCompare(a.date));
        } else data.cattle.unshift(pending);
      }),
    )
  )
    return;
  pending = null;
  dialog.close();
  query = "";
  filter = "all";
  location.replace("#profile/" + id);
  notify(
    entry ? "Intervention saved" : "Cattle registered · Enrollment pending",
  );
}
