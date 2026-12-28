// /data/user/0/com.antigravity.mobile/files/.gemini/antigravity-app/scratch/sgushchenka-3d/app.js
import { initCanScene } from "./scene.js";

const COPY = {
  classic: {
    themeColor: "#edf2f8",
    gost: "ГОСТ 31688-2012",
    flavorMeta: "ЦЕЛЬНОЕ МОЛОКО · 8,5% ЖИРНОСТИ",
    titleLeft: "Тягучая",
    titleRight: "классика",
    lead: "Два ингредиента, томлёные до шёлковой густоты. Тот самый ромбовый синий рисунок, который открывают раньше, чем ставят чайник.",
    pourCopy: "Крем тянется ровной глянцевой нитью, не расслаивается и не крупит. На горячие сырники, прямо в утренний кофе или просто чайной ложкой — консистенция откалибрована охлаждением под кристаллизацией лактозы.",
    dockNext: "Варёная",
  },
  boiled: {
    themeColor: "#f3e8da",
    gost: "ГОСТ 31688-2012",
    flavorMeta: "ВАРЁНОЕ КАРАМЕЛЬНОЕ · 8,5%",
    titleLeft: "Тёплый",
    titleRight: "янтарь",
    lead: "Четыре часа медленного томления в закрытой жестянке. Густой бархатный ирис со вкусом жжёных сливок, который держит форму на ложечке.",
    pourCopy: "Карамелизованное молоко приобретает плотную тягучую структуру без красителей и ароматизаторов. Идеально для хрустящих орешков, медовика и пряного вечернего кофе.",
    dockNext: "Классик",
  },
};

const PRICES = { classic: 195, boiled: 225 };

const preloader = document.getElementById("preloader");
const preloaderFill = document.getElementById("preloader-fill");
const header = document.getElementById("site-header");
const toast = document.getElementById("toast");

const ui = {
  flavor: "classic",
  lidOpen: false,
  ribbonVisible: true,
  autoSpin: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  qtyClassic: 4,
  qtyBoiled: 2,
};

let toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

// Smooth preloader fill
if (preloaderFill) preloaderFill.style.transform = "scaleX(0.65)";

const stageCtrl = initCanScene({
  canvas: document.getElementById("stage-canvas"),
  stageWrap: document.getElementById("stage-wrap"),
  fallbackEl: document.getElementById("webgl-fallback"),
  onFirstFrame() {
    if (preloaderFill) preloaderFill.style.transform = "scaleX(1)";
    setTimeout(() => preloader.classList.add("is-done"), 260);
  },
  onInteract() {
    const badge = document.querySelector(".drag-badge");
    if (badge) badge.style.opacity = "0.38";
  },
  onLidSync(val) {
    syncLidLabels(val);
  },
});

// Safety fallback so preloader never stalls even if WebGL is unavailable
if (!stageCtrl) {
  preloader.classList.add("is-done");
} else {
  setTimeout(() => preloader.classList.add("is-done"), 2400);
}

// ---------- Flavor Switcher ----------
function applyFlavor(flavor) {
  if (!COPY[flavor]) return;
  ui.flavor = flavor;
  const c = COPY[flavor];

  document.documentElement.setAttribute("data-flavor", flavor);
  const metaTheme = document.getElementById("theme-color-meta");
  if (metaTheme) metaTheme.setAttribute("content", c.themeColor);

  document.getElementById("hero-flavor-meta").textContent = c.flavorMeta;
  const heroTitleLeft = document.getElementById("hero-title-left");
  heroTitleLeft.textContent = c.titleLeft;
  heroTitleLeft.setAttribute("aria-label", `${c.titleLeft} ${c.titleRight}`);
  document.getElementById("hero-title-right").textContent = c.titleRight;
  document.getElementById("hero-lead").textContent = c.lead;
  document.getElementById("pour-copy").textContent = c.pourCopy;
  document.getElementById("dock-flavor-label").textContent = c.dockNext;

  document.querySelectorAll("[data-set-flavor]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.setFlavor === flavor);
  });
  document.querySelectorAll("[data-flavor-card]").forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.flavorCard === flavor);
  });

  if (stageCtrl) stageCtrl.setFlavor(flavor);
}

