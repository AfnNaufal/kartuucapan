// Logika surat & interaksi scrapbook. Konten teks diatur di content.js.
const $ = (selector) => document.querySelector(selector);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const DEFAULT_STICKY_COPY = "butuh pengingat kecil?";

/* ---------- Persiapan awal ---------- */
function applyThemeFromQuery() {
  const theme = new URLSearchParams(location.search).get("theme");
  if (theme) {
    document.body.setAttribute("data-theme", theme);
  }
}

function setup() {
  applyThemeFromQuery();
  document.querySelectorAll("[data-name]").forEach((el) => {
    el.textContent = CONTENT.name.toLowerCase();
  });
  document.querySelectorAll("[data-from]").forEach((el) => {
    el.textContent = CONTENT.from;
  });

  const list = $("#list");
  CONTENT.checklist.forEach((text) => {
    const item = document.createElement("li");
    item.innerHTML = '<label><input type="checkbox"><span></span></label>';
    item.querySelector("span").textContent = text;
    list.appendChild(item);
  });

  renderProgressHearts(0);
}

function renderProgressHearts(checkedCount) {
  const container = $("#progress-hearts");
  const total = CONTENT.checklist.length;
  container.textContent = "♥".repeat(checkedCount) + "♡".repeat(total - checkedCount);
  container.setAttribute("aria-label", `${checkedCount} dari ${total} selesai`);
}

/* ---------- Efek mengetik isi surat ---------- */
let typingId = 0;
let skipTyping = false;

async function typeMessage() {
  const id = ++typingId;
  const box = $("#msg");
  skipTyping = false;
  box.innerHTML = "";

  for (const text of CONTENT.message) {
    const p = document.createElement("p");
    box.appendChild(p);

    p.classList.add("typing");
    for (let i = 1; i <= text.length; i++) {
      if (id !== typingId) return;
      p.textContent = skipTyping ? text : text.slice(0, i);
      if (skipTyping) break;
      await wait(24);
    }
    p.classList.remove("typing");
  }
  box.style.minHeight = "0";
}

/* ---------- Sticky note penyemangat ---------- */
let lastBoost = -1;

function showBoost() {
  let next;
  do {
    next = Math.floor(Math.random() * CONTENT.boosts.length);
  } while (next === lastBoost && CONTENT.boosts.length > 1);
  lastBoost = next;

  const note = $(".sticky-note");
  $("#boost-text").textContent = CONTENT.boosts[next];
  note.classList.remove("flip");
  void note.offsetWidth;
  note.classList.add("flip");
}

/* ---------- Elus kucing ---------- */
let meowIndex = 0;
let purrTimer = null;

function createHeartSvg(width, height, fill = "#E6A5B5") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 18 16");
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.innerHTML = `<path d="M9 14 C4 10, 1.5 7, 3.2 4.2 C4.8 2, 7.8 3.2, 9 5.2 C10.2 3.2, 13.2 2, 14.8 4.2 C16.5 7, 14 10, 9 14 Z" fill="${fill}" stroke="#59443F" stroke-width="1.2"/>`;
  return svg;
}

function spawnTinyHearts() {
  const holder = $("#cat-hearts");
  const offsets = ["-14px", "10px"];
  offsets.forEach((hx, idx) => {
    const svg = createHeartSvg(idx === 0 ? 15 : 12, idx === 0 ? 14 : 11);
    svg.classList.add("tiny-heart");
    svg.style.setProperty("--hx", hx);
    svg.style.animationDelay = idx * 0.14 + "s";
    svg.addEventListener("animationend", () => svg.remove());
    holder.appendChild(svg);
  });
}

function spawnEnvelopeHearts() {
  const holder = $("#open-hearts");
  const specs = [
    { hx: "-28px", rot: "-14deg", delay: "0.35s", size: 16, fill: "#F8DCE3" },
    { hx: "4px", rot: "8deg", delay: "0.5s", size: 19, fill: "#E6A5B5" },
    { hx: "30px", rot: "16deg", delay: "0.65s", size: 14, fill: "#DCD2EB" }
  ];
  specs.forEach((spec) => {
    const svg = createHeartSvg(spec.size, spec.size - 1, spec.fill);
    svg.classList.add("open-heart");
    svg.style.setProperty("--hx", spec.hx);
    svg.style.setProperty("--hrot", spec.rot);
    svg.style.animationDelay = spec.delay;
    svg.addEventListener("animationend", () => svg.remove());
    holder.appendChild(svg);
  });
}

