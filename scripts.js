// Contact form: send to Formspree in place so the visitor stays on the page.
// Without JS the form still posts normally.
const form = document.querySelector(".contact-form");

if (form) {
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button[type=submit]");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    form.setAttribute("aria-busy", "true");
    status.dataset.state = "";
    status.textContent = "Sending…";

    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = "Thanks, your message is on its way. I'll get back to you soon.";
      const banner = document.querySelector(".banner");
      if (banner) { banner.hidden = false; setTimeout(() => { banner.hidden = true; }, 5000); }
    } catch {
      status.dataset.state = "error";
      status.textContent = "That didn't send. Please email me at geenesh99@gmail.com instead.";
    } finally {
      button.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });
}


// Windows: several can be open at once. Links to #id open them in place; the URL keeps the last one for sharing.
document.documentElement.classList.add("js");
const menu = document.querySelector(".menu");
const wins = new Map([...document.querySelectorAll(".window[id]")].map((w) => [w.id, w]));
const hero = wins.get("hero");
const brand = document.querySelector(".menubar .brand");
const APP = { contact: "Mail", log: "Terminal", faq: "Notes", about: "Contacts" };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let zTop = 40;
let inMission = false;

const markRunning = () => document.querySelectorAll(".dock a").forEach((a) => {
  const open = a.pathname === location.pathname && wins.get(a.hash.slice(1))?.classList.contains("open");
  a.classList.toggle("running", Boolean(open));
});
// The menu bar names the app of the front window, as macOS does.
const focusWin = (w) => {
  w.style.zIndex = ++zTop;
  if (brand) brand.textContent = APP[w.id] || (w.classList.contains("finder") ? "Finder" : "Geenesh S");
};
// Focus goes back to what opened the window, so keyboard users keep their place.
const refocus = (w) => (w.opener?.isConnected && w.opener.offsetParent ? w.opener : document.querySelector(".dock a")).focus();
const closeWin = (w) => {
  if (w.contains(document.activeElement)) refocus(w);
  w.classList.remove("open", "minimized");
  if (w === hero) w.classList.add("is-closed");
  if (location.hash === `#${w.id}`) history.replaceState(null, "", location.pathname);
  if (brand) brand.textContent = "Geenesh S";
  markRunning();
};
const openWin = (w, from) => {
  if (from) { w.style.cssText = from.style.cssText; closeWin(from); }
  w.classList.toggle("switch", Boolean(from));
  w.classList.remove("minimized", "is-closed");
  w.classList.add("open");
  if (!w.contains(document.activeElement)) w.opener = document.activeElement;
  focusWin(w);
  w.tabIndex = -1;
  w.focus({ preventScroll: true });
  history.replaceState(null, "", `#${w.id}`);
  markRunning();
  const icon = document.querySelector(`.dock a[href$="#${w.id}"]`);
  if (icon) { icon.classList.remove("bounce"); void icon.offsetWidth; icon.classList.add("bounce"); }
};

// Dock "Home" on the home page acts like Finder: brings the About card forward, keeps open windows.
document.querySelector('.dock a[href="./"]')?.addEventListener("click", (event) => {
  if (!hero || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  openWin(hero);
});
document.addEventListener("click", (event) => {
  const a = event.target.closest("a[href*='#']");
  if (event.defaultPrevented || !a || a.pathname !== location.pathname || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const own = a.closest(".window");
  if (a.classList.contains("close") && own?.id) { event.preventDefault(); closeWin(own); return; }
  const w = wins.get(a.hash.slice(1));
  if (!w) return;
  event.preventDefault();
  openWin(w, a.closest(".col") ? own : null);
});
addEventListener("hashchange", () => { const w = wins.get(location.hash.slice(1)); if (w) openWin(w); });
if (wins.get(location.hash.slice(1))) openWin(wins.get(location.hash.slice(1)));

// Escape closes, in order: a popover, the menu, Mission Control, then the front window.
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || document.querySelector(":popover-open") || event.target.closest("input, textarea")) return;
  if (menu?.open) { menu.open = false; return; }
  if (inMission) { mission(); return; }
  const front = [...wins.values()].filter((w) => w.classList.contains("open") && !w.classList.contains("minimized"))
    .sort((x, y) => (y.style.zIndex || 0) - (x.style.zIndex || 0))[0];
  if (front) closeWin(front);
});
document.addEventListener("click", (event) => {
  if (menu?.open && (!menu.contains(event.target) || event.target.closest(".menu-panel :is(a, button)"))) menu.open = false;
});

