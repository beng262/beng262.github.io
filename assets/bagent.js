// B-Agent page: the nine-app switcher. Screens switch with the system theme when an app has
// both captures (img/<shot>.webp for light, img/<shot>-dark.webp for dark).
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icon = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"></use></svg>`;
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const src = (p, shot) => `img/${shot}${p.themed && dark.matches ? "-dark" : ""}.webp`;
  const mark = '<svg class="bmark" viewBox="0 0 55.7 62" aria-hidden="true"><path d="M55.15,51.03c-.88,2.93-2.63,5.61-5.26,7.44-3.05,2.13-6.4,3.49-10.11,3.5l-36.16.04c-2.22,0-3.62-1.37-3.61-3.67l.05-10.87L0,40.77c-.02-1.73.5-3.77,2.23-4.57l16.8-7.73c.78-.2,1.71.3,1.71,1.13v16.29s23.01-10.33,23.01-10.33c.29-.13.6-.23.91-.29.29-.05.58-.09.87-.11,1.41-.09,2.82.33,3.99,1.13,4.94,3.33,7.35,9.02,5.62,14.74ZM2.49,16.38l12.69,5.68,23.58,10.48c.9.4,1.77.46,2.7-.05,9-4.82,13.49-15.51,8.29-24.03C47,3.94,41.25.03,35.77.03L3.37,0C1.33,0,.06,1.64.07,3.5l.02,9.33c0,1.69.93,2.89,2.4,3.55Z"/></svg>';

  const plist = $("#plist"), panel = $("#panel");
  let current = 0, shot = 0, timer = null, hovering = false;
  plist.innerHTML = BAGENT.map((p, i) => `<button class="pbtn" role="tab" id="tab-${p.id}" aria-controls="panel" aria-selected="false" style="--c:${p.color}" data-i="${i}">${mark}<span><strong>${esc(p.name)}</strong><small>${esc(p.tagline)}</small></span></button>`).join("");

  // Each app shows its demo video first (when it has one), then its screenshots.
  // Videos are silent, loop, and only play while visible; with reduced motion they wait for a tap.
  const vid = () => panel.querySelector("video");
  function render(i, focus) {
    current = i; shot = 0;
    const p = BAGENT[i];
    seen.disconnect();
    plist.querySelectorAll(".pbtn").forEach((b, j) => { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; });
    if (focus) plist.children[i].focus();
    panel.style.setProperty("--c", p.color);
    panel.setAttribute("aria-labelledby", "tab-" + p.id);
    const items = [...(p.video ? [p.video] : []), ...p.shots];
    const off = p.video ? 1 : 0;
    panel.innerHTML = `
      <div class="browser">
        <div class="bar"><i></i><i></i><i></i><span class="url">${icon("lock")}${esc(p.url)}</span></div>
        <div class="viewport" id="vp" title="${p.video ? "Click to watch full screen" : "Click to enlarge"}">
          ${p.video ? `<video class="on" src="img/${p.video[0]}.mp4" poster="img/${p.video[0]}.webp" muted loop playsinline preload="metadata" aria-label="${esc(`B-Agent ${p.name} demo: ${p.video[1]}`)}"></video>` : ""}
          ${p.shots.map((s, j) => `<img src="${src(p, s[0])}" alt="${esc(`B-Agent ${p.name}: ${s[1]}`)}" ${j || off ? 'loading="lazy"' : ""} class="${j || off ? "" : "on"}" />`).join("")}
          ${p.video ? `<div class="vctl"><button type="button" class="vbtn" id="vPlay" aria-label="Pause demo">${icon("pause")}</button><button type="button" class="vbtn" id="vFull" aria-label="Watch full screen">${icon("expand")}</button></div>` : ""}
        </div>
      </div>
      ${items.length > 1 ? `<div class="thumbs">${items.map((s, j) => `<button class="thumb ${j ? "" : "on"} ${j < off ? "vthumb" : ""}" data-j="${j}"><span class="ti"><img src="${j < off ? `img/${s[0]}.webp` : src(p, s[0])}" alt="" loading="lazy" />${j < off ? `<b>${icon("play")}</b>` : ""}</span><span>${j < off ? "Demo video" : esc(s[1])}</span></button>`).join("")}</div>` : `<p class="note" style="text-align:left;margin:8px 2px 0">${esc(p.shots[0][1])}</p>`}
      <div class="pbody">
        <div class="ptitle"><h2>B-Agent <em>${esc(p.name)}</em></h2>
          <a class="btn sm solid" href="work/${p.id}.html">Case study ${icon("right")}</a>
          <a class="btn sm" href="https://${p.url}" target="_blank" rel="noopener">${esc(p.url)} ${icon("ext")}</a>
        </div>
        <p class="ptag">${esc(p.tagline)}</p>
        <div class="cols">
          <div><h3>What it does</h3><ul>${p.does.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>
          <div><h3>Under the hood</h3><ul>${p.hood.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div>
        </div>
        <div class="stack">${p.stack.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div>
      </div>`;
    panel.querySelectorAll(".thumb").forEach((t) => t.addEventListener("click", () => show(+t.dataset.j, true)));
    $("#vp").addEventListener("click", (e) => {
      if (e.target.closest(".vctl")) return;
      if (off && shot === 0) return fullscreen();
      SITE.open(p.shots.map((s) => [src(p, s[0]), `B-Agent ${p.name} · ${s[1]}`]), shot - off);
    });
    if (off) {
      const v = vid();
      wantPlay = !SITE.calm;
      $("#vPlay").addEventListener("click", () => { wantPlay = v.paused; if (v.paused) v.play().catch(() => {}); else v.pause(); });
      $("#vFull").addEventListener("click", fullscreen);
      v.addEventListener("play", syncBtn); v.addEventListener("pause", syncBtn);
      seen.observe($("#vp"));
    }
    show(0);
  }
  let wantPlay = false;
  function syncBtn() {
    const v = vid(), b = $("#vPlay"); if (!v || !b) return;
    b.innerHTML = icon(v.paused ? "play" : "pause");
    b.setAttribute("aria-label", v.paused ? "Play demo" : "Pause demo");
  }
  function fullscreen() {
    const v = vid(); if (!v) return;
    v.controls = true;
    const done = () => { if (!document.fullscreenElement) { v.controls = false; document.removeEventListener("fullscreenchange", done); } };
    document.addEventListener("fullscreenchange", done);
    if (v.requestFullscreen) v.requestFullscreen().then(() => v.play().catch(() => {})).catch(() => { v.controls = false; });
    else if (v.webkitEnterFullscreen) { v.webkitEnterFullscreen(); v.play().catch(() => {}); }
  }
  // play only while the browser frame is on screen
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    const v = vid(); if (!v || shot !== 0) return;
    if (e.isIntersecting && wantPlay) v.play().catch(() => {}); else if (!e.isIntersecting) v.pause();
  }), { threshold: 0.35 });
  function show(j, user) {
    const p = BAGENT[current];
    const off = p.video ? 1 : 0;
    shot = j;
    const v = vid();
    if (v) {
      v.classList.toggle("on", j === 0);
      if (j === 0) { if (user) wantPlay = true; if (wantPlay) v.play().catch(() => {}); } else v.pause();
      const c = panel.querySelector(".vctl"); if (c) c.hidden = j !== 0;
      $("#vp").title = j === 0 ? "Click to watch full screen" : "Click to enlarge";
      syncBtn();
    }
    panel.querySelectorAll(".viewport img").forEach((im, k) => im.classList.toggle("on", k === j - off));
    panel.querySelectorAll(".thumb").forEach((t, k) => t.classList.toggle("on", k === j));
    clearTimeout(timer);
    // screenshots rotate on their own only for apps without a video
    if (!off && !SITE.calm && p.shots.length > 1 && !hovering) timer = setTimeout(() => show((shot + 1) % p.shots.length), 6000);
  }
  panel.addEventListener("mouseenter", () => { hovering = true; clearTimeout(timer); });
  panel.addEventListener("mouseleave", () => { hovering = false; show(shot); });
  plist.addEventListener("click", (e) => { const b = e.target.closest(".pbtn"); if (b) render(+b.dataset.i); });
  plist.addEventListener("keydown", (e) => {
    const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (k) { e.preventDefault(); render((current + k + BAGENT.length) % BAGENT.length, true); }
  });
  dark.addEventListener("change", () => render(current));
  render(Math.max(0, BAGENT.findIndex((p) => "#" + p.id === location.hash)));

  $("#more").innerHTML = BAGENT_MORE.map((m) => `<article class="mini card" style="--c:${m.color}">${mark}<h3>${esc(m.name)}</h3><p>${esc(m.text)}</p></article>`).join("");
  SITE.reveal();
})();