document.querySelectorAll("[data-set-flavor]").forEach((btn) => {
  btn.addEventListener("click", () => applyFlavor(btn.dataset.setFlavor));
});

document.querySelectorAll("[data-flavor-card]").forEach((card) => {
  card.addEventListener("click", () => {
    applyFlavor(card.dataset.flavorCard);
    showToast(card.dataset.flavorCard === "boiled" ? "Варёная · карамель 8,5%" : "Классическая · 8,5%");
  });
});

document.getElementById("dock-flavor-btn").addEventListener("click", () => {
  applyFlavor(ui.flavor === "classic" ? "boiled" : "classic");
});

// ---------- Lid & Ribbon Controls ----------
const lidRange = document.getElementById("lid-range");
const lidRangeVal = document.getElementById("lid-range-val");

function syncLidLabels(val) {
  const open = val >= 0.5;
  ui.lidOpen = open;
  document.getElementById("hero-open-label").textContent = open ? "Закрыть крышку" : "Открыть крышку";
  document.getElementById("dock-lid-label").textContent = open ? "Закрыть" : "Открыть";
  document.getElementById("chapter-lid-label").textContent = open ? "Закрыть крышку" : "Открыть крышку";
  const pct = Math.round(val * 100);
  if (lidRange) lidRange.value = String(pct);
  if (lidRangeVal) lidRangeVal.textContent = pct + "%";
}

function toggleLid() {
  const next = ui.lidOpen ? 0 : 1;
  syncLidLabels(next);
  if (stageCtrl) stageCtrl.setLid(next);
}

document.getElementById("hero-open-btn").addEventListener("click", toggleLid);
document.getElementById("dock-lid-btn").addEventListener("click", toggleLid);
document.getElementById("chapter-lid-btn").addEventListener("click", toggleLid);

lidRange.addEventListener("input", () => {
  const val = Number(lidRange.value) / 100;
  syncLidLabels(val);
  if (stageCtrl) stageCtrl.setLid(val);
});

document.getElementById("chapter-ribbon-btn").addEventListener("click", () => {
  ui.ribbonVisible = !ui.ribbonVisible;
  document.getElementById("chapter-ribbon-label").textContent = ui.ribbonVisible ? "Скрыть ленту" : "Показать ленту";
  if (stageCtrl) stageCtrl.setRibbonVisible(ui.ribbonVisible);
});

// ---------- Auto-spin Pause/Play (WCAG 2.2.2) ----------
const spinBtn = document.getElementById("dock-spin-btn");
const spinLabel = document.getElementById("dock-spin-label");
const spinIcon = document.getElementById("dock-spin-icon");

function syncSpinUI() {
  spinLabel.textContent = ui.autoSpin ? "Пауза" : "Старт";
  spinBtn.setAttribute("aria-label", ui.autoSpin ? "Пауза авто-вращения" : "Включить авто-вращение");
  spinIcon.innerHTML = ui.autoSpin
    ? '<rect x="7" y="5" width="3.2" height="14" rx="1"></rect><rect x="13.8" y="5" width="3.2" height="14" rx="1"></rect>'
    : '<polygon points="8,5 19,12 8,19"></polygon>';
}
syncSpinUI();

spinBtn.addEventListener("click", () => {
  ui.autoSpin = !ui.autoSpin;
  syncSpinUI();
  if (stageCtrl) stageCtrl.setAutoSpin(ui.autoSpin);
});

// ---------- Angle Presets & Reset ----------
document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-preset]").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    if (stageCtrl) stageCtrl.setPreset(btn.dataset.preset);
  });
});

document.getElementById("dock-reset-btn").addEventListener("click", () => {
  document.querySelectorAll("[data-preset]").forEach((b) => b.classList.toggle("is-active", b.dataset.preset === "front"));
  syncLidLabels(0);
  if (stageCtrl) stageCtrl.resetView();
  showToast("Ракурс сброшен");
});