document.querySelectorAll(".window").forEach((w) => {
  const name = w.querySelector(".titlebar :is(h1, h2)")?.textContent || "About Geenesh S";
  w.querySelectorAll(".light.min, .light.max").forEach((b) => b.setAttribute("aria-label", `${b.getAttribute("aria-label")} ${name}`));
  w.querySelector(".light.max")?.setAttribute("aria-pressed", "false");
  const min = w.querySelector(".light.min");
  if (min && !(w.id && document.querySelector(`.dock a[href$="#${w.id}"]`))) min.disabled = true;
});

// Yellow shrinks the window into the dock (any link to it brings it back); green zooms it to fill the screen.
document.addEventListener("click", (event) => {
  const b = event.target.closest(".light.min, .light.max");
  if (!b) return;
  const w = b.closest(".window");
  if (b.classList.contains("max")) {
    b.setAttribute("aria-pressed", String(w.dataset.prev === undefined));
    if (w.dataset.prev !== undefined) { w.style.cssText = w.dataset.prev; delete w.dataset.prev; return; }
    w.dataset.prev = w.style.cssText;
    Object.assign(w.style, { left: "8px", top: "42px", width: "calc(100vw - 16px)", height: "calc(100vh - 140px)", maxHeight: "none", translate: "none" });
    return;
  }
  const dock = document.querySelector(".dock").getBoundingClientRect();
  const r = w.getBoundingClientRect();
  w.style.transform = `translate(${dock.left + dock.width / 2 - r.left - r.width / 2}px, ${dock.top - r.top - r.height / 2}px) scale(0.05)`;
  w.style.opacity = "0";
  setTimeout(() => {
    w.classList.add("open", "minimized");
    refocus(w);
    w.style.transform = w.style.opacity = "";
    if (brand) brand.textContent = "Geenesh S";
  }, calm ? 0 : 300);
});

// Windows drag by the title bar on wide screens; the last one touched comes to the front.
document.querySelectorAll(".window").forEach((win) => {
  win.addEventListener("pointerdown", () => focusWin(win));
  const bar = win.querySelector(".titlebar");
  bar.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("a, button") || getComputedStyle(win).position !== "fixed" || innerWidth < 768) return;
    const box = win.getBoundingClientRect();
    const dx = event.clientX - box.left, dy = event.clientY - box.top;
    const move = (e) => {
      // Keep at least 80px of the window on screen and the title bar below the menu bar.
      const x = Math.min(Math.max(e.clientX - dx, 80 - box.width), innerWidth - 80);
      const y = Math.min(Math.max(e.clientY - dy, 36), innerHeight - 48);
      Object.assign(win.style, { left: `${x}px`, top: `${y}px`, translate: "none" });
    };
    const stop = () => removeEventListener("pointermove", move);
    addEventListener("pointermove", move);
    addEventListener("pointerup", stop, { once: true });
    addEventListener("pointercancel", stop, { once: true });
  });
});

// Mission Control (Ctrl+↑ or the menu): spread visible windows into a grid; click one to bring it forward.
function mission() {
  const list = [...document.querySelectorAll(".window")].filter((w) => getComputedStyle(w).display !== "none");
  inMission = !inMission && list.length > 0;
  document.body.classList.toggle("mission", inMission);
  const cols = Math.ceil(Math.sqrt(list.length));
  const rows = Math.ceil(list.length / cols);
  const cw = innerWidth / cols, ch = (innerHeight - 140) / rows;
  list.forEach((w, i) => {
    if (!inMission) { w.style.transform = ""; return; }
    const r = w.getBoundingClientRect();
    const s = Math.min(cw / r.width, ch / r.height, 1) * 0.85;
    const x = cw * (i % cols + 0.5) - r.left - r.width / 2;
    const y = 40 + ch * (Math.floor(i / cols) + 0.5) - r.top - r.height / 2;
    w.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  });
}
document.addEventListener("click", (event) => {
  if (!inMission) return;
  event.preventDefault();
  event.stopPropagation();
  const w = event.target.closest(".window");
  mission();
  if (w) focusWin(w);
}, true);
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey && event.key === "ArrowUp" && !event.target.closest("input, textarea")) { event.preventDefault(); mission(); }
});
document.querySelectorAll(".mc-open").forEach((b) => b.addEventListener("click", () => setTimeout(mission)));

