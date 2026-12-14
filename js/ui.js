export const main = document.querySelector("main"),
  dialog = document.querySelector("dialog");
export const icon = (name) => '<i data-lucide="' + name + '"></i>';
export const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const btn = (action, label, symbol = "", style = "primary") =>
  `<button type="button" data-action="${action}" class="${style}">${symbol ? icon(symbol) : ""}${label}</button>`;
export const back = (route, label) =>
  `<a class="back" href="#${route}">${icon("arrow-left")}${label}</a>`;
export const symbols = () => lucide.createIcons({ icons: lucide.icons });
export function show(html) {
  main.innerHTML = html;
  symbols();
  window.scrollTo(0, 0);
}
export function modal(title, body) {
  dialog.innerHTML =
    `<div class="between"><h2>${title}</h2>${btn("close", '<span class="sr">Close</span>', "x", "plain")}</div>` +
    body;
  symbols();
  dialog.showModal();
}
let timer;
export function notify(message) {
  const box = document.querySelector("#toast");
  box.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => (box.textContent = ""), 3400);
}
export function commit(fn) {
  try {
    fn();
    return true;
  } catch (e) {
    console.error(e);
    dialog.close();
    notify("Unable to save. Check available browser storage.");
    return false;
  }
}
export const fmt = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export async function jpeg(file, max = 900) {
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas"),
    scale = Math.min(1, max / Math.max(img.width, img.height));
  canvas.width = Math.max(1, img.width * scale);
  canvas.height = Math.max(1, img.height * scale);
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}