// ---------- Scroll Header & Active Navigation ----------
const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
const chapterEls = Array.from(document.querySelectorAll(".chapter"));

function onScrollUI() {
  header.classList.toggle("is-scrolled", window.scrollY > 36);
}
window.addEventListener("scroll", onScrollUI, { passive: true });
onScrollUI();

const navObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const idx = entry.target.dataset.chapter;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === idx));
    }
  },
  { rootMargin: "-42% 0px -42% 0px" }
);
chapterEls.forEach((el) => navObserver.observe(el));

// Scroll Progress Bar Fallback (only when native CSS scroll-timeline unavailable)
if (!CSS.supports("animation-timeline", "scroll()")) {
  const progress = document.getElementById("progress");
  window.addEventListener(
    "scroll",
    () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.transform = `scaleX(${window.scrollY / scrollable})`;
    },
    { passive: true }
  );
}

// Scroll Reveal Fallback (only when native CSS view-timeline unavailable)
if (
  !CSS.supports("(animation-timeline: view()) and (animation-range: entry)") &&
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches
) {
  const reveals = document.querySelectorAll(".reveal");
  reveals.forEach((el) => el.classList.add("is-js-hidden"));
  const revObs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revObs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14 }
  );
  reveals.forEach((el) => revObs.observe(el));
}

// ---------- Native Accessible Order Dialog ----------
const orderDialog = document.getElementById("order-dialog");
const qtyClassicOut = document.getElementById("qty-classic");
const qtyBoiledOut = document.getElementById("qty-boiled");
const orderCountOut = document.getElementById("order-count");
const orderTotalOut = document.getElementById("order-total");

function formatRub(n) {
  return n.toLocaleString("ru-RU") + " ₽";
}

function pluralCans(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} банка`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} банки`;
  return `${n} банок`;
}

function updateOrderTotals() {
  const totalCount = ui.qtyClassic + ui.qtyBoiled;
  const totalRub = ui.qtyClassic * PRICES.classic + ui.qtyBoiled * PRICES.boiled;
  qtyClassicOut.textContent = String(ui.qtyClassic);
  qtyBoiledOut.textContent = String(ui.qtyBoiled);
  orderCountOut.textContent = pluralCans(totalCount);
  orderTotalOut.textContent = formatRub(totalRub);
  document.getElementById("order-confirm-btn").disabled = totalCount === 0;
}
updateOrderTotals();

document.querySelectorAll(".step-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.qtyTarget === "boiled" ? "qtyBoiled" : "qtyClassic";
    const delta = Number(btn.dataset.delta);
    ui[key] = Math.max(0, Math.min(48, ui[key] + delta));
    updateOrderTotals();
  });
});

// Fallback for Invoker Commands (`command="show-modal"`) on older browsers
if (!("commandForElement" in HTMLButtonElement.prototype)) {
  document.querySelectorAll("[command='show-modal'][commandfor='order-dialog']").forEach((btn) => {
    btn.addEventListener("click", () => orderDialog.showModal());
  });
}

// Fallback for `<dialog closedby="any">` light-dismiss (Safari & older browsers)
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const outside = (e, dlg) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  orderDialog.addEventListener("pointerdown", (e) => {
    pressedOutside = outside(e, orderDialog);
  });
  orderDialog.addEventListener("pointerup", (e) => {
    if (pressedOutside && outside(e, orderDialog)) orderDialog.close();
  });
}

orderDialog.addEventListener("close", () => {
  const val = orderDialog.returnValue;
  orderDialog.returnValue = "";
  if (val === "confirm") {
    const count = ui.qtyClassic + ui.qtyBoiled;
    const sum = ui.qtyClassic * PRICES.classic + ui.qtyBoiled * PRICES.boiled;
    showToast(`Демо-заказ оформлен: ${pluralCans(count)} · ${formatRub(sum)}`);
  }
});

// Sync initial lid readout smoothly on chapter 04 arrival
syncLidLabels(0);
