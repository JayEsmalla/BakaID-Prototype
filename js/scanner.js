import { asset, find, study, save } from "./data.js";
import {
  main,
  show,
  btn,
  modal,
  dialog,
  icon,
  notify,
  commit,
  jpeg,
  symbols,
} from "./ui.js";
let stream,
  version = 0,
  shot,
  verified;
export const canEdit = (id) => !!id && verified === id;
export function stop() {
  version++;
  stream?.getTracks().forEach((track) => track.stop());
  stream = null;
}
export function reset() {
  stop();
  verified = null;
  shot = null;
}
const samples = ["Clear muzzle", "Blurred muzzle", "Muzzle out of frame"];
const sampleSrc = (i) => asset(i === 2 ? "unsuitable" : i + 1);
function preview(src, mode) {
  reset();
  dialog.close();
  shot = { src, mode, custom: mode === undefined };
  if (location.hash === "#capture") location.replace("#preview");
  else location.hash = "preview";
}
function upload() {
  const input = document.createElement("input"),
    current = version;
  input.type = "file";
  input.accept = "image/*";
  input.onchange = async () => {
    try {
      if (!input.files.length) return;
      const src = await jpeg(input.files[0], 1200);
      if (current === version) preview(src);
    } catch {
      notify("Cannot read this image. Try a JPEG or PNG.");
    }
  };
  input.click();
}
async function camera() {
  reset();
  const current = version;
  show(`<div class="stage"><h2>Position the muzzle</h2><p>Keep both nostrils visible. Maintain a safe distance.</p><div class="camera"><video autoplay muted playsinline></video><div class="guide"><i></i><i></i><i></i><i></i></div><div id="cameraState">Starting camera…</div></div>
<div class="controls">${btn("upload", "Upload", "image", "plain")}<button disabled class="shutter" data-action="snap" aria-label="Capture photo"></button>${btn("samples", "Sample photos", "images", "plain")}</div></div>`);
  try {
    const media = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
    });
    if (current !== version) {
      media.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = media;
    const video = main.querySelector("video");
    video.srcObject = stream;
    await video.play();
    if (current !== version) return;
    main.querySelector("#cameraState").remove();
    main.querySelector(".shutter").disabled = false;
  } catch {
    if (current !== version) return;
    stop();
    main.querySelector(".camera").innerHTML =
      `<div>${icon("camera-off")}<h3>Camera unavailable</h3><p>Allow camera access or select a sample photo.</p>${btn("retry", "Retry camera", "refresh-cw", "outline")}</div>`;
    main.querySelector(".shutter").remove();
    symbols();
  }
}
function snap() {
  const video = main.querySelector("video"),
    canvas = document.createElement("canvas");
  const width = Math.min(video.videoWidth, video.videoHeight * 1.5);
  canvas.width = Math.min(1200, width);
  canvas.height = canvas.width / 1.5;
  canvas
    .getContext("2d")
    .drawImage(
      video,
      (video.videoWidth - width) / 2,
      (video.videoHeight - width / 1.5) / 2,
      width,
      width / 1.5,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  preview(canvas.toDataURL("image/jpeg", 0.9));
}
function review() {
  show(`<div class="stage"><h2>Review capture</h2><p>Check the muzzle is clear and unobstructed.</p><img class="frame ${shot.mode === 1 ? "blur" : ""}" src="${shot.src}" alt="Captured image">
${shot.custom ? '<label>Simulated result<select><option value="0">Candidate found</option><option value="1">Uncertain prediction</option><option value="2">No detection</option></select></label>' : ""}
<div class="controls">${btn("scan", "Retake", "rotate-ccw", "outline")}${btn("continue", "Continue", "arrow-right", "white")}</div></div>`);
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function process() {
  const current = version,
    fail = shot.mode === 2;
  const [x, y, cw, ch] = shot.custom
    ? [0.18, 0.18, 0.64, 0.64]
    : shot.mode === 1
      ? [0.385, 0.44, 0.288, 0.192]
      : [0.365, 0.445, 0.288, 0.192];
  show(
    `<div class="stage"><div class="eyebrow">Simulated inference · Stage 1</div><h2>Locating muzzle</h2><p>YOLOv8n · Searching for the muzzle region…</p><div class="processing"><img class="${shot.mode === 1 ? "blur" : ""}" src="${shot.src}" alt="Capture">${fail ? '<b class="laser"></b>' : `<div class="box" style="left:${100 * x}%;top:${100 * y}%;width:${100 * cw}%;height:${100 * ch}%"></div>`}</div></div>`,
  );
  const img = main.querySelector(".processing img");
  await Promise.all([wait(1950), img.decode()]);
  if (current !== version) return;
  if (!fail) {
    const canvas = document.createElement("canvas");
    canvas.width = 540;
    canvas.height = 360;
    const ctx = canvas.getContext("2d"),
      w = img.naturalWidth,
      h = img.naturalHeight;
    if (shot.mode === 1) ctx.filter = "blur(5px)";
    ctx.drawImage(img, w * x, h * y, w * cw, h * ch, 0, 0, 540, 360);
    shot.crop = canvas.toDataURL();
    show(
      `<div class="stage"><div class="eyebrow">Simulated inference · Stage 2</div><h2>Analyzing muzzle pattern</h2><p>MobileNetV2 · Comparing features with enrolled identities…</p><div class="processing"><img src="${shot.crop}" alt="Isolated muzzle"><b class="laser"></b></div></div>`,
    );
    await wait(2250);
    if (current !== version) return;
  }
  shot.ready = true;
  if (fail) log("Not detected");
  location.replace("#result");
}
function log(status) {
  return commit(() =>
    save((data) => {
      data.activity.unshift({
        time: Date.now(),
        status,
        id: shot.mode === 2 ? null : study(shot.mode + 1),
      });
      data.activity.length = Math.min(data.activity.length, 30);
    }),
  );
}
function result() {
  const uncertain = shot.mode === 1,
    c = find(study(shot.mode + 1));
  if (shot.mode === 2)
    return show(
      `<div class="panel narrow stack"><img class="frame" src="${shot.src}" alt="Failed capture"><h1>Muzzle not detected</h1><p>Simulated localization failed. Classification skipped. Center the entire muzzle in good light and keep both nostrils visible.</p>${btn("scan", "Retake", "rotate-ccw")}</div>`,
    );
  show(`<section class="panel review stack">
<h1>${uncertain ? "Uncertain prediction" : "Candidate identity found"}</h1>
<div class="notice ${uncertain ? "amber" : ""}">${uncertain ? "Manual verification required. Low confidence does not establish enrollment status." : "Awaiting inspector verification. Check the animal against the reference details."}</div>
<div class="pair"><figure><img src="${shot.crop}" alt="">Captured muzzle</figure><figure><img src="${c.muzzles[0]}" alt="">Reference muzzle</figure></div>
<div class="between"><h2>${c.id}</h2><strong>${uncertain ? "56.3" : "97.8"}% <small>Simulated confidence</small></strong></div>
<div class="animal"><img src="${c.photo}" alt="Reference cattle"><div>${c.breed} · ${c.sex} · ${c.age} years<small>${c.marks}</small><small>Ear tag · ${c.tag || "Unavailable"} · ${c.barangay}, ${c.town}</small></div></div>
<div class="actions">${btn("check", uncertain ? "Verify manually" : "Confirm identity", "check")}${btn("scan", "Retake", "rotate-ccw", "secondary")}${btn("reject", "Reject", "", "plain danger")}</div></section>`);
}
export function render(page) {
  if (
    page !== "capture" &&
    (!shot ||
      (page === "result" && !shot.ready) ||
      (page === "process" && shot.mode === undefined))
  ) {
    location.replace("#identify");
    return;
  }
  document.body.className = page === "result" ? "scanning" : "scanning dark";
  document.querySelector("header").innerHTML =
    `<div class="wrap between"><strong>BakaID / Muzzle scan</strong><a href="#identify" aria-label="Close scan">${icon("x")}</a></div>`;
  if (page === "capture") camera();
  if (page === "preview") review();
  if (page === "process")
    process().catch(() => {
      if (location.hash === "#process") {
        notify("Image processing failed. Try another photo.");
        location.replace("#capture");
      }
    });
  if (page === "result") result();
}
export function action(a) {
  if (a === "scan") {
    dialog.close();
    reset();
    if (["#result", "#preview"].includes(location.hash))
      location.replace("#capture");
    else location.hash = "capture";
  }
  if (a === "retry") camera();
  if (a === "upload") upload();
  if (a === "snap") snap();
  if (a === "samples")
    modal(
      "Sample photos",
      "<p>Choose a simulated field capture.</p>" +
        samples
          .map(
            (label, i) =>
              `<button data-action="sample-${i}" class="sample"><img class="${i === 1 ? "blur" : ""}" src="${sampleSrc(i)}" alt="">${label}</button>`,
          )
          .join(""),
    );
  if (a.startsWith("sample-")) {
    const n = Number(a.slice(-1));
    preview(sampleSrc(n), n);
  }
  if (a === "continue") {
    shot.mode = Number(main.querySelector("select")?.value ?? shot.mode);
    location.replace("#process");
  }
  if (a === "check") {
    const c = find(study(shot.mode + 1));
    modal(
      "Verify " + c.id,
      `<p>Compare the animal’s markings and location with the owner’s information${c.tag ? " and ear tag " + c.tag : ""}.</p><label class="check"><input type="checkbox" id="evidence">I independently verified this animal’s identity.</label><button class="primary" disabled data-action="verified">Confirm and open record</button>`,
    );
    dialog.querySelector("input").onchange = (e) =>
      (dialog.querySelector("[data-action=verified]").disabled =
        !e.target.checked);
  }
  if (a === "verified" && dialog.querySelector("#evidence")?.checked) {
    if (!log("Verified")) return;
    verified = study(shot.mode + 1);
    shot = null;
    location.replace("#profile/" + verified);
    notify("Identity verified by inspector");
  }
  if (a === "reject") {
    if (!log(shot.mode === 1 ? "Uncertain" : "Rejected")) return;
    reset();
    location.replace("#identify");
    notify("Candidate dismissed. No medical record changed.");
  }
}
