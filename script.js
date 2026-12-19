// Logika surat & interaksi scrapbook. Konten teks diatur di content.js.
(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const flowers = $("#flowers");
  const main = $("#main");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const DEFAULT_STICKY_COPY = $("#boost-text").textContent;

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
  let typingTimer;

  function typeMessage() {
    const box = $("#msg");
    let line = 0, index = 0;

    function typeNext() {
      const text = CONTENT.message[line];
      if (index === 0) {
        const p = document.createElement("p");
        p.className = "typing";
        box.appendChild(p);
      }
      const p = box.lastElementChild;
      p.textContent = text.slice(0, ++index);
      if (index >= text.length) {
        p.classList.remove("typing");
        line++;
        index = 0;
      }
      if (line < CONTENT.message.length) {
        typingTimer = setTimeout(typeNext, 24);
      } else {
        typingTimer = null;
        box.style.minHeight = "0";
      }
    }

    if (motion.matches) showFullMessage();
    else if (CONTENT.message.length) typeNext();
  }

  function showFullMessage() {
    clearTimeout(typingTimer);
    typingTimer = null;
    const box = $("#msg");
    box.replaceChildren(...CONTENT.message.map(text => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    }));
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
      svg.addEventListener("animationend", () => svg.remove(), { once: true });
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
    purrTimer = setTimeout(() => {
      cat.classList.remove("purring");
      if (motion.matches) bubble.classList.remove("show");
    }, 1100);

    if (!motion.matches) spawnTinyHearts();
  }

  /* ---------- Latihan napas tenang ---------- */
  let breathTimer;
  const phases = [
    ["inhale", "tarik napas...", 3000],
    ["hold", "tahan sebentar...", 1200],
    ["exhale", "hembuskan pelan...", 3000],
    ["exhale", "lega ♡", 900]
  ];

  function stopBreathing() {
    clearTimeout(breathTimer);
    $("#breathe-box").hidden = true;
    $("#breathe-svg").classList.remove("inhale", "hold", "exhale");
    $("#breathe-label").textContent = phases[0][1];
  }

  function toggleBreathing() {
    const box = $("#breathe-box");
    if (!box.hidden) return stopBreathing();
    box.hidden = false;
    const svg = $("#breathe-svg");
    void svg.offsetWidth;

    function runPhase(index) {
      if (index === phases.length) return stopBreathing();
      const [state, text, duration] = phases[index];
      $("#breathe-label").textContent = text;
      svg.classList.remove("inhale", "hold", "exhale");
      svg.classList.add(state);
      breathTimer = setTimeout(() => runPhase(index + 1), duration);
    }
    runPhase(0);
  }

  /* ---------- Checklist ---------- */
  const confetti = document.createElement("div");
  confetti.className = "confetti";
  confetti.setAttribute("aria-hidden", "true");
  main.appendChild(confetti);

  function celebrate() {
    if (motion.matches) return;
    const colors = ["--dusty", "--milk", "--lilac", "--butter", "--cherry"];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement("span");
      piece.style.backgroundColor = "var(" + colors[i % colors.length] + ")";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
      piece.style.animationDelay = Math.random() * 0.45 + "s";
      piece.addEventListener("animationend", () => piece.remove(), { once: true });
      confetti.appendChild(piece);
    }
  }

  function onChecklistChange() {
    const count = $("#list").querySelectorAll("input:checked").length;
    const done = count > 0 && count === CONTENT.checklist.length;
    renderProgressHearts(count);
    confetti.replaceChildren();
    $("#finale").hidden = !done;
    $("#finale-text").textContent = done ? CONTENT.finale : "";
    if (done) celebrate();
  }

  /* ---------- Perpindahan layar ---------- */
  const bouquet = createBouquet(flowers, () => changeScreen(true));
  let transitioning = false;

  function resetLetter() {
    clearTimeout(typingTimer);
    typingTimer = null;
    $("#msg").replaceChildren();
    $("#msg").style.minHeight = "";
    stopBreathing();

    clearTimeout(purrTimer);
    meowIndex = 0;
    $(".cat-main").classList.remove("purring");
    $("#bubble").classList.remove("show");
    $("#cat-hearts").replaceChildren();

    lastBoost = -1;
    $("#boost-text").textContent = DEFAULT_STICKY_COPY;
    $(".sticky-note").classList.remove("flip");
    document.querySelectorAll("#list input").forEach(input => input.checked = false);
    onChecklistChange();
  }

  async function changeScreen(opening) {
    if (transitioning || opening !== main.hidden) return;
    transitioning = true;
    flowers.inert = main.inert = true;

    // Surat tetap di belakang layar hitam selama fade, tanpa mengganti halaman.
    if (opening) {
      bouquet.stop();
      main.hidden = false;
      window.scrollTo(0, 0);
    } else {
      bouquet.reset();
      flowers.hidden = false;
    }

    const frames = opening ? [1, 0] : [0, 1];
    await flowers.animate({ opacity: frames }, { duration: 500, easing: "ease-in-out" }).finished;

    if (opening) {
      flowers.hidden = true;
      main.inert = false;
      main.focus({ preventScroll: true });
      typeMessage();
    } else {
      main.hidden = true;
      resetLetter();
      window.scrollTo(0, 0);
      flowers.inert = false;
      bouquet.play();
    }
    transitioning = false;
  }

  /* ---------- Event listeners ---------- */
  setup();
  $("#boost").addEventListener("click", showBoost);
  $("#breathe-btn").addEventListener("click", toggleBreathing);
  $("#pet").addEventListener("click", petCat);
  $("#bubble").addEventListener("animationend", () => $("#bubble").classList.remove("show"));
  $("#msg").addEventListener("click", () => {
    if (typingTimer) showFullMessage();
  });
  $("#list").addEventListener("change", onChecklistChange);
  $("#again").addEventListener("click", () => changeScreen(false));
  motion.addEventListener("change", () => {
    if (!motion.matches) return;
    if (typingTimer) showFullMessage();
    confetti.replaceChildren();
    $("#cat-hearts").replaceChildren();
  });
  bouquet.play();
})();
