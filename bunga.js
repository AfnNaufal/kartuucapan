// Animasi Tiga Harapan. Satu kanvas dan satu atlas untuk semua pemutaran.
function createBouquet(screen, onOpen) {
  "use strict";

  screen.innerHTML = `
  <div class="gift">
    <button type="button" id="replay" aria-label="Ulangi animasi tiga gerbera, dua lili, dan satu mawar">
      <canvas id="bouquet" width="320" height="360">
        Tiga gerbera berwarna kuning, jingga, dan merah muda bersama dua lili putih dan satu mawar merah.
      </canvas>
    </button>

    <button type="button" id="letter" disabled aria-label="Buka surat di pita" aria-controls="main">
      <svg viewBox="0 0 106 79" aria-hidden="true" shape-rendering="crispEdges">
        <path d="M16 22 Q55 54 70 40 Q78 34 67 33 Q56 35 67 42" fill="none" stroke="#975638" stroke-width="2"/>
        <path d="M16 21 Q55 53 70 39 Q78 33 67 32 Q56 34 67 41" fill="none" stroke="#ffe19d"/>
        <g id="charm">
          <g transform="translate(50 37) rotate(-10 20 14)">
            <path fill="#50202c" d="M0 0h42v29H0z"/>
            <path fill="#efba87" d="M1 1h40v26H1z"/>
            <path fill="#ffdeb2" d="M2 2h38v24H2z"/>
            <path fill="#c58568" d="M1 26L20 10l21 16z"/>
            <path fill="#ffe6bd" d="M2 26L20 12l20 14z"/>
            <path fill="#b4614f" d="M1 1l20 18L41 1z"/>
            <path fill="#fff1ce" d="M1 1l20 16L41 1z"/>
            <path fill="#942440" d="M14 11h2V9h4v2h2V9h4v2h2v5h-2v2h-2v2h-2v2h-2v-2h-2v-2h-2v-2h-2z"/>
            <path fill="#e63852" d="M15 11h5v2h2v-2h5v4h-2v2h-2v2h-4v-2h-2v-2h-2z"/>
            <path fill="#ffadb1" d="M16 12h3v2h-3z"/>
            <path id="glint" fill="#fff7d9" d="M39 -6h1v5h1v1h4v1h-4v1h-1v5h-1V2h-1V1h-4V0h4v-1h1z"/>
          </g>
        </g>
      </svg>
    </button>
  </div>`;

  const canvas = screen.querySelector("#bouquet");
  const ctx = canvas.getContext("2d", { alpha: false });
  const W = canvas.width, H = canvas.height;
  const BLOOM_TIME = 3.6, KNOT_Y = 249, PETAL_COUNT = 30;
  const FRAME_MS = 1000 / 60;
  const HUES = ["#da4859", "#ec7782", "#ffac64", "#ffbeac", "#ffebd2"];
  ctx.imageSmoothingEnabled = false;

  // Baris teratas bunga.png berisi empat lapisan buket.
  // Baris berikutnya berisi tahap mekar setiap bunga.
  const atlas = new Image();
  const stages = 64, columns = 18, size = 112;
  const origins = [[98, 65], [222, 72], [159, 54], [96, 111], [220, 117], [157, 135]];
  // Gerbera kuning, jingga, dan merah muda mekar berurutan.
  // Dua lili menyusul bersamaan, lalu mawar di bagian depan.
  const bloomStarts = [0.42, 0.42, 0, 0.14, 0.28, 0.60];
  const layers = { back: 0, paper: 1, skirt: 2, bow: 3 };

  // Simpan bagian atas yang sudah mekar agar cukup digeser saat tertiup angin.
  const topCanvas = document.createElement("canvas");
  topCanvas.width = W;
  topCanvas.height = H;
  const upper = topCanvas.getContext("2d");
  upper.imageSmoothingEnabled = false;

  function layer(target, index) {
    target.drawImage(atlas, index * W, 0, W, H, 0, 0, W, H);
  }

  function arrange(progress) {
    upper.clearRect(0, 0, W, H);
    layer(upper, layers.back);
    origins.forEach(([x, y], i) => {
      const start = bloomStarts[i];
      const step = Math.min(stages, Math.round((progress - start) * stages / 0.40));
      if (step <= 0) return;
      const frame = i * stages + step - 1;
      const sx = (frame % columns) * size;
      const sy = H + Math.floor(frame / columns) * size;
      upper.drawImage(atlas, sx, sy, size, size, x - size / 2, y - size / 2, size, size);
    });
    layer(upper, layers.paper);
  }

  let fullyOpen = false;
  function drawBouquet(progress, time) {
    layer(ctx, layers.skirt);
    if (!fullyOpen) {
      arrange(progress);
      fullyOpen = progress === 1;
    }

    // Pergeseran makin kecil mendekati simpul, sehingga pita tetap diam.
    const wind = 4.2 * Math.sin(Math.max(0, time - BLOOM_TIME) * 1.22);
    let start = 0, shift = Math.round(wind);
    for (let y = 1; y <= KNOT_Y && shift !== 0; y++) {
      const next = Math.round(wind * (1 - y / KNOT_Y) ** 1.45);
      if (next === shift) continue;
      ctx.drawImage(topCanvas, 0, start, W, y - start, shift, start, W, y - start);
      start = y;
      shift = next;
    }
    ctx.drawImage(topCanvas, 0, start, W, H - start, 0, start, W, H - start);
    layer(ctx, layers.bow);
  }

  const random = (min, max) => min + Math.random() * (max - min);
  function smooth(value) {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
  }

  function resetPetal(p, initial = false) {
    p.x = random(22, W - 22);
    if (Math.random() < 0.55) {
      p.x = random(22, 82);
      if (Math.random() < 0.5) p.x = W - p.x;
    }
    p.y = initial ? random(0, H) : random(-25, 0);
    p.speed = random(14, 30);
    p.amplitude = random(6, 18);
    p.phase = random(0, Math.PI * 2);
    p.spin = random(1.1, 2.8);
    p.color = HUES[Math.floor(Math.random() * HUES.length)];
    p.size = [2, 2, 3, 3, 4][Math.floor(Math.random() * 5)];
    return p;
  }
  const petals = Array.from({length: PETAL_COUNT}, () => resetPetal({}, true));

  function drawPetals(dt) {
    for (const p of petals) {
      p.y += p.speed * dt;
      p.phase += p.spin * dt;
      if (p.y >= H) resetPetal(p);
      if (p.y <= 0) continue;
      const fade = smooth(p.y / 28) * smooth((H - p.y) / 58);
      const x = Math.round(p.x + Math.sin(p.phase) * p.amplitude);
      const y = Math.round(p.y);
      const tilt = Math.round(Math.cos(1.7 * p.phase));
      const span = Math.round(p.size * Math.abs(Math.sin(p.phase)));

      // Garis bertangga satu piksel menggantikan garis halus bawaan Canvas.
      ctx.globalAlpha = 0.88 * fade;
      ctx.fillStyle = p.color;
      for (let col = 0; col <= span; col++) {
        const dy = col * 2 > span ? tilt : 0;
        ctx.fillRect(x + col, y + dy - Math.floor((p.size - 1) / 2), 1, p.size);
      }
      ctx.globalAlpha = fade;
      if (span > 1) {
        ctx.fillStyle = HUES[0];
        for (let col = 1; col <= span; col++) {
          ctx.fillRect(x + col, y + 1 + (col * 2 > span ? tilt : 0), 1, 1);
        }
      }
      ctx.fillStyle = HUES[4];
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // Kilau kecil pada bros dan di sela kelopak yang jatuh.
  function sparkle(x, y, radius, opacity) {
    if (opacity < 0.04) return;
    const r = Math.round(radius * opacity);
    ctx.globalAlpha = opacity * 0.7;
    ctx.fillStyle = HUES[4];
    ctx.fillRect(x - r, y, 2*r + 1, 1);
    ctx.fillRect(x, y - r - 1, 1, 2*r + 3);
    ctx.fillStyle = "#fff8ea";
    ctx.globalAlpha = opacity;
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillRect(x, y - 1, 1, 3);
    ctx.globalAlpha = 1;
  }

  const glints = [[42, 48], [271, 183], [46, 223], [259, 34], [79, 280],
                   [225, 303], [28, 154], [288, 88], [101, 22], [247, 240]];
  function shimmer(time) {
    glints.forEach(([x, y], i) => {
      const wave = (1 + Math.sin(time * (1.4 + 0.06*i) + i*2.4)) / 2;
      sparkle(x, y, 2 + i % 3, wave ** 8 * 0.91);
    });
    sparkle(158, 247, 4, ((1 + Math.cos((time - BLOOM_TIME) * 1.7)) / 2) ** 16);
  }

  const gift = screen.querySelector(".gift");
  const letter = screen.querySelector("#letter");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let elapsed = 0, lastTime = null, nextFrame = 0;
  let active = false, frameId = null;

  function draw(dt) {
    const progress = Math.min(1, elapsed / BLOOM_TIME);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);
    drawPetals(motion.matches ? 0 : dt);
    drawBouquet(progress, elapsed);
    shimmer(motion.matches ? BLOOM_TIME : elapsed);
    if (fullyOpen && letter.disabled) {
      letter.disabled = false;
      gift.classList.add("ready");
    }
  }

  function animate(now) {
    if (now + 0.5 >= nextFrame) {
      const dt = lastTime === null ? 0 : Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      nextFrame = (now - nextFrame > FRAME_MS ? now : nextFrame) + FRAME_MS;
      elapsed += dt;
      draw(dt);
    }
    // Dengan gerakan dikurangi, buket tetap mekar sekali lalu diam.
    frameId = motion.matches && fullyOpen ? null : requestAnimationFrame(animate);
  }

  // Hanya boleh ada satu frame tertunda, termasuk setelah pindah tab.
  function syncPlayback() {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    lastTime = null;
    nextFrame = 0;
    if (!active || document.hidden || !atlas.naturalWidth) return;
    if (motion.matches && fullyOpen) return;
    frameId = requestAnimationFrame(animate);
  }

  // Siapkan bingkai pertama saat layar masih tertutup, sebelum fade kembali.
  function reset() {
    letter.disabled = true;
    gift.classList.remove("ready");
    elapsed = 0;
    lastTime = null;
    nextFrame = 0;
    fullyOpen = false;
    if (atlas.naturalWidth) draw(0);
    if (active) syncPlayback();
  }

  screen.querySelector("#replay").addEventListener("click", reset);
  letter.addEventListener("click", onOpen);
  document.addEventListener("keydown", event => {
    if (!active || event.code !== "Space" || event.target.closest("button")) return;
    event.preventDefault();
    if (!event.repeat) reset();
  });
  document.addEventListener("visibilitychange", syncPlayback);
  motion.addEventListener("change", syncPlayback);
  atlas.onload = syncPlayback;
  atlas.src = "bunga.png";

  return {
    reset,
    play() { active = true; syncPlayback(); },
    stop() { active = false; syncPlayback(); }
  };
}
