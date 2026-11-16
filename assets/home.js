// Home page: project filters and cards, the project popup, client work and training text.
// Content comes from assets/data.js.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icon = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"></use></svg>`;
  const isExternal = (h) => /^https?:/.test(h);

  // Filters
  const filters = $("#filters"), grid = $("#pgrid");
  filters.innerHTML = CATS.map((c, i) => `<button type="button" aria-pressed="${i === 0}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    grid.querySelectorAll(".proj").forEach((card) => card.classList.toggle("hide", b.dataset.cat !== "All" && card.dataset.cat !== b.dataset.cat));
  });

  // B-Agent: one tile per product, each opening that app on the B-Agent page
  const mark = '<svg class="bmark" viewBox="0 0 55.7 62" aria-hidden="true"><path d="M55.15,51.03c-.88,2.93-2.63,5.61-5.26,7.44-3.05,2.13-6.4,3.49-10.11,3.5l-36.16.04c-2.22,0-3.62-1.37-3.61-3.67l.05-10.87L0,40.77c-.02-1.73.5-3.77,2.23-4.57l16.8-7.73c.78-.2,1.71.3,1.71,1.13v16.29s23.01-10.33,23.01-10.33c.29-.13.6-.23.91-.29.29-.05.58-.09.87-.11,1.41-.09,2.82.33,3.99,1.13,4.94,3.33,7.35,9.02,5.62,14.74ZM2.49,16.38l12.69,5.68,23.58,10.48c.9.4,1.77.46,2.7-.05,9-4.82,13.49-15.51,8.29-24.03C47,3.94,41.25.03,35.77.03L3.37,0C1.33,0,.06,1.64.07,3.5l.02,9.33c0,1.69.93,2.89,2.4,3.55Z"/></svg>';
  const apps = $("#suiteApps");
  if (apps && window.BAGENT) {
    apps.innerHTML = BAGENT.map((p) => `<a class="app" href="bagent.html#${esc(p.id)}" style="--c:${esc(p.color)}" title="${esc(p.tagline)}"><span class="app-top">${mark}<b>${esc(p.name)}</b></span><small>${esc(p.short || "")}</small></a>`).join("");
  }

  // Project cards (B-Agent has its own section above, so it is left out here)
  grid.innerHTML = PROJECTS.map((p, i) => p.id === "bagent" ? "" : `
    <button type="button" class="proj card lift reveal" data-i="${i}" data-cat="${esc(p.cat)}" aria-haspopup="dialog">
      <div class="thumb"><img src="img/${p.img}.webp" alt="${esc(p.name)}" loading="lazy" width="1600" height="1000" class="${p.pixel ? "pixel" : ""}" /></div>
      <div class="body"><div class="title">${esc(p.name)}</div><div class="meta">${esc(p.kind)}</div><p class="line">${esc(p.line)}</p></div>
    </button>`).join("");

  // Project popup
  const modal = $("#modal"), inner = $("#modalInner");
  let opener = null;
  function openProject(i) {
    const p = PROJECTS[i];
    opener = document.activeElement;
    inner.innerHTML = `
      <button class="close" id="mClose" aria-label="Close">${icon("x")}</button>
      <div class="cover"><img src="img/${p.img}.webp" alt="${esc(p.name)}" class="${p.pixel ? "pixel" : ""}" data-zoom="${esc(p.name)}" data-group="modal" /></div>
      <div class="content">
        <h2 id="mTitle">${esc(p.name)}</h2>
        <div class="meta">${esc(p.kind)}</div>
        <p style="margin:0 0 12px">${esc(p.line)}</p>
        <ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        ${p.gallery ? `<div class="gal">${p.gallery.map((g) => `<img src="img/${g}.webp" alt="" loading="lazy" data-zoom="${esc(p.name)}" data-group="modal" />`).join("")}</div>` : ""}
        <div class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="links">${p.links.map(([t, h], j) => `<a class="btn sm ${j === 0 ? "solid" : ""}" href="${esc(h)}" ${isExternal(h) ? 'target="_blank" rel="noopener"' : ""}>${t === "GitHub" ? icon("github") + " " : ""}${esc(t)}${isExternal(h) && t !== "GitHub" ? " " + icon("ext") : ""}</a>`).join("")}${p.note ? `<span class="note">${esc(p.note)}</span>` : ""}</div>
      </div>`;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    SITE.zoomables(inner);
    $("#mClose").addEventListener("click", closeProject);
    $("#mClose").focus();
  }
  function closeProject() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    if (opener && opener.focus) opener.focus();
  }
  grid.addEventListener("click", (e) => { const c = e.target.closest(".proj"); if (c) openProject(+c.dataset.i); });
  modal.addEventListener("click", (e) => { if (e.target === modal) closeProject(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("open") && !$("#lb").classList.contains("open")) closeProject(); });

  // Client work
  if (window.CLIENTS) {
    $("#cgrid").innerHTML = CLIENTS.map((c) => `
      <article class="client card reveal">
        <div class="ind"><i></i>${esc(c.industry)}</div>
        <h3>${esc(c.title)}</h3>
        ${c.live ? `<span class="live"><i></i>${esc(c.live)}</span>` : ""}
        <p>${esc(c.text)}</p>
        <div class="tags">${c.stack.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
      </article>`).join("");
  }

  // Training
  if (window.TRAINING) {
    $("#trainText").innerHTML = `<h3>${esc(TRAINING.title)}</h3>${TRAINING.paragraphs.map((x) => `<p>${esc(x)}</p>`).join("")}${TRAINING.topics ? `<ul>${TRAINING.topics.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}`;
  }

  SITE.reveal();
  SITE.zoomables();
})();