// Desktop icons: click selects, double-click (or Enter) opens, drag moves. Touch screens open on tap.
const select = (icon) => document.querySelectorAll(".icon").forEach((i) => i.classList.toggle("selected", i === icon));
if (matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".icon").forEach((icon) => {
    let moved = false;
    icon.draggable = false;
    icon.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      moved = false;
      const x0 = event.clientX, y0 = event.clientY;
      const [tx = 0, ty = 0] = (icon.style.translate || "0px").split(" ").map(parseFloat);
      const move = (e) => {
        if (Math.hypot(e.clientX - x0, e.clientY - y0) > 4) moved = true;
        if (moved) icon.style.translate = `${tx + e.clientX - x0}px ${ty + e.clientY - y0}px`;
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", () => removeEventListener("pointermove", move), { once: true });
    });
    icon.addEventListener("click", (event) => {
      if (event.detail === 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      if (!moved) select(icon);
    });
    icon.addEventListener("dblclick", () => openWin(wins.get(icon.hash.slice(1))));
  });
  document.querySelector(".desktop")?.addEventListener("click", (event) => {
    if (!event.target.closest(".icon, .window")) select(null);
  });
}

// Right-click on the desktop: a small context menu.
const ctx = document.getElementById("ctx");
document.querySelector(".desktop")?.addEventListener("contextmenu", (event) => {
  if (!ctx || event.target.closest(".window, .icon")) return;
  event.preventDefault();
  const icon = null;
  select(icon);
  ctx.icon = icon;
  ctx.querySelector("[data-act=open]").hidden = !icon;
  const box = icon?.getBoundingClientRect();
  const x = event.clientX || box?.left || 0, y = event.clientY || box?.bottom || 0;
  ctx.style.left = `${Math.min(x, innerWidth - 230)}px`;
  ctx.style.top = `${Math.min(y, innerHeight - 200)}px`;
  ctx.showPopover();
  ctx.querySelector(":is(a, button):not([hidden])").focus();
});
ctx?.addEventListener("click", (event) => {
  const b = event.target.closest("a, button");
  if (!b) return;
  ctx.hidePopover();
  if (b.dataset.act === "open") openWin(wins.get(ctx.icon.hash.slice(1)));
  if (b.dataset.act === "mission") mission();
  if (b.dataset.act === "appearance") document.getElementById("pop-cc")?.showPopover();
});

// Menu bar clock, e.g. "Thu 17 Dec 11:12 AM", in the visitor's own time zone.
const clock = document.querySelector(".clock");
const tick = () => {
  const now = new Date();
  const day = now.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
  const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  clock.innerHTML = `<span class="date">${day} </span>${time}`;
};
if (clock) { tick(); setInterval(tick, 15000); }

// Selected work page: highlight the project row whose pane is showing.
const markRow = () => document.querySelectorAll(".page-finder .col a").forEach((a) => {
  a.toggleAttribute("aria-current", a.hash === location.hash);
});
addEventListener("hashchange", markRow);
markRow();

// Menu bar tray: real connection and battery, appearance switch, Spotlight search.
const netText = document.querySelector(".net-status");
const showNet = () => {
  const type = navigator.connection?.effectiveType;
  document.documentElement.classList.toggle("offline", !navigator.onLine);
  if (netText) netText.textContent = navigator.onLine ? `Online${type ? ` · ${type.toUpperCase()}` : ""}` : "Offline";
};
addEventListener("online", showNet);
addEventListener("offline", showNet);
showNet();