function petCat() {
  const cat = $(".cat-main");
  const bubble = $("#bubble");
  const meows = CONTENT.meows || ["meong~", "purr~", "semangat!"];

  bubble.textContent = meows[meowIndex % meows.length];
  meowIndex++;

  bubble.classList.remove("show");
  void bubble.offsetWidth;
  bubble.classList.add("show");

  cat.classList.add("purring");
  clearTimeout(purrTimer);
  purrTimer = setTimeout(() => cat.classList.remove("purring"), 1100);

  spawnTinyHearts();
}

/* ---------- Latihan napas tenang ---------- */
let breatheId = 0;

async function toggleBreathing() {
  const box = $("#breathe-box");
  const svg = $("#breathe-svg");
  const label = $("#breathe-label");

  if (!box.hidden) {
    breatheId++;
    box.hidden = true;
    svg.classList.remove("inhale", "hold", "exhale");
    return;
  }

  const id = ++breatheId;
  box.hidden = false;
  svg.classList.remove("inhale", "hold", "exhale");
  void svg.offsetWidth;

  label.textContent = "tarik napas...";
  svg.classList.add("inhale");
  await wait(3000);
  if (id !== breatheId) return;

  label.textContent = "tahan sebentar...";
  svg.classList.remove("inhale");
  svg.classList.add("hold");
  await wait(1200);
  if (id !== breatheId) return;

  label.textContent = "hembuskan pelan...";
  svg.classList.remove("hold");
  svg.classList.add("exhale");
  await wait(3000);
  if (id !== breatheId) return;

  label.textContent = "lega ♡";
  await wait(900);
  if (id !== breatheId) return;
  box.hidden = true;
  svg.classList.remove("exhale");
}

/* ---------- Checklist ---------- */
function onChecklistChange() {
  const inputs = [...document.querySelectorAll("#list input")];
  const checkedCount = inputs.filter((input) => input.checked).length;
  const done = checkedCount === inputs.length;

  renderProgressHearts(checkedCount);

  const finale = $("#finale");
  finale.hidden = !done;
  if (done) {
    $("#finale-text").textContent = CONTENT.finale;
  }
}

/* ---------- Buka amplop & baca ulang ---------- */
let isOpening = false;

function openEnvelope() {
  if (isOpening) return;
  isOpening = true;

  $("#cover").classList.add("open");
  spawnEnvelopeHearts();

  setTimeout(() => {
    $("#cover").hidden = true;
    $("#main").hidden = false;
    const page = $(".scrapbook-page");
    page.classList.remove("enter");
    void page.offsetWidth;
    page.classList.add("enter");
    window.scrollTo(0, 0);
    typeMessage();
    isOpening = false;
  }, 1800);
}

function reset() {
  typingId++;
  breatheId++;
  isOpening = false;
  clearTimeout(purrTimer);

  $("#open-hearts").innerHTML = "";
  $(".cat-main").classList.remove("purring");
  $("#bubble").classList.remove("show");
  $("#breathe-box").hidden = true;
  $("#breathe-svg").classList.remove("inhale", "hold", "exhale");
  $("#boost-text").textContent = DEFAULT_STICKY_COPY;
  document.querySelectorAll("#list input").forEach((input) => (input.checked = false));
  renderProgressHearts(0);
  $("#finale").hidden = true;

  $("#main").hidden = true;
  $("#cover").classList.remove("open");
  $("#cover").hidden = false;
  window.scrollTo(0, 0);
}

/* ---------- Event listeners ---------- */
setup();
$("#open").addEventListener("click", openEnvelope);
$("#boost").addEventListener("click", showBoost);
$("#breathe-btn").addEventListener("click", toggleBreathing);
$("#pet").addEventListener("click", petCat);
$("#msg").addEventListener("click", () => (skipTyping = true));
$("#list").addEventListener("change", onChecklistChange);
$("#again").addEventListener("click", reset);
