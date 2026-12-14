import { db, find, person, office, today, save } from "./data.js";
import {
  icon,
  esc,
  btn,
  show,
  modal,
  dialog,
  fmt,
  notify,
  commit,
} from "./ui.js";
import * as scanner from "./scanner.js";
import * as records from "./records.js";

const header = document.querySelector("header");
const brand =
  '<a class="brand" href="#identify"><img src="assets/icons/mark.svg" alt="">BakaID</a>';
const avatar = '<span class="avatar">MS</span>';
const email = () =>
  sessionStorage.getItem("email") || "miguel.santos@example.org";
const signedOut = () => sessionStorage.getItem("out");
function shell(active) {
  header.innerHTML = `<div class="wrap between">${brand}<nav>${[
    ["identify", "scan-line", "Identify"],
    ["records", "folder-open", "Records"],
    ["account", "user-round", "Account"],
  ]
    .map(
      ([href, s, label]) =>
        `<a href="#${href}" class="${href === active ? "active" : ""}">${icon(s)}${label}</a>`,
    )
    .join(
      "",
    )}</nav><a class="user" href="#account" aria-label="Personnel account">${avatar}<span>${person}<small>Veterinary Technician</small></span>${icon("chevron-down")}</a></div>`;
}
function home() {
  const date = new Date(),
    hour = date.getHours();
  show(`<div class="between intro"><div><h1>Good ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, Miguel</h1><p>PVO · Davao del Norte</p></div><span class="date">${icon("calendar-days")}${date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span></div>
<section class="hero">
<div class="visual"><div class="guide"><i></i><i></i><i></i><i></i><b></b></div></div>
<div class="copy"><div class="eyebrow">${icon("fingerprint")} Biometric identification</div><h2>Identify cattle</h2><p>Scan the muzzle to verify an animal’s identity and retrieve its veterinary records.</p>
<div class="actions">${btn("scan", "Scan Muzzle", "scan-line", "white")}${btn("upload", "Upload Image", "upload", "outline")}</div></div></section>
<div class="between sectionhead"><h2>Recent activity</h2><a href="#records">View records ${icon("arrow-right")}</a></div>
<div class="panel activity">${db.activity
    .slice(0, 4)
    .map((a, i) => {
      const c = find(a.id),
        d = new Date(a.time);
      return `<button data-action="activity-${i}" class="row"><span class="animal"><img src="${c?.photo || "assets/images/unsuitable.jpg"}" alt=""><span>${c?.id || "No detection"}<small>${c ? esc(c.breed) + " · " + esc(c.sex) : "Muzzle outside frame"}</small></span></span><span class="location">${icon("map-pin")}${c ? esc(c.town) : "Unavailable"}</span><span class="badge ${a.status === "Verified" ? "" : "amber"}">${icon(a.status === "Verified" ? "circle-check" : "circle-alert")}${a.status}</span><span class="time">${today(d) === today() ? "Today, " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : fmt(d)}</span>${icon("chevron-right")}</button>`;
    })
    .join(
      "",
    )}</div><footer>Research prototype · Simulated identification</footer>`);
}
function login() {
  header.innerHTML = "";
  show(
    `<form id="login" class="panel narrow stack">${brand}<h1>Personnel sign-in</h1><p>BakaID research prototype for PVO-DavNor. Use fictional credentials only.</p><label>Personnel email<input type="email" name="email" autocomplete="off" required></label><label>Password<div class="password"><input type="password" required autocomplete="off">${btn("password", "Show", "", "plain")}</div></label><button class="primary">Sign in</button>${btn("demo", "Demo access", "", "secondary")}<small>Simulated authentication · No government affiliation</small></form>`,
  );
}
function account() {
  show(
    `<section class="panel narrow stack">${avatar}<h1>${person}</h1><p>Veterinary Technician</p><hr><strong>Assigned office</strong>${office}<strong>Personnel email</strong>${esc(email())}<strong>Session</strong>Research demo · Simulated access${btn("logout", "Sign out", "log-out", "secondary")}</section>`,
  );
}
function route() {
  dialog.close();
  dialog.replaceChildren();
  scanner.stop();
  const [page, id] = location.hash.slice(1).split("/");
  document.body.className = "";
  if (signedOut() || page === "login") return login();
  const scanning = ["capture", "preview", "process", "result"].includes(page);
  shell(
    ["records", "register", "profile", "update"].includes(page)
      ? "records"
      : page === "account"
        ? "account"
        : "identify",
  );
  if (scanning) return scanner.render(page);
  if (page === "account") return account();
  if (records.render(page, id)) return;
  home();
}
function enter(value) {
  sessionStorage.removeItem("out");
  sessionStorage.setItem("email", value);
  location.hash = "identify";
  route();
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-action]");
  if (!button) return;
  const a = button.dataset.action;
  if (a === "close") return dialog.close();
  if (a === "password") {
    const input = button.previousElementSibling;
    input.type = input.type === "password" ? "text" : "password";
    button.textContent = input.type === "password" ? "Show" : "Hide";
    return;
  }
  if (a === "demo") return enter("miguel.santos@example.org");
  if (a === "logout")
    return modal(
      "Sign out?",
      `<p>Local demo records will stay on this browser.</p>${btn("exit", "Sign out")}`,
    );
  if (a === "exit") {
    sessionStorage.removeItem("email");
    sessionStorage.setItem("out", "1");
    scanner.reset();
    location.hash = "login";
    return route();
  }
  if (a.startsWith("activity-")) {
    const entry = db.activity[+a.split("-")[1]];
    if (entry.status === "Verified") {
      location.hash = "profile/" + entry.id;
      return;
    }
    return modal(
      entry.status,
      `<p>${entry.id ? entry.id + " was not verified." : "No muzzle could be isolated."} Start a new scan to verify identity.</p>${btn("scan", "Scan Muzzle", "scan-line")}`,
    );
  }
  scanner.action(a);
  records.action(a);
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "login") return enter(e.target.elements.email.value);
  records.submit(e.target);
});
window.addEventListener("hashchange", route);
window.addEventListener("pagehide", scanner.stop);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) route();
});
commit(() => save(() => {}));
route();