// Battery Status API exists only in Chromium browsers; elsewhere the icon stays hidden.
navigator.getBattery?.().then((battery) => {
  const btn = document.querySelector(".battery-btn");
  if (!btn) return;
  const show = () => {
    const pct = Math.round(battery.level * 100);
    const label = `${pct}%${battery.charging ? ", charging" : ""}`;
    btn.querySelector(".level").setAttribute("width", Math.max(1, 15 * battery.level));
    btn.classList.toggle("charging", battery.charging);
    btn.classList.toggle("low", battery.level <= 0.2 && !battery.charging);
    btn.setAttribute("aria-label", `Battery ${label}`);
    document.querySelector(".bat-status").textContent = label;
  };
  battery.addEventListener("levelchange", show);
  battery.addEventListener("chargingchange", show);
  btn.hidden = false;
  show();
}).catch(() => {});

const root = document.documentElement;
document.querySelectorAll('input[name="theme"]').forEach((radio) => {
  radio.checked = radio.value === (root.dataset.theme || "auto");
  radio.addEventListener("change", () => {
    if (radio.value === "auto") delete root.dataset.theme;
    else root.dataset.theme = radio.value;
    try { localStorage.setItem("theme", radio.value); } catch {}
  });
});

const spot = document.getElementById("spotlight");
if (spot) {
  const q = spot.querySelector("input");
  const items = [...spot.querySelectorAll(".spot-results li")];
  const empty = spot.querySelector(".spot-empty");
  const visible = () => items.filter((li) => !li.hidden).map((li) => li.firstElementChild);
  const mark = (a) => { visible().forEach((x) => x.classList.toggle("hit", x === a)); };
  const filter = () => {
    const words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    items.forEach((li) => {
      const a = li.firstElementChild;
      const text = `${a.textContent} ${a.dataset.k}`.toLowerCase();
      li.hidden = !words.every((w) => text.includes(w));
    });
    empty.hidden = visible().length > 0;
    mark(visible()[0]);
  };
  q.addEventListener("input", filter);
  q.addEventListener("keydown", (event) => {
    const list = visible();
    const i = list.findIndex((a) => a.classList.contains("hit"));
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = list[(i + (event.key === "ArrowDown" ? 1 : -1) + list.length) % list.length];
      mark(next);
      next?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && list[i]) {
      event.preventDefault();
      list[i].click();
    }
  });
  spot.addEventListener("toggle", (event) => {
    if (event.newState !== "open") return;
    q.value = "";
    filter();
    q.focus();
  });
  spot.addEventListener("click", (event) => { if (event.target.closest("a")) spot.hidePopover(); });
  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      spot.togglePopover();
    }
  });
}

// Finder toolbar: back/forward step through the projects, view buttons switch icons/list/columns, search opens Spotlight.
const order = [...(document.querySelector(".finder .col")?.querySelectorAll("a") || [])].map((a) => a.hash.slice(1));
const setView = (view) => {
  document.documentElement.dataset.finderView = view;
  document.querySelectorAll(".tools [data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
};
const markNav = () => document.querySelectorAll(".finder").forEach((f) => {
  const i = order.indexOf(f.id || location.hash.slice(1));
  f.querySelector(".nav-prev").disabled = i <= 0;
  f.querySelector(".nav-next").disabled = i === order.length - 1;
});
document.addEventListener("click", (event) => {
  if (event.target.closest(".col a")) { setView("columns"); return; }
  const b = event.target.closest(".toolbar button");
  if (!b) return;
  if (b.dataset.view) { setView(b.dataset.view); return; }
  if (b.classList.contains("tool-search")) { spot?.showPopover(); return; }
  const f = b.closest(".finder");
  const next = order[order.indexOf(f.id || location.hash.slice(1)) + (b.classList.contains("nav-next") ? 1 : -1)];
  if (!next) return;
  if (wins.get(next)) openWin(wins.get(next), f);
  else location.hash = next;
});
addEventListener("hashchange", markNav);
markNav();
