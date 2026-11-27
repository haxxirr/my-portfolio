"use strict";
(() => {
  /* ---------- Config & data ---------- */
  const CONFIG = { email: "YOUR_EMAIL@example.com", roles: ["Student.", "Developer.", "AI Enthusiast.", "Security Learner."] };

  const SKILLS = [
    { icon: "🐍", name: "Python", desc: "Programming fundamentals and practical projects.", level: 70 },
    { icon: "⚙️", name: "C Programming", desc: "Problem solving and programming fundamentals.", level: 60 },
    { icon: "🌐", name: "HTML & CSS", desc: "Building and styling responsive websites.", level: 75 },
    { icon: "🤖", name: "Artificial Intelligence", desc: "Exploring AI tools and intelligent applications.", level: 55 },
    { icon: "🔐", name: "Cybersecurity", desc: "Learning security concepts and ethical practices.", level: 45 },
    { icon: "🧠", name: "Problem Solving", desc: "Developing logical thinking and analytical skills.", level: 65 }
  ];

  const PROJECTS = [
    { icon: "🤖", status: "In development", name: "NOVA AI", cat: "AI", desc: "A personal AI voice assistant using Python, speech recognition and a locally running language model.", tags: ["Python", "AI", "Ollama"] },
    { icon: "💻", status: "Current project", name: "Personal Portfolio", cat: "Web", desc: "A futuristic personal website showcasing my learning journey, interests and projects.", tags: ["HTML", "CSS", "JavaScript"] },
    { icon: "🚀", status: "Coming soon", name: "Future Projects", cat: "Other", desc: "More experiments and practical projects as I continue learning software development.", tags: ["Learning", "Building"] }
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
  };
  const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const raf = fn => { let t = false; return (...a) => { if (t) return; t = true; requestAnimationFrame(() => { t = false; fn(...a); }); }; };

  /* ---------- Toast ---------- */
  const toastEl = $("#toast"); let toastT;
  const toast = msg => { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2600); };

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const setTheme = t => { root.dataset.theme = t; store.set("theme", t); $('meta[name="theme-color"]').content = t === "dark" ? "#080b18" : "#f4f6fb"; };
  const toggleTheme = () => setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  if (!store.get("theme") && matchMedia("(prefers-color-scheme: light)").matches) setTheme("light");
  $("#themeBtn").addEventListener("click", toggleTheme);

  /* ---------- Render data ---------- */
  $("#skillGrid").innerHTML = SKILLS.map(s => `
    <article class="info-card spot tilt">
      <div class="card-icon">${s.icon}</div><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p>
      <div class="meter" role="progressbar" aria-valuenow="${s.level}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(s.name)} proficiency"><i data-w="${s.level}"></i></div>
      <div class="meter-label"><span>Progress</span><span>${s.level}%</span></div>
    </article>`).join("");

  const cats = ["All", ...new Set(PROJECTS.map(p => p.cat))];
  $("#filters").innerHTML = cats.map((c, i) => `<button class="chip" data-cat="${c}" aria-pressed="${i === 0}">${c}</button>`).join("");
  $("#projectGrid").innerHTML = PROJECTS.map(p => `
    <article class="project-card spot tilt" data-cat="${p.cat}">
      <div class="project-icon">${p.icon}</div><p class="project-status">${esc(p.status)}</p>
      <h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
      <div class="project-tags">${p.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
    </article>`).join("");

  $("#filters").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$(".chip").forEach(c => c.setAttribute("aria-pressed", c === b));
    $$(".project-card").forEach(card => {
      const show = b.dataset.cat === "All" || card.dataset.cat === b.dataset.cat;
      card.classList.toggle("hide", !show);
      if (show) { card.classList.remove("enter"); void card.offsetWidth; card.classList.add("enter"); }
    });
  });

  /* ---------- Mobile nav ---------- */
  const menuBtn = $("#menuToggle"), nav = $("#navLinks");
  const closeMenu = () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.textContent = "☰"; };
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open); menuBtn.textContent = open ? "✕" : "☰";
  });
  nav.addEventListener("click", e => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

  /* ---------- Scroll: progress, back-to-top ---------- */
  const bar = $("#progress"), topBtn = $("#backToTop");
  const onScroll = raf(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    topBtn.classList.toggle("show", scrollY > 400);
  });
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  topBtn.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  /* ---------- Reveal, scroll-spy, meters, counters ---------- */
  const countUp = el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || "";
    if (reduced) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const sections = $$(".section");
  sections.forEach(s => s.classList.add("reveal"));
  const revealIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("visible");
    $$("[data-w]", en.target).forEach(m => m.style.width = m.dataset.w + "%");
    revealIO.unobserve(en.target);
  }), { threshold: 0.12 });
  sections.forEach(s => revealIO.observe(s));

  const statsIO = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { $$("[data-count]", en.target).forEach(countUp); statsIO.disconnect(); }
  }), { threshold: 0.5 });
  statsIO.observe($(".stats"));

  const links = $$(".nav-links a");
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle("active", a.hash === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section").forEach(s => spy.observe(s));

  /* ---------- Typed roles ---------- */
  const typed = $("#typed");
  if (reduced) typed.textContent = CONFIG.roles.join(" ");
  else {
    let r = 0, c = 0, del = false;
    const tick = () => {
      const word = CONFIG.roles[r];
      typed.textContent = word.slice(0, c += del ? -1 : 1);
      let wait = del ? 40 : 90;
      if (!del && c === word.length) { del = true; wait = 1400; }
      else if (del && c === 0) { del = false; r = (r + 1) % CONFIG.roles.length; wait = 350; }
      setTimeout(tick, wait);
    };
    tick();
  }

  /* ---------- Code card typewriter (syntax highlighted) ---------- */
  const codeEl = $("#codeBlock");
  const lines = [
    '<span class="purple">class</span> Developer:', "",
    '    name = <span class="green">"Hashir"</span>',
    '    role = <span class="green">"CS Student"</span>', "",
    "    interests = [",
    '      <span class="green">"Artificial Intelligence"</span>,',
    '      <span class="green">"Cybersecurity"</span>,',
    '      <span class="green">"Development"</span>', "    ]", "",
    '    <span class="blue">def</span> build_future(self):',
    '        <span class="purple">return</span> <span class="green">"Keep Learning!"</span>'
  ];
  const fullHTML = lines.join("\n");
  if (reduced) codeEl.innerHTML = fullHTML;
  else {
    // reveal char-by-char while keeping tags intact
    let i = 0;
    const type = () => {
      while (i < fullHTML.length && fullHTML[i] === "<") i = fullHTML.indexOf(">", i) + 1;
      i = Math.min(i + 1, fullHTML.length);
      let part = fullHTML.slice(0, i);
      const opens = (part.match(/<span/g) || []).length, closes = (part.match(/<\/span>/g) || []).length;
      codeEl.innerHTML = part + "</span>".repeat(Math.max(0, opens - closes));
      if (i < fullHTML.length) setTimeout(type, 14);
    };
    setTimeout(type, 500);
  }

  /* ---------- Spotlight + 3D tilt ---------- */
  if (fine && !reduced) {
    document.addEventListener("pointermove", e => {
      const el = e.target.closest?.(".tilt"); if (!el) return;
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px");
      const rx = ((y / r.height) - .5) * -8, ry = ((x / r.width) - .5) * 8;
      el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    });
    document.addEventListener("pointerout", e => { const el = e.target.closest?.(".tilt"); if (el) el.style.transform = ""; });

    // magnetic buttons
    $$(".magnetic").forEach(b => {
      b.addEventListener("pointermove", e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .2}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
      });
      b.addEventListener("pointerleave", () => b.style.transform = "");
    });

    // custom cursor
    const cur = $("#cursor"); let cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; cur.classList.add("on"); }, { passive: true });
    document.addEventListener("pointerover", e => cur.classList.toggle("big", !!e.target.closest("a,button,.chip,input,textarea")));
    (function loop() { cx += (tx - cx) * .18; cy += (ty - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  }

  /* ---------- Interactive particle network ---------- */
  (() => {
    const cv = $("#bg"), ctx = cv.getContext("2d");
    let W, H, dpr, pts = [], run = true, mouse = { x: -999, y: -999 };
    const color = () => getComputedStyle(root).getPropertyValue("--blue").trim() || "#38bdf8";
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(90, Math.floor(W * H / 16000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
    };
    const draw = () => {
      if (!run) return;
      ctx.clearRect(0, 0, W, H);
      const col = color(), L = 130;
      ctx.fillStyle = col;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduced) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 120) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
        }
        ctx.globalAlpha = .55; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283); ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < L) { ctx.globalAlpha = (1 - d / L) * .22; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      if (!reduced) requestAnimationFrame(draw);
    };
    resize(); draw();
    addEventListener("resize", raf(() => { resize(); if (reduced) draw(); }));
    addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener("visibilitychange", () => { run = !document.hidden; if (run && !reduced) draw(); });
    new MutationObserver(() => reduced && draw()).observe(root, { attributes: true });
  })();

  /* ---------- Contact form ---------- */
  const form = $("#contactForm");
  const rules = {
    name: v => v.trim().length >= 2 || "Enter your name (2+ characters).",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "Enter a valid email address.",
    message: v => v.trim().length >= 10 || "Message needs at least 10 characters."
  };
  const check = f => {
    const res = rules[f.name](f.value), ok = res === true;
    f.classList.toggle("invalid", !ok); f.setAttribute("aria-invalid", !ok);
    f.parentElement.querySelector(".err").textContent = ok ? "" : res;
    return ok;
  };
  const fields = $$("input,textarea", form);
  fields.forEach(f => { f.addEventListener("blur", () => check(f)); f.addEventListener("input", () => f.classList.contains("invalid") && check(f)); });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const valid = fields.map(check).every(Boolean);
    if (!valid) { fields.find(f => f.classList.contains("invalid")).focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    const body = `${d.message}\n\n— ${d.name} (${d.email})`;
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Portfolio message from " + d.name)}&body=${encodeURIComponent(body)}`;
    toast("Opening your email app…"); form.reset();
  });

  /* ---------- Command palette (Ctrl/Cmd+K) ---------- */
  const dlg = $("#palette"), input = $("#paletteInput"), list = $("#paletteList");
  const go = id => () => { const el = $(id); el && el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); };
  const COMMANDS = [
    { label: "Go to Home", hint: "g h", run: go("#home") },
    { label: "Go to About", hint: "g a", run: go("#about") },
    { label: "Go to Skills", hint: "g s", run: go("#skills") },
    { label: "Go to Projects", hint: "g p", run: go("#projects") },
    { label: "Go to Contact", hint: "g c", run: go("#contact") },
    { label: "Toggle light / dark theme", hint: "t", run: toggleTheme },
    { label: "Copy email address", hint: "e", run: () => navigator.clipboard?.writeText(CONFIG.email).then(() => toast("Email copied"), () => toast("Copy failed")) },
    { label: "Open GitHub", hint: "↗", run: () => open("https://github.com/", "_blank", "noopener") },
    { label: "Open LinkedIn", hint: "↗", run: () => open("https://linkedin.com/", "_blank", "noopener") }
  ];
  let shown = [], sel = 0;
  const paint = () => {
    list.innerHTML = shown.map((c, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}">${esc(c.label)}<small>${esc(c.hint)}</small></li>`).join("") || '<li aria-disabled="true">No matching command</li>';
    list.children[sel]?.scrollIntoView({ block: "nearest" });
  };
  const filter = () => { const q = input.value.trim().toLowerCase(); shown = COMMANDS.filter(c => c.label.toLowerCase().includes(q)); sel = 0; paint(); };
  const openPalette = () => { if (dlg.open) return; dlg.showModal(); input.value = ""; filter(); input.focus(); };
  const exec = i => { const c = shown[i]; if (!c) return; dlg.close(); c.run(); };
  input.addEventListener("input", filter);
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % shown.length; paint(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; paint(); }
    else if (e.key === "Enter") { e.preventDefault(); exec(sel); }
  });
  list.addEventListener("click", e => { const li = e.target.closest("li[data-i]"); if (li) exec(+li.dataset.i); });
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  $("#paletteBtn").addEventListener("click", openPalette);
  addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); dlg.open ? dlg.close() : openPalette(); }
  });

  /* ---------- Misc ---------- */
  $("#year").textContent = new Date().getFullYear();
  console.log("%cHi 👋 Press Ctrl+K to open the command palette.", "color:#38bdf8;font-weight:bold");
})();